# 09 - Context and Token Budget

- **Minimal skill loading**: Load at most 5 skills per section. Web UI design sections use the required 3-5
  designer/animator/UI-library role mix in `SKILLS.md`; other sections should use 1-2 where possible.
  Remove unused skills with `install.mjs --remove`.
- **Subagent isolation**: When the host harness supports subagents, delegate broad read-only codebase exploration and independent post-build reviews (`shared-subagent-review`) to fresh-context subagents rather than polluting the main implementation context.
- **Output discipline**: Prefer targeted file ranges and filtered search output over dumping entire files or unfiltered logs into context.
- **Strategic handoff**: Before context grows stale or before compacting/switching sessions, write a structured checkpoint to `.agent/HANDOFF.md` (`shared-session-handoff`).
