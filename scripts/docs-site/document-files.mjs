import fs from "node:fs";
import path from "node:path";
import { ignoredDocDirs } from "./config.mjs";

// Search and R2 enumerate the built site, including files excluded from the source walk.
export function* walkSiteFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walkSiteFiles(file);
    else if (entry.isFile()) yield file;
  }
}

export function relativeKey(root, file) {
  return path.relative(root, file).split(path.sep).join("/");
}

export function walkDocs(dir, excludedRoots = new Set()) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return ignoredDocDirs.has(entry.name) || excludedRoots.has(entry.name) ? [] : walkDocs(full);
    return /\.(md|mdx)$/.test(entry.name) ? [full] : [];
  });
}
