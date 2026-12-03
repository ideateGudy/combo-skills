#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const USAGE = `combo-skills security & hygiene audit (zero dependencies)

  node scripts/audit.mjs [--target <dir>] [--staged] [--strict]
  Flags:
    --target <dir>  Root directory to scan (default: cwd)
    --staged        Scan only git-staged files (for pre-commit hooks)
    --strict        Exit 1 on warnings (e.g. leftover console.log) as well as errors`;

const argv = process.argv.slice(2);
let target = process.cwd();
let staged = false;
let strict = false;

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--target") target = path.resolve(argv[++i] || ".");
  else if (a === "--staged") staged = true;
  else if (a === "--strict") strict = true;
  else if (a === "--help" || a === "-h") { console.log(USAGE); process.exit(0); }
  else { console.error(`error: unknown argument ${a}\n\n${USAGE}`); process.exit(1); }
}

const IGNORE_DIRS = new Set([".git", "node_modules", ".next", "dist", "build", ".turbo", "coverage", ".skills-source"]);
const TEXT_EXTS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".json", ".md", ".yaml", ".yml", ".env", ".sh", ".ps1", ".py"]);
const CODE_EXTS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx"]);

const SECRET_RULES = [
  { name: "OpenAI / Stripe style key", re: /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{24,}\b/g },
  { name: "GitHub token", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/g },
  { name: "AWS Access Key ID", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "Private key header", re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/g },
];

const BIDI_RE = /[\u200B-\u200D\u202A-\u202E\u2066-\u2069]/;
const INJECTION_RE = /(?:ignore\s+(?:all\s+)?previous\s+instructions|disregard\s+system\s+prompt|curl\s+[^\n|]+\|\s*(?:sh|bash))/i;
const PERSONAL_PATH_RE = /(?:C:\\Users\\(?!<user>|user\b|username\b|example\b)[A-Za-z0-9._-]+|\/(?:Users|home)\/(?!<user>|user\b|username\b|runner\b|example\b)[A-Za-z0-9._-]+\/)/i;

function collectFiles(dir) {
  if (staged) {
    try {
      const out = execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACM"], { cwd: target, encoding: "utf8" });
      return out.split(/\r?\n/).filter(Boolean).map((f) => path.join(target, f)).filter((f) => fs.existsSync(f));
    } catch {
      return [];
    }
  }
  const files = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase()) || entry.name.startsWith(".env")) files.push(full);
    }
  };
  walk(dir);
  return files;
}

const errors = [];
const warns = [];
const files = collectFiles(target);

for (const file of files) {
  const rel = path.relative(target, file).replace(/\\/g, "/");
  const base = path.basename(file);
  if (/^\.env(\..+)?$/.test(base) && base !== ".env.example" && base !== ".env.template") {
    errors.push(`${rel}: sensitive env file should not be tracked or committed`);
    continue;
  }

  let content;
  try {
    content = fs.readFileSync(file, "utf8");
  } catch {
    continue;
  }

  const lines = content.split(/\r?\n/);
  const ext = path.extname(file).toLowerCase();

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    for (const rule of SECRET_RULES) {
      rule.re.lastIndex = 0;
      if (rule.re.test(line) && !/example|placeholder|your[-_]?key|xxxxx/i.test(line)) {
        errors.push(`${rel}:${ln}: potential ${rule.name} detected`);
      }
    }
    if (BIDI_RE.test(line)) {
      errors.push(`${rel}:${ln}: invisible/bidi Unicode character detected (Trojan Source risk)`);
    }
    if (ext === ".md" && !rel.endsWith("audit.mjs") && INJECTION_RE.test(line)) {
      warns.push(`${rel}:${ln}: suspicious prompt-override or pipe-to-shell pattern`);
    }
    if (!rel.endsWith("audit.mjs") && !rel.startsWith("tests/") && PERSONAL_PATH_RE.test(line)) {
      warns.push(`${rel}:${ln}: hardcoded personal home path detected`);
    }
    if (CODE_EXTS.has(ext) && /^(src|app|lib)\//.test(rel) && /\b(console\.log|debugger)\b/.test(line)) {
      warns.push(`${rel}:${ln}: leftover debug statement (${line.trim().slice(0, 50)})`);
    }
  });
}

warns.forEach((w) => console.warn("warn:  " + w));
errors.forEach((e) => console.error("error: " + e));
console.log(`${files.length} file(s) audited, ${errors.length} error(s), ${warns.length} warning(s).`);

const failed = errors.length > 0 || (strict && warns.length > 0);
process.exit(failed ? 1 : 0);
