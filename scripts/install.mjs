#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { ROOT, AGENT_DIR, HARNESSES, PLATFORMS, loadSkills, resolveHarness, resolveSkills, validateSkillSet } from "./lib.mjs";
import { inspectCatalog } from "./catalog.mjs";
import { writeSkillLock } from "./skill-lock.mjs";
import { planMatches, setSectionPlanStatus, ensureSectionPlanTable } from "./section-plan.mjs";

const AGENT_NAMES = Object.keys(HARNESSES).join("|");
const USAGE = `skillstack installer

  node scripts/install.mjs --list [--platform web|mobile|desktop|backend]
  node scripts/install.mjs --platform <p> --baseline [--target <dir>] [--agent ${AGENT_NAMES}] [--hooks|--no-hooks] [--force]
  node scripts/install.mjs --platform <p> --skills a,b --section "<name>" [--target <dir>] [--agent <name>] [--allow-cross web] [--keep]
  node scripts/plan.mjs --platform <p> --section "<name>" --skills a,b --reason "<why>" --path <scope>... [--target <dir>]
  node scripts/install.mjs --remove a,b [--target <dir>] [--agent <name>]
  node scripts/install.mjs --uninstall [--target <dir>] [--agent <name>]
  Flags: --dry-run  --no-update  --brief (compact output)  --keep (keep previous same-section skills instead of pruning)  --ui-design (explicitly enforce web designer/animator/library roles; also automatic when role skills are selected)  --hooks (enabled by default on --baseline; pass --no-hooks to skip)  --force (overwrite customized baseline files; pair with --dry-run to preview)`;

const die = (m) => { console.error("error: " + m); process.exit(1); };
const argv = process.argv.slice(2);
const o = { skills: [], remove: [], allowCross: [], agent: "antigravity" };
const csv = (s) => (s || "").split(",").map((x) => x.trim()).filter(Boolean);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => (i + 1 < argv.length ? argv[++i] : die(`missing value for ${a}`));
  if (a === "--platform") o.platform = next();
  else if (a === "--target") o.target = path.resolve(next());
  else if (a === "--skills") o.skills = csv(next());
  else if (a === "--section") o.section = next();
  else if (a === "--allow-cross") o.allowCross = csv(next());
  else if (a === "--remove") o.remove = csv(next());
  else if (a === "--agent") o.agent = next().toLowerCase();
  else if (a === "--hooks") o.hooks = true;
  else if (a === "--no-hooks") o.noHooks = true;
  else if (a === "--baseline") o.baseline = true;
  else if (a === "--force") o.force = true;
  else if (a === "--dry-run") o.dry = true;
  else if (a === "--brief" || a === "--quiet") o.brief = true;
  else if (a === "--no-update") o.noUpdate = true;
  else if (a === "--prune") o.prune = true;
  else if (a === "--keep") o.keep = true;
  else if (a === "--ui-design") o.uiDesign = true;
  else if (a === "--uninstall") o.uninstall = true;
  else if (a === "--list") o.list = true;
  else if (a === "--help" || a === "-h") { console.log(USAGE); process.exit(0); }
  else die(`unknown argument ${a}\n\n${USAGE}`);
}

const harness = resolveHarness(o.agent);
if (!harness) die(`--agent must be one of: ${Object.keys(HARNESSES).join(", ")} (aliases: agy, claude-code, codex-cli, cursor-cli, gemini-cli, opencode-cli, copilot-cli)`);
const activeAgentDir = harness.dir || AGENT_DIR;

const all = loadSkills();
const target = o.target || process.cwd();
const agentDir = path.join(target, activeAgentDir);
const log = (m) => { if (!o.brief) console.log((o.dry ? "[dry-run] " : "") + m); };

function mkdir(p) { if (!o.dry) fs.mkdirSync(p, { recursive: true }); }
function copyFile(src, dst, { overwrite }) {
  const exists = fs.existsSync(dst);
  if (exists && !overwrite) { log(`${o.dry ? "preserve" : "skip (exists)"}       ${path.relative(target, dst)}`); return; }
  mkdir(path.dirname(dst));
  if (!o.dry) fs.copyFileSync(src, dst);
  log(`${o.dry ? (exists ? "would overwrite" : "would create") : "write"}  ${path.relative(target, dst)}`);
}

// ---------- list ----------
if (o.list) {
  for (const p of [...PLATFORMS, "shared"]) {
    if (o.platform && o.platform !== p && p !== "shared") continue;
    const items = all.filter((s) => s.dirPlatform === p);
    if (!items.length) continue;
    console.log(`\n[${p}]`);
    for (const s of items) console.log(`  ${s.name.padEnd(34)} ${s.meta.description || ""}`);
  }
  process.exit(0);
}

const activeFile = path.join(agentDir, "ACTIVE_SKILLS.md");

// ---------- uninstall ----------
if (o.uninstall) {
  if (fs.existsSync(agentDir)) {
    const managedPaths = ["rules", "skills", "hooks", ".skills-source", "ACTIVE_SKILLS.md", "LESSONS.md", "HANDOFF.md", "RELEASE_CHECKS.json", "RELEASE_REPORT.json", "SKILL_LOCK.json"];
    for (const relativePath of managedPaths) {
      const fullPath = path.join(agentDir, relativePath);
      if (fs.existsSync(fullPath) && !o.dry) fs.rmSync(fullPath, { recursive: true, force: true });
    }
    if (harness.pointer !== "AGENTS.md" && harness.pointer !== "GEMINI.md") {
      const pointerPath = path.join(target, harness.pointer);
      if (fs.existsSync(pointerPath) && fs.readFileSync(pointerPath, "utf8").includes("On **every chat message**") && !o.dry) {
        fs.rmSync(pointerPath, { force: true });
      }
    }
    if (!o.dry && fs.existsSync(agentDir) && fs.readdirSync(agentDir).length === 0) fs.rmdirSync(agentDir);
    log(`removed        ${activeAgentDir}/`);
  }
  const hookFile = path.join(target, ".git", "hooks", "pre-commit");
  const managedHook = `${activeAgentDir}/.skills-source/scripts/audit.mjs`;
  if (fs.existsSync(hookFile) && fs.readFileSync(hookFile, "utf8").includes(managedHook)) {
    if (!o.dry) fs.rmSync(hookFile, { force: true });
    log(`removed        .git/hooks/pre-commit`);
  }
  console.log(`\nUninstalled ${harness.name} (${activeAgentDir}/) from ${target}. DESIGN.md was preserved.`);
  process.exit(0);
}

// ---------- remove ----------
if (o.remove.length) {
  for (const n of o.remove) {
    const dir = path.join(agentDir, "skills", n);
    if (fs.existsSync(dir)) { if (!o.dry) fs.rmSync(dir, { recursive: true, force: true }); log(`removed        ${activeAgentDir}/skills/${n}`); }
    else log(`not installed  ${n}`);
  }
  if (fs.existsSync(activeFile) && !o.dry) {
    const keep = fs.readFileSync(activeFile, "utf8").split("\n")
      .filter((l) => !o.remove.some((n) => l.startsWith(`| ${n} |`)));
    fs.writeFileSync(activeFile, keep.join("\n"));
    const revision = fs.readFileSync(activeFile, "utf8").match(/^Catalog revision: (.+)$/m)?.[1] || "unknown";
    writeSkillLock(agentDir, revision);
  }
  process.exit(0);
}

if (o.baseline && !o.noHooks) o.hooks = true;
if (!o.baseline && !o.skills.length && !o.hooks) die("nothing to do.\n\n" + USAGE);
if ((o.baseline || o.skills.length) && (!o.platform || !PLATFORMS.includes(o.platform))) die(`--platform must be one of: ${PLATFORMS.join(", ")}`);

let catalogRecord = "unknown";
if ((o.baseline || o.skills.length) && fs.existsSync(path.join(ROOT, ".git"))) {
  const catalog = inspectCatalog({ root: ROOT, noUpdate: o.noUpdate, dryRun: o.dry });
  catalogRecord = catalog.record;
  if (catalog.warning) console.warn(`warning: ${catalog.warning}`);
  if (catalog.updateMessage && !/Already up to date/i.test(catalog.updateMessage)) log(`update         ${catalog.updateMessage.split(/\r?\n/)[0]}`);
  console.log(`Catalog revision: ${catalogRecord}`);
}

function recordCatalogRevision(text) {
  const line = `Catalog revision: ${catalogRecord}`;
  if (/^Catalog revision: .+$/m.test(text)) return text.replace(/^Catalog revision: .+$/m, line);
  return text.replace(/^(Platform: .+)$/m, `$1\n${line}`);
}

function filterSkillsMdForPlatform(content, platform) {
  const dropPlatforms = new Set(PLATFORMS.filter((p) => p !== platform));
  const lines = content.split(/\r?\n/);
  const out = [];
  let skipSection = false;
  for (const line of lines) {
    if (line.startsWith("## 4. ")) {
      skipSection = true;
      continue;
    }
    const subMatch = line.match(/^###\s+(.+?)\s*$/);
    if (subMatch) {
      const heading = subMatch[1].trim();
      skipSection = dropPlatforms.has(heading) || heading === "Upstream skill sources";
    }
    if (!skipSection) out.push(line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

// ---------- baseline ----------
if (o.baseline) {
  copyFile(path.join(ROOT, "AGENTS.md"), path.join(target, "AGENTS.md"), { overwrite: !!o.force });
  copyFile(path.join(ROOT, "GEMINI.md"), path.join(target, "GEMINI.md"), { overwrite: !!o.force });
  copyFile(path.join(ROOT, "DESIGN.md"), path.join(target, "DESIGN.md"), { overwrite: false });
  const skillsMdDst = path.join(target, "SKILLS.md");
  if (!fs.existsSync(skillsMdDst) || o.force) {
    const filtered = filterSkillsMdForPlatform(fs.readFileSync(path.join(ROOT, "SKILLS.md"), "utf8"), o.platform);
    mkdir(path.dirname(skillsMdDst));
    if (!o.dry) fs.writeFileSync(skillsMdDst, filtered);
    log(`${o.dry ? "would write" : "write"}  SKILLS.md (filtered: ${o.platform} + shared)`);
  } else {
    log(`${o.dry ? "preserve" : "skip (exists)"}       SKILLS.md`);
  }
  copyFile(path.join(ROOT, "templates", "RELEASE_CHECKS.json"), path.join(agentDir, "RELEASE_CHECKS.json"), { overwrite: !!o.force });
  for (const f of fs.readdirSync(path.join(ROOT, "rules"))) {
    copyFile(path.join(ROOT, "rules", f), path.join(agentDir, "rules", f), { overwrite: !!o.force });
  }
  copyFile(path.join(ROOT, "platforms", `${o.platform}.md`), path.join(agentDir, "rules", `platform-${o.platform}.md`), { overwrite: !!o.force });
  const hubSrc = path.join(ROOT, "skills", "shared", "combo-skills", "SKILL.md");
  if (fs.existsSync(hubSrc)) {
    copyFile(hubSrc, path.join(agentDir, "skills", "combo-skills", "SKILL.md"), { overwrite: true });
  }
  const planningSkills = ["shared-superpowers-brainstorming", "shared-superpowers-writing-plans"];
  for (const skill of resolve(planningSkills)) {
    if (!o.dry) fs.cpSync(skill.dir, path.join(agentDir, "skills", skill.name), { recursive: true, force: true });
    log(`install skill  ${activeAgentDir}/skills/${skill.name}`);
  }

  if (harness.pointer !== "GEMINI.md" && harness.pointer !== "AGENTS.md") {
    const ptrPath = path.join(target, harness.pointer);
    if (!fs.existsSync(ptrPath) || o.force) {
      mkdir(path.dirname(ptrPath));
      if (!o.dry) fs.writeFileSync(ptrPath, `# ${path.basename(harness.pointer)}\n\nOn **every chat message**, read and follow \`AGENTS.md\`, \`DESIGN.md\`, \`SKILLS.md\`, \`${activeAgentDir}/LESSONS.md\` (if present), and all \`${activeAgentDir}/rules/*.md\`.\n\nDo NOT edit source files until the section is planned in \`${activeAgentDir}/ACTIVE_SKILLS.md\`, its skills are installed, and their \`SKILL.md\` files are read. Include a 1-line \`Section: <name> | Skills: <list>\` receipt in your reply.\n`);
      log(`write          ${harness.pointer}`);
    }
  }
  const gi = path.join(target, ".gitignore");
  const line = `${activeAgentDir}/.skills-source/`;
  const cur = fs.existsSync(gi) ? fs.readFileSync(gi, "utf8") : "";
  if (!cur.includes(line) && !o.dry) fs.writeFileSync(gi, cur + (cur.endsWith("\n") || !cur ? "" : "\n") + line + "\n");
  log(`ensure         .gitignore contains ${line}`);
  if (!fs.existsSync(activeFile) && !o.dry) {
    mkdir(agentDir);
    fs.writeFileSync(activeFile, recordCatalogRevision(`# ACTIVE_SKILLS\n\nPlatform: ${o.platform}\n\n## Plan (section -> skills -> reason)\n| Planning | shared-superpowers-brainstorming, shared-superpowers-writing-plans | Required to plan before implementation |\n\n## Installed\n| Skill | Section | Installed |\n|---|---|---|\n| shared-superpowers-brainstorming | planning | baseline |\n| shared-superpowers-writing-plans | planning | baseline |\n`));
  } else if (fs.existsSync(activeFile) && !o.dry) {
    let active = fs.readFileSync(activeFile, "utf8");
    for (const skill of ["shared-superpowers-brainstorming", "shared-superpowers-writing-plans"]) {
      if (!active.includes(`| ${skill} |`)) active += `| ${skill} | planning | baseline |\n`;
    }
    fs.writeFileSync(activeFile, recordCatalogRevision(active));
  }
  if (!o.dry && fs.existsSync(activeFile)) {
    const active = ensureSectionPlanTable(fs.readFileSync(activeFile, "utf8"));
    fs.writeFileSync(activeFile, active);
    writeSkillLock(agentDir, catalogRecord);
  }
}

// ---------- skills ----------
function resolve(names) {
  try { return resolveSkills(names, o.platform, o.allowCross); }
  catch (error) { die(error.message); }
}

if (o.skills.length) {
  if (!o.section) die("--section is required when installing skills. Record the section plan first with scripts/plan.mjs.");
  const list = resolve(o.skills);
  try { validateSkillSet(list, o.platform, o.uiDesign); }
  catch (error) { die(error.message); }
  if (!fs.existsSync(activeFile)) die(`missing ${path.relative(target, activeFile)}; install the baseline, record a plan, then install skills`);
  const activePlanText = fs.readFileSync(activeFile, "utf8");
  if (!/^<!-- COMBO_SECTION_PLANS_START -->$/m.test(activePlanText)) {
    die("section plan block is missing from ACTIVE_SKILLS.md; run scripts/plan.mjs before installing");
  }
  if (!planMatches(activePlanText, { section: o.section, platform: o.platform, skills: o.skills })) {
    die(`no matching recorded plan for section "${o.section}" and skills [${o.skills.join(", ")}]; run scripts/plan.mjs before installing`);
  }
  const keepNames = new Set(["combo-skills", "shared-superpowers-brainstorming", "shared-superpowers-writing-plans", ...list.map((s) => s.name)]);
  const section = o.section || "-";
  const activeText = fs.existsSync(activeFile) ? fs.readFileSync(activeFile, "utf8") : "";
  const installedIndex = activeText.search(/^## Installed\s*$/m);
  const afterInstalled = installedIndex < 0 ? "" : activeText.slice(installedIndex).replace(/^## Installed\s*\r?\n/, "");
  const nextHeading = afterInstalled.search(/^##\s/m);
  const installedSection = nextHeading < 0 ? afterInstalled : afterInstalled.slice(0, nextHeading);
  const activeRows = installedSection.split(/\r?\n/).map((line) => {
    const match = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
    return match ? { line, name: match[1].trim(), section: match[2].trim() } : null;
  }).filter(Boolean);
  const otherSectionNames = new Set(activeRows.filter((row) => row.section !== section).map((row) => row.name));
  const currentSectionNames = new Set(activeRows.filter((row) => row.section === section).map((row) => row.name));
  const staleNames = [...currentSectionNames].filter((name) => !keepNames.has(name));
  if (!o.keep) {
    for (const name of staleNames) {
      if (otherSectionNames.has(name)) continue;
      const dir = path.join(agentDir, "skills", name);
      if (fs.existsSync(dir)) {
        if (!o.dry) fs.rmSync(dir, { recursive: true, force: true });
        log(`prune skill    ${activeAgentDir}/skills/${name} (section: ${section})`);
      }
    }
  }
  if (fs.existsSync(activeFile) && !o.dry && !o.keep) {
    const kept = activeText.split(/\r?\n/).filter((line) => {
      const match = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
      if (!match || match[1].trim() === "Skill") return true;
      return !(match[2].trim() === section && staleNames.includes(match[1].trim()));
    });
    // Drop stale assignment rows even when a skill remains installed for another section.
    fs.writeFileSync(activeFile, kept.join("\n"));
  }
  const date = new Date().toISOString().slice(0, 10);
  const rows = [];
  for (const s of list) {
    const dst = path.join(agentDir, "skills", s.name);
    if (!o.dry) fs.cpSync(s.dir, dst, { recursive: true, force: true });
    log(`install skill  ${activeAgentDir}/skills/${s.name}`);
    rows.push(`| ${s.name} | ${o.section || "-"} | ${date} |`);
  }
  if (!o.dry) {
    mkdir(agentDir);
    let text = fs.existsSync(activeFile)
      ? fs.readFileSync(activeFile, "utf8")
      : `# ACTIVE_SKILLS\n\nPlatform: ${o.platform}\n\n## Installed\n| Skill | Section | Installed |\n|---|---|---|\n`;
    const names = new Set(list.map((s) => s.name));
    const lines = text.split("\n").filter((line) => {
      const match = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
      return !match || !(names.has(match[1].trim()) && match[2].trim() === section);
    });
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    const sectionPlansIndex = lines.findIndex((line) => line === "## Section plans");
    const installedLines = [...lines];
    installedLines.splice(sectionPlansIndex < 0 ? installedLines.length : sectionPlansIndex, 0, ...rows);
    let nextActive = recordCatalogRevision(installedLines.join("\n") + "\n");
    nextActive = setSectionPlanStatus(nextActive, section, "installed");
    fs.writeFileSync(activeFile, nextActive);
    writeSkillLock(agentDir, catalogRecord);
  }
  console.log(`\nInstalled ${list.length} skill(s). Read ONLY: ${list.map((s) => `${activeAgentDir}/skills/${s.name}/SKILL.md`).join(", ")}`);
}

// ---------- hooks ----------
if (o.hooks) {
  if (["antigravity", "claude", "gemini", "cursor"].includes(harness.name)) {
    const hookCfgSrc = path.join(ROOT, "hooks", "antigravity-hooks.json");
    if (fs.existsSync(hookCfgSrc)) {
      const dst = path.join(agentDir, "hooks", "hooks.json");
      mkdir(path.dirname(dst));
      const body = fs.readFileSync(hookCfgSrc, "utf8").replace(/\.agent\//g, `${activeAgentDir}/`);
      if (!o.dry) fs.writeFileSync(dst, body);
      log(`write          ${activeAgentDir}/hooks/hooks.json`);
    }
  }
  const gitHooksDir = path.join(target, ".git", "hooks");
  if (!fs.existsSync(path.join(target, ".git"))) {
    log("skip git hook  no .git directory found");
  } else {
    mkdir(gitHooksDir);
    const hookFile = path.join(gitHooksDir, "pre-commit");
    const scriptRel = `${activeAgentDir}/.skills-source/scripts/audit.mjs`;
    const activeRel = `${activeAgentDir}/ACTIVE_SKILLS.md`;
    const hookBody = `#!/bin/sh\nif [ -f "${activeRel}" ] && ! grep -qE '^\\| .+ \\| (planned|installed|building|verifying|done) \\|' "${activeRel}" 2>/dev/null; then\n  echo "combo-skills warning: no section plan recorded in ${activeRel}. Run plan.mjs -> install.mjs before committing feature work."\nfi\nif [ -f "${scriptRel}" ]; then\n  node "${scriptRel}" --staged --target .\nfi\n`;
    if (!o.dry) {
      fs.writeFileSync(hookFile, hookBody, { mode: 0o755 });
    }
    log(`write          .git/hooks/pre-commit`);
  }
}
