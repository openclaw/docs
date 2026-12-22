#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const build = ["build", "search-index", "source-index", "pagefind-build", "pagefind-normalize"];
const pipelines = new Map([
  ["test", ["test"]],
  ["docs:build", build],
  ["docs:build:r2", [...build, "r2-prepare"]],
  ["docs:build:r2:shell", ["build", "r2-prepare"]],
  ["docs:check", [...build, "smoke", "visual-smoke", "check-llms"]],
]);

const [task, ...args] = process.argv.slice(2);
const stages = pipelines.get(task);
if (args.includes("--help") || task === "--help") {
  console.log(stages ? `Usage: npm run ${task}\nSteps: ${stages.join(", ")}` : `Usage: pipeline.mjs <${[...pipelines.keys()].join("|")}>`);
  process.exit(0);
}
if (!stages || (task !== "test" && args.length)) {
  console.error("Expected a docs pipeline without arguments. For a scoped preview use npm run docs:build:preview -- --page ROUTE.");
  process.exit(1);
}

for (const stage of stages) {
  const argv = stage === "test"
    ? ["--test", ...args, "scripts/*.test.mjs", "scripts/docs-site/*.test.mjs", "workers/*.test.mjs"]
    : stage === "check-llms" ? ["--check", "scripts/docs-site/llms-full.mjs"] : [`scripts/docs-site/${stage}.mjs`];
  const result = spawnSync(process.execPath, argv, {
    stdio: "inherit",
    env: task === "docs:build:r2:shell" && stage === "build"
      ? { ...process.env, DOCS_SITE_ARTIFACT_MODE: "shell" } : process.env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
