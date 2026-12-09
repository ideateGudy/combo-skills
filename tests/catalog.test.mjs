import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { detectPackageManager, parseFrontmatter } from "../scripts/lib.mjs";
import { inspectCatalog } from "../scripts/catalog.mjs";
import { collectSectionEvidence, isSectionEvidenceCurrent } from "../scripts/section-evidence.mjs";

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
    fs.mkdirSync(path.join(tmp, "sections", "a"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "sections", "b"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "sections", "a", "view.mjs"), "export const section = 'a';\n");
    fs.writeFileSync(path.join(tmp, "sections", "b", "view.mjs"), "export const section = 'b';\n");
    git("add", "source.mjs", "sections");
    git("commit", "--quiet", "-m", "fixture");
    const agentDir = path.join(tmp, ".agent");
    fs.mkdirSync(agentDir);
    fs.writeFileSync(path.join(agentDir, "SKILL_LOCK.json"), "{\"version\":1}\n");
    const skillFile = path.join(agentDir, "skills", "example", "SKILL.md");
    fs.mkdirSync(path.dirname(skillFile), { recursive: true });
    fs.writeFileSync(skillFile, "skill version one\n");
    const evidence = collectSectionEvidence({ target: tmp, agentDir, summary: "tests passed", paths: ["."] });
    fs.writeFileSync(path.join(agentDir, "ACTIVE_SKILLS.md"), "Section progress is logged here.\n");
    assert.ok(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: ["."] })));
    const sectionA = collectSectionEvidence({ target: tmp, agentDir, summary: "A passed", paths: ["sections/a"] });
    const sectionB = collectSectionEvidence({ target: tmp, agentDir, summary: "B passed", paths: ["sections/b"] });
    fs.writeFileSync(path.join(tmp, "sections", "b", "view.mjs"), "export const section = 'b changed';\n");
    assert.ok(isSectionEvidenceCurrent(sectionA, collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: sectionA.paths })));
    assert.equal(isSectionEvidenceCurrent(sectionB, collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: sectionB.paths })), false);
    fs.writeFileSync(path.join(tmp, "sections", "b", "view.mjs"), "export const section = 'b';\n");
    fs.writeFileSync(skillFile, "skill version two\n");
    assert.equal(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: ["."] })), false);
    fs.writeFileSync(skillFile, "skill version one\n");
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 2;\n");
    assert.equal(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: ["."] })), false);
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 1;\n");
    fs.writeFileSync(path.join(agentDir, "SKILL_LOCK.json"), "{\"version\":2}\n");
    assert.equal(isSectionEvidenceCurrent(evidence, collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: ["."] })), false);
    fs.writeFileSync(path.join(tmp, "source.mjs"), "export const value = 3;\n");
    const beforeCommit = collectSectionEvidence({ target: tmp, agentDir, summary: "verified", paths: ["."] });
    git("add", "source.mjs");
    git("commit", "--quiet", "-m", "same verified source");
    const afterCommit = collectSectionEvidence({ target: tmp, agentDir, summary: "", paths: ["."] });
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
