import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { HARNESSES, ROOT, detectPackageManager, loadSkills, parseFrontmatter, resolveHarness } from "../scripts/lib.mjs";
import { inspectCatalog } from "../scripts/catalog.mjs";
import { collectReleaseProvenance, resolveReleaseCommand, runReleaseChecks, validatePackageScript } from "../scripts/release-runner.mjs";
import { readSectionPlans, setSectionPlanStatus } from "../scripts/section-plan.mjs";
import { collectSectionEvidence, isSectionEvidenceCurrent } from "../scripts/section-evidence.mjs";
import { evaluateHookPayload } from "../scripts/antigravity-hook.mjs";
import { handleMcpRequest } from "../scripts/mcp.mjs";

const runRawNode = (args, opts = {}) =>
  execFileSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", ...opts });

const runNode = (args, opts = {}) => {
  if (args[0] === "scripts/install.mjs" && (args.includes("--baseline") || args.includes("--skills")) && !args.includes("--no-update")) {
    args = [...args, "--no-update"];
  }
  if (args[0] === "scripts/install.mjs" && args.includes("--skills")) {
    const value = (flag) => { const index = args.indexOf(flag); return index < 0 ? undefined : args[index + 1]; };
    const target = value("--target") || process.cwd();
    const agent = value("--agent") || "antigravity";
    const platform = value("--platform");
    const activeFile = path.join(target, resolveHarness(agent).dir, "ACTIVE_SKILLS.md");
    if (!fs.existsSync(activeFile)) {
      runRawNode(["scripts/install.mjs", "--platform", platform, "--baseline", "--no-update", "--target", target, "--agent", agent], opts);
    }
    const planArgs = ["scripts/plan.mjs", "--platform", platform, "--section", value("--section"), "--skills", value("--skills"), "--reason", "CLI test plan", "--target", target, "--agent", agent];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "--allow-cross") planArgs.push("--allow-cross", args[i + 1]);
    }
    if (args.includes("--ui-design")) planArgs.push("--ui-design");
    runRawNode(planArgs, opts);
  }
  return runRawNode(args, opts);
};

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

test("section evidence binds verification to git source and the skill lock", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-section-evidence-"));
  try {
    const git = (...args) => execFileSync("git", ["-C", tmp, ...args], { stdio: "ignore" });
    git("init", "--quiet");
    git("config", "user.name", "Combo Skills Test");
    git("config", "user.email", "test@example.invalid");
    git("config", "commit.gpgsign", "false");
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 1;\n");
    git("add", "source.mjs");
    git("commit", "--quiet", "-m", "fixture");
    const agentDir = path.join(tmp, ".agent");
    fs.mkdirSync(agentDir);
    fs.writeFileSync(path.join(agentDir, "SKILL_LOCK.json"), "{\"version\":1}\n");
    const skillFile = path.join(agentDir, "skills", "example", "SKILL.md");
    fs.mkdirSync(path.dirname(skillFile), { recursive: true });
    fs.writeFileSync(skillFile, "skill version one\n");
    const evidence = collectSectionEvidence({ target: tmp, agentDir, summary: "tests passed" });
    fs.writeFileSync(path.join(agentDir, "ACTIVE_SKILLS.md"), "Section progress is logged here.\n");
    assert.ok(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "" })));
    fs.writeFileSync(skillFile, "skill version two\n");
    assert.equal(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "" })), false);
    fs.writeFileSync(skillFile, "skill version one\n");
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 2;\n");
    assert.equal(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "" })), false);
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 1;\n");
    fs.writeFileSync(path.join(agentDir, "SKILL_LOCK.json"), "{\"version\":2}\n");
    assert.equal(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "" })), false);
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 3;\n");
    const beforeCommit = collectSectionEvidence({ target: tmp, agentDir, summary: "verified" });
    git("add", "source.mjs");
    git("commit", "--quiet", "-m", "same verified source");
    const afterCommit = collectSectionEvidence({ target: tmp, agentDir, summary: "" });
    assert.notEqual(beforeCommit.revision, afterCommit.revision);
    assert.ok(isSectionEvidenceCurrent(beforeCommit, afterCommit));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("catalog updater falls back to the local revision when refresh fails", () => {
  const calls = [];
  const catalog = inspectCatalog({
    root: "C:/catalog",
    execFileSync(command, args) {
      calls.push(args);
      if (args[2] === "pull") throw new Error("offline test fixture");
      if (args[2] === "rev-parse") return "abc123\n";
      if (args[2] === "status") return "";
      throw new Error(`unexpected git command ${args.join(" ")}`);
    },
  });
  assert.equal(catalog.revision, "abc123");
  assert.equal(catalog.update, "failed");
  assert.match(catalog.warning, /offline test fixture/);
  assert.equal(calls.filter((args) => args[2] === "pull").length, 1);
});

test("release runner validates and executes configured checks without a shell", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-release-runner-"));
  try {
    fs.writeFileSync(path.join(tmp, "pass.mjs"), "process.exitCode = 0;\n");
    fs.writeFileSync(path.join(tmp, "fail.mjs"), "process.exitCode = 3;\n");
    const profile = {
      version: 1,
      releaseTarget: "staging",
      checks: [
        { id: "build", required: true, command: [process.execPath, "pass.mjs"] },
        { id: "tests", required: true, command: [process.execPath, "fail.mjs"] },
        { id: "rollback", required: false, command: [] },
      ],
    };
    const report = runReleaseChecks(profile, { target: tmp, showOutput: false });
    assert.equal(report.status, "failed");
    assert.deepEqual(report.checks.map((check) => check.status), ["passed", "failed", "skipped"]);
    assert.ok(report.checks[1].exitCode !== 0);
    assert.equal("command" in report.checks[0], false);
    const invalid = runReleaseChecks({ ...profile, checks: [{ ...profile.checks[0], command: ["node", "missing.mjs"] }] }, { target: tmp, showOutput: false });
    assert.equal(invalid.checks[0].status, "invalid");
    assert.match(invalid.checks[0].error, /does not exist/);
    const shellCommand = runReleaseChecks({ ...profile, checks: [{ ...profile.checks[0], command: ["cmd.exe", "/c", "echo unsafe"] }] }, { target: tmp, showOutput: false });
    assert.equal(shellCommand.checks[0].status, "invalid");
    fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ scripts: { verify: "node pass.mjs" } }));
    const packageCheck = runReleaseChecks({
      version: 1,
      releaseTarget: "staging",
      checks: [{ id: "verify", required: true, command: ["npm", "run", "verify"] }],
    }, { target: tmp, showOutput: false });
    assert.equal(packageCheck.checks[0].status, "passed");
    const missingPackageScript = runReleaseChecks({
      version: 1,
      releaseTarget: "staging",
      checks: [{ id: "missing", required: true, command: ["npm", "run", "not-defined"] }],
    }, { target: tmp, showOutput: false });
    assert.equal(missingPackageScript.checks[0].status, "invalid");

    const workspace = path.join(tmp, "packages", "ui");
    fs.mkdirSync(workspace, { recursive: true });
    fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ workspaces: ["packages/*"] }));
    fs.writeFileSync(path.join(workspace, "package.json"), JSON.stringify({ name: "@test/ui", scripts: { build: "node build.mjs" } }));
    fs.writeFileSync(path.join(workspace, "build.mjs"), "process.exitCode = 0;\n");
    const workspaceCheck = runReleaseChecks({
      version: 1,
      releaseTarget: "staging",
      checks: [{ id: "workspace-build", required: true, command: ["npm", "run", "build", "--workspace", "@test/ui"] }],
    }, { target: tmp, showOutput: false });
    assert.equal(workspaceCheck.checks[0].status, "passed");
    assert.throws(() => resolveReleaseCommand(["npm", "run", "test", "--workspace", "@test/ui"], tmp), /missing from workspace/);
    const nested = path.join(tmp, "packages", "nested", "tooling");
    fs.mkdirSync(nested, { recursive: true });
    fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ workspaces: ["packages/**"] }));
    fs.writeFileSync(path.join(nested, "package.json"), JSON.stringify({ name: "@test/tooling", scripts: { build: "node build.mjs", lint: "node build.mjs" } }));
    fs.writeFileSync(path.join(nested, "build.mjs"), "process.exitCode = 0;\n");
    const nestedCheck = runReleaseChecks({ version: 1, releaseTarget: "staging", checks: [
      { id: "nested-lint", required: true, command: ["npm", "run", "lint", "--workspace", "@test/tooling"] },
    ] }, { target: tmp, showOutput: false });
    assert.equal(nestedCheck.checks[0].status, "passed");
    const workspaceRoot = JSON.parse(fs.readFileSync(path.join(tmp, "package.json"), "utf8"));
    validatePackageScript("pnpm", ["--filter", "@test/*", "run", "build"], tmp, workspaceRoot);
    validatePackageScript("pnpm", ["--filter", "@test/*", "build"], tmp, workspaceRoot);
    validatePackageScript("pnpm", ["-r", "run", "build"], tmp, workspaceRoot);
    validatePackageScript("yarn", ["workspace", "@test/ui", "run", "build"], tmp, workspaceRoot);
    validatePackageScript("yarn", ["workspace", "@test/ui", "build"], tmp, workspaceRoot);
    validatePackageScript("bun", ["run", "--filter", "@test/*", "build"], tmp, workspaceRoot);
    validatePackageScript("bun", ["--filter", "@test/*", "build"], tmp, workspaceRoot);
    validatePackageScript("bun", ["--workspaces", "run", "build"], tmp, workspaceRoot);
    validatePackageScript("npm", ["run", "--workspace", "@test/ui", "build"], tmp, workspaceRoot);
    validatePackageScript("npm", ["run", "build", "--workspaces"], tmp, workspaceRoot);
    validatePackageScript("pnpm", ["--filter", "*", "--filter", "!@test/ui", "run", "lint"], tmp, workspaceRoot);
    assert.throws(() => validatePackageScript("bun", ["--filter", "@missing/*", "build"], tmp, workspaceRoot), /matches no package/);

    fs.writeFileSync(path.join(tmp, "deploy.mjs"), "process.exitCode = 0;\n");
    const gated = { version: 1, releaseTarget: "staging", checks: [
      { id: "deploy", kind: "deployment", environment: "staging", required: true, command: [process.execPath, "deploy.mjs"] },
      { id: "rollback", kind: "rollback", environment: "staging", required: false, command: [process.execPath, "deploy.mjs"] },
    ] };
    const defaultReport = runReleaseChecks(gated, { target: tmp, showOutput: false });
    assert.equal(defaultReport.status, "passed_with_skips");
    assert.deepEqual(defaultReport.checks.map((check) => check.status), ["skipped", "skipped"]);
    assert.match(defaultReport.checks[0].reason, /environment staging not selected/);
    const deploymentReport = runReleaseChecks(gated, { target: tmp, environment: "staging", includeDeployments: true, showOutput: false });
    assert.equal(deploymentReport.checks[0].status, "passed");
    assert.equal(deploymentReport.checks[1].status, "skipped");
    const rollbackReport = runReleaseChecks(gated, { target: tmp, environment: "staging", includeDeployments: true, includeRollbacks: true, showOutput: false });
    assert.equal(rollbackReport.checks[1].status, "passed");
    assert.equal(runReleaseChecks(gated, { target: tmp, environment: "staging", showOutput: false }).status, "blocked");
    assert.throws(() => runReleaseChecks({ ...gated, checks: [{ ...gated.checks[0], environment: "local" }] }, { target: tmp }), /must target staging or production/);

    const manual = { version: 1, releaseTarget: "production", checks: [{ id: "approval", kind: "manual", environment: "production", required: true, command: [] }] };
    assert.equal(runReleaseChecks(manual, { target: tmp, environment: "production", showOutput: false }).status, "failed");
    const evidenced = runReleaseChecks(manual, { target: tmp, environment: "production", evidence: new Map([["approval", "https://tracker.example/releases/123"]]), showOutput: false });
    assert.equal(evidenced.checks[0].status, "evidence_recorded");
    assert.equal(runReleaseChecks(manual, { target: tmp, environment: "production", evidence: new Map([["approval", "https://tracker.example/?token=secret"]]), showOutput: false }).status, "failed");
    assert.equal(runReleaseChecks(manual, { target: tmp, environment: "production", evidence: new Map([["approval", "https://tracker.example/?access_token=secret"]]), showOutput: false }).status, "failed");

    const agentDir = path.join(tmp, ".agent");
    fs.mkdirSync(agentDir, { recursive: true });
    fs.writeFileSync(path.join(agentDir, "SKILL_LOCK.json"), "{}\n");
    const provenance = collectReleaseProvenance({ target: tmp, agentDir, profileBytes: Buffer.from(JSON.stringify(manual)) });
    assert.match(provenance.profileSha256, /^[a-f0-9]{64}$/);
    assert.match(provenance.skillLockSha256, /^[a-f0-9]{64}$/);

    fs.writeFileSync(path.join(agentDir, "RELEASE_CHECKS.json"), JSON.stringify({
      version: 1,
      releaseTarget: "staging",
      checks: [{ id: "build", required: true, command: [process.execPath, "pass.mjs"] }],
    }));
    const cliReport = JSON.parse(runRawNode(["scripts/release.mjs", "--target", tmp, "--json"]));
    assert.equal(cliReport.status, "passed");
    const savedReport = fs.readFileSync(path.join(agentDir, "RELEASE_REPORT.json"), "utf8");
    const dryReport = JSON.parse(runRawNode(["scripts/release.mjs", "--target", tmp, "--json", "--dry-run"]));
    assert.equal(dryReport.status, "planned");
    assert.equal(fs.readFileSync(path.join(agentDir, "RELEASE_REPORT.json"), "utf8"), savedReport);
    fs.writeFileSync(path.join(agentDir, "RELEASE_CHECKS.json"), JSON.stringify({
      version: 1,
      releaseTarget: "staging",
      checks: [{ id: "deploy", kind: "deployment", environment: "staging", required: true, command: [process.execPath, "deploy.mjs"] }],
    }));
    const blockedCli = spawnSync(process.execPath, ["scripts/release.mjs", "--target", tmp, "--environment", "staging", "--json"], { cwd: ROOT, encoding: "utf8" });
    assert.equal(blockedCli.status, 1);
    assert.equal(JSON.parse(blockedCli.stdout).status, "blocked");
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
    assert.throws(() => runRawNode([
      "scripts/install.mjs", "--platform", "web", "--skills", "shared-testing", "--section", "unplanned", "--no-update", "--target", tmp,
    ]), /no matching recorded plan/);
    runRawNode(["scripts/plan.mjs", "--platform", "web", "--section", "mismatched", "--skills", "shared-testing", "--reason", "Plan mismatch fixture", "--target", tmp]);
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
    assert.equal(spawnSync(process.execPath, ["scripts/doctor.mjs", "--target", tmp, "--json", "--strict"], { cwd: ROOT }).status, 0);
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
      runRawNode(["scripts/plan.mjs", "--platform", "web", "--section", "smoke", "--skills", "shared-testing", "--reason", "Harness lifecycle coverage", "--agent", agentName, "--target", tmp]);
      runRawNode(["scripts/install.mjs", "--platform", "web", "--skills", "shared-testing", "--section", "smoke", "--agent", agentName, "--no-update", "--target", tmp]);
      const activeFile = path.join(activeDir, "ACTIVE_SKILLS.md");
      assert.match(fs.readFileSync(activeFile, "utf8"), /\| smoke \| web \| shared-testing \| Harness lifecycle coverage \| installed \|\s+\|/);
      runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "building", "--agent", agentName, "--target", tmp]);
      runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "verifying", "--agent", agentName, "--target", tmp]);
      assert.throws(() => runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--agent", agentName, "--target", tmp]));
      assert.throws(() => runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--evidence", "Checks attempted", "--check", "tests=failed", "--agent", agentName, "--target", tmp]));
      fs.writeFileSync(activeFile, setSectionPlanStatus(fs.readFileSync(activeFile, "utf8"), "smoke", "done"));
      let incomplete;
      try { runRawNode(["scripts/doctor.mjs", "--agent", agentName, "--target", tmp, "--json"]); }
      catch (error) { assert.equal(error.status, 1); incomplete = JSON.parse(error.stdout); }
      assert.ok(incomplete.checks.some((check) => check.id === "section:smoke" && check.status === "error"));
      runRawNode(["scripts/section.mjs", "--section", "smoke", "--status", "done", "--evidence", "Section checks completed", "--check", "tests=passed", "--check", "audit=passed", "--agent", agentName, "--target", tmp]);
      const completedPlan = readSectionPlans(fs.readFileSync(activeFile, "utf8"))[0];
      assert.equal(completedPlan.verification, "Section checks completed");
      assert.deepEqual(completedPlan.checks, [{ name: "tests", outcome: "passed" }, { name: "audit", outcome: "passed" }]);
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
