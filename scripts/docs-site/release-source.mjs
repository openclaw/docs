import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { editSourceTargetForPage, encodePath } from "./edit-source.mjs";

// List docs/ at the release tag. Release notes can sync before the tag is
// pushed; until then there is nothing to link to. Fetch failures throw.
export function readReleaseSource(repository, version) {
  const tag = `v${version}`;
  const url = `https://github.com/${repository}`;
  if (!git(["ls-remote", "--tags", url, `refs/tags/${tag}`]).trim()) return null;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-release-source-"));
  try {
    git(["init", "--quiet", "--bare", dir]);
    git(["-C", dir, "fetch", "--quiet", "--depth=1", "--filter=blob:none", url, `refs/tags/${tag}`]);
    const files = git(["-C", dir, "ls-tree", "-r", "-z", "--name-only", "FETCH_HEAD", "docs/"]);
    return { version, repository, paths: new Set(files.split("\0").filter(Boolean)) };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function git(args, attempts = 3) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return execFileSync("git", args, {
        encoding: "utf8", timeout: 30_000, maxBuffer: 16 * 1024 * 1024,
        env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
      });
    } catch (error) {
      if (attempt >= attempts) throw error;
    }
  }
}

export function releaseSourceUrlForPage(page, sourceMetadata, releaseSource) {
  const target = editSourceTargetForPage(page, sourceMetadata);
  if (target?.repository !== releaseSource?.repository || !releaseSource?.paths.has(target.path)) return "";
  return `https://github.com/${target.repository}/blob/v${releaseSource.version}/${encodePath(target.path)}`;
}
