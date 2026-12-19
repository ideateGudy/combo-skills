#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { HARNESSES, detectPackageManager, resolveHarness } from "./lib.mjs";
import { createSkillLock } from "./skill-lock.mjs";
import { readSectionPlans } from "./section-plan.mjs";
import { collectSectionEvidence, isSectionEvidenceCurrent, sectionCheckFingerprint } from "./section-evidence.mjs";

const USAGE = `combo-skills workspace doctor (zero dependencies)

  node scripts/doctor.mjs [--target <dir>] [--agent ${Object.keys(HARNESSES).join("|")}] [--json] [--strict] [--brief]`;

const argv = process.argv.slice(2);
let target = process.cwd();
let agent = "antigravity";
let json = false;
let strict = false;
let brief = false;

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--target") target = path.resolve(argv[++i] || ".");
  else if (a === "--agent") agent = (argv[++i] || "antigravity").toLowerCase();
  else if (a === "--json") json = true;
  else if (a === "--strict") strict = true;
  else if (a === "--brief" || a === "--quiet") brief = true;
  else if (a === "--help" || a === "-h") { console.log(USAGE); process.exit(0); }
  else { console.error(`error: unknown argument ${a}\n\n${USAGE}`); process.exit(1); }
}

const harness = resolveHarness(agent);
if (!harness) { console.error(`error: --agent must be one of ${Object.keys(HARNESSES).join(", ")}`); process.exit(1); }

const agentDir = path.join(target, harness.dir);
const checks = [];
const add = (status, message, id) => checks.push({ id, status, message });
const checkFile = (rel, required = true) => {
  if (fs.existsSync(path.join(target, rel))) add("ok", `present: ${rel}`, `file:${rel}`);
  else add(required ? "error" : "warning", required
    ? `missing required file: ${rel} (run install.mjs --baseline)`
    : `optional file missing: ${rel}`, `file:${rel}`);
};

checkFile("AGENTS.md");
checkFile("SKILLS.md");
checkFile("DESIGN.md");
if (harness.pointer !== "AGENTS.md") checkFile(harness.pointer, false);

const designPath = path.join(target, "DESIGN.md");
if (fs.existsSync(designPath)) {
  const design = fs.readFileSync(designPath, "utf8");
  if (/\[fill\s+in|TODO|TBD\]/i.test(design)) {
    add("warning", "DESIGN.md still contains template placeholders — fill the Design Brief before building UI", "design-brief");
  } else add("ok", "DESIGN.md template placeholders not detected", "design-brief");
}

const rulesDir = path.join(agentDir, "rules");
if (!fs.existsSync(rulesDir)) add("error", `missing ${harness.dir}/rules/ directory`, "rules");
else {
  const rules = fs.readdirSync(rulesDir);
  add("ok", `${rules.length} rule file(s) in ${harness.dir}/rules/`, "rules");
}

const skillsDir = path.join(agentDir, "skills");
const installed = fs.existsSync(skillsDir)
  ? fs.readdirSync(skillsDir).filter((d) => fs.existsSync(path.join(skillsDir, d, "SKILL.md")))
  : [];
if (installed.includes("combo-skills")) {
  for (const required of ["shared-superpowers-brainstorming", "shared-superpowers-writing-plans"]) {
    if (!installed.includes(required)) add("warning", `required planning skill missing: ${required} (rerun install.mjs --platform <p> --baseline)`, `skill:${required}`);
  }
}

const activePath = path.join(agentDir, "ACTIVE_SKILLS.md");
if (!fs.existsSync(activePath)) add("warning", `missing ${harness.dir}/ACTIVE_SKILLS.md`, "active-skills");
else {
  const activeText = fs.readFileSync(activePath, "utf8");
  const sectionPlans = readSectionPlans(activeText);
  const currentEvidenceByScope = new Map();
  const seenSections = new Set();
  for (const plan of sectionPlans) {
    if (seenSections.has(plan.section)) add("error", `duplicate section plan "${plan.section}"`, `section:${plan.section}`);
    seenSections.add(plan.section);
    if (!["planned", "installed", "building", "verifying", "done"].includes(plan.status)) add("error", `section "${plan.section}" has invalid status "${plan.status}"`, `section:${plan.section}`);
    if (plan.status === "done") {
      if (!plan.verification) add("error", `section "${plan.section}" is marked done without a verification summary`, `section:${plan.section}`);
      if (!plan.checks.length || plan.checks.some((check) => check.outcome !== "passed" || check.exitCode !== 0 || !Number.isFinite(check.durationMs) || !/^[a-f0-9]{64}$/.test(check.commandSha256 || ""))) {
        add("error", `section "${plan.section}" has missing, failed, or unexecuted verification checks`, `section:${plan.section}:checks`);
      } else {
        const profilePath = path.join(agentDir, "RELEASE_CHECKS.json");
        try {
          const profile = JSON.parse(fs.readFileSync(profilePath, "utf8"));
          const configured = new Map((profile.checks || []).map((check) => [check?.id, check]));
          for (const result of plan.checks) {
            const check = configured.get(result.name);
            if (!check || (check.kind || "command") !== "command" || sectionCheckFingerprint(check) !== result.commandSha256) {
              add("error", `section "${plan.section}" check "${result.name}" is missing or has changed since it ran`, `section:${plan.section}:checks`);
            }
          }
        } catch { add("error", `section "${plan.section}" checks cannot be matched to a valid RELEASE_CHECKS.json`, `section:${plan.section}:checks`); }
      }
      if (!plan.paths.length) add("error", `section "${plan.section}" has no verification paths; rerun verification with one or more --path scopes`, `section:${plan.section}:paths`);
      if (!plan.skillLockSha256 || !Number.isFinite(Date.parse(plan.verifiedAt))) {
        add("error", `section "${plan.section}" has incomplete or legacy evidence; rerun verification and record it again`, `section:${plan.section}`);
      }
      const scopeKey = JSON.stringify(plan.paths);
      if (!currentEvidenceByScope.has(scopeKey)) {
        try { currentEvidenceByScope.set(scopeKey, collectSectionEvidence({ target, agentDir, summary: "", paths: plan.paths })); }
        catch { currentEvidenceByScope.set(scopeKey, null); }
      }
      const currentSectionEvidence = currentEvidenceByScope.get(scopeKey);
      if (plan.skillLockSha256 && plan.skillLockSha256 !== currentSectionEvidence?.skillLockSha256) {
        add("error", `section "${plan.section}" verification evidence is stale; the skill lock changed`, `section:${plan.section}:stale`);
      } else if (!plan.revision || !plan.sourceSha256 || !currentSectionEvidence?.revision || !currentSectionEvidence?.sourceSha256) {
        add("warning", `section "${plan.section}" evidence cannot be checked because the target is not a readable git checkout`, `section:${plan.section}:source`);
      } else if (!isSectionEvidenceCurrent(plan, currentSectionEvidence)) {
        add("error", `section "${plan.section}" verification evidence is stale; source or skill-lock contents changed`, `section:${plan.section}:stale`);
      }
      const missing = plan.skills.filter((skill) => !installed.includes(skill));
      if (missing.length) add("error", `section "${plan.section}" is done but required skill(s) are not installed: ${missing.join(", ")}`, `section:${plan.section}`);
    }
  }
  if (sectionPlans.length) add("ok", `${sectionPlans.length} section plan(s) checked`, "section-plans");
  for (const skill of installed) {
    if (skill !== "combo-skills" && !activeText.includes(`| ${skill} |`)) {
      add("warning", `${harness.dir}/skills/${skill} is installed but not logged in ACTIVE_SKILLS.md`, `active-skill:${skill}`);
    }
  }
  if (!/^Catalog revision: [^\r\n]+$/m.test(activeText)) add("warning", "catalog revision is not pinned in ACTIVE_SKILLS.md; reinstall from the catalog to record it", "catalog-revision");
  else add("ok", activeText.match(/^Catalog revision: ([^\r\n]+)$/m)[1], "catalog-revision");
  const nonHub = installed.filter((skill) => skill !== "combo-skills");
  if (nonHub.length > 6) add("warning", `${nonHub.length} active skills installed (budget <= 6; prune finished sections with --remove)`, "skill-budget");
  add("ok", `${installed.length} skill(s) installed in ${harness.dir}/skills/`, "installed-skills");
}

const lockPath = path.join(agentDir, "SKILL_LOCK.json");
if (!fs.existsSync(lockPath)) add("warning", `missing ${harness.dir}/SKILL_LOCK.json; reinstall baseline and section skills to record integrity hashes`, "skill-lock");
else {
  try {
    const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
    if (lock.version !== 1 || typeof lock.catalogRevision !== "string" || !Array.isArray(lock.skills)) add("error", `${harness.dir}/SKILL_LOCK.json must have version 1, catalogRevision, and a skills array`, "skill-lock");
    else if (lock.skills.some((skill) => !skill || typeof skill.name !== "string" || !/^[a-f0-9]{64}$/.test(skill.sha256)) || new Set(lock.skills.map((skill) => skill.name)).size !== lock.skills.length) {
      add("error", `${harness.dir}/SKILL_LOCK.json contains malformed or duplicate skill hashes`, "skill-lock");
    }
    else {
      const current = createSkillLock(agentDir, lock.catalogRevision);
      const expectedHashes = new Map(lock.skills.map((skill) => [skill.name, skill.sha256]));
      const currentHashes = new Map(current.skills.map((skill) => [skill.name, skill.sha256]));
      let hashIssues = 0;
      for (const [name, hash] of expectedHashes) {
        if (!currentHashes.has(name)) { add("warning", `locked skill "${name}" is not installed`, `skill-lock:${name}`); hashIssues++; }
        else if (currentHashes.get(name) !== hash) { add("warning", `installed skill "${name}" differs from its recorded SHA-256`, `skill-lock:${name}`); hashIssues++; }
      }
      for (const name of currentHashes.keys()) {
        if (!expectedHashes.has(name)) { add("warning", `installed skill "${name}" is missing from SKILL_LOCK.json`, `skill-lock:${name}`); hashIssues++; }
      }
      if (!hashIssues) add("ok", `${expectedHashes.size} skill integrity hash(es) verified`, "skill-lock");
    }
  } catch (error) {
    add("error", `${harness.dir}/SKILL_LOCK.json is invalid: ${error.message}`, "skill-lock");
  }
}

const releaseConfigPath = path.join(agentDir, "RELEASE_CHECKS.json");
if (!fs.existsSync(releaseConfigPath)) add("warning", `missing ${harness.dir}/RELEASE_CHECKS.json; configure project-specific release gates before release`, "release-profile");
else {
  try {
    const profile = JSON.parse(fs.readFileSync(releaseConfigPath, "utf8"));
    if (profile.version !== 1 || !Array.isArray(profile.checks)) {
      add("error", `${harness.dir}/RELEASE_CHECKS.json must have version 1 and a checks array`, "release-profile");
    } else {
      add("ok", `release profile parsed (${profile.checks.length} configured check(s))`, "release-profile");
      if (typeof profile.releaseTarget !== "string" || profile.releaseTarget.trim() === "") {
        add("warning", "releaseTarget is empty; set the actual deployment or distribution target", "release-target");
      }
      const seenCheckIds = new Set();
      for (const [index, check] of profile.checks.entries()) {
        if (!check || typeof check.id !== "string" || typeof check.required !== "boolean" || !Array.isArray(check.command) || !check.command.every((part) => typeof part === "string")) {
          add("error", `release check #${index + 1} must include string id, boolean required, and string-array command`, `release-check:${index + 1}`);
        } else if (check.id.trim() === "" || seenCheckIds.has(check.id)) {
          add("error", `release check #${index + 1} has an empty or duplicate id`, `release-check:${index + 1}`);
        } else if (check.command.length > 0 && check.command[0].trim() === "") {
          add("error", `release check "${check.id}" has an empty executable`, `release-check:${check.id}`);
        } else {
          const kind = check.kind || "command";
          const environment = check.environment || "local";
          if (!["command", "deployment", "rollback", "manual"].includes(kind)) add("error", `release check "${check.id}" has invalid kind "${kind}"`, `release-check:${check.id}`);
          if (!["local", "staging", "production", "any"].includes(environment)) add("error", `release check "${check.id}" has invalid environment "${environment}"`, `release-check:${check.id}`);
          if (kind === "manual" && check.command.length) add("error", `manual release check "${check.id}" must not have a command`, `release-check:${check.id}`);
          if (kind === "deployment" && !["staging", "production"].includes(environment)) add("error", `deployment check "${check.id}" must target staging or production`, `release-check:${check.id}`);
          if (kind === "rollback" && !["staging", "production"].includes(environment)) add("error", `rollback check "${check.id}" must target staging or production`, `release-check:${check.id}`);
          if (check.required && check.command.length === 0 && kind !== "manual") add("warning", `required release check "${check.id}" has no command; configure a real command`, `release-check:${check.id}`);
        }
        if (check && typeof check.id === "string") seenCheckIds.add(check.id);
      }
    }
  } catch (error) {
    add("error", `${harness.dir}/RELEASE_CHECKS.json is invalid JSON: ${error.message}`, "release-profile");
  }
}

if (["antigravity", "claude", "gemini", "cursor"].includes(harness.name)) {
  const agentHook = path.join(agentDir, "hooks", "hooks.json");
  if (fs.existsSync(agentHook)) add("ok", `task-gate hook config installed: ${harness.dir}/hooks/hooks.json`, "agent-hooks");
  else add("warning", `missing ${harness.dir}/hooks/hooks.json (run install.mjs --hooks to enable runtime task-gate enforcement)`, "agent-hooks");
}
if (fs.existsSync(path.join(target, ".git"))) {
  const hook = path.join(target, ".git", "hooks", "pre-commit");
  if (fs.existsSync(hook)) add("ok", "git pre-commit audit hook installed", "git-hook");
  else add("warning", "no .git/hooks/pre-commit hook (run install.mjs --hooks to enable secret/log checks)", "git-hook");
}
if (fs.existsSync(path.join(target, "package.json"))) {
  add("ok", `package manager: ${detectPackageManager(target)}`, "package-manager");
}

const counts = Object.fromEntries(["ok", "warning", "error"].map((status) => [status, checks.filter((check) => check.status === status).length]));
const status = counts.error ? "blocked" : counts.warning ? "needs_attention" : "ready";
if (json) {
  console.log(JSON.stringify({ version: 1, status, ready: status === "ready", target, agent, checks, summary: counts }, null, 2));
} else {
  for (const check of checks) {
    if (brief && check.status === "ok") continue;
    const label = check.status === "ok" ? "ok:   " : `${check.status}:`;
    (check.status === "error" ? console.error : check.status === "warning" ? console.warn : console.log)(`${label} ${check.message}`);
  }
  console.log(`\nDoctor summary (${agent}): ${counts.error} error(s), ${counts.warning} warning(s). Workspace status: ${status}.`);
}
process.exit(counts.error ? 1 : strict && counts.warning ? 2 : 0);
