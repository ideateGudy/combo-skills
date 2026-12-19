#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
if (!fs.existsSync(path.join(root, ".git"))) {
  console.error("error: no .git directory found in current working directory");
  process.exit(1);
}
if (!fs.existsSync(path.join(root, ".githooks", "pre-push"))) {
  console.error("error: .githooks/pre-push not found");
  process.exit(1);
}

execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "inherit" });
console.log("Configured git core.hooksPath=.githooks (pre-push validate + registry check + strict audit enabled).");
