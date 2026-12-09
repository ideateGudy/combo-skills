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

export function collectSectionEvidence({ target, agentDir, summary, checks = [] }) {
  let revision = null;
  let sourceSha256 = null;
  try {
    const repoRoot = execGit(target, ["rev-parse", "--show-toplevel"]).trim();
    revision = execGit(repoRoot, ["rev-parse", "HEAD"]).trim();
    const agentPath = path.relative(repoRoot, agentDir).replaceAll(path.sep, "/");
    const excluded = (file) => agentPath && (file === agentPath || file.startsWith(`${agentPath}/`));
    const tracked = execGit(repoRoot, ["ls-files", "-z"], "buffer").toString("utf8").split("\0").filter(Boolean);
    const untracked = execGit(repoRoot, ["ls-files", "--others", "--exclude-standard", "-z"], "buffer").toString("utf8").split("\0").filter(Boolean);
    const sourceFiles = [...new Set([...tracked, ...untracked])].filter((file) => !excluded(file)).sort();
    const hash = crypto.createHash("sha256");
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
  return { verification: summary, checks, revision, sourceSha256, skillLockSha256, verifiedAt: new Date().toISOString() };
}

export function isSectionEvidenceCurrent(evidence, current) {
  return Boolean(evidence?.revision && evidence?.sourceSha256 && evidence?.skillLockSha256)
    && evidence.sourceSha256 === current.sourceSha256
    && evidence.skillLockSha256 === current.skillLockSha256;
}
