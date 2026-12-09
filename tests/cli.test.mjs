import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, detectPackageManager, loadSkills, parseFrontmatter, resolveHarness } from "../scripts/lib.mjs";
import { evaluateHookPayload } from "../scripts/antigravity-hook.mjs";
import { handleMcpRequest } from "../scripts/mcp.mjs";

const runNode = (args, opts = {}) =>
  execFileSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", ...opts });

test("parseFrontmatter parses scalar and array values", () => {
  const meta = parseFrontmatter(`---\nname: web-test\nsections: [hero, auth]\n---\n# Title`);
  assert.equal(meta.name, "web-test");
  assert.deepEqual(meta.sections, ["hero", "auth"]);
});

test("detectPackageManager detects lockfiles and packageManager field", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-pm-"));
  try {
    assert.equal(detectPackageManager(tmp), "npm");
    fs.writeFileSync(path.join(tmp, "pnpm-lock.yaml"), "");
    assert.equal(detectPackageManager(tmp), "pnpm");
    fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ packageManager: "bun@1.1.0" }));
    assert.equal(detectPackageManager(tmp), "bun");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("validate.mjs passes with 0 errors", () => {
  const out = runNode(["scripts/validate.mjs"]);
  assert.match(out, /0 error\(s\)/);
  assert.ok(loadSkills().length >= 61);
  assert.deepEqual(loadSkills().find((skill) => skill.name === "web-hero-section").roles, ["designer"]);
  assert.deepEqual(loadSkills().find((skill) => skill.name === "web-motion-ui-craft").roles, ["animator"]);
  assert.deepEqual(loadSkills().find((skill) => skill.name === "web-ui-library-research").roles, ["ui-library"]);
});

test("audit.mjs passes on clean repo and catches secrets in temp dir", () => {
  const cleanOut = runNode(["scripts/audit.mjs", "--target", "."]);
  assert.match(cleanOut, /0 error\(s\)/);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-audit-"));
  try {
    fs.writeFileSync(path.join(tmp, "leak.ts"), `const key = "${"AKIA" + "1234567890ABCDEF"}";\n`);
    assert.throws(() => runNode(["scripts/audit.mjs", "--target", tmp]));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("install.mjs enforces platform firewall and supports --agent, --hooks, --remove, and doctor.mjs", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-inst-"));
  try {
    fs.mkdirSync(path.join(tmp, ".git"));
    const baselineOut = runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--hooks", "--target", tmp]);
    assert.match(baselineOut, /Catalog revision:/);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "hooks", "hooks.json")));
    assert.ok(fs.existsSync(path.join(tmp, ".git", "hooks", "pre-commit")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-brainstorming", "SKILL.md")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-writing-plans", "SKILL.md")));
    assert.match(fs.readFileSync(path.join(tmp, ".agent", "ACTIVE_SKILLS.md"), "utf8"), /shared-superpowers-writing-plans/);
    assert.match(fs.readFileSync(path.join(tmp, ".agent", "ACTIVE_SKILLS.md"), "utf8"), /Catalog revision: [^\n]+/);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "RELEASE_CHECKS.json")));
    const workflowRule = path.join(tmp, ".agent", "rules", "00-workflow.md");
    fs.writeFileSync(workflowRule, "# Local workflow\n");
    const preview = runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--force", "--dry-run", "--target", tmp]);
    assert.match(preview, /would overwrite\s+\.agent[\\/]rules[\\/]00-workflow\.md/);
    assert.equal(fs.readFileSync(workflowRule, "utf8"), "# Local workflow\n");
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--target", tmp]);
    assert.equal(fs.readFileSync(workflowRule, "utf8"), "# Local workflow\n");
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--force", "--target", tmp]);
    assert.notEqual(fs.readFileSync(workflowRule, "utf8"), "# Local workflow\n");
    const webPlatformRule = path.join(tmp, ".agent", "rules", "platform-web.md");
    fs.writeFileSync(webPlatformRule, "# Local platform\n");
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--target", tmp]);
    assert.equal(fs.readFileSync(webPlatformRule, "utf8"), "# Local platform\n");
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--force", "--target", tmp]);
    assert.notEqual(fs.readFileSync(webPlatformRule, "utf8"), "# Local platform\n");

    assert.throws(() =>
      runNode(["scripts/install.mjs", "--platform", "web", "--skills", "backend-api-design", "--section", "api", "--target", tmp]),
    );
    assert.throws(() => runNode([
      "scripts/install.mjs", "--platform", "web",
      "--skills", "web-hero-section,web-gsap-scrolltrigger,web-ui-library-research,web-unslop,web-responsive-layout,web-react",
      "--section", "crowded", "--target", tmp,
    ]), /section skill limit exceeded/);
    assert.throws(() => runNode([
      "scripts/install.mjs", "--platform", "web", "--ui-design",
      "--skills", "web-hero-section,web-motion-ui-craft", "--section", "hero", "--target", tmp,
    ]), /web UI design requires exactly one designer and animator/);
    runNode([
      "scripts/install.mjs", "--platform", "web", "--ui-design",
      "--skills", "web-hero-section,web-motion-ui-craft,web-ui-library-research", "--section", "hero", "--target", tmp,
    ]);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "web-ui-library-research")));

    runNode(["scripts/install.mjs", "--platform", "web", "--skills", "backend-api-design", "--section", "api", "--allow-cross", "backend", "--target", tmp]);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "backend-api-design", "SKILL.md")));

    const docOut = runNode(["scripts/doctor.mjs", "--target", tmp]);
    assert.match(docOut, /0 error\(s\)/);
    const report = JSON.parse(runNode(["scripts/doctor.mjs", "--target", tmp, "--json"]));
    assert.equal(report.version, 1);
    assert.equal(report.status, "needs_attention");
    assert.ok(report.checks.some((check) => check.id === "catalog-revision" && check.status === "ok"));
    assert.ok(report.checks.some((check) => check.id === "release-check:build" && check.status === "warning"));

    runNode(["scripts/install.mjs", "--remove", "backend-api-design", "--target", tmp]);
    assert.ok(!fs.existsSync(path.join(tmp, ".agent", "skills", "backend-api-design")));

    runNode(["scripts/install.mjs", "--platform", "web", "--skills", "web-e2e-playwright", "--section", "e2e", "--target", tmp]);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "web-e2e-playwright")));
    runNode(["scripts/install.mjs", "--platform", "web", "--skills", "web-auth-security", "--section", "auth", "--prune", "--target", tmp]);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "web-e2e-playwright")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "web-auth-security")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "combo-skills")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-brainstorming")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-writing-plans")));
    runNode(["scripts/install.mjs", "--platform", "web", "--skills", "web-browser-qa", "--section", "e2e", "--target", tmp]);
    assert.ok(!fs.existsSync(path.join(tmp, ".agent", "skills", "web-e2e-playwright")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "web-browser-qa")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "web-auth-security")));

    runNode(["scripts/install.mjs", "--uninstall", "--target", tmp]);
    assert.ok(!fs.existsSync(path.join(tmp, ".agent")));
    assert.ok(!fs.existsSync(path.join(tmp, ".git", "hooks", "pre-commit")));
    assert.ok(fs.existsSync(path.join(tmp, "DESIGN.md")));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("baseline writes platform-specific rules for every platform", () => {
  for (const platform of ["web", "mobile", "desktop", "backend"]) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `cs-${platform}-`));
    try {
      runNode(["scripts/install.mjs", "--platform", platform, "--baseline", "--no-update", "--target", tmp]);
      assert.ok(fs.existsSync(path.join(tmp, ".agent", "rules", `platform-${platform}.md`)));
      assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-brainstorming", "SKILL.md")));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
});

test("doctor JSON reports configured workspace readiness without claiming release evidence", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-doctor-json-"));
  try {
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--target", tmp]);
    const releaseProfile = {
      version: 1,
      releaseTarget: "staging",
      checks: [
        { id: "build", required: true, command: ["npm", "run", "build"] },
        { id: "tests", required: true, command: ["npm", "test"] },
      ],
    };
    fs.writeFileSync(path.join(tmp, ".agent", "RELEASE_CHECKS.json"), JSON.stringify(releaseProfile, null, 2));
    const report = JSON.parse(runNode(["scripts/doctor.mjs", "--target", tmp, "--json"]));
    assert.equal(report.status, "ready");
    assert.equal(report.ready, true);
    assert.ok(report.checks.every((check) => ["ok", "warning", "error"].includes(check.status)));
    assert.equal(report.summary.error, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("UI design role enforcement is limited to web projects", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-ui-role-"));
  try {
    assert.throws(() => runNode([
      "scripts/install.mjs", "--platform", "mobile", "--ui-design",
      "--skills", "mobile-60fps-ui", "--section", "home", "--no-update", "--target", tmp,
    ]), /--ui-design currently applies to web sections only/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("role-tagged web skills automatically enforce the UI designer, animator, and library mix", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-ui-auto-"));
  try {
    assert.throws(() => runNode([
      "scripts/install.mjs", "--platform", "web", "--skills", "web-hero-section", "--section", "hero", "--no-update", "--target", tmp,
    ]), /web UI design requires exactly one designer and animator/);
    const out = runNode([
      "scripts/install.mjs", "--platform", "web", "--skills", "web-hero-section,web-motion-ui-craft,web-ui-library-research", "--section", "hero", "--no-update", "--target", tmp,
    ]);
    assert.match(out, /Installed \d+ skill\(s\)/);
    assert.match(fs.readFileSync(path.join(tmp, ".agent", "ACTIVE_SKILLS.md"), "utf8"), /Catalog revision: [^\n]+/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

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

test("resolveHarness supports all coding agents and CLI aliases", () => {
  assert.equal(resolveHarness("agy").dir, ".agent");
  assert.equal(resolveHarness("claude-cli").dir, ".claude");
  assert.equal(resolveHarness("codex-cli").dir, ".codex");
  assert.equal(resolveHarness("cursor-agent").dir, ".cursor");
  assert.equal(resolveHarness("gemini-cli").dir, ".gemini");
  assert.equal(resolveHarness("opencode").dir, ".opencode");
  assert.equal(resolveHarness("copilot-cli").pointer, ".github/copilot-instructions.md");
  assert.equal(resolveHarness("windsurf").pointer, ".windsurfrules");
  assert.equal(resolveHarness("zed").pointer, ".rules");

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-copilot-"));
  try {
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--agent", "copilot-cli", "--target", tmp]);
    assert.ok(fs.existsSync(path.join(tmp, ".github", "copilot-instructions.md")));
    assert.ok(fs.existsSync(path.join(tmp, ".github", "rules", "00-workflow.md")));
    const docOut = runNode(["scripts/doctor.mjs", "--agent", "copilot", "--target", tmp]);
    assert.match(docOut, /0 error\(s\)/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("learn.mjs records lessons in LESSONS.md and promotes to skill Pitfalls", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-learn-"));
  try {
    runNode(["scripts/install.mjs", "--platform", "web", "--skills", "web-e2e-playwright", "--section", "e2e", "--target", tmp]);
    runNode([
      "scripts/learn.mjs",
      "--error", "Flaky selector on hydration",
      "--fix", "Use getByRole with web-first expect",
      "--skill", "web-e2e-playwright",
      "--target", tmp,
    ]);
    const lessons = fs.readFileSync(path.join(tmp, ".agent", "LESSONS.md"), "utf8");
    assert.match(lessons, /Flaky selector on hydration/);
    const skillText = fs.readFileSync(path.join(tmp, ".agent", "skills", "web-e2e-playwright", "SKILL.md"), "utf8");
    assert.match(skillText, /\*\*Learned\*\*: Flaky selector on hydration/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
