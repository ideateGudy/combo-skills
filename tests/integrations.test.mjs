import test from "node:test";
import assert from "node:assert/strict";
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
