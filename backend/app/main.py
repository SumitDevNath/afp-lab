"""AFP Laboratory API application."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError

from app.api.routes.health import router as health_router
from app.api.routes.readiness import router as readiness_router
from app.db.session import engine
from app.utils.validation_errors import (
    handle_request_validation_error,
)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None]:
    try:
        yield
    finally:
        await engine.dispose()


app = FastAPI(
    title="AFP Laboratory API",
    version="1.0.0",
    lifespan=lifespan,
)

app.include_router(
    health_router,
    prefix="/api/v1",
)

app.include_router(
    readiness_router,
    prefix="/api/v1",
)

app.add_exception_handler(
    RequestValidationError,
    handle_request_validation_error,
)
