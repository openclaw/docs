import fs from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

export const glimmEntry = fileURLToPath(import.meta.resolve("glimm"));
const source = fs.readFileSync(glimmEntry, "utf8");

export const glimmRuntime = source;
export const glimmAssetName = `glimm-${createHash("sha256").update(source).digest("hex").slice(0, 12)}.js`;
