#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readSectionPlans } from "./section-plan.mjs";

const DESTRUCTIVE_CMD_RE = /(?:rm\s+-rf\b|git\s+reset\s+--hard\b|git\s+checkout\s+--\b|git\s+clean\s+-fd|find\s+[^\n]*-exec\b|curl\s+[^\n|]+\|\s*(?:sh|bash))/i;
const SENSITIVE_FILE_RE = /(?:^|[\\/])(?:\.env(?:\.(?!example\b|template\b)[a-z0-9._-]+)?|[^\\/]+\.(?:key|pem)|id_rsa(?:\.pub)?)$/i;
const POST_SECRET_RE = /(?:\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{24,}\b|\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bAKIA[0-9A-Z]{16}\b)/;

const META_FILE_RE = /(?:^|[\\/])(?:\.(?:agent|claude|codex|cursor|gemini|opencode|git)|node_modules)(?:[\\/]|$)|(?:^|[\\/])(?:AGENTS|GEMINI|DESIGN|SKILLS|ACTIVE_SKILLS|README)\.md$/i;
const SECTION_ROW_RE = /^\|\s*[^|]+?\s*\|\s*[^|]+?\s*\|\s*[^|]+?\s*\|\s*[^|]+?\s*\|\s*(?:planned|installed|building|verifying|done)\s*\|/m;
const HOOK_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOOK_AGENT_DIRS = [".agent", ".claude", ".codex", ".cursor", ".gemini", ".opencode"];

function inferSectionHint(relFile, platform) {
  const normalized = relFile.replaceAll("\\", "/").toLowerCase();
  const base = path.basename(normalized, path.extname(normalized));
  const tokens = normalized.split(/[/_.-]+/).filter((t) => t.length > 2 && !["src", "app", "lib", "components", "pages", "index", "main"].includes(t));
  const section = base && !["index", "main", "app"].includes(base) ? base : (tokens[0] || "feature");
  let recommended = [];
  try {
    const registryPath = path.join(HOOK_DIR, "..", "registry.json");
    if (fs.existsSync(registryPath)) {
      const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
      const candidates = (registry.skills || []).filter((s) => s.platform === platform || s.platform === "shared");
      recommended = candidates
        .map((s) => {
          const hay = `${s.name} ${(s.sections || []).join(" ")} ${(s.tags || []).join(" ")}`.toLowerCase();
          const score = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
          return { name: s.name, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((x) => x.name);
    }
  } catch { /* keep hint best-effort */ }
  const skillsArg = recommended.length ? recommended.join(",") : `${platform || "shared"}-<skill>`;
  const scopeDir = path.posix.dirname(normalized);
  const scope = scopeDir && scopeDir !== "." ? scopeDir : normalized;
  return `Suggested: node .agent/.skills-source/scripts/plan.mjs --platform ${platform || "<p>"} --section "${section}" --skills ${skillsArg} --reason "Cover ${section}" --path ${scope} --target .`;
}

function fileMatchesScope(relFile, scopes) {
  const normalized = relFile.replaceAll("\\", "/").replace(/^\.\//, "");
  return scopes.some((raw) => {
    const scope = String(raw || "").replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/$/, "");
    if (!scope || scope === ".") return true;
    return normalized === scope || normalized.startsWith(`${scope}/`);
  });
}

function checkSectionTaskGate(targetPath, cwd = process.cwd()) {
  if (!targetPath || META_FILE_RE.test(targetPath)) return null;
  let dir = path.resolve(cwd);
  if (path.isAbsolute(targetPath)) dir = path.dirname(targetPath);

  while (true) {
    for (const agentDir of HOOK_AGENT_DIRS) {
      const activeFile = path.join(dir, agentDir, "ACTIVE_SKILLS.md");
      if (!fs.existsSync(activeFile)) continue;
      const text = fs.readFileSync(activeFile, "utf8");
      const relActive = path.relative(dir, activeFile).replaceAll("\\", "/") || `${agentDir}/ACTIVE_SKILLS.md`;
      const platform = text.match(/^Platform:\s*(\S+)/m)?.[1] || "";
      const absTarget = path.isAbsolute(targetPath) ? targetPath : path.resolve(cwd, targetPath);
      const relFile = path.relative(dir, absTarget).replaceAll("\\", "/");
      const structuredPlans = readSectionPlans(text);

      if (structuredPlans.length) {
        const activePlans = structuredPlans.filter((p) => ["planned", "installed", "building", "verifying"].includes(p.status));
        const plansToCheck = activePlans.length ? activePlans : structuredPlans;
        const scopedPlans = plansToCheck.filter((p) => Array.isArray(p.paths) && p.paths.length > 0);
        if (!scopedPlans.length) return null;
        if (scopedPlans.some((p) => fileMatchesScope(relFile, p.paths))) return null;
        const allowed = [...new Set(scopedPlans.flatMap((p) => p.paths))].join(", ");
        return `Blocked by combo-skills scope gate: "${relFile}" is outside planned section scope(s) [${allowed}] in ${relActive}. ${inferSectionHint(relFile, platform)}`;
      }

      if (SECTION_ROW_RE.test(text)) return null;
      return `Blocked by combo-skills task gate: no section is planned/installed in ${relActive}. Run plan.mjs -> install.mjs and read the section SKILL.md(s) before editing source files. ${inferSectionHint(relFile, platform)}`;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

export function evaluateHookPayload(payload, phase = "pre", options = {}) {
  if (!payload || typeof payload !== "object") return { decision: "allow" };
  const input = payload.tool_input && typeof payload.tool_input === "object" ? payload.tool_input : payload;

  if (phase === "post") {
    const targetPath = String(input.Path || input.path || input.file_path || "");
    const content = String(input.Content || input.Replacement || input.content || "");
    if (content && POST_SECRET_RE.test(content)) {
      return { decision: "warn", reason: "PostToolUse warning: potential secret pattern written; move to .env before committing." };
    }
    if (targetPath && /\.(?:js|mjs|cjs|ts|tsx|jsx)$/i.test(targetPath) && /\b(?:console\.log|debugger)\b/.test(content)) {
      return { decision: "warn", reason: `PostToolUse note: debug statement (console.log/debugger) in ${path.basename(targetPath)} — remove before finishing section.` };
    }
    return { decision: "allow" };
  }

  const cmd = String(input.CommandLine || input.command || "");
  if (cmd && DESTRUCTIVE_CMD_RE.test(cmd)) {
    return {
      decision: "deny",
      reason: "Blocked by combo-skills guardrail: destructive or remote-pipe shell command requires explicit user confirmation.",
    };
  }

  const targetPath = String(input.Path || input.path || input.file_path || "");
  if (targetPath && SENSITIVE_FILE_RE.test(targetPath)) {
    return {
      decision: "deny",
      reason: `Blocked by combo-skills guardrail: access to sensitive file "${path.basename(targetPath)}" is restricted.`,
    };
  }

  const isWritePayload = Boolean(input.Content !== undefined || input.Replacement !== undefined || input.Edits !== undefined || input.content !== undefined);
  if (isWritePayload && targetPath) {
    const gateError = checkSectionTaskGate(targetPath, options.cwd);
    if (gateError) {
      return {
        decision: "deny",
        reason: gateError,
      };
    }
  }

  return { decision: "allow" };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const phase = process.argv.includes("--post") ? "post" : "pre";
  let raw = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => { raw += chunk; });
  process.stdin.on("end", () => {
    try {
      const payload = raw.trim() ? JSON.parse(raw) : {};
      process.stdout.write(JSON.stringify(evaluateHookPayload(payload, phase)) + "\n");
    } catch {
      process.stdout.write(JSON.stringify({ decision: "allow" }) + "\n");
    }
  });
}
