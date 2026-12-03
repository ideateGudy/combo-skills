---
name: backend-python-patterns
description: Modern Python 3.11+ engineering patterns using uv, ruff, pyright/mypy, type hints, dataclasses/Pydantic, context managers, and structured logging. Use for any Python service or script. Not for JavaScript/TypeScript.
platform: backend
sections: [architecture, setup, reliability]
tags: [python, uv, ruff, pyright, typing]
requires: []
---

# Modern Python Patterns

Ported from `affaan-m/ECC` (`python-patterns`). Write clean, type-checked, idiomatic Python 3.11+ code.

## When to use
- Setting up a new Python project (`pyproject.toml`, `uv`, `ruff`, `pyright`)
- Writing or refactoring Python modules, services, CLI tools, or async workers

## When NOT to use
- Node.js / TypeScript / Dart projects

## Steps
1. **Standardize tooling in `pyproject.toml`**: Use `uv` (or `pip` + lockfile) for dependencies, `ruff` for linting + formatting, and `pyright` or `mypy --strict` for static type checking.
2. **Type-annotate all public functions**: Use `list[str]`, `dict[str, Any]`, `X | None` (PEP 604), and `Protocol` / `TypedDict` where appropriate.
3. **Prefer `pathlib.Path` & context managers**: Use `Path` instead of `os.path.join` string manipulation, and `with` / `async with` for files, locks, and network sessions.
4. **Use `dataclass(frozen=True, slots=True)` or Pydantic** for structured data instead of untyped dicts.
5. **Never use bare `except:`**: Catch specific exceptions and log with structured context (`logging` / `structlog`), never `print()` in production code.

## Code / commands
```bash
uv sync
uv run ruff check .
uv run pyright
```

## Pitfalls
- Bare `except:` or `except Exception: pass` swallowing bugs and `KeyboardInterrupt`.
- Mutable default arguments (`def f(x=[]):`) — always use `None` + `x = x or []`.
- Missing `timeout=` on `httpx` / `requests` calls.

## Checklist
- [ ] `pyproject.toml` pins dependencies and configures `ruff` + `pyright`/`mypy`
- [ ] Public functions and data models have explicit type hints
- [ ] Zero bare `except:` blocks or `print()` debug statements
- [ ] `ruff check .` and `pyright` pass cleanly
