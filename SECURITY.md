# Security Policy

## Supported Versions
Security fixes and guardrail updates are applied to the `main` branch.

## Built-in Guardrails
`combo-skills` includes zero-dependency security tooling:
- `scripts/audit.mjs` — scans for leaked secrets (`sk-`, `ghp_`, `AKIA`, private keys), Trojan Source / bidi Unicode, hardcoded personal paths, and leftover debug statements.
- `scripts/antigravity-hook.mjs` — `PreToolUse` / `PostToolUse` hook blocking destructive shell commands and `.env`/`.key`/`.pem` access.

## Reporting a Vulnerability
If you discover a security issue in any script, hook, or skill (e.g., command injection, path traversal, or prompt-injection bypass):
1. **Do not** open a public issue with exploit details.
2. Report it privately to the repository maintainer via GitHub Security Advisories (`Security` tab -> `Report a vulnerability`).
3. Include steps to reproduce and the affected file(s).
