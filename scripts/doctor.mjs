#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, detectPackageManager, resolveHarness } from "./lib.mjs";

const USAGE = `combo-skills workspace doctor (zero dependencies)

  node scripts/doctor.mjs [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}]`;

const argv = process.argv.slice(2);
let target = process.cwd();
let agent = "antigravity";

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--target") target = path.resolve(argv[++i] || ".");
  else if (a === "--agent") agent = (argv[++i] || "antigravity").toLowerCase();
  else if (a === "--help" || a === "-h") { console.log(USAGE); process.exit(0); }
  else { console.error(`error: unknown argument ${a}\n\n${USAGE}`); process.exit(1); }
}

const harness = resolveHarness(agent);
if (!harness) { console.error(`error: --agent must be one of ${Object.keys(HARNESSES).join(", ")}`); process.exit(1); }

const agentDir = path.join(target, harness.dir);
const errors = [];
const warns = [];
const ok = [];

const checkFile = (rel, required = true) => {
  const full = path.join(target, rel);
  if (fs.existsSync(full)) ok.push(`present: ${rel}`);
  else if (required) errors.push(`missing required file: ${rel} (run install.mjs --baseline)`);
  else warns.push(`optional file missing: ${rel}`);
};

checkFile("AGENTS.md");
checkFile("SKILLS.md");
checkFile("DESIGN.md");
if (harness.pointer !== "AGENTS.md") checkFile(harness.pointer, false);

const designPath = path.join(target, "DESIGN.md");
if (fs.existsSync(designPath)) {
  const design = fs.readFileSync(designPath, "utf8");
  if (/\[fill\s+in|TODO|TBD\]/i.test(design)) {
    warns.push("DESIGN.md still contains template placeholders — fill the Design Brief before building UI");
  }
}

const rulesDir = path.join(agentDir, "rules");
if (!fs.existsSync(rulesDir)) {
  errors.push(`missing ${harness.dir}/rules/ directory`);
} else {
  const rules = fs.readdirSync(rulesDir);
  ok.push(`${rules.length} rule file(s) in ${harness.dir}/rules/`);
}

const skillsDir = path.join(agentDir, "skills");
const installed = fs.existsSync(skillsDir)
  ? fs.readdirSync(skillsDir).filter((d) => fs.existsSync(path.join(skillsDir, d, "SKILL.md")))
  : [];
if (installed.includes("combo-skills")) {
  for (const required of ["shared-superpowers-brainstorming", "shared-superpowers-writing-plans"]) {
    if (!installed.includes(required)) warns.push(`required planning skill missing: ${required} (rerun install.mjs --platform <p> --baseline)`);
  }
}

const activePath = path.join(agentDir, "ACTIVE_SKILLS.md");
if (!fs.existsSync(activePath)) {
  warns.push(`missing ${harness.dir}/ACTIVE_SKILLS.md`);
} else {
  const activeText = fs.readFileSync(activePath, "utf8");
  for (const s of installed) {
    if (s !== "combo-skills" && !activeText.includes(`| ${s} |`)) {
      warns.push(`${harness.dir}/skills/${s} is installed but not logged in ACTIVE_SKILLS.md`);
    }
  }
  const nonHub = installed.filter((s) => s !== "combo-skills");
  if (nonHub.length > 6) {
    warns.push(`${nonHub.length} active skills installed (budget <= 6; prune finished sections with --remove)`);
  }
  ok.push(`${installed.length} skill(s) installed in ${harness.dir}/skills/`);
}

if (fs.existsSync(path.join(target, ".git"))) {
  const hook = path.join(target, ".git", "hooks", "pre-commit");
  if (fs.existsSync(hook)) ok.push("git pre-commit audit hook installed");
  else warns.push("no .git/hooks/pre-commit hook (run install.mjs --hooks to enable secret/log checks)");
}

if (fs.existsSync(path.join(target, "package.json"))) {
  ok.push(`package manager: ${detectPackageManager(target)}`);
}

ok.forEach((m) => console.log("ok:    " + m));
warns.forEach((m) => console.warn("warn:  " + m));
errors.forEach((m) => console.error("error: " + m));
console.log(`\nDoctor summary (${agent}): ${errors.length} error(s), ${warns.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
