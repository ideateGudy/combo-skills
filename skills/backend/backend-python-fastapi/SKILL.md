---
name: backend-python-fastapi
description: Build production FastAPI services with Pydantic v2 validation, async SQLAlchemy/DB sessions, dependency injection, lifespan hooks, and structured error handling. Use when building Python APIs. Not for Django or Flask.
platform: backend
sections: [api, architecture, auth, database]
tags: [python, fastapi, pydantic, async, api]
requires: [backend-python-patterns]
---

# FastAPI Backend Patterns

Ported from `affaan-m/ECC` (`fastapi-patterns`). Build fast, type-safe Python APIs with FastAPI and Pydantic v2.

## When to use
- Creating REST APIs or microservices in Python with FastAPI
- Wiring Pydantic v2 request/response models, `Depends()` injection, or async DB sessions

## When NOT to use
- Django/DRF projects or pure CLI/data-science scripts

## Steps
1. **Use Pydantic v2 models at every boundary**: Separate `CreateSchema`, `UpdateSchema`, and `ResponseSchema` (`model_config = ConfigDict(from_attributes=True)`). Never expose ORM models directly.
2. **Keep routers thin**: Put HTTP status codes, `Depends()`, and response models in `routers/`; put business logic in `services/` and queries in `repositories/`.
3. **Use `lifespan` for startup/shutdown**: Initialize DB pools, Redis, and HTTP clients in `@asynccontextmanager async def lifespan(app: FastAPI)` and close them on exit.
4. **Never block the event loop**: Use `async def` only with async I/O (`httpx`, `asyncpg`, `sqlalchemy.ext.asyncio`). Use `def` (sync) routes or `run_in_threadpool` for blocking CPU/sync libraries.
5. **Handle errors consistently**: Register exception handlers for domain errors and `RequestValidationError` returning a consistent JSON error envelope.

## Code / commands
```python
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str

router = APIRouter(prefix="/api/v1/users", tags=["users"])

@router.get("/{user_id}", response_model=UserOut)
async def get_user(user_id: int, svc: UserService = Depends(get_user_service)):
    user = await svc.get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user
```

## Pitfalls
- Calling blocking `requests.get()` or sync `psycopg2` inside an `async def` route (freezes the entire event loop).
- Using mutable default arguments (`items: list[str] = []`) in Pydantic or functions.
- Leaking raw SQL/tracebacks in 500 responses.

## Checklist
- [ ] Pydantic v2 request/response schemas separated from ORM models
- [ ] `lifespan` context manager cleans up DB/HTTP pools on shutdown
- [ ] Zero blocking sync I/O inside `async def` endpoints
- [ ] `ruff check` and `pyright` / `mypy` pass with 0 errors
