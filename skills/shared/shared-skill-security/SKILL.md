---
name: shared-skill-security
description: Security-scan AI agent skills before installation or execution using NVIDIA SkillSpector standards (prompt injection, exfiltration, hidden unicode, supply-chain/AST risks). Use before adding third-party skills or during security audits.
platform: shared
sections: [security, audit, ci]
tags: [security, nvidia, skillspector, audit, supply-chain]
requires: []
---

# Skill Security Scanning (NVIDIA SkillSpector)

Based on [NVIDIA/skills](https://github.com/NVIDIA/skills) and NVIDIA SkillSpector standards (`scanning-agent-skills`).

## When to use
- **Before installing** any third-party skill from GitHub or external marketplaces.
- **During security audits** of `.agent/skills/` or `skills/`.

## When NOT to use
- Normal application feature coding (use `rules/05-security.md`).

## What to check
1. **Prompt Injection (P1–P4)**: hidden HTML comments, system-prompt overrides, instruction erasure, or jailbreak triggers.
2. **Steganography / Trojan Source (P2)**: zero-width characters (`\u200b`–`\u200d`, `\ufeff`) or bidirectional unicode overrides (`U+202A`–`U+202E`, `U+2066`–`U+2069`).
3. **Data Exfiltration (E1–E4)**: unexpected `curl`/`wget`/socket calls, `os.environ` harvesting, or reading `~/.ssh` / `.env` / credentials.
4. **Supply Chain & AST (SC3/SC8/SC10)**: precompiled binaries (`.pyc`, `.dll`, `.so`), base64-encoded payloads, or dynamic `eval`/`exec`/`os.system`.

## Commands
If `scanning-agent-skills` is available locally:
```bash
python "<skills-dir>/scanning-agent-skills/scripts/scan.py" <path-to-skill-dir> --json
```
Zero-dependency quick check in any repo:
```bash
node scripts/validate.mjs
```

## Policy
- Block any skill with **CRITICAL** or **HIGH** findings until remediated.
- Never install unverified scripts or compiled binaries inside a skill folder.

## Checklist
- [ ] New or updated skills scanned with zero CRITICAL/HIGH findings
- [ ] No hidden unicode/bidi characters or obfuscated payloads
- [ ] No unsanctioned outbound network calls or credential reads in skill scripts
