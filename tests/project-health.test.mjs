import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { ROOT, loadSkills } from "../scripts/lib.mjs";
import { readSectionPlans, setSectionPlanStatus, writeSectionPlan } from "../scripts/section-plan.mjs";
import { collectSectionEvidence } from "../scripts/section-evidence.mjs";
import { runNode, runRawNode } from "./helpers.mjs";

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

test("doctor keeps evidence fresh for unchanged section scopes", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-scoped-doctor-"));
  try {
    const git = (...args) => execFileSync("git", ["-C", tmp, ...args], { stdio: "ignore" });
    git("init", "--quiet");
    git("config", "user.name", "Combo Skills Test");
    git("config", "user.email", "test@example.invalid");
    git("config", "commit.gpgsign", "false");
    for (const section of ["a", "b"]) {
      const directory = path.join(tmp, "src", section);
      fs.mkdirSync(directory, { recursive: true });
      fs.writeFileSync(path.join(directory, "view.mjs"), `export const section = "${section}";\n`);
    }
    git("add", "src");
    git("commit", "--quiet", "-m", "fixture");
    runNode(["scripts/install.mjs", "--platform", "web", "--baseline", "--no-update", "--target", tmp]);

    const agentDir = path.join(tmp, ".agent");
    const activeFile = path.join(agentDir, "ACTIVE_SKILLS.md");
    let activeText = fs.readFileSync(activeFile, "utf8");
    for (const section of ["a", "b"]) {
      activeText = writeSectionPlan(activeText, {
        section, platform: "web", skills: [], reason: "Scoped evidence test", status: "verifying",
      });
      const evidence = collectSectionEvidence({
        target: tmp,
        agentDir,
        summary: `Section ${section} checks passed`,
        checks: [{ name: "tests", outcome: "passed" }],
        paths: [`src/${section}`],
      });
      activeText = setSectionPlanStatus(activeText, section, "done", evidence);
    }
    fs.writeFileSync(activeFile, activeText);

    fs.writeFileSync(path.join(tmp, "src", "b", "view.mjs"), "export const section = 'b changed';\n");
    let report;
    try { report = JSON.parse(runRawNode(["scripts/doctor.mjs", "--target", tmp, "--json"])); }
    catch (error) { assert.equal(error.status, 1); report = JSON.parse(error.stdout); }
    assert.ok(!report.checks.some((check) => check.id === "section:a:stale" && check.status === "error"));
    assert.ok(report.checks.some((check) => check.id === "section:b:stale" && check.status === "error"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
