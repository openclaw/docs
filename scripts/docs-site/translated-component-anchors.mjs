import { createHash } from "node:crypto";
import { createDocsMarkdown, markerPrefix, parseDocsDocument, parseFrontmatter } from "../../.openclaw-sync/lib/docs-markdown.mjs";

export const sectionComponents = new Set(["accordionOpen", "stepOpen", "tabOpen"]);

// The shared parser already accounts for explicit IDs and collision suffixes.
function componentAnchors(tokens) {
  const result = [];
  for (const token of tokens) {
    if (token.type !== "inline" || !token.content.startsWith(markerPrefix + ":")) continue;
    const [, kind, , encodedId] = token.content.split(":");
    if (sectionComponents.has(kind)) {
      result.push([kind, encodedId ? Buffer.from(encodedId, "base64url").toString("utf8") : ""]);
    }
  }
  return result;
}

export function componentAliases(source, {tokens, ids}) {
  if (!Array.isArray(source)) return [];
  const translated = componentAnchors(tokens);
  if (source.length !== translated.length || !translated.every(([kind], i) =>
    Array.isArray(source[i]) && source[i][0] === kind && typeof source[i][1] === "string")) return [];
  const reserved = new Set(ids);
  return source.map(([, id]) => {
    if (!id || reserved.has(id)) return "";
    reserved.add(id);
    return id;
  });
}

// Freeze the English component IDs alongside source_headings when packaging the
// translation. A later English edit must not move links in an older translation.
export function preserveSourceComponentAnchors(source, translated, root, sourceFile, translatedFile) {
  if (!/<(?:Accordion|Step|Tab)\b/u.test(source)) return translated;
  const metadata = parseFrontmatter(translated).data["x-i18n"];
  if (!metadata || metadata.source_hash !== createHash("sha256").update(source).digest("hex")) return translated;
  const md = createDocsMarkdown();
  const anchors = componentAnchors(parseDocsDocument(source, md, {root, sourceFile}).tokens);
  const local = parseDocsDocument(translated, md, {root, sourceFile: translatedFile});
  const needsAliases = componentAliases(anchors, local).some(Boolean);
  const end = translated.indexOf("\n---", 3);
  if (end < 0) return translated;
  let frontmatter = translated.slice(0, end).replace(/^ +source_component_anchors: [^\n]*\n/mu, "");
  if (needsAliases) {
    frontmatter = frontmatter.replace(/^( +)source_hash:/mu,
      (_, indent) => `${indent}source_component_anchors: ${JSON.stringify(anchors)}\n${indent}source_hash:`);
  }
  return frontmatter + translated.slice(end);
}
