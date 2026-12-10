
"""AFP Laboratory FastAPI application with local security hardening."""

import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from sqlalchemy.exc import (
    DBAPIError,
    IntegrityError,
    InterfaceError,
    OperationalError,
    SQLAlchemyError,
)

from app.api.routes.health import router as health_router
from app.api.routes.readiness import router as readiness_router
from app.api.routes.laboratory_reports import (
    router as laboratory_router,
)
from app.db.session import engine
from app.security.config import get_security_settings
from app.security.middleware import install_security_middleware
from app.utils.validation_errors import (
    handle_request_validation_error,
)


logger = logging.getLogger("afp_lab.api")

security_settings = get_security_settings()

local_docs_enabled = (
    security_settings.afp_lab_environment == "local"
    and security_settings.afp_lab_enable_local_dev_api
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
    docs_url="/docs" if local_docs_enabled else None,
    redoc_url="/redoc" if local_docs_enabled else None,
    openapi_url=(
        "/openapi.json" if local_docs_enabled else None
    ),
    swagger_ui_oauth2_redirect_url=None,
    debug=False,
)

app.include_router(
    health_router,
    prefix="/api/v1",
)

app.include_router(
    readiness_router,
    prefix="/api/v1",
)

app.include_router(
    laboratory_router,
    prefix="/api/v1",
)

app.add_exception_handler(
    RequestValidationError,
    handle_request_validation_error,
)


def _database_unavailable(exc: SQLAlchemyError) -> bool:
    if not isinstance(
        exc,
        (OperationalError, InterfaceError, DBAPIError),
    ):
        return False

    if exc.connection_invalidated:
        return True

    sqlstate = getattr(
        exc.orig,
        "sqlstate",
        None,
    )

    return (
        sqlstate is None
        and isinstance(
            exc,
            (OperationalError, InterfaceError),
        )
    ) or (
        isinstance(sqlstate, str)
        and (
            sqlstate.startswith("08")
            or sqlstate in {
                "57P01",
                "57P02",
                "57P03",
                "53300",
            }
        )
    )


@app.exception_handler(SQLAlchemyError)
async def database_failure(
    _request: Request,
    exc: SQLAlchemyError,
) -> JSONResponse:
    # Exception text may contain bound values. Never log exc.
    logger.error(
        "Database operation failed: %s",
        type(exc).__name__,
    )

    if isinstance(exc, IntegrityError):
        return JSONResponse(
            status_code=409,
            content={
                "detail": "Laboratory record conflicts "
                "with stored data"
            },
        )

    if _database_unavailable(exc):
        return JSONResponse(
            status_code=503,
            content={
                "detail": "Database temporarily unavailable"
            },
        )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "Unable to process laboratory record"
        },
    )


@app.exception_handler(Exception)
async def unexpected_failure(
    _request: Request,
    exc: Exception,
) -> JSONResponse:
    logger.error(
        "Unhandled application failure: %s",
        type(exc).__name__,
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "Unable to process laboratory request"
        },
    )


# Security middleware registration must occur before the app starts.
install_security_middleware(app)
