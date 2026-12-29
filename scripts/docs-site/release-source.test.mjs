import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fixture, write } from "./test-helpers/redirect-fixture.mjs";

const version = "2099.9.8";
const releaseLink = /<a href="([^"]+)">v2099\.9\.8 version<\/a>/;

// Serve github.com/openclaw/openclaw from a local repository through Git's own URL rewriting.
function upstream(t, { tag = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-release-upstream-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com",
    "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", ...args], { stdio: "pipe" });
  git("init", "--quiet");
  write(dir, "docs/guide.md", "# Guide\n");
  write(dir, "docs/clawhub/cli.md", "# ClawHub\n");
  git("add", ".");
  git("commit", "--quiet", "-m", "release");
  if (tag) git("tag", "-a", `v${version}`, "-m", "release");
  return gitUrl(dir);
}

const gitUrl = (target) => ({
  DOCS_SITE_RELEASE_LINKS: "1", HOME: os.tmpdir(), GIT_CONFIG_COUNT: "1",
  GIT_CONFIG_KEY_0: `url.${target}.insteadOf`, GIT_CONFIG_VALUE_0: "https://github.com/openclaw/openclaw",
});

function site(t, noteVersion = version) {
  const f = fixture(t, [], {
    "guide.md": "# Guide\n",
    "added-later.md": "# Added later\n",
    "clawhub/cli.md": "# ClawHub\n",
    "fr/guide.md": "---\nx-i18n:\n  source_path: guide.md\n---\n# Guide\n",
    [`releases/${noteVersion}.md`]: `# v${noteVersion}\n`,
  });
  write(f.root, "no-network.mjs", `
    globalThis.fetch = (url) => {
      if (process.env.DOCS_SITE_RELEASE_LINKS !== "1" ||
          url !== "https://api.github.com/repos/openclaw/openclaw/releases/latest") {
        throw new Error("Unexpected outbound fetch: " + url);
      }
      return Response.json({ tag_name: "v${version}" });
    };
  `);
  return { ...f, link: (route) => fs.readFileSync(path.join(f.root, "dist/docs-site", route, "index.html"), "utf8").match(releaseLink)?.[1] };
}

test("notes behind: eligible pages link to the newer published release", (t) => {
  const f = site(t, "2099.9.7");
  const built = f.build(upstream(t));
  assert.equal(built.status, 0, built.stderr);
  const expected = `https://github.com/openclaw/openclaw/blob/v${version}/docs/guide.md`;
  assert.equal(f.link("guide"), expected);
  assert.equal(f.link("fr/guide"), expected);
  assert.equal(f.link("added-later"), undefined);
  assert.equal(f.link("clawhub/cli"), undefined);
});

test("notes ahead: pages still link to the published stable tag", (t) => {
  const f = site(t, "2099.9.9");
  const built = f.build(upstream(t));
  assert.equal(built.status, 0, built.stderr);
  assert.equal(f.link("guide"), `https://github.com/openclaw/openclaw/blob/v${version}/docs/guide.md`);
});

test("a missing published tag stops the build", (t) => {
  const f = site(t);
  assert.notEqual(f.build(upstream(t, { tag: false })).status, 0);
});

test("an unreadable source repository stops publishing but not local builds", (t) => {
  const f = site(t);
  const unreachable = gitUrl(path.join(os.tmpdir(), "openclaw-missing-upstream"));
  assert.notEqual(f.build(unreachable).status, 0);
  const local = f.build({ ...unreachable, DOCS_SITE_RELEASE_LINKS: "" });
  assert.equal(local.status, 0, local.stderr);
  assert.equal(f.link("guide"), undefined);
});
