import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { HARNESSES, ROOT, resolveHarness } from "../scripts/lib.mjs";
import { readSectionPlans, setSectionPlanStatus } from "../scripts/section-plan.mjs";
import { runNode, runRawNode } from "./helpers.mjs";

test("install.mjs enforces platform firewall and supports --agent, --hooks, --remove, and doctor.mjs", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-inst-"));
  try {
    fs.mkdirSync(path.join(tmp, ".git"));
    const baselineOut = runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--hooks", "--target", tmp]);
    assert.match(baselineOut, /Catalog revision:/);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "hooks", "hooks.json")));
    assert.ok(fs.existsSync(path.join(tmp, ".git", "hooks", "pre-commit")));
    const installedSkillsMd = fs.readFileSync(path.join(tmp, "SKILLS.md"), "utf8");
    assert.match(installedSkillsMd, /### web/);
    assert.match(installedSkillsMd, /### shared/);
    assert.doesNotMatch(installedSkillsMd, /### mobile/);
    assert.doesNotMatch(installedSkillsMd, /### backend/);
    const briefDoctor = runRawNode(["scripts/doctor.mjs", "--target", tmp, "--brief"]);
    assert.doesNotMatch(briefDoctor, /^ok:/m);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-brainstorming", "SKILL.md")));
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "skills", "shared-superpowers-writing-plans", "SKILL.md")));
    assert.match(fs.readFileSync(path.join(tmp, ".agent", "ACTIVE_SKILLS.md"), "utf8"), /shared-superpowers-writing-plans/);
    assert.match(fs.readFileSync(path.join(tmp, ".agent", "ACTIVE_SKILLS.md"), "utf8"), /Catalog revision: [^\n]+/);
    assert.ok(fs.existsSync(path.join(tmp, ".agent", "RELEASE_CHECKS.json")));
    assert.throws(() => runRawNode([
      "scripts/install.mjs", "--platform", "web", "--skills", "shared-testing", "--section", "unplanned", "--no-update", "--target", tmp,
    ]), /no matching recorded plan/);
    runRawNode(["scripts/plan.mjs", "--platform", "web", "--section", "mismatched", "--skills", "shared-testing", "--reason", "Plan mismatch fixture", "--path", ".", "--target", tmp]);
    assert.throws(() => runRawNode([
      "scripts/install.mjs", "--platform", "web", "--skills", "shared-api-client", "--section", "mismatched", "--no-update", "--target", tmp,
    ]), /no matching recorded plan/);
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
    let strictReport;
    try { runRawNode(["scripts/doctor.mjs", "--target", tmp, "--json", "--strict"]); }
    catch (error) { strictReport = JSON.parse(error.stdout); assert.equal(error.status, 2); }
    assert.equal(strictReport.status, "needs_attention");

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

test("section completion rejects changed source outside all planned section scopes", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-section-scope-"));
  try {
    const git = (...args) => execFileSync("git", ["-C", tmp, ...args], { stdio: "ignore" });
    git("init", "--quiet");
    git("config", "user.name", "Combo Skills Test");
    git("config", "user.email", "test@example.invalid");
    git("config", "commit.gpgsign", "false");
    fs.mkdirSync(path.join(tmp, "src", "feature"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "src", "feature", "view.mjs"), "export const value = 1;\n");
    git("add", "src");
    git("commit", "--quiet", "-m", "fixture");
    runRawNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--target", tmp]);
    runRawNode(["scripts/plan.mjs", "--platform", "web", "--section", "feature", "--skills", "shared-testing", "--reason", "Scope enforcement fixture", "--path", "src/feature", "--target", tmp]);
    runRawNode(["scripts/install.mjs", "--platform", "web", "--skills", "shared-testing", "--section", "feature", "--no-update", "--target", tmp]);
    const profilePath = path.join(tmp, ".agent", "RELEASE_CHECKS.json");
    fs.writeFileSync(profilePath, JSON.stringify({
      version: 1,
      releaseTarget: "scope fixture",
      checks: [{ id: "tests", kind: "command", environment: "local", required: true, command: ["node", "-e", "process.exit(0)"] }],
    }));
    runRawNode(["scripts/section.mjs", "--section", "feature", "--status", "building", "--target", tmp]);
    runRawNode(["scripts/section.mjs", "--section", "feature", "--status", "verifying", "--target", tmp]);
    fs.mkdirSync(path.join(tmp, "src", "unassigned"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "src", "unassigned", "view.mjs"), "export const value = 2;\n");
    const result = spawnSync(process.execPath, ["scripts/section.mjs", "--section", "feature", "--status", "done", "--evidence", "Scope test", "--check", "tests", "--target", tmp], { cwd: ROOT, encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /changed source since planning is outside this section's scope: .*src\/unassigned\/view\.mjs/);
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

test("all supported agent harnesses complete baseline, plan, install, doctor, and uninstall lifecycle", () => {
  assert.equal(resolveHarness("agy").dir, ".agent");
  assert.equal(resolveHarness("claude-cli").dir, ".claude");
  assert.equal(resolveHarness("codex-cli").dir, ".codex");
  assert.equal(resolveHarness("cursor-agent").dir, ".cursor");
  assert.equal(resolveHarness("gemini-cli").dir, ".gemini");
  assert.equal(resolveHarness("opencode").dir, ".opencode");
  assert.equal(resolveHarness("copilot-cli").pointer, ".github/copilot-instructions.md");
  assert.equal(resolveHarness("windsurf").pointer, ".windsurfrules");
  assert.equal(resolveHarness("zed").pointer, ".rules");

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-harnesses-"));
  try {
    const workflow = path.join(tmp, ".github", "workflows", "user-workflow.yml");
    fs.mkdirSync(path.dirname(workflow), { recursive: true });
    fs.writeFileSync(workflow, "name: keep me\n");
    for (const agentName of Object.keys(HARNESSES)) {
      const agent = resolveHarness(agentName);
      runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--agent", agentName, "--target", tmp]);
      const activeDir = path.join(tmp, agent.dir);
      assert.ok(fs.existsSync(path.join(activeDir, "rules", "00-workflow.md")), `${agentName} baseline rules`);
      assert.ok(fs.existsSync(path.join(activeDir, "SKILL_LOCK.json")), `${agentName} skill lock`);
      runRawNode(["scripts/plan.mjs", "--platform", "web", "--section", "smoke", "--skills", "shared-testing", "--reason", "Harness lifecycle coverage", "--path", "src/smoke", "--agent", agentName, "--target", tmp]);
      const releaseProfilePath = path.join(activeDir, "RELEASE_CHECKS.json");
      fs.writeFileSync(releaseProfilePath, JSON.stringify({
        version: 1,
        releaseTarget: "test fixture",
        checks: [
          { id: "tests", kind: "command", environment: "local", required: true, command: ["node", "-e", "process.exit(0)"] },
          { id: "audit", kind: "command", environment: "local", required: true, command: ["node", "-e", "process.exit(1)"] },
        ],
      }, null, 2));
      runRawNode(["scripts/install.mjs", "--platform", "web", "--skills", "shared-testing", "--section", "smoke", "--agent", agentName, "--no-update", "--target", tmp]);
      const activeFile = path.join(activeDir, "ACTIVE_SKILLS.md");
      assert.match(fs.readFileSync(activeFile, "utf8"), /\| smoke \| web \| shared-testing \| Harness lifecycle coverage \| installed \|\s+\|/);
      runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "building", "--agent", agentName, "--target", tmp]);
      runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "verifying", "--agent", agentName, "--target", tmp]);
      assert.throws(() => runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--agent", agentName, "--target", tmp]));
      assert.throws(() => runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--evidence", "Checks attempted", "--check", "tests=failed", "--agent", agentName, "--target", tmp]));
      assert.throws(() => runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--evidence", "Checks attempted", "--check", "tests", "--path", "../outside", "--agent", agentName, "--target", tmp]));
      fs.writeFileSync(activeFile, setSectionPlanStatus(fs.readFileSync(activeFile, "utf8"), "smoke", "done"));
      let incomplete;
      try { runRawNode(["scripts/doctor.mjs", "--agent", agentName, "--target", tmp, "--json"]); }
      catch (error) { assert.equal(error.status, 1); incomplete = JSON.parse(error.stdout); }
      assert.ok(incomplete.checks.some((check) => check.id === "section:smoke" && check.status === "error"));
      fs.mkdirSync(path.join(tmp, "src", "smoke"), { recursive: true });
      assert.throws(() => runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--evidence", "Checks attempted", "--check", "tests", "--check", "audit", "--agent", agentName, "--target", tmp]));
      fs.writeFileSync(releaseProfilePath, JSON.stringify({
        version: 1,
        releaseTarget: "test fixture",
        checks: [
          { id: "tests", kind: "command", environment: "local", required: true, command: ["node", "-e", "process.exit(0)"] },
          { id: "audit", kind: "command", environment: "local", required: true, command: ["node", "-e", "process.exit(0)"] },
        ],
      }, null, 2));
      runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--evidence", "Section checks completed", "--check", "tests", "--check", "audit", "--agent", agentName, "--target", tmp]);
      const completedPlan = readSectionPlans(fs.readFileSync(activeFile, "utf8"))[0];
      assert.equal(completedPlan.verification, "Section checks completed");
      assert.deepEqual(completedPlan.checks.map(({ name, outcome, exitCode }) => ({ name, outcome, exitCode })), [
        { name: "tests", outcome: "passed", exitCode: 0 },
        { name: "audit", outcome: "passed", exitCode: 0 },
      ]);
      assert.deepEqual(completedPlan.paths, ["src/smoke"]);
      const report = JSON.parse(runRawNode(["scripts/doctor.mjs", "--agent", agentName, "--target", tmp, "--json"]));
      assert.equal(report.summary.error, 0, `${agentName} doctor errors`);
      assert.ok(report.checks.some((check) => check.id === "section:smoke:source" && check.status === "warning"));
      let strictWarning;
      try { runRawNode(["scripts/doctor.mjs", "--agent", agentName, "--target", tmp, "--json", "--strict"]); }
      catch (error) { assert.equal(error.status, 2); strictWarning = JSON.parse(error.stdout); }
      assert.equal(strictWarning.status, "needs_attention");
      assert.ok(report.checks.some((check) => check.id === "skill-lock" && check.status === "ok"), `${agentName} skill hashes`);
      if (agentName === "antigravity") {
        const lockPath = path.join(activeDir, "SKILL_LOCK.json");
        const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
        lock.catalogRevision = `${lock.catalogRevision}-changed`;
        fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
        let staleEvidence;
        try { runRawNode(["scripts/doctor.mjs", "--agent", agentName, "--target", tmp, "--json"]); }
        catch (error) { assert.equal(error.status, 1); staleEvidence = JSON.parse(error.stdout); }
        assert.ok(staleEvidence.checks.some((check) => check.id === "section:smoke:stale" && check.status === "error"));
        fs.appendFileSync(path.join(activeDir, "skills", "shared-testing", "SKILL.md"), "\nLocal modification\n");
        let drift;
        try { runRawNode(["scripts/doctor.mjs", "--agent", agentName, "--target", tmp, "--json"]); }
        catch (error) { drift = JSON.parse(error.stdout); }
        assert.ok(drift.checks.some((check) => check.id === "skill-lock:shared-testing" && check.status === "warning"));
      }
      runNode(["scripts/install.mjs", "--uninstall", "--agent", agentName, "--target", tmp]);
      assert.ok(!fs.existsSync(path.join(activeDir, "skills", "shared-testing")), `${agentName} skill cleanup`);
      assert.ok(fs.existsSync(workflow), `${agentName} uninstall preserves existing GitHub workflows`);
    }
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
