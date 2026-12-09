#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { resolveReleaseCommand, runReleaseChecks } from "./release-runner.mjs";

const manager = process.argv[2];
const expectedVersion = process.argv[3];
if (!["npm", "pnpm", "yarn", "bun"].includes(manager) || !/^\d+\.\d+\.\d+$/.test(expectedVersion || "")) {
  console.error("Usage: node scripts/package-manager-smoke.mjs <npm|pnpm|yarn|bun> <exact-version>");
  process.exit(2);
}
const target = fs.mkdtempSync(path.join(os.tmpdir(), `skillstack-${manager}-`));
try {
  const workspace = path.join(target, "packages", "nested", "ui");
  fs.mkdirSync(workspace, { recursive: true });
  fs.writeFileSync(path.join(target, "package.json"), JSON.stringify({
    private: true,
    packageManager: manager,
    workspaces: ["packages/**"],
  }, null, 2));
  if (manager === "pnpm") fs.writeFileSync(path.join(target, "pnpm-workspace.yaml"), "packages:\n  - 'packages/**'\n");
  fs.writeFileSync(path.join(workspace, "package.json"), JSON.stringify({
    name: "@skillstack/ui",
    version: "1.0.0",
    scripts: { build: "node verify.mjs" },
  }, null, 2));
  fs.writeFileSync(path.join(workspace, "verify.mjs"), "process.exitCode = 0;\n");

  const versionCommand = resolveReleaseCommand([manager, "--version"], target);
  console.log(`Detected ${manager}; checking its pinned version.`);
  const managerVersion = spawnSync(versionCommand.executable, versionCommand.args, { encoding: "utf8", shell: false });
  if (managerVersion.error || managerVersion.status !== 0) {
    console.error(`Cannot execute ${manager}: ${managerVersion.error?.message || managerVersion.stderr}`);
    process.exitCode = 2;
  } else {
    const detectedVersion = managerVersion.stdout.trim().replace(/^v/, "");
    if (detectedVersion !== expectedVersion) {
      console.error(`Expected ${manager} ${expectedVersion}, found ${detectedVersion}`);
      process.exitCode = 1;
    } else {
      const rootPackage = JSON.parse(fs.readFileSync(path.join(target, "package.json"), "utf8"));
      rootPackage.packageManager = `${manager}@${detectedVersion}`;
      fs.writeFileSync(path.join(target, "package.json"), JSON.stringify(rootPackage, null, 2));
      console.log(`Running ${manager} ${detectedVersion} nested workspace script.`);

      const commands = {
        npm: ["npm", "run", "build", "--workspace", "@skillstack/ui"],
        pnpm: ["pnpm", "--filter", "@skillstack/ui", "run", "build"],
        yarn: ["yarn", "workspace", "@skillstack/ui", "run", "build"],
        bun: ["bun", "run", "--filter", "@skillstack/ui", "build"],
      };
      const report = runReleaseChecks({
        version: 1,
        releaseTarget: "local workspace smoke test",
        checks: [{ id: `${manager}-workspace-build`, required: true, command: commands[manager] }],
      }, { target, showOutput: true, timeoutMs: 10000 });
      if (report.status !== "passed") {
        console.error(JSON.stringify(report, null, 2));
        process.exitCode = 1;
      } else console.log(`${manager} nested workspace release check passed`);
    }
  }
} finally {
  fs.rmSync(target, { recursive: true, force: true });
}
