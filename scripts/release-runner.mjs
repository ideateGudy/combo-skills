#!/usr/bin/env node
import fs from "node:fs";
import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { execFileSync } from "node:child_process";
import { detectPackageManager } from "./lib.mjs";

const PACKAGE_MANAGER_CLI = {
  npm: [["npm", "bin", "npm-cli.js"]],
  pnpm: [["pnpm", "bin", "pnpm.cjs"], ["corepack", "dist", "pnpm.js"]],
  yarn: [["yarn", "bin", "yarn.js"], ["corepack", "dist", "yarn.js"]],
};
const PACKAGE_MANAGER_BINARIES = {
  pnpm: [["pnpm", "pnpm.exe"]],
};
const MAX_BUFFER = 10 * 1024 * 1024;
const TIMEOUT_MS = 30 * 60 * 1000;
const CHECK_KINDS = new Set(["command", "deployment", "rollback", "manual"]);
const ENVIRONMENTS = new Set(["local", "staging", "production", "any"]);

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
    const kind = check.kind || "command";
    const environment = check.environment || "local";
    if (!CHECK_KINDS.has(kind)) throw new Error(`release check "${check.id}" has unsupported kind "${kind}"`);
    if (!ENVIRONMENTS.has(environment)) throw new Error(`release check "${check.id}" has unsupported environment "${environment}"`);
    if (kind === "rollback" && !["staging", "production"].includes(environment)) throw new Error(`rollback check "${check.id}" must target staging or production`);
    if (kind === "deployment" && !["staging", "production"].includes(environment)) throw new Error(`deployment check "${check.id}" must target staging or production`);
    if (kind === "manual" && check.command.length) throw new Error(`manual check "${check.id}" must not include a command`);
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

function resolvePackageManagerBinary(manager) {
  const candidates = [];
  for (const directory of (process.env.PATH || "").split(path.delimiter)) {
    for (const relativePath of PACKAGE_MANAGER_BINARIES[manager] || []) candidates.push(path.join(directory, "node_modules", ...relativePath));
  }
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

function getWorkspacePatterns(target, rootPackage) {
  const workspaces = Array.isArray(rootPackage.workspaces) ? rootPackage.workspaces : rootPackage.workspaces?.packages;
  if (Array.isArray(workspaces)) return workspaces;
  const pnpmFile = path.join(target, "pnpm-workspace.yaml");
  if (!fs.existsSync(pnpmFile)) return [];
  const yaml = fs.readFileSync(pnpmFile, "utf8");
  const section = yaml.match(/^packages:\s*\r?\n((?:\s+-\s*[^\r\n]+\r?\n?)*)/m)?.[1] || "";
  return [...section.matchAll(/^\s+-\s*(?:"([^"]+)"|'([^']+)'|([^#\s]+))/gm)].map((match) => match[1] || match[2] || match[3]);
}

function expandWorkspacePattern(target, pattern) {
  const normalized = pattern.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/$/, "");
  if (!normalized || normalized.split("/").includes("..")) return [];
  const segments = normalized.split("/");
  const found = [];
  const visit = (directory, index) => {
    if (index === segments.length) {
      if (fs.existsSync(path.join(directory, "package.json"))) found.push(directory);
      return;
    }
    const segment = segments[index];
    if (segment === "**") {
      visit(directory, index + 1);
      if (!fs.existsSync(directory)) return;
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (entry.isDirectory() && !entry.isSymbolicLink() && !["node_modules", ".git", ".agent", ".codex", ".claude"].includes(entry.name)) {
          visit(path.join(directory, entry.name), index);
        }
      }
      return;
    }
    const wildcard = segment.includes("*") || segment.includes("?");
    const escaped = segment.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    const expression = new RegExp(`^${escaped.replaceAll("*", ".*").replaceAll("?", ".")}$`);
    if (!wildcard) {
      const next = path.join(directory, segment);
      if (fs.existsSync(next) && fs.statSync(next).isDirectory()) visit(next, index + 1);
      return;
    }
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && !entry.isSymbolicLink() && expression.test(entry.name) && !["node_modules", ".git", ".agent", ".codex", ".claude"].includes(entry.name)) {
        visit(path.join(directory, entry.name), index + 1);
      }
    }
  };
  visit(target, 0);
  return found;
}

function readWorkspacePackages(target, rootPackage) {
  const patterns = getWorkspacePatterns(target, rootPackage);
  const included = new Set(patterns.filter((pattern) => !pattern.startsWith("!")).flatMap((pattern) => expandWorkspacePattern(target, pattern)));
  const excluded = new Set(patterns.filter((pattern) => pattern.startsWith("!")).flatMap((pattern) => expandWorkspacePattern(target, pattern.slice(1))));
  const directories = [...included].filter((directory) => !excluded.has(directory));
  return directories.flatMap((directory) => {
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(directory, "package.json"), "utf8"));
      return [{ directory, relativePath: path.relative(target, directory).replaceAll(path.sep, "/"), manifest }];
    } catch { return []; }
  });
}

function workspaceSelectors(manager, args) {
  const selectors = [];
  if (manager === "yarn") {
    if (args[0] === "workspace" && args[1]) selectors.push(args[1]);
    return selectors;
  }
  if ((manager === "pnpm" && args.some((argument) => ["-r", "--recursive"].includes(argument)))
    || (["npm", "bun"].includes(manager) && args.includes("--workspaces"))) selectors.push("*");
  const flags = manager === "npm" ? ["--workspace", "-w"] : ["--filter", "-F"];
  for (let index = 0; index < args.length; index++) {
    const argument = args[index];
    if (flags.includes(argument) && args[index + 1]) selectors.push(args[++index]);
    else {
      const flag = flags.find((candidate) => argument.startsWith(`${candidate}=`));
      if (flag) selectors.push(argument.slice(flag.length + 1));
    }
  }
  return selectors;
}

function configuredScriptName(manager, args) {
  if (manager === "yarn" && args[0] === "workspace") return args[2] === "run" ? args[3] : args[2];
  if (manager === "yarn") return args[0] === "run" ? args[1] : args[0]?.startsWith("-") ? null : args[0];
  if (manager !== "bun" && args[0] === "test") return "test";
  const runIndex = args.indexOf("run");
  if (runIndex < 0 && !["pnpm", "bun"].includes(manager)) return null;
  const valueFlags = new Set(["--workspace", "-w", "--filter", "-F", "--cwd", "--config", "--env-file"]);
  for (let index = runIndex < 0 ? 0 : runIndex + 1; index < args.length; index++) {
    const argument = args[index];
    if (valueFlags.has(argument)) { index++; continue; }
    if (argument.startsWith("-") || argument.includes("=") && argument.startsWith("--")) continue;
    return argument;
  }
  return null;
}

function normalizedSelector(selector) {
  return selector.replace(/^\{(.+)\}$/, "$1").replace(/^\.\//, "").replace(/^\.\.\./, "").replace(/\.\.\.$/, "").replace(/^\^/, "");
}

function matchesWorkspacePattern(pattern, candidate) {
  const normalized = normalizedSelector(pattern);
  if (!normalized) return false;
  const escaped = normalized.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped.replaceAll("*", ".*").replaceAll("?", ".")}$`).test(candidate);
}

export function validatePackageScript(manager, args, target, rootPackage) {
  const scriptName = configuredScriptName(manager, args);
  if (!scriptName) return;
  const selectors = workspaceSelectors(manager, args);
  if (!selectors.length) {
    if (!Object.hasOwn(rootPackage.scripts || {}, scriptName)) throw new Error(`package script "${scriptName}" is not defined in the root package.json; specify a workspace if it belongs to a package`);
    return;
  }
  const workspaces = readWorkspacePackages(target, rootPackage);
  const positiveSelectors = selectors.filter((selector) => !selector.startsWith("!"));
  const negativeSelectors = selectors.filter((selector) => selector.startsWith("!")).map((selector) => selector.slice(1));
  const matchesSelector = (selector, workspace) => matchesWorkspacePattern(selector, workspace.manifest.name || "")
    || matchesWorkspacePattern(selector, workspace.relativePath);
  for (const selector of selectors) {
    const pattern = selector.startsWith("!") ? selector.slice(1) : selector;
    if (!workspaces.some((workspace) => matchesSelector(pattern, workspace))) throw new Error(`workspace selector "${selector}" matches no package declared in the root workspace configuration`);
  }
  const unique = workspaces.filter((workspace) => (positiveSelectors.length === 0 || positiveSelectors.some((selector) => matchesSelector(selector, workspace)))
    && !negativeSelectors.some((selector) => matchesSelector(selector, workspace)));
  if (!unique.length) throw new Error("workspace selectors selected no declared packages");
  const missing = unique.filter((workspace) => !Object.hasOwn(workspace.manifest.scripts || {}, scriptName));
  if (missing.length) throw new Error(`package script "${scriptName}" is missing from workspace(s): ${missing.map((workspace) => workspace.relativePath).join(", ")}`);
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
    validatePackageScript(manager, args, target, packageJson);
    if (process.platform === "win32" && manager !== "bun") {
      const binary = resolvePackageManagerBinary(manager);
      if (binary) return { executable: binary, args };
      const cli = resolvePackageManagerCli(manager);
      if (cli) return { executable: process.execPath, args: [cli, ...args] };
      throw new Error(`could not resolve ${manager}'s executable on Windows; use a directly executable command or check the package manager installation`);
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

function skipReason(check, { environment, includeDeployments, includeRollbacks }) {
  const checkEnvironment = check.environment || "local";
  if (checkEnvironment !== "any" && checkEnvironment !== environment) return `environment ${checkEnvironment} not selected`;
  if (check.kind === "deployment" && !includeDeployments) return "deployment command requires --include-deployments";
  if (check.kind === "rollback" && !includeRollbacks) return "rollback command requires --include-rollbacks";
  return null;
}

function normalizeEvidence(reference) {
  if (typeof reference !== "string") return null;
  const normalized = reference.trim();
  if (!normalized || normalized.length > 500 || /[\u0000-\u001f\u007f]/.test(normalized)) return null;
  if (/(?:^|[?&;\s])(?:access[_-]?token|refresh[_-]?token|token|secret|password|api[_-]?key|signature|credential|authorization)=/i.test(normalized)) return null;
  try {
    const url = new URL(normalized);
    if (url.username || url.password) return null;
  } catch { /* Evidence may be a human-readable test or ticket reference. */ }
  return normalized;
}

function runOne(check, target, options) {
  const started = Date.now();
  const kind = check.kind || "command";
  const environment = check.environment || "local";
  const base = { id: check.id, kind, environment, required: check.required };
  const reason = skipReason({ ...check, kind }, options);
  if (reason) return { ...base, status: "skipped", reason, durationMs: 0 };
  if (kind === "manual") {
    const evidence = normalizeEvidence(options.evidence.get(check.id));
    if (evidence) return { ...base, status: "evidence_recorded", evidenceRef: evidence, durationMs: 0 };
    return { ...base, status: check.required ? "missing_evidence" : "skipped", reason: "manual evidence was not supplied", durationMs: 0 };
  }
  if (!check.command.length) {
    return { ...base, status: check.required ? "unconfigured" : "skipped", reason: "no command configured", durationMs: 0 };
  }
  let command;
  try { command = resolveReleaseCommand(check.command, target); }
  catch (error) { return { ...base, status: "invalid", durationMs: 0, error: error.message }; }
  if (options.dryRun) return { ...base, status: "planned", durationMs: 0 };
  const child = spawnSync(command.executable, command.args, {
    cwd: target,
    encoding: "utf8",
    timeout: options.timeoutMs,
    maxBuffer: MAX_BUFFER,
    shell: false,
    stdio: "pipe",
  });
  if (options.showOutput && child.stdout) process.stdout.write(child.stdout);
  if (options.showOutput && child.stderr) process.stderr.write(child.stderr);
  const durationMs = Date.now() - started;
  if (child.error) {
    const status = child.error.code === "ETIMEDOUT" ? "timed_out" : "failed";
    return { ...base, status, durationMs, error: child.error.message };
  }
  return { ...base, status: child.status === 0 ? "passed" : "failed", exitCode: child.status, durationMs };
}

export function collectReleaseProvenance({ target, agentDir, profileBytes }) {
  let revision = null;
  let dirty = null;
  try {
    revision = execFileSync("git", ["-C", target, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim();
    dirty = Boolean(execFileSync("git", ["-C", target, "status", "--porcelain"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim());
  } catch { /* a non-git target has no source revision */ }
  const skillLock = path.join(agentDir, "SKILL_LOCK.json");
  const skillLockSha256 = fs.existsSync(skillLock) ? crypto.createHash("sha256").update(fs.readFileSync(skillLock)).digest("hex") : null;
  const profileSha256 = crypto.createHash("sha256").update(profileBytes).digest("hex");
  return { revision, dirty, profileSha256, skillLockSha256 };
}

export function runReleaseChecks(profile, {
  target,
  dryRun = false,
  environment = "local",
  includeDeployments = false,
  includeRollbacks = false,
  evidence = new Map(),
  provenance = {},
  platform = os.platform(),
  showOutput = true,
  timeoutMs = TIMEOUT_MS,
} = {}) {
  validateReleaseProfile(profile);
  if (!ENVIRONMENTS.has(environment) || environment === "any") throw new Error("execution environment must be local, staging, or production");
  if (evidence && !(evidence instanceof Map)) throw new Error("evidence must be a Map of check IDs to references");
  const startedAt = new Date().toISOString();
  const options = { target, dryRun, environment, includeDeployments, includeRollbacks, evidence, showOutput, timeoutMs };
  const checks = profile.checks.map((check) => runOne(check, target, options));
  const completed = new Set(["passed", "planned", "evidence_recorded", "skipped"]);
  const requiredFailure = checks.some((check) => check.required && !completed.has(check.status));
  const requiredGateOptInMissing = checks.some((check) => check.required && check.status === "skipped"
    && /requires --include-(?:deployments|rollbacks)/.test(check.reason || ""));
  const optionalIssue = checks.some((check) => !check.required && !completed.has(check.status));
  const anySkipped = checks.some((check) => check.status === "skipped");
  const status = requiredFailure ? "failed" : requiredGateOptInMissing ? "blocked" : dryRun ? "planned" : optionalIssue ? "passed_with_warnings" : anySkipped ? "passed_with_skips" : "passed";
  return {
    version: 1,
    releaseTarget: profile.releaseTarget,
    environment,
    platform,
    startedAt,
    finishedAt: new Date().toISOString(),
    status,
    provenance,
    checks,
  };
}
