#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

function hashDirectory(directory) {
  const hash = crypto.createHash("sha256");
  const visit = (relativeDirectory = "") => {
    const currentDirectory = path.join(directory, relativeDirectory);
    const entries = fs.readdirSync(currentDirectory, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      const relativePath = path.join(relativeDirectory, entry.name);
      if (entry.isDirectory()) visit(relativePath);
      else if (entry.isFile()) {
        hash.update(relativePath.replaceAll(path.sep, "/"));
        hash.update("\0");
        hash.update(fs.readFileSync(path.join(directory, relativePath)));
        hash.update("\0");
      }
    }
  };
  visit();
  return hash.digest("hex");
}

export function createSkillLock(agentDir, catalogRevision) {
  const skillsDir = path.join(agentDir, "skills");
  const skills = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir).sort().flatMap((name) => {
      const skillFile = path.join(skillsDir, name, "SKILL.md");
      if (!fs.existsSync(skillFile)) return [];
      const sha256 = hashDirectory(path.dirname(skillFile));
      return [{ name, sha256 }];
    })
    : [];
  return { version: 1, catalogRevision, skills };
}

export function writeSkillLock(agentDir, catalogRevision) {
  const lockPath = path.join(agentDir, "SKILL_LOCK.json");
  const lock = createSkillLock(agentDir, catalogRevision);
  fs.mkdirSync(agentDir, { recursive: true });
  fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
  return lock;
}
