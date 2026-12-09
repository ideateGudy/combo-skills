#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, resolveHarness } from "./lib.mjs";
import { readSectionPlans, setSectionPlanStatus } from "./section-plan.mjs";
import { collectSectionEvidence, normalizeEvidencePaths } from "./section-evidence.mjs";

const USAGE = `Update a planned section's build and verification state

  node scripts/section.mjs --section <name> --status building|verifying|done [--evidence <summary>] [--check <name>=passed]... [--path <relative-path>]... [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}]`;
const values = new Map();
const checks = [];
const paths = [];
const fail = (message) => { console.error(`error: ${message}`); process.exit(1); };
for (let index = 2; index < process.argv.length; index++) {
  const arg = process.argv[index];
  if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
  if (arg === "--check") { checks.push(process.argv[++index] || ""); continue; }
  if (arg === "--path") { paths.push(process.argv[++index] || ""); continue; }
  if (["--section", "--status", "--evidence", "--target", "--agent"].includes(arg)) values.set(arg, process.argv[++index] || "");
  else { console.error(`error: unknown argument ${arg}\n\n${USAGE}`); process.exit(1); }
}

const section = values.get("--section")?.trim();
const status = values.get("--status")?.trim();
const evidence = values.get("--evidence")?.trim() || "";
const target = path.resolve(values.get("--target") || process.cwd());
let evidencePaths = [];
try { if (paths.length) evidencePaths = normalizeEvidencePaths(paths, target); }
catch (error) { fail(error.message); }
const harness = resolveHarness(values.get("--agent") || "antigravity");
if (!harness) fail(`--agent must be one of ${Object.keys(HARNESSES).join(", ")}`);
if (!section || /[|\r\n]/.test(section)) fail("--section must be non-empty and cannot contain a pipe or newline");
if (!["building", "verifying", "done"].includes(status)) fail("--status must be building, verifying, or done");
if (evidence.length > 500 || /[|\u0000-\u001f\u007f]/.test(evidence)) fail("--evidence must be under 500 characters and cannot contain control characters or a pipe");
if (status === "done" && !evidence) fail("--status done requires --evidence describing the verification performed");
if (status === "done" && !evidencePaths.length) fail("--status done requires one or more --path scopes; use --path . for whole-project verification");
if (status === "done" && evidencePaths.some((scope) => !fs.existsSync(path.resolve(target, scope)))) fail("every --path scope must exist inside the target project when verification is recorded");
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
const verification = status === "done" ? collectSectionEvidence({ target, agentDir, summary: evidence, checks: checkResults, paths: evidencePaths }) : {};
fs.writeFileSync(activePath, setSectionPlanStatus(text, section, status, verification));
console.log(`Section "${section}" is now ${status}${status === "done" ? ` (verified: ${verification.verifiedAt}; revision: ${verification.revision || "unavailable"})` : ""}.`);
