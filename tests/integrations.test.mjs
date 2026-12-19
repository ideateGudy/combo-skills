import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { evaluateHookPayload } from "../scripts/antigravity-hook.mjs";
import { handleMcpRequest } from "../scripts/mcp.mjs";

test("antigravity-hook.mjs blocks destructive commands and sensitive files, and warns on post-edit debug logs", () => {
  assert.equal(evaluateHookPayload({ tool_input: { CommandLine: "rm -rf /tmp/foo" } }).decision, "deny");
  assert.equal(evaluateHookPayload({ tool_input: { Path: "/app/.env.production" } }).decision, "deny");
  assert.equal(evaluateHookPayload({ tool_input: { Path: "/app/.env.example" } }).decision, "allow");
  assert.equal(evaluateHookPayload({ tool_input: { CommandLine: "npm test" } }).decision, "allow");
  assert.equal(evaluateHookPayload({ tool_input: { Path: "src/app.ts", Content: "console.log('hi');" } }, "post").decision, "warn");
  assert.equal(evaluateHookPayload({ tool_input: { Path: "src/app.ts", Content: "export const x = 1;" } }, "post").decision, "allow");
});

test("antigravity-hook.mjs blocks source edits until ACTIVE_SKILLS.md has a planned section", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-hook-gate-"));
  try {
    const activePath = path.join(tmp, ".agent", "ACTIVE_SKILLS.md");
    fs.mkdirSync(path.dirname(activePath), { recursive: true });
    fs.writeFileSync(activePath, "# ACTIVE_SKILLS\n\nPlatform: web\n\n## Section plans\n");
    const srcFile = path.join(tmp, "src", "hero.tsx");
    assert.equal(evaluateHookPayload({ tool_input: { Path: srcFile, Content: "export const Hero = () => null;" } }, "pre", { cwd: tmp }).decision, "deny");
    assert.equal(evaluateHookPayload({ tool_input: { Path: activePath, Content: "updated" } }, "pre", { cwd: tmp }).decision, "allow");
    fs.writeFileSync(activePath, "# ACTIVE_SKILLS\n\nPlatform: web\n\n| hero | web | web-hero-section | Build hero | installed |  |\n");
    assert.equal(evaluateHookPayload({ tool_input: { Path: srcFile, Content: "export const Hero = () => null;" } }, "pre", { cwd: tmp }).decision, "allow");
    fs.writeFileSync(
      activePath,
      [
        "# ACTIVE_SKILLS",
        "",
        "Platform: web",
        "",
        "## Section plans",
        "<!-- COMBO_SECTION_PLANS_START -->",
        "| Section | Platform | Skills | Reason | Status | Verification | Checks | Paths | Planned revision | Revision | Source SHA-256 | Skill-lock SHA-256 | Verified at |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|---|",
        `| hero | web | web-hero-section | Build hero | building |  |  | ["src/hero"] |  |  |  |  |  |`,
        "<!-- COMBO_SECTION_PLANS_END -->",
      ].join("\n")
    );
    assert.equal(evaluateHookPayload({ tool_input: { Path: path.join(tmp, "src", "hero", "index.tsx"), Content: "ok" } }, "pre", { cwd: tmp }).decision, "allow");
    const outOfScope = evaluateHookPayload({ tool_input: { Path: path.join(tmp, "src", "auth", "login.ts"), Content: "bad" } }, "pre", { cwd: tmp });
    assert.equal(outOfScope.decision, "deny");
    assert.match(outOfScope.reason, /Suggested:.*plan\.mjs/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("mcp.mjs handles initialize, tools/list, and recommend_skills", () => {
  const init = handleMcpRequest({ jsonrpc: "2.0", id: 1, method: "initialize" });
  assert.equal(init.result.serverInfo.name, "combo-skills-mcp");

  const list = handleMcpRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(list.result.tools.length, 3);

  const rec = handleMcpRequest({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "recommend_skills", arguments: { platform: "web", section: "testing" } },
  });
  const items = JSON.parse(rec.result.content[0].text);
  assert.ok(items.length > 0);
});
