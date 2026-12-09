#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, resolveHarness } from "./lib.mjs";
import { runReleaseChecks } from "./release-runner.mjs";

const USAGE = `combo-skills release checks

  node scripts/release.mjs [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}] [--json] [--dry-run]`;
let target = process.cwd();
let agent = "antigravity";
let json = false;
let dryRun = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--target") target = path.resolve(argv[++i] || ".");
  else if (arg === "--agent") agent = (argv[++i] || "antigravity").toLowerCase();
  else if (arg === "--json") json = true;
  else if (arg === "--dry-run") dryRun = true;
  else if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
  else { console.error(`error: unknown argument ${arg}\n\n${USAGE}`); process.exit(1); }
}

const harness = resolveHarness(agent);
if (!harness) { console.error(`error: --agent must be one of ${Object.keys(HARNESSES).join(", ")}`); process.exit(1); }
const agentDir = path.join(target, harness.dir);
const configPath = path.join(agentDir, "RELEASE_CHECKS.json");
let profile;
try { profile = JSON.parse(fs.readFileSync(configPath, "utf8")); }
catch (error) {
  const message = `cannot read ${path.relative(target, configPath)}: ${error.message}`;
  if (json) console.log(JSON.stringify({ version: 1, status: "invalid_profile", error: message }));
  else console.error(`error: ${message}`);
  process.exit(2);
}

let report;
try {
  report = runReleaseChecks(profile, { target, dryRun, showOutput: !json });
} catch (error) {
  if (json) console.log(JSON.stringify({ version: 1, status: "invalid_profile", error: error.message }));
  else console.error(`error: ${error.message}`);
  process.exit(2);
}

if (!dryRun) {
  fs.mkdirSync(agentDir, { recursive: true });
  fs.writeFileSync(path.join(agentDir, "RELEASE_REPORT.json"), `${JSON.stringify(report, null, 2)}\n`);
}
if (json) console.log(JSON.stringify(report, null, 2));
else {
  for (const check of report.checks) console.log(`${check.status.padEnd(16)} ${check.id}${check.error ? `: ${check.error}` : ""}`);
  console.log(`Release report: ${report.status}${dryRun ? " (dry run; no report file written)" : ` (${path.relative(target, path.join(agentDir, "RELEASE_REPORT.json"))})`}`);
}
process.exit(["failed"].includes(report.status) ? 1 : 0);
