#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export const PROTECTED_ATTRIBUTES = new Set(["className", "id", "path", "type", "default", "aria-hidden", "target", "rel"]);
export const JSX_TAG_START_RE = /[A-Za-z_$\p{ID_Start}/!?>]/u;
const MAX_ERRORS = 50;

function commentExpression(construct) {
  return {
    ...construct,
    name: `${construct.name}Comment`,
    tokenize(effects, ok, nok) {
      const expression = construct.tokenize.call(this, effects, ok, nok);
      return effects.check({
        tokenize(effects, ok, nok) {
          const prefix = [123, 47, 42]; // {/*
          let index = 0;
          return function check(code) {
            if (index === prefix.length) return ok(code);
            // MDX comments permit JS whitespace between `{` and `/*`,
            // including micromark's negative line-ending/tab sentinel codes.
            if (index === 1 && code !== null && (code < 0 || /\s/u.test(String.fromCodePoint(code)))) {
              effects.consume(code);
              return check;
            }
            if (code !== prefix[index]) return nok(code);
            effects.consume(code);
            index += 1;
            return check;
          };
        },
      }, expression, nok);
    },
  };
}

function markdownBodyExpressions() {
  const extensions = this.data().micromarkExtensions;
  const comments = {};
  for (const [scope, name] of [["flow", "mdxFlowExpression"], ["text", "mdxTextExpression"]]) {
    const construct = extensions.flatMap((extension) => [extension[scope]?.[123]].flat())
      .find((candidate) => candidate?.name === name);
    if (!construct) throw new Error(`MDX parser is missing its ${name} construct`);
    comments[scope] = { 123: commentExpression(construct) };
  }
  // Markdown prose braces are literal. Keep JSX tags, attribute expressions,
  // spreads and JSX comments parsed, rather than disabling attribute checks.
  extensions.push({ disable: { null: ["mdxFlowExpression", "mdxTextExpression"] } }, comments);
}

export function createTranslationProcessors(createProcessor) {
  const mdx = createProcessor({ format: "mdx" });
  const markdownJsx = createProcessor({ format: "mdx" }).use(markdownBodyExpressions);
  return {
    markdownProcessor: createProcessor({ format: "md" }),
    processorForPath: (file) => path.extname(file).toLowerCase() === ".md" ? markdownJsx : mdx,
  };
}

export async function loadTranslationProcessors(moduleRoot) {
  const require = createRequire(path.join(moduleRoot, "package.json"));
  const { createProcessor } = await import(pathToFileURL(require.resolve("@mdx-js/mdx")).href);
  return createTranslationProcessors(createProcessor);
}

function attributeSignature(attribute) {
  if (attribute.type === "mdxJsxExpressionAttribute") {
    return ["...", "expression", canonicalAst(attribute.data?.estree || attribute.value)];
  }
  if (attribute.type !== "mdxJsxAttribute" || !PROTECTED_ATTRIBUTES.has(attribute.name)) return undefined;
  if (attribute.value === null || attribute.value === undefined) return [attribute.name, "boolean", true];
  if (typeof attribute.value === "string") return [attribute.name, "string", attribute.value];
  return [attribute.name, "expression", canonicalAst(attribute.value.data?.estree || attribute.value.value)];
}

export function jsxName(node) {
  if (!node || typeof node !== "object") return "";
  if (node.type === "JSXIdentifier" || node.type === "Identifier") return node.name;
  if (node.type === "JSXMemberExpression") return `${jsxName(node.object)}.${jsxName(node.property)}`;
  if (node.type === "JSXNamespacedName") return `${jsxName(node.namespace)}:${jsxName(node.name)}`;
  return "";
}

function canonicalAst(value) {
  if (typeof value === "bigint") return { $bigint: value.toString() };
  if (Array.isArray(value)) return value.map(canonicalAst);
  if (!value || typeof value !== "object") return value;
  const result = {};
  const templateValue = Object.hasOwn(value, "cooked") && Object.hasOwn(value, "raw");
  for (const key of Object.keys(value).sort()) {
    if (["comments", "end", "loc", "position", "range", "start", "tokens"].includes(key)) continue;
    if (key === "raw" && !templateValue) continue;
    result[key] = canonicalAst(value[key]);
  }
  return result;
}

function estreeAttributeSignature(attribute) {
  if (attribute.type === "JSXSpreadAttribute") return ["...", "expression", canonicalAst(attribute.argument)];
  if (attribute.type !== "JSXAttribute") return undefined;
  const name = jsxName(attribute.name);
  if (!PROTECTED_ATTRIBUTES.has(name)) return undefined;
  if (attribute.value === null || attribute.value === undefined) return [name, "boolean", true];
  if (attribute.value.type === "Literal") return [name, "string", attribute.value.value];
  if (attribute.value.type === "JSXExpressionContainer") {
    return [name, "expression", canonicalAst(attribute.value.expression)];
  }
  return [name, "unknown", canonicalAst(attribute.value)];
}

function normalizeAttributeOrder(attributes) {
  const normalized = [];
  let segment = [];
  function flush() {
    if (segment.length === 0) return;
    const names = segment.map((attribute) => attribute[0]);
    if (new Set(names).size === names.length) {
      const literals = segment.filter((attribute) => attribute[1] === "boolean" || attribute[1] === "string");
      const expressions = segment.filter((attribute) => attribute[1] !== "boolean" && attribute[1] !== "string");
      literals.sort((left, right) => {
        const leftText = JSON.stringify(left);
        const rightText = JSON.stringify(right);
        return leftText < rightText ? -1 : leftText > rightText ? 1 : 0;
      });
      segment = [...literals, ...expressions];
    }
    normalized.push(...segment);
    segment = [];
  }
  for (const attribute of attributes) {
    if (attribute[0] === "...") {
      flush();
      normalized.push(attribute);
    } else {
      segment.push(attribute);
    }
  }
  flush();
  return normalized;
}

export function isLiteralMarkdown(markdownProcessor, source, offset) {
  function visit(node) {
    if (!node || typeof node !== "object") return false;
    const start = node.position?.start?.offset;
    const end = node.position?.end?.offset;
    if (offset >= start && offset < end) {
      if (node.type === "code" || node.type === "inlineCode") return true;
      if (node.type === "link" && source[start] === "<" && source[end - 1] === ">") return true;
    }
    return Array.isArray(node.children) && node.children.some(visit);
  }
  return visit(markdownProcessor.parse(source));
}

export function maskFrontmatter(value) {
  const opening = /^(?:\uFEFF)?---[ \t]*\r?\n/.exec(value);
  if (!opening) return value;
  const closing = /^---[ \t]*(?:\r?\n|$)/m.exec(value.slice(opening[0].length));
  if (!closing) return value;
  const frontmatterEnd = opening[0].length + closing.index + closing[0].length;
  // YAML metadata is not MDX; preserve UTF-16 offsets and line endings for repairs.
  return value.slice(0, frontmatterEnd).replace(/[^\r\n]/g, " ") + value.slice(frontmatterEnd);
}

export function parseMdx(processor, markdownProcessor, value) {
  let prepared = maskFrontmatter(value);
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    try {
      return processor.parse(prepared);
    } catch (error) {
      const offset = error.place?.offset;
      if (!Number.isInteger(offset)) throw error;
      const opening = prepared.lastIndexOf("<", offset);
      if (opening < 0 || prepared.slice(opening, offset).includes(">")) throw error;
      if (prepared.startsWith("<!--", opening)) {
        const closing = prepared.indexOf("-->", opening + 4);
        if (closing < 0) throw error;
        const comment = prepared.slice(opening, closing + 3).replace(/[^\n]/gu, " ");
        prepared = prepared.slice(0, opening) + comment + prepared.slice(closing + 3);
      } else {
        if (!isLiteralMarkdown(markdownProcessor, prepared, opening) && JSX_TAG_START_RE.test(prepared[opening + 1] || "")) throw error;
        prepared = prepared.slice(0, opening) + "&lt;" + prepared.slice(opening + 1);
      }
    }
  }
  throw new Error("too many rejected non-MDX less-than tokens");
}

// Checking and repair must count nested JSX in the same order, including
// elements without protected attributes.
export function collectMdxElements(tree, describe) {
  const elements = [];
  function add(node) {
    const element = describe(node);
    if (element?.name) elements.push(element);
  }

  function visitEstree(node) {
    if (Array.isArray(node)) {
      for (const item of node) visitEstree(item);
      return;
    }
    if (!node || typeof node !== "object") return;
    if (node.type === "JSXElement") add(node);
    for (const [key, value] of Object.entries(node)) {
      if (["comments", "loc", "position", "range", "tokens"].includes(key)) continue;
      visitEstree(value);
    }
  }

  function visitMdast(node) {
    if (!node || typeof node !== "object") return;
    if ((node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") && typeof node.name === "string") {
      add(node);
      for (const attribute of node.attributes) {
        if (attribute?.value?.data?.estree) visitEstree(attribute.value.data.estree);
      }
    }
    if (node.data?.estree) visitEstree(node.data.estree);
    if (Array.isArray(node.children)) {
      for (const child of node.children) visitMdast(child);
    }
  }

  visitMdast(tree);
  elements.sort((left, right) => left.offset - right.offset);
  const occurrences = new Map();
  for (const element of elements) {
    element.occurrence = occurrences.get(element.name) || 0;
    occurrences.set(element.name, element.occurrence + 1);
  }
  return elements;
}

export function protectedAttributeSignatures(tree) {
  const elements = collectMdxElements(tree, (node) => {
    const jsx = node.type === "JSXElement";
    const opening = jsx ? node.openingElement : node;
    const offset = jsx ? node.start : node.position?.start?.offset;
    return {
      name: jsx ? jsxName(opening.name) : node.name,
      attributes: opening.attributes.map(jsx ? estreeAttributeSignature : attributeSignature).filter(Boolean),
      offset: Number.isInteger(offset) ? offset : Number.MAX_SAFE_INTEGER,
    };
  });
  const signatures = [];
  for (const element of elements) {
    const attributes = normalizeAttributeOrder(element.attributes);
    if (attributes.length > 0) signatures.push([element.name, element.occurrence, attributes]);
  }
  return signatures;
}

async function readInput() {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  return JSON.parse(input);
}

function parseArgs(argv) {
  const flags = ["--workspace", "--locale", "--manifest", "--json-out"];
  const args = {};
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (!flags.includes(flag) || Object.hasOwn(args, flag)) throw new Error(`unknown or duplicate option: ${flag}`);
    if (!value?.trim() || value.startsWith("-")) throw new Error(`${flag} requires a value`);
    args[flag] = value;
  }
  for (const flag of flags) {
    if (!args[flag]) throw new Error(`${flag} is required`);
  }
  if (!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/u.test(args["--locale"])) throw new Error("invalid locale");
  return args;
}

async function checkTranslatedMdx(args) {
  const startedAt = Date.now();
  const workspace = path.resolve(args["--workspace"]);
  const locale = args["--locale"];
  const manifest = path.resolve(workspace, args["--manifest"]);
  const jsonOut = path.resolve(workspace, args["--json-out"]);
  const checker = path.join(workspace, ".openclaw-sync/check-docs-mdx.mjs");
  const report = {
    files: 0,
    errors: [],
    recheck_command: [
      process.execPath, fileURLToPath(import.meta.url),
      "--workspace", workspace, "--locale", locale, "--manifest", manifest, "--json-out", jsonOut,
    ],
  };
  fs.mkdirSync(path.dirname(jsonOut), { recursive: true });
  // A failed invocation must never leave the previous successful report in place.
  fs.rmSync(jsonOut, { force: true });
  let temporary;
  try {
    temporary = fs.mkdtempSync(path.join(os.tmpdir(), "translated-mdx-"));
    const genericOut = path.join(temporary, "generic.json");
    const result = spawnSync(process.execPath, [
      checker, `docs/${locale}`, "--json-out", genericOut, "--max-errors", String(MAX_ERRORS),
    ], {
      cwd: workspace,
      stdio: ["ignore", "inherit", "inherit"],
    });
    const generic = JSON.parse(fs.readFileSync(genericOut, "utf8"));
    if (!Number.isSafeInteger(generic?.files) || generic.files < 0 || !Array.isArray(generic.errors) ||
        !generic.errors.every((error) => error && typeof error.type === "string" &&
          typeof error.file === "string" && typeof error.message === "string" &&
          [error.line, error.column].every((value) => value === undefined || (Number.isSafeInteger(value) && value > 0)))) {
      throw new Error("generic MDX checker returned an invalid report");
    }
    report.files = generic.files;
    if (result.error || result.signal || result.status !== (generic.errors.length ? 1 : 0)) {
      throw new Error(`generic MDX checker failed (exit ${result.status}, signal ${result.signal || "none"})`);
    }
    report.errors.push(...generic.errors.slice(0, MAX_ERRORS));
  } catch (error) {
    report.errors.push({ type: "generic-checker", file: ".openclaw-sync/check-docs-mdx.mjs", message: String(error.message || error) });
  } finally {
    if (temporary) fs.rmSync(temporary, { recursive: true, force: true });
  }

  try {
    const { markdownProcessor, processorForPath } = await loadTranslationProcessors(workspace);
    const docsRoot = path.join(workspace, "docs");
    const sources = new Set(fs.readFileSync(manifest, "utf8").split(/\r?\n/u).filter((line) => line.trim()));
    for (const source of sources) {
      // A full report remains a failure; fresh rechecks expose errors beyond this repair batch.
      if (report.errors.length >= MAX_ERRORS) break;
      const relative = path.relative(docsRoot, path.resolve(workspace, source));
      if (!relative || relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
        throw new Error(`source path escapes docs root: ${source}`);
      }
      if (!/\.mdx?$/u.test(relative)) continue;
      const translatedPath = path.join(docsRoot, locale, relative);
      if (!fs.existsSync(translatedPath)) continue;
      const file = path.relative(workspace, translatedPath);
      const value = fs.readFileSync(translatedPath, "utf8");
      try {
        parseMdx(processorForPath(source), markdownProcessor, value);
      } catch (error) {
        report.errors.push({
          type: "translated-mdx",
          file,
          // parseMdx preserves newlines, but its literal masking can shift columns.
          ...(Number.isInteger(error.line) ? { line: error.line } : {}),
          message: `${error.reason || error.message || error} (columns refer to normalized Markdown)`,
        });
      }
    }
  } catch (error) {
    if (report.errors.length < MAX_ERRORS) {
      report.errors.push({ type: "translation-preflight", file: path.relative(workspace, manifest), message: String(error.message || error) });
    }
  }
  report.ms = Date.now() - startedAt;
  fs.writeFileSync(jsonOut, `${JSON.stringify(report, null, 2)}\n`);
  for (const error of report.errors) process.stderr.write(`${error.file}: ${error.message}\n`);
  process.exitCode = report.errors.length ? 1 : 0;
}

async function main() {
  if (process.argv.length > 2) return checkTranslatedMdx(parseArgs(process.argv.slice(2)));
  const input = await readInput();
  if (typeof input.moduleRoot !== "string" || !Array.isArray(input.documents)) throw new Error("invalid input");
  const { markdownProcessor, processorForPath } = await loadTranslationProcessors(input.moduleRoot);
  const drifted = [];

  for (const document of input.documents) {
    if (typeof document.path !== "string" || typeof document.source !== "string" || typeof document.translated !== "string") {
      throw new Error("invalid document input");
    }
    try {
      const processor = processorForPath(document.path);
      const source = protectedAttributeSignatures(parseMdx(processor, markdownProcessor, document.source));
      const translated = protectedAttributeSignatures(parseMdx(processor, markdownProcessor, document.translated));
      if (JSON.stringify(source) !== JSON.stringify(translated)) drifted.push(document.path);
    } catch (error) {
      const location = error.line ? `:${error.line}:${error.column || 1}` : "";
      throw new Error(`${document.path}${location}: ${error.message || error}`, { cause: error });
    }
  }

  process.stdout.write(`${JSON.stringify({ drifted })}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  if (process.argv.includes("--help")) {
    console.log("Usage: check_mdx_protected_attributes.mjs [--workspace DIR --locale CODE --manifest FILE --json-out FILE]");
    process.exit(0);
  }
  main().catch((error) => {
    process.stderr.write(`${error.stack || error.message || error}\n`);
    process.exitCode = 1;
  });
}
