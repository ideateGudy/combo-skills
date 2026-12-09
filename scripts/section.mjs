#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, resolveHarness } from "./lib.mjs";
import { readSectionPlans, setSectionPlanStatus } from "./section-plan.mjs";
import { collectSectionEvidence, findChangedSourceOutsideScopes, normalizeEvidencePaths, sectionCheckFingerprint } from "./section-evidence.mjs";
import { runReleaseChecks } from "./release-runner.mjs";

const USAGE = `Update a planned section's build and verification state

  node scripts/section.mjs --section <name> --status building|verifying|done [--evidence <summary>] [--check <configured-id>]... [--path <relative-path>]... [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}]`;
const values = new Map();
const checkIds = [];
const paths = [];
const fail = (message) => { console.error(`error: ${message}`); process.exit(1); };
for (let index = 2; index < process.argv.length; index++) {
  const arg = process.argv[index];
  if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
  if (arg === "--check") { checkIds.push((process.argv[++index] || "").trim()); continue; }
  if (arg === "--path") { paths.push(process.argv[++index] || ""); continue; }
  if (["--section", "--status", "--evidence", "--target", "--agent"].includes(arg)) values.set(arg, process.argv[++index] || "");
  else { console.error(`error: unknown argument ${arg}\n\n${USAGE}`); process.exit(1); }
}

const section = values.get("--section")?.trim();
const status = values.get("--status")?.trim();
const evidence = values.get("--evidence")?.trim() || "";
const target = path.resolve(values.get("--target") || process.cwd());
const harness = resolveHarness(values.get("--agent") || "antigravity");
if (!harness) fail(`--agent must be one of ${Object.keys(HARNESSES).join(", ")}`);
if (!section || /[|\r\n]/.test(section)) fail("--section must be non-empty and cannot contain a pipe or newline");
if (!["building", "verifying", "done"].includes(status)) fail("--status must be building, verifying, or done");
if (evidence.length > 500 || /[|\u0000-\u001f\u007f]/.test(evidence)) fail("--evidence must be under 500 characters and cannot contain control characters or a pipe");
if (status === "done" && !evidence) fail("--status done requires --evidence describing the verification performed");
if (new Set(checkIds).size !== checkIds.length) fail("--check IDs must be unique");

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

let evidencePaths = plan.paths;
if (paths.length) {
  try {
    const requestedPaths = normalizeEvidencePaths(paths, target);
    if (JSON.stringify(requestedPaths) !== JSON.stringify(plan.paths)) fail("--path scopes must match the scopes recorded when the section was planned");
    evidencePaths = requestedPaths;
  } catch (error) { fail(error.message); }
}

let verification = {};
if (status === "done") {
  if (!evidencePaths.length) fail("section plan has no source scopes; re-plan it with one or more --path values");
  if (evidencePaths.some((scope) => !fs.existsSync(path.resolve(target, scope)))) fail("every planned --path scope must exist inside the target project when verification is recorded");
  if (!checkIds.length) fail("--status done requires one or more --check <configured-id> values");
  const outsideScope = (() => {
    try {
      const plannedScopes = readSectionPlans(text).flatMap((entry) => entry.paths);
      return findChangedSourceOutsideScopes({ target, agentDir, plannedRevision: plan.plannedRevision, paths: [...new Set(plannedScopes)] });
    }
    catch (error) { fail(`cannot verify source scope against planned revision: ${error.message}`); }
  })();
  if (outsideScope?.length) fail(`changed source since planning is outside this section's scope: ${outsideScope.join(", ")}`);

  const profilePath = path.join(agentDir, "RELEASE_CHECKS.json");
  if (!fs.existsSync(profilePath)) fail(`missing ${path.relative(target, profilePath)}; configure local command checks first`);
  let profile;
  try { profile = JSON.parse(fs.readFileSync(profilePath, "utf8")); }
  catch (error) { fail(`${path.relative(target, profilePath)} is invalid JSON: ${error.message}`); }
  if (profile.version !== 1 || !Array.isArray(profile.checks)) fail("release profile must have version 1 and a checks array");
  const byId = new Map(profile.checks.map((check) => [check?.id, check]));
  const selected = checkIds.map((id) => {
    if (!/^[a-zA-Z0-9_.:-]+$/.test(id)) fail("--check IDs may use letters, digits, . _ : -");
    const check = byId.get(id);
    if (!check) fail(`configured check "${id}" was not found in ${path.relative(target, profilePath)}`);
    if ((check.kind || "command") !== "command") fail(`section verification only runs command checks; "${id}" is ${check.kind}`);
    if (!new Set(["local", "any", undefined]).has(check.environment)) fail(`section check "${id}" must use local or any environment`);
    if (!Array.isArray(check.command) || !check.command.length) fail(`section check "${id}" has no command configured`);
    return { ...check, required: true };
  });
  const report = runReleaseChecks({
    version: 1,
    releaseTarget: `Section ${section} verification`,
    checks: selected,
  }, { target, environment: "local", showOutput: true });
  const failed = report.checks.filter((check) => check.status !== "passed" || check.exitCode !== 0);
  if (failed.length) fail(`section command checks failed: ${failed.map((check) => `${check.id} (${check.status})`).join(", ")}`);
  const checkResults = report.checks.map((result, index) => ({
    name: result.id,
    outcome: "passed",
    exitCode: result.exitCode,
    durationMs: result.durationMs,
    commandSha256: sectionCheckFingerprint(selected[index]),
  }));
  verification = collectSectionEvidence({ target, agentDir, summary: evidence, checks: checkResults, paths: evidencePaths });
}

fs.writeFileSync(activePath, setSectionPlanStatus(text, section, status, verification));
console.log(`Section "${section}" is now ${status}${status === "done" ? ` (verified: ${verification.verifiedAt}; revision: ${verification.revision || "unavailable"})` : ""}.`);
