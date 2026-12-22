import path from "node:path";

export function checkUsage(description, options = "") {
  const args = process.argv.slice(2);
  const usage = `Usage: ${path.basename(process.argv[1])}${options ? " " + options : ""}\n${description}`;
  if (args.includes("--help") || args.includes("-h")) {
    console.log(usage);
    process.exit(0);
  }
  if (!options && args.length) {
    console.error(usage);
    process.exit(1);
  }
}

export function setting(name, fallback) {
  const value = process.env[name];
  if (value === undefined) return fallback;
  if (!value.trim()) throw new Error(`${name} requires a non-empty value`);
  return value;
}
