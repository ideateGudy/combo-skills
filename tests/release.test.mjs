import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT } from "../scripts/lib.mjs";
import { collectReleaseProvenance, resolveReleaseCommand, runReleaseChecks, validatePackageScript } from "../scripts/release-runner.mjs";
import { runRawNode } from "./helpers.mjs";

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
