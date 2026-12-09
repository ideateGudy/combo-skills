import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Default Antigravity workspace folder. Override via --agent in install.mjs.
export const AGENT_DIR = ".agent";
export const HARNESSES = {
  antigravity: { dir: ".agent",    pointer: "GEMINI.md",                     aliases: ["agy", "antigravity-cli"] },
  claude:      { dir: ".claude",   pointer: "CLAUDE.md",                     aliases: ["claude-code", "claude-cli"] },
  codex:       { dir: ".codex",    pointer: "AGENTS.md",                     aliases: ["codex-cli"] },
  cursor:      { dir: ".cursor",   pointer: ".cursorrules",                  aliases: ["cursor-cli", "cursor-agent"] },
  gemini:      { dir: ".gemini",   pointer: "GEMINI.md",                     aliases: ["gemini-cli"] },
  opencode:    { dir: ".opencode", pointer: "AGENTS.md",                     aliases: ["opencode-cli"] },
  copilot:     { dir: ".github",   pointer: ".github/copilot-instructions.md", aliases: ["copilot-cli", "gh-copilot"] },
  windsurf:    { dir: ".windsurf", pointer: ".windsurfrules",                aliases: [] },
  zed:         { dir: ".zed",      pointer: ".rules",                        aliases: [] },
};

export function resolveHarness(name = "antigravity") {
  const key = String(name || "antigravity").trim().toLowerCase();
  if (HARNESSES[key]) return { name: key, ...HARNESSES[key] };
  for (const [k, v] of Object.entries(HARNESSES)) {
    if (v.aliases.includes(key)) return { name: k, ...v };
  }
  return null;
}

export const PLATFORMS = ["web", "mobile", "desktop", "backend"];
export const SKILL_DIRS = [...PLATFORMS, "shared"];

export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta = {};
  if (!m) return meta;
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 1 || /^\s/.test(line)) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).replace(/\s+#.*$/, "").trim();
    if (val.startsWith("[") && val.endsWith("]")) {
      val = val.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
    }
    meta[key] = val;
  }
  return meta;
}

export function detectPackageManager(targetDir = process.cwd()) {
  const pkgPath = path.join(targetDir, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      if (typeof pkg.packageManager === "string") {
        const name = pkg.packageManager.split("@")[0].trim();
        if (["npm", "pnpm", "yarn", "bun"].includes(name)) return name;
      }
    } catch { /* ignore malformed package.json */ }
  }
  if (fs.existsSync(path.join(targetDir, "bun.lockb")) || fs.existsSync(path.join(targetDir, "bun.lock"))) return "bun";
  if (fs.existsSync(path.join(targetDir, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(targetDir, "yarn.lock"))) return "yarn";
  return "npm";
}

export function resolveSkills(names, platform, allowCross = []) {
  const all = loadSkills();
  const byName = new Map(all.map((skill) => [skill.name, skill]));
  const seen = new Set();
  const order = [];
  const visit = (name, from) => {
    if (seen.has(name)) return;
    const skill = byName.get(name);
    if (!skill) throw new Error(`unknown skill "${name}"${from ? ` (required by ${from})` : ""}. Run with --list.`);
    const allowed = skill.dirPlatform === "shared" || skill.dirPlatform === platform || allowCross.includes(skill.dirPlatform);
    if (!allowed) throw new Error(`platform firewall: "${name}" is a ${skill.dirPlatform} skill but the project is ${platform}. ` +
      `If this is intentional, rerun with --allow-cross ${skill.dirPlatform}.`);
    seen.add(name);
    for (const required of skill.requires) visit(required, name);
    order.push(skill);
  };
  for (const name of names) visit(name);
  return order;
}

export function validateSkillSet(skills, platform, uiDesign = false) {
  if (skills.length > 5) throw new Error(`section skill limit exceeded: ${skills.length} skills including dependencies; maximum is 5.`);
  const hasUiRole = platform === "web" && skills.some((skill) => skill.roles.length > 0);
  if (!uiDesign && !hasUiRole) return;
  if (platform !== "web") throw new Error("--ui-design currently applies to web sections only.");
  const roles = skills.flatMap((skill) => skill.roles);
  const counts = Object.fromEntries(["designer", "animator", "ui-library"].map((role) => [role, roles.filter((value) => value === role).length]));
  if (counts.designer !== 1 || counts.animator !== 1 || counts["ui-library"] < 1) {
    throw new Error(`web UI design requires exactly one designer and animator, plus at least one UI library skill (got ${counts.designer} designer, ${counts.animator} animator, ${counts["ui-library"]} library).`);
  }
}

export function loadSkills() {
  const base = path.join(ROOT, "skills");
  const out = [];
  if (!fs.existsSync(base)) return out;
  for (const platform of fs.readdirSync(base)) {
    const pdir = path.join(base, platform);
    if (!fs.statSync(pdir).isDirectory()) continue;
    for (const name of fs.readdirSync(pdir)) {
      const dir = path.join(pdir, name);
      const file = path.join(dir, "SKILL.md");
      if (!fs.existsSync(file)) continue;
      const meta = parseFrontmatter(fs.readFileSync(file, "utf8"));
      out.push({
        name,
        dirPlatform: platform,
        dir,
        file,
        meta,
        requires: Array.isArray(meta.requires) ? meta.requires : [],
        roles: Array.isArray(meta.roles) ? meta.roles : [],
        sections: Array.isArray(meta.sections) ? meta.sections : [],
        tags: Array.isArray(meta.tags) ? meta.tags : [],
      });
    }
  }
  return out;
}
