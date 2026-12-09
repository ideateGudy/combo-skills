#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { detectPackageManager } from "./lib.mjs";

const PACKAGE_MANAGER_CLI = {
  npm: [["npm", "bin", "npm-cli.js"]],
  pnpm: [["pnpm", "bin", "pnpm.cjs"], ["corepack", "dist", "pnpm.js"]],
  yarn: [["yarn", "bin", "yarn.js"], ["corepack", "dist", "yarn.js"]],
};
const MAX_BUFFER = 10 * 1024 * 1024;
const TIMEOUT_MS = 30 * 60 * 1000;

export function validateReleaseProfile(profile) {
  if (!profile || profile.version !== 1 || typeof profile.releaseTarget !== "string" || !profile.releaseTarget.trim() || !Array.isArray(profile.checks)) {
    throw new Error("release profile requires version 1, a non-empty releaseTarget, and a checks array");
  }
  const ids = new Set();
  for (const [index, check] of profile.checks.entries()) {
    if (!check || typeof check.id !== "string" || !check.id.trim() || typeof check.required !== "boolean" || !Array.isArray(check.command) || !check.command.every((part) => typeof part === "string")) {
      throw new Error(`release check #${index + 1} must include a non-empty string id, boolean required, and string-array command`);
    }
    if (ids.has(check.id)) throw new Error(`duplicate release check id "${check.id}"`);
    ids.add(check.id);
    if (check.command.some((part) => part.includes("\0"))) throw new Error(`release check "${check.id}" contains a null byte`);
    if (check.command.length && !check.command[0].trim()) throw new Error(`release check "${check.id}" has an empty executable`);
  }
  if (!profile.checks.length) throw new Error("release profile must define at least one check");
  return profile;
}

function findOnPath(command) {
  if (path.isAbsolute(command) || command.includes(path.sep) || command.includes("/")) {
    return fs.existsSync(command) ? command : null;
  }
  const extensions = process.platform === "win32"
    ? (process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM").split(";")
    : [""];
  for (const directory of (process.env.PATH || "").split(path.delimiter)) {
    for (const extension of extensions) {
      const candidate = path.join(directory, command + (path.extname(command) ? "" : extension));
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    }
  }
  return null;
}

function resolvePackageManagerCli(manager) {
  const candidates = [];
  const relativePaths = PACKAGE_MANAGER_CLI[manager] || [];
  if (relativePaths.length) {
    for (const directory of (process.env.PATH || "").split(path.delimiter)) {
      for (const relativePath of relativePaths) candidates.push(path.join(directory, "node_modules", ...relativePath));
    }
    for (const relativePath of relativePaths) candidates.push(path.join(path.dirname(process.execPath), "node_modules", ...relativePath));
  }
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

export function resolveReleaseCommand(command, target) {
  const [executable, ...args] = command;
  if (["cmd", "cmd.exe", "powershell", "powershell.exe", "pwsh", "sh", "bash", "zsh"].includes(path.basename(executable).toLowerCase())) {
    throw new Error("shell executables are not allowed in release profiles; configure a direct executable and argument array");
  }
  const manager = ["npm", "pnpm", "yarn", "bun"].includes(executable.toLowerCase()) ? executable.toLowerCase() : null;
  if (manager) {
    if (manager !== detectPackageManager(target)) {
      throw new Error(`configured package manager "${manager}" does not match this project (${detectPackageManager(target)})`);
    }
    const packageFile = path.join(target, "package.json");
    let packageJson;
    try { packageJson = JSON.parse(fs.readFileSync(packageFile, "utf8")); }
    catch { throw new Error(`${manager} release commands require a valid package.json`); }
    const scriptName = args[0] === "run" ? args[1] : manager !== "bun" && args[0] === "test" ? "test" : null;
    if (scriptName && !Object.hasOwn(packageJson.scripts || {}, scriptName)) {
      throw new Error(`package script "${scriptName}" is not defined in package.json`);
    }
    if (process.platform === "win32" && manager !== "bun") {
      const cli = resolvePackageManagerCli(manager);
      if (!cli) throw new Error(`could not resolve ${manager}'s JavaScript CLI on Windows; use a directly executable command or check the package manager installation`);
      return { executable: process.execPath, args: [cli, ...args] };
    }
  }
  const resolved = findOnPath(executable);
  if (!resolved) throw new Error(`executable "${executable}" was not found on PATH`);
  if (process.platform === "win32" && /\.(cmd|bat)$/i.test(resolved)) {
    throw new Error(`Windows command shims cannot be launched safely without a shell: ${executable}; use its JavaScript CLI with node`);
  }
  if (["node", "node.exe"].includes(path.basename(executable).toLowerCase()) && args.length && !args[0].startsWith("-")) {
    const scriptPath = path.resolve(target, args[0]);
    if (!fs.existsSync(scriptPath)) throw new Error(`Node script does not exist: ${args[0]}`);
    return { executable: resolved, args: [scriptPath, ...args.slice(1)] };
  }
  return { executable: resolved, args };
}

function runOne(check, target, dryRun, showOutput = true) {
  const started = Date.now();
  const base = { id: check.id, required: check.required };
  if (!check.command.length) {
    return { ...base, status: check.required ? "unconfigured" : "skipped", durationMs: 0 };
  }
  let command;
  try { command = resolveReleaseCommand(check.command, target); }
  catch (error) { return { ...base, status: "invalid", durationMs: 0, error: error.message }; }
  if (dryRun) return { ...base, status: "planned", durationMs: 0 };
  const child = spawnSync(command.executable, command.args, {
    cwd: target,
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    maxBuffer: MAX_BUFFER,
    shell: false,
    stdio: "pipe",
  });
  if (showOutput && child.stdout) process.stdout.write(child.stdout);
  if (showOutput && child.stderr) process.stderr.write(child.stderr);
  const durationMs = Date.now() - started;
  if (child.error) {
    const status = child.error.code === "ETIMEDOUT" ? "timed_out" : "failed";
    return { ...base, status, durationMs, error: child.error.message };
  }
  return { ...base, status: child.status === 0 ? "passed" : "failed", exitCode: child.status, durationMs };
}

export function runReleaseChecks(profile, { target, dryRun = false, platform = os.platform(), showOutput = true } = {}) {
  validateReleaseProfile(profile);
  const startedAt = new Date().toISOString();
  const checks = profile.checks.map((check) => runOne(check, target, dryRun, showOutput));
  const requiredFailure = checks.some((check) => check.required && !["passed", "planned"].includes(check.status));
  const optionalIssue = checks.some((check) => !check.required && !["passed", "planned"].includes(check.status));
  const status = requiredFailure ? "failed" : dryRun ? "planned" : optionalIssue ? "passed_with_warnings" : "passed";
  return {
    version: 1,
    releaseTarget: profile.releaseTarget,
    platform,
    startedAt,
    status,
    checks,
  };
}
