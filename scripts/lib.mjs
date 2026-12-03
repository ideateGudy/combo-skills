import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Default Antigravity workspace folder. Override via --agent in install.mjs.
export const AGENT_DIR = ".agent";
export const HARNESSES = {
  antigravity: { dir: ".agent", pointer: "GEMINI.md" },
  claude:      { dir: ".claude", pointer: "CLAUDE.md" },
  cursor:      { dir: ".cursor", pointer: ".cursorrules" },
  codex:       { dir: ".codex", pointer: "AGENTS.md" },
};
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
        sections: Array.isArray(meta.sections) ? meta.sections : [],
        tags: Array.isArray(meta.tags) ? meta.tags : [],
      });
    }
  }
  return out;
}
