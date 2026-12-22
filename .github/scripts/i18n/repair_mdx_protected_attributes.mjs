#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  collectMdxElements,
  isLiteralMarkdown,
  jsxName,
  JSX_TAG_START_RE,
  loadTranslationProcessors,
  maskFrontmatter,
  parseMdx,
  PROTECTED_ATTRIBUTES,
  protectedAttributeSignatures,
} from "./check_mdx_protected_attributes.mjs";

function closingStart(value, openingEnd) {
  if (value[openingEnd - 1] !== ">") throw new Error("parsed JSX opening element does not end with >");
  return value[openingEnd - 2] === "/" ? openingEnd - 2 : openingEnd - 1;
}

function blankPreservingNewlines(value) {
  // Match UTF-16 code units so an astral character occupies two parser offsets.
  return value.replace(/[^\n]/g, " ");
}

function replaceWithOffsetMap(prepared, offsets, start, end, replacement) {
  const originalStart = offsets[start];
  const originalEnd = offsets[end];
  const replacementOffsets = [originalStart];
  for (let index = 1; index < replacement.length; index += 1) {
    replacementOffsets.push(originalStart);
  }
  replacementOffsets.push(originalEnd);
  return {
    prepared: prepared.slice(0, start) + replacement + prepared.slice(end),
    offsets: [...offsets.slice(0, start), ...replacementOffsets, ...offsets.slice(end + 1)],
  };
}

export function parseMdxForOffsets(processor, markdownProcessor, value) {
  let prepared = maskFrontmatter(value);
  let offsets = Array.from({ length: value.length + 1 }, (_, index) => index);
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    try {
      return { tree: processor.parse(prepared), offsets };
    } catch (error) {
      // The syntax repairer needs the offset map even for a rejected document.
      error.maskOffsets = offsets;
      error.maskedSource = prepared;
      const offset = error.place?.start?.offset ?? error.place?.offset;
      if (!Number.isInteger(offset)) throw error;
      const opening = prepared.lastIndexOf("<", offset);
      if (opening < 0 || prepared.slice(opening, offset).includes(">")) throw error;
      if (prepared.startsWith("<!--", opening)) {
        const closing = prepared.indexOf("-->", opening + 4);
        if (closing < 0) throw error;
        ({ prepared, offsets } = replaceWithOffsetMap(
          prepared,
          offsets,
          opening,
          closing + 3,
          blankPreservingNewlines(prepared.slice(opening, closing + 3)),
        ));
        continue;
      }

      if (!isLiteralMarkdown(markdownProcessor, prepared, opening) && JSX_TAG_START_RE.test(prepared[opening + 1] || "")) throw error;
      ({ prepared, offsets } = replaceWithOffsetMap(prepared, offsets, opening, opening + 1, "&lt;"));
    }
  }
  throw new Error("too many rejected non-MDX less-than tokens");
}

function collectElements({ tree, offsets }, value) {
  return collectMdxElements(tree, (node) => {
    if (node.type === "JSXElement") {
      const opening = node.openingElement;
      const offset = offsets[node.start];
      const nameEnd = offsets[opening.name.end];
      const openingEnd = offsets[opening.end];
      if (offset === undefined || nameEnd === undefined || openingEnd === undefined) return;
      return {
        name: jsxName(opening.name),
        offset, nameEnd, openingEnd,
        attributes: opening.attributes.map((attribute) => ({
          name: attribute.type === "JSXAttribute" ? jsxName(attribute.name) : "...",
          protected: attribute.type === "JSXSpreadAttribute" || PROTECTED_ATTRIBUTES.has(jsxName(attribute.name)),
          raw: value.slice(offsets[attribute.start], offsets[attribute.end]),
        })),
      };
    }

    const offset = offsets[node.position?.start?.offset];
    if (offset === undefined) return;
    const nameEnd = offset + 1 + node.name.length;
    const lastAttributeEnd = offsets[node.attributes.at(-1)?.position?.end?.offset];
    const close = value.indexOf(">", lastAttributeEnd ?? nameEnd);
    if (close < 0) return;
    return {
      name: node.name,
      offset, nameEnd, openingEnd: close + 1,
      attributes: node.attributes.map((attribute) => ({
        name: attribute.type === "mdxJsxAttribute" ? attribute.name : "...",
        protected: attribute.type === "mdxJsxExpressionAttribute" ||
          (attribute.type === "mdxJsxAttribute" && PROTECTED_ATTRIBUTES.has(attribute.name)),
        raw: value.slice(offsets[attribute.position.start.offset], offsets[attribute.position.end.offset]),
      })),
    };
  });
}

function mergeAttributes(source, translated) {
  const translatedPlain = translated.attributes.filter((attribute) => !attribute.protected);
  const used = new Set();
  const merged = [];
  for (const attribute of source.attributes) {
    if (attribute.protected) {
      merged.push(attribute.raw);
      continue;
    }
    const match = translatedPlain.findIndex((candidate, index) => !used.has(index) && candidate.name === attribute.name);
    if (match >= 0) {
      used.add(match);
      merged.push(translatedPlain[match].raw);
    }
  }
  translatedPlain.forEach((attribute, index) => {
    if (!used.has(index)) merged.push(attribute.raw);
  });
  return merged;
}

export function repairProtectedAttributes(processor, markdownProcessor, source, translated) {
  const sourceLooseTree = parseMdx(processor, markdownProcessor, source);
  const translatedLooseTree = parseMdx(processor, markdownProcessor, translated);
  const expected = protectedAttributeSignatures(sourceLooseTree);
  if (JSON.stringify(expected) === JSON.stringify(protectedAttributeSignatures(translatedLooseTree))) {
    return { changed: false, value: translated };
  }

  // A repair needs byte-accurate parser offsets. Do not use the checker's
  // tolerant less-than masking here because it intentionally changes offsets.
  const sourceElements = collectElements(parseMdxForOffsets(processor, markdownProcessor, source), source);
  const sourceByKey = new Map(sourceElements.map((element) => [`${element.name}\0${element.occurrence}`, element]));
  let value = translated;
  const limit = sourceElements.length * 2 + 10;
  for (let attempt = 0; attempt < limit; attempt += 1) {
    const actual = protectedAttributeSignatures(parseMdx(processor, markdownProcessor, value));
    if (JSON.stringify(expected) === JSON.stringify(actual)) return { changed: value !== translated, value };

    const translatedElements = collectElements(parseMdxForOffsets(processor, markdownProcessor, value), value);
    const candidate = translatedElements
      .filter((translatedElement) => {
        const sourceElement = sourceByKey.get(`${translatedElement.name}\0${translatedElement.occurrence}`);
        if (!sourceElement) return false;
        const sourceProtected = sourceElement.attributes
          .filter((attribute) => attribute.protected)
          .map((attribute) => attribute.raw);
        const translatedProtected = translatedElement.attributes
          .filter((attribute) => attribute.protected)
          .map((attribute) => attribute.raw);
        return JSON.stringify(sourceProtected) !== JSON.stringify(translatedProtected);
      })
      .sort(
        (left, right) =>
          left.openingEnd - left.offset - (right.openingEnd - right.offset) || right.offset - left.offset,
      )[0];
    if (!candidate) break;

    const sourceElement = sourceByKey.get(`${candidate.name}\0${candidate.occurrence}`);
    const attributes = mergeAttributes(sourceElement, candidate);
    const closeStart = closingStart(value, candidate.openingEnd);
    const suffix = value.slice(closeStart, candidate.openingEnd);
    const separator = attributes.length > 0 ? ` ${attributes.join(" ")}${suffix === "/>" ? " " : ""}` : "";
    value = value.slice(0, candidate.nameEnd) + `${separator}${suffix}` + value.slice(candidate.openingEnd);
  }
  const repaired = protectedAttributeSignatures(parseMdx(processor, markdownProcessor, value));
  if (JSON.stringify(expected) !== JSON.stringify(repaired)) {
    throw new Error("protected MDX attributes still differ after deterministic repair");
  }
  return { changed: value !== translated, value };
}

export function parseRepairArgs(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!["--workspace", "--locale", "--manifest", "--module-root"].includes(key) || Object.hasOwn(values, key.slice(2))) {
      throw new Error(`unknown or duplicate option: ${key}`);
    }
    if (!value?.trim() || value.startsWith("--")) throw new Error(`${key} requires a value`);
    values[key.slice(2)] = value;
  }
  if (!values.workspace || !values.locale || !values.manifest) throw new Error("workspace, locale, and manifest are required");
  const { locale } = values;
  if (locale === "." || locale === ".." || /[/\\\0]/u.test(locale)) {
    throw new Error(`locale must be a single safe path segment: ${JSON.stringify(locale)}`);
  }
  return values;
}

async function main() {
  const args = parseRepairArgs(process.argv.slice(2));
  const workspace = path.resolve(args.workspace);
  const docsRoot = path.join(workspace, "docs");
  const manifest = path.resolve(workspace, args.manifest);
  const moduleRoot = path.resolve(args["module-root"] || workspace);
  const { markdownProcessor, processorForPath } = await loadTranslationProcessors(moduleRoot);
  // Older pinned publisher snapshots predate translated section aliases.
  const anchorModule = path.join(workspace, "scripts/docs-site/translated-component-anchors.mjs");
  const preserveAnchors = fs.existsSync(anchorModule)
    ? (await import(pathToFileURL(anchorModule).href)).preserveSourceComponentAnchors : undefined;
  const repaired = [];

  for (const line of fs.readFileSync(manifest, "utf8").split(/\r?\n/u).filter(Boolean)) {
    const sourcePath = path.resolve(line);
    const relative = path.relative(docsRoot, sourcePath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) throw new Error(`source path escapes docs root: ${line}`);
    if (!relative.endsWith(".md") && !relative.endsWith(".mdx")) continue;
    const translatedPath = path.join(docsRoot, args.locale, relative);
    if (!fs.existsSync(translatedPath)) continue;
    const translated = fs.readFileSync(translatedPath, "utf8");
    let result;
    try {
      const source = fs.readFileSync(sourcePath, "utf8");
      result = repairProtectedAttributes(
        processorForPath(sourcePath),
        markdownProcessor,
        source,
        translated,
      );
      if (preserveAnchors) result.value = preserveAnchors(source, result.value, workspace, sourcePath, translatedPath);
    } catch (error) {
      if (process.env.OPENCLAW_DOCS_I18N_LOG_REJECTED_BODY === "1") {
        process.stderr.write(`docs-i18n: rejected protected-attribute body docs/${args.locale}/${relative} ${JSON.stringify(translated)}\n`);
      }
      throw new Error(`docs/${args.locale}/${relative}: ${error.message || error}`, { cause: error });
    }
    if (result.value !== translated) {
      fs.writeFileSync(translatedPath, result.value);
      repaired.push(path.relative(workspace, translatedPath));
    }
  }
  process.stdout.write(`${JSON.stringify({ repaired })}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  if (process.argv.includes("--help")) {
    console.log("Usage: repair_mdx_protected_attributes.mjs --workspace DIR --locale CODE --manifest FILE [--module-root DIR]");
    process.exit(0);
  }
  main().catch((error) => {
    process.stderr.write(`${error.stack || error.message || error}\n`);
    process.exitCode = 1;
  });
}
