#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, resolveHarness } from "./lib.mjs";
import { readSectionPlans, setSectionPlanStatus } from "./section-plan.mjs";
import { collectSectionEvidence } from "./section-evidence.mjs";

const USAGE = `Update a planned section's build and verification state

  node scripts/section.mjs --section <name> --status building|verifying|done [--evidence <summary>] [--check <name>=passed]... [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}]`;
const values = new Map();
const checks = [];
for (let index = 2; index < process.argv.length; index++) {
  const arg = process.argv[index];
  if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
  if (arg === "--check") { checks.push(process.argv[++index] || ""); continue; }
  if (["--section", "--status", "--evidence", "--target", "--agent"].includes(arg)) values.set(arg, process.argv[++index] || "");
  else { console.error(`error: unknown argument ${arg}\n\n${USAGE}`); process.exit(1); }
}

const section = values.get("--section")?.trim();
const status = values.get("--status")?.trim();
const evidence = values.get("--evidence")?.trim() || "";
const target = path.resolve(values.get("--target") || process.cwd());
const harness = resolveHarness(values.get("--agent") || "antigravity");
const fail = (message) => { console.error(`error: ${message}`); process.exit(1); };
if (!harness) fail(`--agent must be one of ${Object.keys(HARNESSES).join(", ")}`);
if (!section || /[|\r\n]/.test(section)) fail("--section must be non-empty and cannot contain a pipe or newline");
if (!["building", "verifying", "done"].includes(status)) fail("--status must be building, verifying, or done");
if (evidence.length > 500 || /[|\u0000-\u001f\u007f]/.test(evidence)) fail("--evidence must be under 500 characters and cannot contain control characters or a pipe");
if (status === "done" && !evidence) fail("--status done requires --evidence describing the verification performed");
const checkResults = checks.map((value) => {
  const separator = value.indexOf("=");
  if (separator < 1) fail("--check must be <name>=passed");
  const name = value.slice(0, separator).trim();
  const outcome = value.slice(separator + 1).trim().toLowerCase();
  if (!/^[a-zA-Z0-9_.:-]+$/.test(name) || !["passed", "failed", "skipped"].includes(outcome)) fail("--check names must use letters, digits, . _ : - and outcomes must be passed, failed, or skipped");
  return { name, outcome };
});
if (new Set(checkResults.map((check) => check.name)).size !== checkResults.length) fail("--check names must be unique");
if (status === "done" && (!checkResults.length || checkResults.some((check) => check.outcome !== "passed"))) fail("--status done requires at least one named check, and every recorded check must have passed");

const agentDir = path.join(target, harness.dir);
const activePath = path.join(agentDir, "ACTIVE_SKILLS.md");
if (!fs.existsSync(activePath)) fail(`missing ${path.relative(target, activePath)}`);
const text = fs.readFileSync(activePath, "utf8");
const plan = readSectionPlans(text).find((entry) => entry.section === section);
if (!plan) fail(`section "${section}" has no plan; record it with scripts/plan.mjs first`);
const allowed = {
  building: ["installed", "building", "done"],
  verifying: ["building", "verifying"],
  done: ["verifying", "done"],
};
if (!allowed[status].includes(plan.status)) fail(`cannot move section "${section}" from ${plan.status} to ${status}; expected ${allowed[status].join(" or ")}`);
const verification = status === "done" ? collectSectionEvidence({ target, agentDir, summary: evidence, checks: checkResults }) : {};
fs.writeFileSync(activePath, setSectionPlanStatus(text, section, status, verification));
console.log(`Section "${section}" is now ${status}${status === "done" ? ` (verified: ${verification.verifiedAt}; revision: ${verification.revision || "unavailable"})` : ""}.`);
