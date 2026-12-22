import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { fixture, run } from "./test-helpers/redirect-fixture.mjs";

test("help exits before rendering, opening browsers, or starting an upload", (t) => {
  const f = fixture(t);
  for (const name of [
    "added-routes", "build", "community-invite-visual", "head-drift", "llms-full", "locale-parity-visual",
    "pagefind-build", "pagefind-normalize", "r2-prepare", "r2-upload", "search-index", "smoke",
    "source-index", "visual-smoke",
  ]) {
    const result = run(f.root, name + ".mjs", {}, [], { args: ["--help"], timeout: 5000 });
    assert.equal(result.status, 0, name + ": " + result.stderr);
    assert.match(result.stdout, /^Usage:/);
  }
  for (const task of ["test", "docs:build", "docs:build:r2", "docs:build:r2:shell", "docs:check"]) {
    const result = run(f.root, "pipeline.mjs", {}, [], { args: [task, "--help"] });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^Usage: npm run /);
  }
});

test("MDX checks and repairs reject missing scopes before touching translation files", () => {
  for (const name of ["check_mdx_protected_attributes", "repair_mdx_protected_attributes", "repair_mdx_syntax"]) {
    const script = fileURLToPath(new URL(`../../.github/scripts/i18n/${name}.mjs`, import.meta.url));
    const invoke = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", env: { PATH: process.env.PATH } });
    const help = invoke("--help");
    assert.equal(help.status, 0, help.stderr);
    assert.match(help.stdout, /^Usage:/);
    const extra = name.startsWith("check") ? "--json-out" : "--module-root";
    for (const flag of ["--workspace", "--locale", "--manifest", extra]) {
      for (const args of [[], [""], [" \t"]]) {
        const result = invoke(flag, ...args);
        assert.notEqual(result.status, 0);
        assert.ok(result.stderr.includes(flag), result.stderr);
      }
    }
  }
});
