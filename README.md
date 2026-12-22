<div align="center">

# combo-skills

**Section-scoped, zero-dependency skill library for AI coding agents**

[![Quality gates](https://github.com/ideateGudy/combo-skills/actions/workflows/quality.yml/badge.svg)](https://github.com/ideateGudy/combo-skills/actions/workflows/quality.yml)
![Node >= 22](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
![Skills](https://img.shields.io/badge/skills-90-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

![Antigravity](https://img.shields.io/badge/Antigravity-agy-4285F4?logo=google&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude_Code-claude-D97757?logo=anthropic&logoColor=white)
![Codex](https://img.shields.io/badge/Codex-codex-10A37F?logo=openai&logoColor=white)
![Cursor](https://img.shields.io/badge/Cursor-cursor-000000?logo=cursor&logoColor=white)
![Gemini CLI](https://img.shields.io/badge/Gemini_CLI-gemini-8E75B2?logo=googlegemini&logoColor=white)
![GitHub Copilot](https://img.shields.io/badge/Copilot-copilot-24292F?logo=githubcopilot&logoColor=white)
![OpenCode](https://img.shields.io/badge/OpenCode-opencode-5A67D8)
![Windsurf](https://img.shields.io/badge/Windsurf-windsurf-09B6A2)
![Zed](https://img.shields.io/badge/Zed-zed-084CCF)

[Code of conduct](CODE_OF_CONDUCT.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE) · [Security](SECURITY.md)

</div>

Instead of flooding the agent's context with hundreds of skills at once, the agent:

1. Identifies the **platform** (`web`, `mobile`, `desktop`, `backend`).
2. Breaks the app into **sections** (`hero`, `auth`, `api`, `offline-sync`, `packaging`, ...).
3. Installs **only the relevant skills per section** (with `--prune` to auto-remove finished sections); web UI design uses the required 3–5 designer/animator/library mix.
4. Builds and verifies under `DESIGN.md`, `SKILLS.md`, and `rules/`.

> **AI AGENT?** If you were handed this repository URL, read [`INSTALL_FOR_AGENTS.md`](./INSTALL_FOR_AGENTS.md) first.

---

## Quick Start

### New Project
Open your project folder and tell your agent:

```text
Use https://github.com/ideateGudy/combo-skills to build: <what you want>. Platform: web|mobile|desktop|backend.
```

*(For full-stack web or mobile + backend, add `with --allow-cross backend`.)*

### Existing Project
```text
Use https://github.com/ideateGudy/combo-skills and run /combo-skills analyse
```

### Manual Install & Uninstall
```bash
# Install
git clone --depth 1 https://github.com/ideateGudy/combo-skills.git .agent/.skills-source
node .agent/.skills-source/scripts/install.mjs --platform web --baseline --hooks --target .
node .agent/.skills-source/scripts/plan.mjs --platform web --section app --skills web-nextjs,shared-typescript --reason "Build the initial app shell" --path src/app --path src/components --target .
node .agent/.skills-source/scripts/install.mjs --platform web --skills web-nextjs,shared-typescript --section "app" --target .

# Uninstall (removes Combo Skills managed files and hook; preserves project-owned files)
node .agent/.skills-source/scripts/install.mjs --uninstall --target .
```

---

## `/combo-skills` Slash Commands

Once `--baseline` is installed, `/combo-skills` routes these subcommands:

| Command | Purpose |
|---|---|
| `/combo-skills grill-me <idea>` | Pre-execution interview (niche, density, surface cadence, conversion configurator, Google Reviews, AI media/3D prompts) → `DESIGN.md` (with Section Blueprint + token preset), `assets/MEDIA_PROMPTS.md`, and `plan.mjs` |
| `/combo-skills analyse [full project \| <section>]` | Read-only stack, module map, and complexity/perf hotspot report |
| `/combo-skills audit [full project \| <section>]` | Architecture, security, performance, a11y, and `DESIGN.md` audit + fix plan |
| `/combo-skills design [full project \| <section>]` | Fill/update `DESIGN.md` and upgrade UI/UX, tokens, and architecture |
| `/combo-skills reverse <url-or-app> [stack]` | Inspect shipped behavior with REA, decompose into tasks, and rebuild |
| `/combo-skills build <description>` | Brainstorm and write a plan before implementation, then build and verify section by section |
| `/combo-skills plan <section> --skills <a,b> --reason <why>` | Record a section plan before installing the selected skills |
| `/combo-skills section <name> --status building\|verifying\|done` | Track implementation and source-bound verification evidence for a planned section |
| `/combo-skills release [<section>]` | Configure and execute declared release gates, then save sanitized check results |
| `/combo-skills verify [<section>]` | 6-phase verification gate (build, typecheck, lint, tests, `audit.mjs`, diff) |
| `/combo-skills review [<section>]` | Fresh-context isolated review (code, security, architect, DB, silent-failure, PR-test) |
| `/combo-skills handoff` | Save/resume structured cross-session state in `.agent/HANDOFF.md` |
| `/combo-skills learn "<error>" "<fix>"` | Record error lesson in `.agent/LESSONS.md` and promote to skill `## Pitfalls` |
| `/combo-skills doctor` | Run `doctor.mjs` and `audit.mjs` workspace health & security checks |
| `/combo-skills list` | List available skills for the current platform |
| `/combo-skills install <a,b> --section <name>` | Install skills for a section (respecting the platform firewall) |

---

## Multi-Agent & CLI Support

Pass `--agent <name>` to `install.mjs`, `doctor.mjs`, or `learn.mjs` to target any supported coding agent or CLI:

| `--agent` | CLI Aliases | Workspace Dir | Pointer File |
|---|---|---|---|
| `antigravity` *(default)* | `agy`, `antigravity-cli` | `.agent` | `GEMINI.md` |
| `claude` | `claude-code`, `claude-cli` | `.claude` | `CLAUDE.md` |
| `codex` | `codex-cli` | `.codex` | `AGENTS.md` |
| `cursor` | `cursor-cli`, `cursor-agent` | `.cursor` | `.cursorrules` |
| `gemini` | `gemini-cli` | `.gemini` | `GEMINI.md` |
| `opencode` | `opencode-cli` | `.opencode` | `AGENTS.md` |
| `copilot` | `copilot-cli`, `gh-copilot` | `.github` | `.github/copilot-instructions.md` |
| `windsurf` | — | `.windsurf` | `.windsurfrules` |
| `zed` | — | `.zed` | `.rules` |

---

## CLI Reference (Zero Dependencies, Node >= 22)

```bash
# List skills
node scripts/install.mjs --list [--platform web|mobile|desktop|backend]

# Install baseline rules, pointer file, platform-filtered SKILLS.md, and hooks (use --no-hooks to skip; --brief for compact output)
node scripts/install.mjs --platform web --baseline [--agent claude] [--no-hooks] [--brief] [--force] [--target ../my-app]

# Install skills for a section (prunes only superseded skills assigned to that same section; pass --keep to retain them)
node scripts/plan.mjs --platform web --section ui --skills web-react,shared-testing --reason "Build the shared UI layer" --path src/components --path tests/ui --target ../my-app
node scripts/install.mjs --platform web --skills web-react,shared-testing --section ui [--keep] --target ../my-app

# Web UI design sections require one designer, one animator, and a UI library skill.
# Role-tagged selections enforce the mix automatically; --ui-design makes it explicit.
node scripts/install.mjs --platform web --skills web-hero-section,web-motion-ui-craft,web-ui-library-research --section hero --ui-design --target ../my-app

# Remove specific skills or uninstall completely
node scripts/install.mjs --remove web-seo-metadata --target ../my-app
node scripts/install.mjs --uninstall [--agent claude] --target ../my-app

# Security & hygiene scan (secrets, Trojan Source/bidi Unicode, personal paths, console.log)
node scripts/audit.mjs --target ../my-app [--staged] [--strict]

# Workspace health check (baseline files, DESIGN.md brief, ACTIVE_SKILLS.md parity, package manager)
node scripts/doctor.mjs --target ../my-app [--agent claude] [--json] [--strict] [--brief]

# Preview and execute configured release gates (deployment and rollback require explicit flags)
node scripts/release.mjs --target ../my-app --dry-run
node scripts/release.mjs --target ../my-app --json
node scripts/release.mjs --target ../my-app --environment staging --include-deployments
node scripts/release.mjs --target ../my-app --environment production --evidence release-approval=https://tracker.example/releases/123

# Advance a section through build and verification; done requires an evidence reference
node scripts/section.mjs --section auth --status building --target ../my-app
node scripts/section.mjs --section auth --status verifying --target ../my-app
node scripts/section.mjs --section auth --status done --evidence "Auth verification complete" --check tests --check build --target ../my-app

# Record & promote error lessons
node scripts/learn.mjs --error "<what broke>" --fix "<what fixed it>" [--skill <name>] --target ../my-app

# Lint all skills & regenerate registry.json
node scripts/validate.mjs

# Run automated test suite (node:test)
npm test

# Smoke-test the release runner against a real manager CLI and nested workspace
npm run test:package-manager -- npm 12.2.3
npm run test:package-manager -- pnpm 12.28.0
npm run test:package-manager -- yarn 1.22.22
npm run test:package-manager -- bun 1.4.5
```

Baseline setup preserves project-customized agent rule files. Pass `--force` only when you intend to replace those files with the catalog copies; preview the exact file actions first with `--baseline --force --dry-run`. Installs pin the catalog revision in `ACTIVE_SKILLS.md` and SHA-256 hashes of installed skills in `SKILL_LOCK.json`; `doctor.mjs` detects drift. Record a section plan with `plan.mjs` before installing its skills. Baseline setup adds `.agent/RELEASE_CHECKS.json`; configure it from real project scripts and CI, preview with `release.mjs --dry-run`, then run checks and review `.agent/RELEASE_REPORT.json`.

Sections move through `planned → installed → building → verifying → done`; `section.mjs` records the latter three states. Plan each section with one or more `--path <relative-path>` scopes (`--path .` means the whole project). At completion, source changes since the planned git revision must fit within the scopes recorded across planned sections. Completion requires a verification summary and one or more `--check <configured-id>` values from `.agent/RELEASE_CHECKS.json`; only local command gates can run as section checks. The CLI executes them and records exit code, duration, and a SHA-256 fingerprint of each command configuration. `doctor` rejects missing, fabricated, or reconfigured results. Evidence hashes the section's own source paths, so later changes in another section do not make its source evidence stale; changes inside its paths or installed skills do. The record also stores the git revision and timestamp. `doctor --strict` exits 1 on errors and 2 on warnings; default mode keeps warning-only workspaces non-failing. Release checks classify local commands, deployments, rollbacks, and manual gates. A required live gate skipped inside the selected environment blocks readiness; checks for other environments remain visibly unselected. Deployment and rollback checks also require their matching `--include-*` flag. Required manual gates need `--evidence <check-id>=<reference>`. Saved reports include git revision/dirty state and SHA-256 hashes for the profile and skill lock.

The package-manager smoke matrix pins npm 12.2.3, pnpm 12.28.0, Yarn Classic 1.22.22, and Bun 1.4.5 in `.github/workflows/quality.yml`; the smoke script verifies the installed version before exercising a nested workspace. Update these versions deliberately in the workflow matrix and keep the pinned version and expected version argument in sync. CI installs npm/pnpm/Yarn from exact npm versions and installs Bun through the pinned `setup-bun` input.

> **Auto-Update**: `install.mjs` automatically runs `git -C <source> pull --ff-only` before `--baseline` or `--skills` installs (pass `--no-update` to skip).

---

## Security Guardrails, Hooks & Error Learning

- **Runtime Hooks (`--hooks`)**:
  - **Antigravity / Claude**: Installs `.agent/hooks/hooks.json` backed by `scripts/antigravity-hook.mjs`:
    - `PreToolUse`: Blocks destructive shell commands (`rm -rf`, `git reset --hard`, `git checkout --`, `git clean -fd`, `find ... -exec`, remote pipe-to-shell) and access to `.env`/`.key`/`.pem` files.
    - `PostToolUse`: Warns immediately if a secret pattern or leftover `console.log`/`debugger` is written.
  - **Git Pre-Commit**: Installs `.git/hooks/pre-commit` running `scripts/audit.mjs --staged --target .`.
- **Error Learning (`scripts/learn.mjs`)**: Records resolved bugs in `.agent/LESSONS.md` and promotes them into the active skill's `## Pitfalls` section so future sessions avoid repeating the same mistakes.

### Session Handoff (Free-Plan Friendly)
Works with plain Markdown files—no paid daemon or cloud sync required:
1. **Pause / Save**: Run `/combo-skills handoff` to write `.agent/HANDOFF.md` (current section, verified test/build state, changed files, and exact **Next Action**).
2. **Resume in a new chat or CLI**:
   ```text
   Read .agent/HANDOFF.md and .agent/LESSONS.md, verify git status, and continue from Next Action.
   ```

---

## Supported Languages

- **TypeScript / JavaScript** *(primary)*: React, Next.js, Vite, Tailwind CSS v4, Express, NestJS, Electron, React Native / Expo, Playwright, Zod
- **Python**: Python 3.11+, FastAPI, Pydantic v2, `pytest`, `uv`, `ruff`, `pyright`
- **Dart**: Flutter 3 / Dart 3 mobile apps
- **SQL & NoSQL**: PostgreSQL (queries, indexing, zero-downtime migrations) and MongoDB
- **Rust** *(desktop)*: Tauri app shells
- **HTML / CSS**: Responsive layouts, WCAG 2.2 AA accessibility, and design tokens

---

## MCP Server

`scripts/mcp.mjs` wraps `scripts/lib.mjs` as a zero-dependency stdio JSON-RPC 2.0 MCP server exposing `list_skills`, `recommend_skills(platform, section)`, and `install_skill(...)`:

```bash
node scripts/mcp.mjs
```

---

## Repository Layout

```text
AGENTS.md              operating contract (copied into target project)
GEMINI.md              pointer to AGENTS.md
DESIGN.md              design law + design brief template (never overwritten)
SKILLS.md              selection protocol + registry of all 79 skills
INSTALL_FOR_AGENTS.md  onboarding steps for AI agents
rules/                 engineering rules (00-workflow through 09-context-and-token-budget)
platforms/             web.md / mobile.md / desktop.md / backend.md
hooks/                 antigravity-hooks.json (PreToolUse + PostToolUse)
skills/<platform>/     80 section-scoped SKILL.md files (web, mobile, desktop, backend, shared)
scripts/               install.mjs, plan.mjs, release.mjs, validate.mjs, audit.mjs, doctor.mjs, learn.mjs, mcp.mjs, helpers
tests/                 zero-dependency node:test suite
templates/             SKILL.template.md, RELEASE_CHECKS.json
registry.json          machine-readable skill index (generated by validate.mjs)
```

### Adding a Skill
1. Copy `templates/SKILL.template.md` to `skills/<platform>/<name>/SKILL.md` (keep `<= 400` lines with a `## Checklist`).
2. Add a row to the registry table in `SKILLS.md`.
3. Run `node scripts/validate.mjs && node scripts/audit.mjs --target . --strict && npm test`.

---

## Ecosystem & Credits

- **Ported skills & patterns**: [affaan-m/ECC](https://github.com/affaan-m/ECC) (Everything Claude Code) — source of `shared-tdd-workflow`, `shared-verification-loop`, `shared-build-error-resolver`, `shared-security-review`, `shared-subagent-review`, `shared-session-handoff`, `shared-error-handling`, `shared-git-workflow`, `shared-adr`, `shared-skill-stocktake`, `web-e2e-playwright`, `web-auth-security`, `web-browser-qa`, `web-accessibility-audit`, `web-bundler-tuning`, `mobile-flutter-review`, `mobile-react-native-patterns`, `desktop-e2e-testing`, `backend-api-design`, `backend-caching-patterns`, `backend-database-migrations`, `backend-docker-patterns`, and `backend-deployment-patterns`.
- **Frontend craft & logo design**: [heydamir/unslop](https://github.com/heydamir/unslop) (Damir Sokolovsky, CC BY 4.0 — `web-unslop`), [google-gemini/demolab](https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md) (`gemini-frontend-design`, Apache-2.0 — `web-unslop` & `web-hero-section`), and [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) (`web-logo-design`).
- **Context optimization**: [Domush/antigravity-plugin-context-mode](https://github.com/Domush/antigravity-plugin-context-mode)
- **Skill security scanning**: [NVIDIA/skills](https://github.com/NVIDIA/skills) (SkillSpector)
- **Pre-project & Antigravity ecosystems**: [wshobson/agents](https://github.com/wshobson/agents), [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything), [rmyndharis/antigravity-skills](https://github.com/rmyndharis/antigravity-skills), and [udaysharmadev/Gravitas](https://github.com/udaysharmadev/Gravitas).

---

## Limitations & Trade-offs (vs. Full Agent OS / ECC)

Using `combo-skills` instead of a full agent operating system like [`affaan-m/ECC`](https://github.com/affaan-m/ECC) trades away heavy runtime infrastructure and a 300+ skill catalog in exchange for a lightweight, zero-dependency, section-scoped setup:

1. **Runtime Hooks & Guardrails**: Relies primarily on Markdown rules (`rules/`), which an LLM can overlook under heavy context load, rather than ECC's full `Stop`/post-edit typecheck pipeline. *Mitigated* via `rules/08-guardrails-and-hooks.md` and `install.mjs --hooks` (`.git/hooks/pre-commit` + `PreToolUse`/`PostToolUse` in `scripts/antigravity-hook.mjs`).
2. **Subagent Context Isolation**: Single-context execution by default rather than ECC's 72 scoped subagents with restricted tool permissions. *Mitigated* via `shared-subagent-review` fresh-context reviewer prompts.
3. **Cross-Session Memory & Continuous Learning**: No background memory daemon (`ecc memory`) or automated `continuous-learning-v2` git-history extractor. *Mitigated* via `shared-session-handoff` (`.agent/HANDOFF.md`) and `scripts/learn.mjs` (`.agent/LESSONS.md` + `## Pitfalls` promotion).
4. **Security Auditing**: Does not bundle ECC's full AgentShield adversarial pipeline. *Mitigated* via zero-dep `scripts/audit.mjs` (secrets, Trojan Source/bidi Unicode, personal paths, debug logs) and `shared-skill-security`.
5. **Catalog Size**: Curated 79-skill catalog rather than ECC's 328 skills / 99 commands across Go, Rust, Java, Django, Laravel, and ML/PyTorch. *Intentional trade-off* to keep context lean.
6. **Multi-Harness Ecosystem & Token Routing**: No automatic model-tier routing or compaction triggers. *Mitigated* via `--agent` support across 9 harnesses and `rules/09-context-and-token-budget.md`.
