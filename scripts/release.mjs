#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, resolveHarness } from "./lib.mjs";
import { collectReleaseProvenance, runReleaseChecks } from "./release-runner.mjs";

const USAGE = `combo-skills release checks

  node scripts/release.mjs [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}] [--environment local|staging|production]
    [--include-deployments] [--include-rollbacks] [--evidence <check-id>=<reference>] [--json] [--dry-run]`;
let target = process.cwd();
let agent = "antigravity";
let json = false;
let dryRun = false;
let environment = "local";
let includeDeployments = false;
let includeRollbacks = false;
const evidence = new Map();
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--target") target = path.resolve(argv[++i] || ".");
  else if (arg === "--agent") agent = (argv[++i] || "antigravity").toLowerCase();
  else if (arg === "--environment") environment = (argv[++i] || "").toLowerCase();
  else if (arg === "--include-deployments") includeDeployments = true;
  else if (arg === "--include-rollbacks") includeRollbacks = true;
  else if (arg === "--evidence") {
    const value = argv[++i] || "";
    const separator = value.indexOf("=");
    if (separator < 1) { console.error("error: --evidence must be <check-id>=<reference>"); process.exit(1); }
    const checkId = value.slice(0, separator);
    if (evidence.has(checkId)) { console.error(`error: duplicate evidence for ${checkId}`); process.exit(1); }
    evidence.set(checkId, value.slice(separator + 1));
  }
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
let profileBytes;
try {
  profileBytes = fs.readFileSync(configPath);
  profile = JSON.parse(profileBytes.toString("utf8"));
}
catch (error) {
  const message = `cannot read ${path.relative(target, configPath)}: ${error.message}`;
  if (json) console.log(JSON.stringify({ version: 1, status: "invalid_profile", error: message }));
  else console.error(`error: ${message}`);
  process.exit(2);
}
let report;
try {
  const provenance = collectReleaseProvenance({ target, agentDir, profileBytes });
  report = runReleaseChecks(profile, { target, dryRun, environment, includeDeployments, includeRollbacks, evidence, provenance, showOutput: !json });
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
  for (const check of report.checks) {
    const detail = check.error || check.reason;
    console.log(`${check.status.padEnd(16)} ${check.id}${detail ? `: ${detail}` : ""}`);
  }
  console.log(`Release report: ${report.status}${dryRun ? " (dry run; no report file written)" : ` (${path.relative(target, path.join(agentDir, "RELEASE_REPORT.json"))})`}`);
}
process.exit(["failed", "blocked"].includes(report.status) ? 1 : 0);
