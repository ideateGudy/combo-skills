#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { readGitRevision, normalizeEvidencePaths } from "./section-evidence.mjs";
import { HARNESSES, PLATFORMS, resolveHarness, resolveSkills, validateSkillSet } from "./lib.mjs";
import { writeSectionPlan } from "./section-plan.mjs";

const USAGE = `Record a section plan before installing its skills

  node scripts/plan.mjs --platform <web|mobile|desktop|backend> --section <name> --skills <a,b> --reason "<why>" --path <relative-path>... [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}] [--allow-cross <platform>] [--ui-design]`;
const values = new Map();
const allowCross = [];
const paths = [];
let uiDesign = false;
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
  if (arg === "--ui-design") { uiDesign = true; continue; }
  if (arg === "--allow-cross") { allowCross.push((process.argv[++i] || "").trim()); continue; }
  if (arg === "--path") { paths.push(process.argv[++i] || ""); continue; }
  if (["--platform", "--section", "--skills", "--reason", "--target", "--agent"].includes(arg)) {
    values.set(arg, process.argv[++i] || "");
    continue;
  }
  console.error(`error: unknown argument ${arg}\n\n${USAGE}`);
  process.exit(1);
}

const platform = values.get("--platform");
const section = values.get("--section")?.trim();
const names = (values.get("--skills") || "").split(",").map((name) => name.trim()).filter(Boolean);
const reason = values.get("--reason")?.trim();
const target = path.resolve(values.get("--target") || process.cwd());
const harness = resolveHarness(values.get("--agent") || "antigravity");
const fail = (message) => { console.error(`error: ${message}`); process.exit(1); };
if (!harness) fail(`--agent must be one of ${Object.keys(HARNESSES).join(", ")}`);
if (!PLATFORMS.includes(platform)) fail(`--platform must be one of ${PLATFORMS.join(", ")}`);
if (!section || /[|\r\n]/.test(section)) fail("--section must be non-empty and cannot contain a pipe or newline");
if (!reason || /[|\r\n]/.test(reason)) fail("--reason must be non-empty and cannot contain a pipe or newline");
if (!names.length) fail("--skills must include at least one skill");
let plannedPaths;
try { plannedPaths = normalizeEvidencePaths(paths, target); }
catch (error) { fail(`--path: ${error.message}`); }

let skills;
try {
  skills = resolveSkills(names, platform, allowCross);
  validateSkillSet(skills, platform, uiDesign);
} catch (error) { fail(error.message); }

const agentDir = path.join(target, harness.dir);
const activeFile = path.join(agentDir, "ACTIVE_SKILLS.md");
if (!fs.existsSync(activeFile)) fail(`missing ${path.relative(target, activeFile)}; install the baseline before planning a section`);
const activeText = fs.readFileSync(activeFile, "utf8");
const recordedPlatform = activeText.match(/^Platform: (.+)$/m)?.[1]?.trim();
if (recordedPlatform && recordedPlatform !== platform) fail(`target baseline is ${recordedPlatform}; cannot plan ${platform} skills`);
const updated = writeSectionPlan(activeText, {
  section,
  platform,
  skills: names,
  reason,
  status: "planned",
  paths: plannedPaths,
  plannedRevision: readGitRevision(target) || "",
});
fs.writeFileSync(activeFile, updated);
console.log(`Planned section "${section}" for ${platform}. Install the recorded skills next; dependencies count toward the 5-skill limit.`);
console.log(`Skills: ${names.join(", ")}`);
console.log(`Source scope: ${plannedPaths.join(", ")}; planned revision: ${readGitRevision(target) || "unavailable"}`);
