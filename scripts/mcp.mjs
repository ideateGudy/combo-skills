#!/usr/bin/env node
import path from "node:path";
import readline from "node:readline";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ROOT, PLATFORMS, loadSkills } from "./lib.mjs";

const TOOLS = [
  {
    name: "list_skills",
    description: "List available combo-skills filtered optionally by platform (web, mobile, desktop, backend, shared).",
    inputSchema: {
      type: "object",
      properties: { platform: { type: "string", enum: [...PLATFORMS, "shared"] } },
    },
  },
  {
    name: "recommend_skills",
    description: "Recommend 1-3 matching skills for a project platform and section name.",
    inputSchema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: PLATFORMS },
        section: { type: "string" },
      },
      required: ["platform", "section"],
    },
  },
  {
    name: "install_skill",
    description: "Install one or more skills into a target project using scripts/install.mjs.",
    inputSchema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: PLATFORMS },
        skills: { type: "array", items: { type: "string" } },
        section: { type: "string" },
        target: { type: "string" },
        agent: { type: "string", enum: ["antigravity", "claude", "cursor", "codex"] },
        allowCross: { type: "array", items: { type: "string" } },
      },
      required: ["platform", "skills", "section"],
    },
  },
];

export function handleMcpRequest(req) {
  const { id, method, params } = req || {};
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "combo-skills-mcp", version: "1.0.0" },
      },
    };
  }
  if (method === "notifications/initialized") return null;
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};
    const skills = loadSkills();

    try {
      if (name === "list_skills") {
        const filtered = args.platform
          ? skills.filter((s) => s.dirPlatform === args.platform || s.dirPlatform === "shared")
          : skills;
        const data = filtered.map((s) => ({
          name: s.name,
          platform: s.dirPlatform,
          sections: s.sections,
          description: s.meta.description || "",
        }));
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] } };
      }

      if (name === "recommend_skills") {
        const q = String(args.section || "").toLowerCase();
        const allowed = skills.filter((s) => s.dirPlatform === args.platform || s.dirPlatform === "shared");
        const scored = allowed
          .map((s) => {
            let score = 0;
            if (s.sections.some((sec) => sec.toLowerCase() === q)) score += 3;
            if (s.sections.some((sec) => q.includes(sec.toLowerCase()) || sec.toLowerCase().includes(q))) score += 1;
            if (s.tags.some((t) => q.includes(t.toLowerCase()))) score += 1;
            if ((s.meta.description || "").toLowerCase().includes(q)) score += 1;
            return { s, score };
          })
          .filter((x) => x.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
          .map((x) => ({ name: x.s.name, platform: x.s.dirPlatform, description: x.s.meta.description || "" }));
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(scored, null, 2) }] } };
      }

      if (name === "install_skill") {
        const cliArgs = [
          path.join(ROOT, "scripts", "install.mjs"),
          "--platform", String(args.platform),
          "--skills", (args.skills || []).join(","),
          "--section", String(args.section || "-"),
        ];
        if (args.target) cliArgs.push("--target", String(args.target));
        if (args.agent) cliArgs.push("--agent", String(args.agent));
        if (Array.isArray(args.allowCross) && args.allowCross.length) {
          cliArgs.push("--allow-cross", args.allowCross.join(","));
        }
        const out = execFileSync(process.execPath, cliArgs, { encoding: "utf8" });
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: out }] } };
      }

      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: String(err.message || err) }] } };
    }
  }

  return id !== undefined ? { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } } : null;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    if (!line.trim()) return;
    try {
      const res = handleMcpRequest(JSON.parse(line));
      if (res) process.stdout.write(JSON.stringify(res) + "\n");
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: String(err.message) } }) + "\n");
    }
  });
}
