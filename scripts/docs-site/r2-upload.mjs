#!/usr/bin/env node
import { checkUsage, setting } from "./cli.mjs";
checkUsage("Upload the selected manifest to R2. Set R2_UPLOAD_DRY_RUN=1 to preview.");
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { localeLabels } from "./config.mjs";

const root = process.cwd();
const bucket = setting("CLOUDFLARE_R2_BUCKET", "openclaw-docs");
const manifestPath = resolvePath(setting("R2_UPLOAD_MANIFEST_PATH", "dist/docs-r2-manifest.json"));
const remoteManifestKey = setting("R2_UPLOAD_REMOTE_MANIFEST_KEY", ".openclaw-docs-r2-manifest.json");
const concurrency = Number.parseInt(process.env.R2_UPLOAD_CONCURRENCY || "8", 10);
const refreshConcurrency = Number.parseInt(process.env.R2_REFRESH_CONCURRENCY || String(Math.min(concurrency, 16)), 10);
const endpoint = setting("OPENCLAW_R2_S3_ENDPOINT") ?? accountEndpoint();
const accessKeyId = process.env.OPENCLAW_R2_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.OPENCLAW_R2_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;
const sessionToken = process.env.OPENCLAW_R2_SESSION_TOKEN || process.env.AWS_SESSION_TOKEN;
const region = setting("OPENCLAW_R2_REGION", "auto");
const service = "s3";
const retryAttempts = Number.parseInt(process.env.R2_UPLOAD_RETRIES || "5", 10);
const fetchTimeoutMs = Number(process.env.R2_UPLOAD_FETCH_TIMEOUT_MS || "30000");
const deleteOrphans = process.env.R2_DELETE_ORPHANS !== "0";
const deleteBucketOrphans = process.env.R2_DELETE_BUCKET_ORPHANS !== "0";
const fullRefresh = process.env.R2_UPLOAD_FORCE === "1" || process.env.R2_UPLOAD_FULL_REFRESH === "1";
const putAll = process.env.R2_UPLOAD_PUT_ALL === "1";
const dryRun = process.env.R2_UPLOAD_DRY_RUN === "1";
const remoteManifestPath = setting("R2_UPLOAD_REMOTE_MANIFEST_PATH", "");
const uploadScope = setting("R2_UPLOAD_SCOPE", "all");
if (process.env.R2_UPLOAD_SCOPE === undefined &&
    (process.env.R2_UPLOAD_LOCALE !== undefined || process.env.R2_UPLOAD_PAGE_PATH !== undefined)) {
  throw new Error("Set R2_UPLOAD_SCOPE when selecting an upload locale or page");
}
if (!["all", "shell", "locale", "page"].includes(uploadScope)) {
  throw new Error(`R2_UPLOAD_SCOPE must be all, shell, locale, or page, got ${uploadScope}`);
}
const reservedLocalePrefixes = new Set(["assets", "og", "pagefind"]);
const uploadLocale = normalizeLocale(process.env.R2_UPLOAD_LOCALE || "");
const uploadPagePath = normalizePagePath(process.env.R2_UPLOAD_PAGE_PATH || "");
const partialUpload = process.env.R2_UPLOAD_PARTIAL === "1" || uploadScope !== "all";
const protectedKeys = new Set([
  "llms-full.txt",
  ".well-known/llms-full.txt",
  ".openclaw-docs-llms-full-manifest.json",
]);

if (!Number.isFinite(concurrency) || concurrency < 1) throw new Error("R2_UPLOAD_CONCURRENCY must be a positive integer");
if (!Number.isFinite(refreshConcurrency) || refreshConcurrency < 1) throw new Error("R2_REFRESH_CONCURRENCY must be a positive integer");
// Larger delays overflow Node timers and can become one-millisecond timeouts.
if (!Number.isInteger(fetchTimeoutMs) || fetchTimeoutMs < 1 || fetchTimeoutMs > 2_147_483_647) {
  throw new Error("R2_UPLOAD_FETCH_TIMEOUT_MS must be an integer between 1 and 2147483647 milliseconds");
}
if (!fs.existsSync(manifestPath)) throw new Error(`${path.relative(root, manifestPath) || manifestPath} does not exist; run the matching build step first`);
if (!dryRun && !endpoint) throw new Error("OPENCLAW_R2_S3_ENDPOINT or CLOUDFLARE_ACCOUNT_ID is required");
if (!dryRun && !accessKeyId) throw new Error("OPENCLAW_R2_ACCESS_KEY_ID or AWS_ACCESS_KEY_ID is required");
if (!dryRun && !secretAccessKey) throw new Error("OPENCLAW_R2_SECRET_ACCESS_KEY or AWS_SECRET_ACCESS_KEY is required");

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (!Array.isArray(manifest.entries)) throw new Error("dist/docs-r2-manifest.json must contain an entries array");
const remoteManifest = await getRemoteManifest();
const remoteEntries = new Map((remoteManifest?.entries || []).map((entry) => [entry.key, entry]));
const scopedEntries = filterEntriesByScope(manifest.entries, uploadScope);
if ((uploadScope === "page" || uploadScope === "locale") && scopedEntries.length === 0) {
  throw new Error(`R2_UPLOAD_SCOPE=${uploadScope} matched zero manifest entries`);
}
if (uploadScope === "locale" && !scopedEntries.some((entry) => isLocaleManifestEntry(entry, uploadLocale))) {
  throw new Error(`R2_UPLOAD_SCOPE=locale matched no entries for locale ${uploadLocale}`);
}
if (partialUpload && !dryRun && remoteManifest.status !== "hit" && process.env.R2_UPLOAD_ALLOW_PARTIAL_WITHOUT_REMOTE !== "1") {
  throw new Error("Partial R2 upload requires an existing remote manifest; run a full upload first or set R2_UPLOAD_ALLOW_PARTIAL_WITHOUT_REMOTE=1");
}
const localKeys = new Set(partialUpload ? remoteEntries.keys() : scopedEntries.map((entry) => entry.key));
for (const entry of scopedEntries) localKeys.add(entry.key);
localKeys.add(remoteManifestKey);
const plan = await createUploadPlan(scopedEntries, remoteEntries);
const changed = plan.changed;
const manifestDeletedKeys = partialUpload ? [] : Array.from(remoteEntries.keys()).filter((key) => !localKeys.has(key) && !protectedKeys.has(key));
const orphanedKeys = !partialUpload && deleteOrphans && deleteBucketOrphans && !dryRun
  ? (await listBucketKeys()).filter((key) => !localKeys.has(key) && !protectedKeys.has(key))
  : [];
const deleted = Array.from(new Set([...manifestDeletedKeys, ...orphanedKeys])).sort().map((key) => ({ key }));
const uploadManifest = writeUploadManifest(manifest, remoteManifest, scopedEntries);

console.log(formatRemoteManifestStatus(remoteManifest));
console.log(`r2 upload scope: ${uploadScope} (${scopedEntries.length}/${manifest.entries.length} manifest entries, partial=${partialUpload})`);
console.log(formatCacheStats(plan.stats));
console.log(
  `r2 upload plan: ${changed.length}/${scopedEntries.length} changed objects, ${deleted.length} deleted objects (${manifestDeletedKeys.length} from manifest, ${orphanedKeys.length} bucket-orphaned, fullRefresh=${fullRefresh}, putAll=${putAll}, dryRun=${dryRun}, bucketOrphanSweep=${deleteBucketOrphans}) for ${bucket}`,
);
await uploadEntries(changed);
await deleteEntries(deleted);
const manifestSha256 = sha256Hex(fs.readFileSync(uploadManifest.path));
await putObject({
  key: remoteManifestKey,
  file: uploadManifest.path,
  sha256: manifestSha256,
  contentType: "application/json; charset=utf-8",
  cacheControl: "private, max-age=0, no-store",
});
writeGithubSummary(plan.stats, deleted);
writeGithubOutput(plan.stats, changed, deleted);
console.log(`r2 upload ok: ${changed.length} changed objects, ${deleted.length} deleted objects plus ${remoteManifestKey}`);

function accountEndpoint() {
  const accountId = setting("CLOUDFLARE_ACCOUNT_ID") ?? setting("OPENCLAW_CLOUDFLARE_ACCOUNT_ID") ?? setting("OPENCLAW_R2_ACCOUNT_ID");
  return accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "";
}

function filterEntriesByScope(entries, scope) {
  switch (scope) {
    case "all":
      return entries;
    case "shell":
      return entries.filter((entry) => isShellScopedEntry(entry));
    case "locale":
      return entries.filter((entry) => isLocaleScopedEntry(entry, uploadLocale));
    case "page":
      return entries.filter((entry) => isPageScopedEntry(entry, uploadLocale, uploadPagePath));
  }
}

function isShellScopedEntry(entry) {
  const key = entry.key;
  if (key === "CNAME") return true;
  if (key.startsWith("assets/")) return true;
  if (key.startsWith("og/") || key === "og-card.png") return true;
  if (key.endsWith(".md")) return true;
  return entry.contentType === "text/html; charset=utf-8" || key.endsWith(".html");
}

function isLocaleScopedEntry(entry, locale) {
  const key = entry.key;
  // Locale page changes regenerate Pagefind's global shards. Uploading those
  // search objects keeps a successful locale publish discoverable without
  // falling back to a full-site page upload.
  if (key.startsWith("pagefind/")) return true;
  if (markdownTargetKeys(entry).some((target) => target.startsWith(`${locale}/`))) return true;
  return isLocaleManifestEntry(entry, locale);
}

function isLocaleManifestEntry(entry, locale) {
  const key = entry.key;
  return key === locale || key.startsWith(`${locale}/`);
}

function isPageScopedEntry(entry, locale, pagePath) {
  const keys = pageScopedKeys(locale, pagePath);
  return keys.has(entry.key) || markdownTargetKeys(entry).some((target) => keys.has(target));
}

function markdownTargetKeys(entry) {
  // A translation publish owns aliases targeting that page, including aliases
  // switching to or from English fallback and compatibility-prefixed aliases.
  return [entry, remoteEntries.get(entry.key)].map((value) =>
    markdownTarget(value).split(/[?#]/u)[0].replace(/^\//u, ""));
}

function pageScopedKeys(locale, pagePath) {
  const routeBase = pagePath === "index" ? locale : `${locale}/${pagePath}`;
  return new Set([
    routeBase,
    `${routeBase}/index.html`,
    pagePath === "index" ? `${locale}/index.md` : `${routeBase}.md`,
  ]);
}

function normalizeLocale(value) {
  if (uploadScope !== "page" && uploadScope !== "locale") return "";
  const locale = value.trim();
  if (!locale) throw new Error(`R2_UPLOAD_LOCALE is required for R2_UPLOAD_SCOPE=${uploadScope}`);
  if (locale === "en") throw new Error("R2_UPLOAD_LOCALE=en is not supported for translation-scoped uploads");
  if (!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/u.test(locale)) {
    throw new Error(`R2_UPLOAD_LOCALE must be a clean locale code, got ${locale}`);
  }
  if (reservedLocalePrefixes.has(locale)) {
    throw new Error(`R2_UPLOAD_LOCALE cannot use reserved docs asset prefix: ${locale}`);
  }
  return locale;
}

function normalizePagePath(value) {
  if (uploadScope !== "page") return "";
  const raw = value.trim();
  if (!raw) throw new Error("R2_UPLOAD_PAGE_PATH is required for R2_UPLOAD_SCOPE=page");
  if (raw.startsWith("/") || raw.includes("\\") || raw.includes("?") || raw.includes("#")) {
    throw new Error(`R2_UPLOAD_PAGE_PATH must be a clean relative docs route, got ${raw}`);
  }
  const withoutExtension = raw.replace(/\.(md|mdx)$/u, "");
  const normalized = path.posix.normalize(withoutExtension);
  if (normalized === "." || normalized.startsWith("../") || normalized.includes("/../")) {
    throw new Error(`R2_UPLOAD_PAGE_PATH must stay inside the locale docs tree, got ${raw}`);
  }
  const pagePath = normalized.replace(/\/index$/u, "") || "index";
  if (pagePath.split("/").some((segment) => !segment || segment === "." || segment === "..")) {
    throw new Error(`R2_UPLOAD_PAGE_PATH contains an invalid segment: ${raw}`);
  }
  return pagePath;
}

function writeUploadManifest(localManifest, currentRemoteManifest, entries) {
  if (!partialUpload) return { path: manifestPath };

  const merged = new Map((currentRemoteManifest?.entries || []).map((entry) => [entry.key, entry]));
  for (const entry of entries) merged.set(entry.key, entry);
  merged.set(remoteManifestKey, {
    cacheControl: "private, max-age=0, no-store",
    contentType: "application/json; charset=utf-8",
    key: remoteManifestKey,
    sourceKey: remoteManifestKey,
  });
  const mergedEntries = Array.from(merged.values())
    .filter((entry) => entry.key !== remoteManifestKey)
    .sort((a, b) => a.key.localeCompare(b.key));
  const mergedManifest = {
    ...localManifest,
    generatedAt: currentRemoteManifest?.generatedAt ?? localManifest.generatedAt,
    entries: mergedEntries,
    objectCount: mergedEntries.length,
  };
  const outputPath = path.join(root, "dist", `docs-r2-manifest.${uploadScope}.merged.json`);
  fs.writeFileSync(outputPath, `${JSON.stringify(mergedManifest, null, 2)}\n`, "utf8");
  return { path: outputPath };
}

async function getRemoteManifest() {
  if (remoteManifestPath) {
    const file = path.isAbsolute(remoteManifestPath) ? remoteManifestPath : path.join(root, remoteManifestPath);
    return remoteManifestHit(JSON.parse(fs.readFileSync(file, "utf8")), "file");
  }
  if (dryRun) return { entries: [], source: "dry-run", status: "missing" };
  const response = await signedFetchWithRetry("GET", remoteManifestKey);
  if (response.status === 404) return { entries: [], source: "r2", status: "missing" };
  if (!response.ok) throw new Error(`GET manifest failed: ${response.status} ${await response.text()}`);
  const text = await response.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error(`GET manifest returned invalid JSON; refusing to reupload the full docs tree: ${error.message}`);
  }
  return remoteManifestHit(parsed, "r2");
}

function remoteManifestHit(parsed, source) {
  if (!Array.isArray(parsed?.entries)) {
    throw new Error("remote manifest must contain an entries array; refusing to reupload the full docs tree");
  }
  return {
    ...parsed,
    manifestSource: source,
    status: "hit",
  };
}

async function createUploadPlan(entries, remoteEntriesByKey) {
  if (putAll) return planFromManifest(entries, remoteEntriesByKey, "forced_put");
  if (fullRefresh && !dryRun) return await planWithRemoteHeads(entries, remoteEntriesByKey);
  return planFromManifest(entries, remoteEntriesByKey);
}

function planFromManifest(entries, remoteEntriesByKey, forcedReason) {
  const changed = [];
  const stats = createStats(entries.length);
  for (const entry of entries) {
    const reason = forcedReason || diffManifestEntry(remoteEntriesByKey.get(entry.key), entry);
    if (reason) {
      changed.push(entry);
      recordMiss(stats, reason);
    } else {
      recordHit(stats, "manifest");
    }
  }
  return { changed, stats };
}

async function planWithRemoteHeads(entries, remoteEntriesByKey) {
  const results = new Array(entries.length);
  let next = 0;
  let done = 0;
  const workers = Array.from({ length: Math.min(refreshConcurrency, entries.length) }, async () => {
    while (next < entries.length) {
      const index = next++;
      const entry = entries[index];
      const remote = remoteEntriesByKey.get(entry.key);
      results[index] = await planEntryWithRemoteHead(entry, remote);
      done++;
      if (done % 1000 === 0 || done === entries.length) console.log(`r2 full refresh scan: ${done}/${entries.length}`);
    }
  });
  await Promise.all(workers);

  const stats = createStats(entries.length);
  const changed = [];
  for (const result of results) {
    if (result.reason) {
      changed.push(result.entry);
      recordMiss(stats, result.reason);
    } else {
      recordHit(stats, result.hitSource);
    }
  }
  return { changed, stats };
}

async function planEntryWithRemoteHead(entry, remote) {
  try {
    const head = await headObject(entry);
    const reason = diffHeadEntry(head, remote, entry);
    return { entry, hitSource: reason ? "" : head.source, reason };
  } catch (error) {
    const manifestReason = diffManifestEntry(remote, entry);
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`r2 full refresh warning: HEAD failed for ${entry.key}; falling back to manifest comparison: ${message}`);
    return {
      entry,
      hitSource: manifestReason ? "" : "manifest_after_head_error",
      reason: manifestReason ? `${manifestReason}_after_head_error` : "",
    };
  }
}

function diffManifestEntry(remote, entry) {
  if (!remote) return "missing";
  if (remote.sha256 !== entry.sha256) return "sha256";
  if (remote.contentType !== entry.contentType) return "content_type";
  if (remote.cacheControl !== entry.cacheControl) return "cache_control";
  if (markdownTarget(remote) !== markdownTarget(entry)) return "markdown_target";
  return "";
}

function markdownTarget(entry) {
  return entry?.customMetadata?.["openclaw-markdown-target"] ?? "";
}

function diffHeadEntry(head, remote, entry) {
  if (head.status === "missing") return "missing";
  if (head.status !== "ok") return head.status;
  if (head.size !== undefined && head.size !== entry.size) return "size";
  if (head.contentType && head.contentType !== entry.contentType) return "content_type";
  if (head.cacheControl && head.cacheControl !== entry.cacheControl) return "cache_control";
  if (head.markdownTarget !== markdownTarget(entry)) return "markdown_target";
  if (head.sha256 && head.sha256 !== entry.sha256) return "sha256";
  if (head.md5 && entry.md5 && head.md5 !== entry.md5) return "md5";
  if (head.etagMd5 && entry.md5) return head.etagMd5 === entry.md5 ? "" : "etag";
  return diffManifestEntry(remote, entry) || "";
}

async function headObject(entry) {
  const response = await signedFetchWithRetry("HEAD", entry.key);
  if (response.status === 404) return { source: "head", status: "missing" };
  if (!response.ok) throw new Error(`R2 HEAD failed for ${entry.key}: ${response.status} ${await response.text()}`);
  return {
    cacheControl: response.headers.get("cache-control") || "",
    contentType: response.headers.get("content-type") || "",
    etagMd5: md5FromEtag(response.headers.get("etag") || ""),
    md5: response.headers.get("x-amz-meta-openclaw-md5") || "",
    markdownTarget: response.headers.get("x-amz-meta-openclaw-markdown-target") || "",
    sha256: response.headers.get("x-amz-meta-openclaw-sha256") || "",
    size: numberHeader(response.headers.get("content-length")),
    source: "head",
    status: "ok",
  };
}

function createStats(total) {
  return {
    hitSources: new Map(),
    hits: 0,
    missReasons: new Map(),
    misses: 0,
    total,
  };
}

function recordHit(stats, source) {
  stats.hits++;
  increment(stats.hitSources, source || "manifest");
}

function recordMiss(stats, reason) {
  stats.misses++;
  increment(stats.missReasons, reason || "changed");
}

function increment(map, key) {
  map.set(key, (map.get(key) || 0) + 1);
}

function formatRemoteManifestStatus(remoteManifest) {
  const count = Array.isArray(remoteManifest.entries) ? remoteManifest.entries.length : 0;
  return `r2 remote manifest: ${remoteManifest.status || "unknown"} from ${remoteManifest.manifestSource || remoteManifest.source || "unknown"} (${count} entries)`;
}

function formatCacheStats(stats) {
  return [
    `r2 object cache: ${stats.hits}/${stats.total} hits, ${stats.misses} misses`,
    `hit sources: ${formatCounts(stats.hitSources)}`,
    `miss reasons: ${formatCounts(stats.missReasons)}`,
  ].join("; ");
}

function formatCounts(map) {
  if (!map.size) return "none";
  return Array.from(map.entries())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join(", ");
}

function writeGithubSummary(stats, deleted) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const lines = [
    "### R2 object cache",
    "",
    "| Metric | Count |",
    "| --- | ---: |",
    `| Hits | ${stats.hits} |`,
    `| Misses | ${stats.misses} |`,
    `| Deleted | ${deleted.length} |`,
    "",
    `Hit sources: ${formatCounts(stats.hitSources)}`,
    "",
    `Miss reasons: ${formatCounts(stats.missReasons)}`,
    "",
  ];
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
}

function writeGithubOutput(stats, changed, deleted) {
  if (!process.env.GITHUB_OUTPUT) return;
  const lines = [
    `changed=${changed.length}`,
    `deleted=${deleted.length}`,
    `hits=${stats.hits}`,
    `misses=${stats.misses}`,
    `total=${stats.total}`,
  ];
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
}

async function listBucketKeys() {
  const keys = [];
  let continuationToken;
  do {
    const query = {
      "encoding-type": "url",
      "list-type": "2",
      "max-keys": "1000",
    };
    if (continuationToken) query["continuation-token"] = continuationToken;
    const response = await signedFetchWithRetry("GET", "", undefined, {}, query);
    if (!response.ok) throw new Error(`R2 list failed: ${response.status} ${await response.text()}`);
    const xml = await response.text();
    keys.push(...extractXmlValues(xml, "Key").map(decodeS3ListKey));
    continuationToken = extractXmlValue(xml, "NextContinuationToken");
    const isTruncated = extractXmlValue(xml, "IsTruncated") === "true";
    if (isTruncated && !continuationToken) throw new Error("R2 list was truncated without a continuation token");
  } while (continuationToken);
  return keys;
}

async function uploadEntries(entries) {
  const isHtml = (entry) => String(entry.contentType ?? "").split(";")[0].trim().toLowerCase() === "text/html";
  // Publish prerequisites before HTML exposes their new versioned URLs.
  const phases = [entries.filter((entry) => !isHtml(entry)), entries.filter(isHtml)];
  let done = 0;
  for (const phase of phases) {
    let next = 0;
    const workers = Array.from({ length: Math.min(concurrency, phase.length) }, async () => {
      while (next < phase.length) {
        const entry = phase[next++];
        await putObject(entry);
        done++;
        if (done % 500 === 0 || done === entries.length) console.log(`r2 upload progress: ${done}/${entries.length}`);
      }
    });
    await Promise.all(workers);
  }
}

async function deleteEntries(entries) {
  let next = 0;
  let done = 0;
  const workers = Array.from({ length: Math.min(concurrency, entries.length) }, async () => {
    while (next < entries.length) {
      const entry = entries[next++];
      await deleteObject(entry);
      done++;
      if (done % 500 === 0 || done === entries.length) console.log(`r2 delete progress: ${done}/${entries.length}`);
    }
  });
  await Promise.all(workers);
}

async function putObject(entry) {
  const file = path.isAbsolute(entry.file) ? entry.file : path.join(root, entry.file);
  const body = fs.readFileSync(file);
  if (dryRun) {
    console.log(`r2 dry-run put: ${entry.key}`);
    return;
  }
  const response = await signedFetchWithRetry("PUT", entry.key, body, {
    "cache-control": entry.cacheControl,
    "content-length": String(body.length),
    "content-type": entry.contentType,
    "x-amz-meta-openclaw-md5": entry.md5 || md5Hex(body),
    "x-amz-meta-openclaw-sha256": entry.sha256 || sha256Hex(body),
    ...(markdownTarget(entry) ? { "x-amz-meta-openclaw-markdown-target": markdownTarget(entry) } : {}),
    "x-amz-content-sha256": entry.sha256 || sha256Hex(body),
  });
  if (!response.ok) throw new Error(`R2 upload failed for ${entry.key}: ${response.status} ${await response.text()}`);
}

async function deleteObject(entry) {
  if (dryRun) {
    console.log(`r2 dry-run delete: ${entry.key}`);
    return;
  }
  const response = await signedFetchWithRetry("DELETE", entry.key);
  if (response.status === 404) return;
  if (!response.ok) throw new Error(`R2 delete failed for ${entry.key}: ${response.status} ${await response.text()}`);
}

async function signedFetchWithRetry(method, key, body, headers = {}, query = {}, options = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retryAttempts; attempt++) {
    try {
      const response = await signedFetch(method, key, body, headers, query, options);
      if (!isRetryableStatus(response.status) || attempt === retryAttempts) return response;
      lastError = new Error(`HTTP ${response.status}`);
      await response.arrayBuffer().catch(() => {});
    } catch (error) {
      lastError = error;
      if (attempt === retryAttempts) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, retryDelay(attempt)));
  }
  throw lastError;
}

async function signedFetch(method, key, body, headers = {}, query = {}, options = {}) {
  const encodedKey = key ? `/${encodeS3Key(key)}` : "";
  const url = new URL(`${endpoint.replace(/\/$/, "")}/${bucket}${encodedKey}`);
  const canonicalQuery = canonicalQueryString(query);
  if (canonicalQuery) url.search = canonicalQuery;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const normalizedHeaders = {
    host: url.host,
    "x-amz-content-sha256": headers["x-amz-content-sha256"] || "UNSIGNED-PAYLOAD",
    "x-amz-date": amzDate,
    ...Object.fromEntries(Object.entries(headers).map(([name, value]) => [name.toLowerCase(), String(value)])),
  };
  if (sessionToken) normalizedHeaders["x-amz-security-token"] = sessionToken;
  const signedHeaders = Object.keys(normalizedHeaders).sort();
  const canonicalHeaders = signedHeaders.map((name) => `${name}:${normalizeHeader(normalizedHeaders[name])}\n`).join("");
  const canonicalRequest = [
    method,
    url.pathname,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders.join(";"),
    normalizedHeaders["x-amz-content-sha256"],
  ].join("\n");
  const scope = `${date}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${secretAccessKey}`, date), region), service), "aws4_request");
  const signature = hmac(signingKey, stringToSign, "hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders.join(";")}, Signature=${signature}`;

  return fetch(url, {
    body,
    headers: { ...normalizedHeaders, authorization },
    method,
    signal: resolveFetchSignal(options.signal),
  });
}

function resolveFetchSignal(callerSignal) {
  const timeoutSignal = AbortSignal.timeout(fetchTimeoutMs);
  if (!callerSignal) return timeoutSignal;
  return typeof AbortSignal.any === "function"
    ? AbortSignal.any([callerSignal, timeoutSignal])
    : callerSignal;
}

function isRetryableStatus(status) {
  return status === 408 || status === 409 || status === 425 || status === 429 || status >= 500;
}

function retryDelay(attempt) {
  return Math.min(10_000, 500 * 2 ** attempt) + Math.floor(Math.random() * 250);
}

function encodeS3Key(key) {
  return key.split("/").map((segment) => encodeURIComponent(segment)).join("/");
}

function canonicalQueryString(query) {
  return Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([name, value]) => [awsEncodeURIComponent(name), awsEncodeURIComponent(String(value))])
    .sort(([leftName, leftValue], [rightName, rightValue]) => leftName.localeCompare(rightName) || leftValue.localeCompare(rightValue))
    .map(([name, value]) => `${name}=${value}`)
    .join("&");
}

function awsEncodeURIComponent(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

function extractXmlValue(xml, name) {
  return extractXmlValues(xml, name)[0] || "";
}

function extractXmlValues(xml, name) {
  return Array.from(xml.matchAll(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "g")), (match) => decodeXml(match[1]));
}

function decodeS3ListKey(value) {
  return decodeURIComponent(value);
}

function decodeXml(value) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function hmac(key, value, encoding) {
  return crypto.createHmac("sha256", key).update(value).digest(encoding);
}

function normalizeHeader(value) {
  return String(value).trim().replace(/\s+/g, " ");
}

function numberHeader(value) {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function md5FromEtag(value) {
  const etag = value.trim().replace(/^"|"$/g, "");
  return /^[a-f0-9]{32}$/i.test(etag) ? etag.toLowerCase() : "";
}

function md5Hex(value) {
  return crypto.createHash("md5").update(value).digest("hex");
}

function sha256Hex(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function resolvePath(value) {
  return path.isAbsolute(value) ? value : path.join(root, value);
}
