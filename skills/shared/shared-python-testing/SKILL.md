---
name: shared-python-testing
description: Write fast, isolated Python tests with pytest (fixtures, parametrize, pytest-asyncio, httpx.AsyncClient, monkeypatch, pytest-cov). Use when testing Python services, APIs, or CLIs. Not for JS/TS or Flutter.
platform: shared
sections: [testing, feature, bugfix]
tags: [python, pytest, testing, coverage, asyncio]
requires: []
---

# Python Testing (pytest)

Ported from `affaan-m/ECC` (`python-testing`). Build deterministic, fast Python test suites with `pytest`.

## When to use
- Writing unit, integration, or FastAPI endpoint tests in Python
- Setting up `pytest`, `pytest-asyncio`, and `pytest-cov`

## When NOT to use
- JavaScript/TypeScript (`shared-testing` / `shared-tdd-workflow`) or Flutter (`mobile-flutter-review`)

## Steps
1. **Organize tests cleanly**: Mirror `src/` under `tests/` (`test_*.py`) with shared fixtures in `tests/conftest.py`.
2. **Use `@pytest.mark.parametrize`**: Cover edge cases, boundary values, and invalid inputs in one table-driven test instead of copy-pasting test functions.
3. **Isolate external I/O**: Use `tmp_path` for filesystem tests, `monkeypatch` / `unittest.mock` for external APIs, and `httpx.AsyncClient(transport=ASGITransport(app=app))` for FastAPI tests.
4. **Test async code cleanly**: Use `pytest-asyncio` (`asyncio_mode = "auto"` in `pyproject.toml`).
5. **Enforce coverage**: Run `pytest --cov=src --cov-report=term-missing` and target 80%+ on core logic.

## Code / commands
```python
import pytest

@pytest.mark.parametrize("raw,expected", [("  hi ", "hi"), ("", "")])
def test_normalize(raw: str, expected: str) -> None:
    assert raw.strip() == expected
```
```bash
uv run pytest -q
uv run pytest --cov=src --cov-report=term-missing
```

## Pitfalls
- Sharing mutable fixture state across tests (default fixture scope is `function`—keep it that way for mutable objects).
- Hitting real external APIs or production databases in unit tests.

## Checklist
- [ ] `pytest` runs deterministically with zero network/external side effects
- [ ] Edge cases and error paths covered with `@pytest.mark.parametrize`
- [ ] Coverage >= 80% on new/modified modules
