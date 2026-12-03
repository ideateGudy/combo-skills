#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DESTRUCTIVE_CMD_RE = /(?:rm\s+-rf\b|git\s+reset\s+--hard\b|git\s+checkout\s+--\b|git\s+clean\s+-fd|find\s+[^\n]*-exec\b|curl\s+[^\n|]+\|\s*(?:sh|bash))/i;
const SENSITIVE_FILE_RE = /(?:^|[\\/])(?:\.env(?:\.(?!example\b|template\b)[a-z0-9._-]+)?|[^\\/]+\.(?:key|pem)|id_rsa(?:\.pub)?)$/i;
const POST_SECRET_RE = /(?:\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{24,}\b|\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bAKIA[0-9A-Z]{16}\b)/;

export function evaluateHookPayload(payload, phase = "pre") {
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
