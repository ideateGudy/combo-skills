#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { resolveHarness } from "./lib.mjs";

const USAGE = `combo-skills error-learning CLI (zero dependencies)

  node scripts/learn.mjs --error "<what broke>" --fix "<what fixed it>" [--skill <name>] [--target <dir>] [--agent <harness>]
  node scripts/learn.mjs --list [--target <dir>] [--agent <harness>]`;

const argv = process.argv.slice(2);
const o = { target: process.cwd(), agent: "antigravity" };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => (i + 1 < argv.length ? argv[++i] : "");
  if (a === "--error") o.error = next();
  else if (a === "--fix") o.fix = next();
  else if (a === "--skill") o.skill = next();
  else if (a === "--target") o.target = path.resolve(next());
  else if (a === "--agent") o.agent = next();
  else if (a === "--list") o.list = true;
  else if (a === "--help" || a === "-h") { console.log(USAGE); process.exit(0); }
  else { console.error(`error: unknown argument ${a}\n\n${USAGE}`); process.exit(1); }
}

const harness = resolveHarness(o.agent);
if (!harness) { console.error(`error: unknown --agent "${o.agent}"`); process.exit(1); }

const agentDir = path.join(o.target, harness.dir);
const lessonsFile = path.join(agentDir, "LESSONS.md");

if (o.list) {
  if (!fs.existsSync(lessonsFile)) {
    console.log(`No lessons recorded yet in ${harness.dir}/LESSONS.md.`);
    process.exit(0);
  }
  console.log(fs.readFileSync(lessonsFile, "utf8").trim());
  process.exit(0);
}

if (!o.error || !o.fix) {
  console.error("error: --error and --fix are required.\n\n" + USAGE);
  process.exit(1);
}

fs.mkdirSync(agentDir, { recursive: true });
const header = `# Learned Error Patterns\n\nCheck this file before repeating work in this repo.\n\n`;
let current = fs.existsSync(lessonsFile) ? fs.readFileSync(lessonsFile, "utf8") : header;

const entry = `- **${o.error.trim()}** -> ${o.fix.trim()}`;
if (current.includes(entry)) {
  console.log(`already recorded in ${harness.dir}/LESSONS.md`);
} else {
  const date = new Date().toISOString().slice(0, 10);
  const tag = o.skill ? ` \`[${o.skill}]\`` : "";
  current = current.trimEnd() + `\n- [${date}]${tag} **${o.error.trim()}** -> ${o.fix.trim()}\n`;
  fs.writeFileSync(lessonsFile, current);
  console.log(`recorded lesson in ${harness.dir}/LESSONS.md`);
}

if (o.skill) {
  const skillFile = path.join(agentDir, "skills", o.skill, "SKILL.md");
  if (fs.existsSync(skillFile)) {
    let skillText = fs.readFileSync(skillFile, "utf8");
    const pitfallLine = `- **Learned**: ${o.error.trim()} -> ${o.fix.trim()}`;
    if (!skillText.includes(pitfallLine)) {
      if (/^## Pitfalls\b/m.test(skillText)) {
        skillText = skillText.replace(/(^## Pitfalls\b[^\n]*\n)/m, `$1${pitfallLine}\n`);
      } else {
        skillText = skillText.trimEnd() + `\n\n## Pitfalls\n${pitfallLine}\n`;
      }
      fs.writeFileSync(skillFile, skillText);
      console.log(`promoted lesson to ${harness.dir}/skills/${o.skill}/SKILL.md`);
    }
  }
}
