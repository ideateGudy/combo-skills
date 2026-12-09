#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, resolveHarness } from "./lib.mjs";
import { readSectionPlans, setSectionPlanStatus } from "./section-plan.mjs";

const USAGE = `Update a planned section's build and verification state

  node scripts/section.mjs --section <name> --status building|verifying|done [--evidence <reference>] [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}]`;
const values = new Map();
for (let index = 2; index < process.argv.length; index++) {
  const arg = process.argv[index];
  if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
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
if (/[|\r\n]/.test(evidence)) fail("--evidence cannot contain a pipe or newline");
if (status === "done" && !evidence) fail("--status done requires --evidence describing the verification performed");

const activePath = path.join(target, harness.dir, "ACTIVE_SKILLS.md");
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
fs.writeFileSync(activePath, setSectionPlanStatus(text, section, status, status === "done" ? evidence : ""));
console.log(`Section "${section}" is now ${status}${status === "done" ? ` (evidence: ${evidence})` : ""}.`);
