#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createSkillLock } from "./skill-lock.mjs";

const execGit = (directory, args, encoding = "utf8") => execFileSync("git", ["-C", directory, ...args], {
  encoding,
  stdio: ["ignore", "pipe", "ignore"],
  timeout: 10000,
  maxBuffer: 100 * 1024 * 1024,
});

export function sectionCheckFingerprint(check) {
  return crypto.createHash("sha256").update(JSON.stringify({
    id: check.id,
    kind: check.kind || "command",
    environment: check.environment || "local",
    command: check.command,
  })).digest("hex");
}

export function readGitRevision(target) {
  try {
    const repoRoot = execGit(target, ["rev-parse", "--show-toplevel"]).trim();
    return execGit(repoRoot, ["rev-parse", "HEAD"]).trim();
  } catch { return null; }
}

export function findChangedSourceOutsideScopes({ target, agentDir, plannedRevision, paths }) {
  if (!plannedRevision) return null;
  const repoRoot = fs.realpathSync.native(execGit(target, ["rev-parse", "--show-toplevel"]).trim());
  const targetPath = path.relative(repoRoot, fs.realpathSync.native(target)).replaceAll(path.sep, "/");
  const agentPath = path.relative(repoRoot, fs.realpathSync.native(agentDir)).replaceAll(path.sep, "/");
  const excluded = (file) => agentPath && (file === agentPath || file.startsWith(`${agentPath}/`));
  const repoScopes = normalizeEvidencePaths(paths, target).map((scope) => scope === "." ? "" : scope);
  const inScope = (file) => repoScopes.some((scope) => !scope || file === scope || file.startsWith(`${scope}/`));
  const fromPlan = execGit(repoRoot, ["diff", "--name-only", "-z", plannedRevision, "--"], "buffer").toString("utf8").split("\0").filter(Boolean);
  const untracked = execGit(repoRoot, ["ls-files", "--others", "--exclude-standard", "-z"], "buffer").toString("utf8").split("\0").filter(Boolean);
  const targetFiles = [...new Set([...fromPlan, ...untracked])]
    .filter((file) => !excluded(file) && (targetPath ? file.startsWith(`${targetPath}/`) : true))
    .map((file) => targetPath ? file.slice(targetPath.length + 1) : file)
    .filter(Boolean);
  return targetFiles.filter((file) => !inScope(file)).sort();
}

export function normalizeEvidencePaths(paths, target) {
  if (!Array.isArray(paths) || !paths.length) throw new Error("at least one verification path is required; use --path . for the whole project");
  const base = path.resolve(target);
  const normalized = paths.map((value) => {
    if (typeof value !== "string" || !value.trim() || /[|\r\n\u0000-\u001f\u007f]/.test(value)) throw new Error("verification paths must be non-empty and cannot contain control characters or a pipe");
    if (path.isAbsolute(value) || path.win32.isAbsolute(value)) throw new Error("verification paths must be relative to the target project");
    const segments = value.replaceAll("\\", "/").split("/");
    if (segments.includes("..")) throw new Error("verification paths cannot traverse outside the target project");
    const absolute = path.resolve(base, value);
    const relative = path.relative(base, absolute);
    if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error("verification paths must stay inside the target project");
    return (relative || ".").replaceAll(path.sep, "/").replace(/\/$/, "") || ".";
  });
  const unique = [...new Set(normalized)].sort();
  return unique.includes(".") ? ["."] : unique;
}

export function collectSectionEvidence({ target, agentDir, summary, checks = [], paths = [] }) {
  const scopedPaths = normalizeEvidencePaths(paths, target);
  let revision = null;
  let sourceSha256 = null;
  try {
    const repoRoot = fs.realpathSync.native(execGit(target, ["rev-parse", "--show-toplevel"]).trim());
    revision = execGit(repoRoot, ["rev-parse", "HEAD"]).trim();
    const agentPath = path.relative(repoRoot, fs.realpathSync.native(agentDir)).replaceAll(path.sep, "/");
    const excluded = (file) => agentPath && (file === agentPath || file.startsWith(`${agentPath}/`));
    const targetPath = path.relative(repoRoot, fs.realpathSync.native(target)).replaceAll(path.sep, "/");
    const repoScopes = scopedPaths.map((scope) => [targetPath, scope === "." ? "" : scope].filter(Boolean).join("/"));
    const inScope = (file) => repoScopes.some((scope) => !scope || file === scope || file.startsWith(`${scope}/`));
    const tracked = execGit(repoRoot, ["ls-files", "-z"], "buffer").toString("utf8").split("\0").filter(Boolean);
    const untracked = execGit(repoRoot, ["ls-files", "--others", "--exclude-standard", "-z"], "buffer").toString("utf8").split("\0").filter(Boolean);
    const sourceFiles = [...new Set([...tracked, ...untracked])].filter((file) => !excluded(file) && inScope(file)).sort();
    const hash = crypto.createHash("sha256").update(JSON.stringify(scopedPaths));
    for (const file of sourceFiles) {
      const absolute = path.resolve(repoRoot, file);
      hash.update(`\0${file}\0`);
      if (!fs.existsSync(absolute)) {
        hash.update("<deleted>");
        continue;
      }
      const stat = fs.lstatSync(absolute);
      hash.update(`${stat.mode}\0`);
      if (stat.isSymbolicLink()) hash.update(fs.readlinkSync(absolute));
      else if (stat.isFile()) hash.update(fs.readFileSync(absolute));
      else hash.update("<non-file>");
    }
    sourceSha256 = hash.digest("hex");
  } catch { /* A target without a readable git checkout cannot be source-bound. */ }
  const lockPath = path.join(agentDir, "SKILL_LOCK.json");
  let skillLockSha256 = null;
  if (fs.existsSync(lockPath)) {
    try {
      const lockBytes = fs.readFileSync(lockPath);
      const recordedLock = JSON.parse(lockBytes.toString("utf8"));
      const currentLock = createSkillLock(agentDir, recordedLock.catalogRevision);
      skillLockSha256 = crypto.createHash("sha256").update(lockBytes).update(JSON.stringify(currentLock)).digest("hex");
    } catch { /* Doctor reports a malformed lock; done evidence cannot bind to it. */ }
  }
  return { verification: summary, checks, paths: scopedPaths, revision, sourceSha256, skillLockSha256, verifiedAt: new Date().toISOString() };
}

export function isSectionEvidenceCurrent(evidence, current) {
  return Boolean(evidence?.revision && evidence?.sourceSha256 && evidence?.skillLockSha256 && Array.isArray(evidence.paths) && evidence.paths.length)
    && JSON.stringify(evidence.paths) === JSON.stringify(current.paths)
    && evidence.sourceSha256 === current.sourceSha256
    && evidence.skillLockSha256 === current.skillLockSha256;
}
