
"""HTTP security tests using the actual ASGI middleware, without PostgreSQL."""

import pytest

from fastapi import Body, FastAPI
from httpx import ASGITransport, AsyncClient

from app.security.config import (
    SecuritySettings,
    get_security_settings,
)
from app.security.middleware import install_security_middleware


@pytest.fixture(autouse=True)
def local_settings(monkeypatch):
    monkeypatch.setenv(
        "AFP_LAB_ENVIRONMENT",
        "local",
    )
    monkeypatch.setenv(
        "AFP_LAB_ENABLE_LOCAL_DEV_API",
        "true",
    )
    monkeypatch.setenv(
        "AFP_LAB_CORS_ORIGINS",
        "",
    )

    get_security_settings.cache_clear()

    yield

    get_security_settings.cache_clear()


def make_app() -> FastAPI:
    app = FastAPI()

    @app.post("/api/v1/afp-lab/reports")
    async def write_report(
        body: dict = Body(...),
    ) -> dict:
        return body

    @app.get("/api/v1/afp-lab/reports")
    async def read_reports() -> dict:
        return {"items": []}

    install_security_middleware(app)
    return app


def client(
    app: FastAPI,
    *,
    address: str = "127.0.0.1",
) -> AsyncClient:
    return AsyncClient(
        transport=ASGITransport(
            app=app,
            client=(address, 55444),
        ),
        base_url="http://127.0.0.1",
    )


@pytest.mark.asyncio
async def test_json_content_type_and_headers():
    async with client(make_app()) as api:
        good = await api.post(
            "/api/v1/afp-lab/reports",
            json={"ok": True},
        )

        assert good.status_code == 200
        assert good.json() == {"ok": True}
        assert good.headers[
            "x-content-type-options"
        ] == "nosniff"
        assert good.headers[
            "cache-control"
        ] == "no-store"
        assert good.headers[
            "referrer-policy"
        ] == "no-referrer"

        allowed_charset = await api.post(
            "/api/v1/afp-lab/reports",
            content=b"{}",
            headers={
                "Content-Type": (
                    "application/json; charset=utf-8"
                )
            },
        )

        assert allowed_charset.status_code == 200

        for content_type in (
            "text/plain",
            "application/xml",
            "multipart/form-data",
        ):
            denied = await api.post(
                "/api/v1/afp-lab/reports",
                content=b"{}",
                headers={
                    "Content-Type": content_type,
                },
            )

            assert denied.status_code == 415


@pytest.mark.asyncio
async def test_oversized_declared_and_streamed_body():
    async with client(make_app()) as api:
        oversized = await api.post(
            "/api/v1/afp-lab/reports",
            content=b"a" * 131073,
            headers={
                "Content-Type": "application/json",
            },
        )

        assert oversized.status_code == 413

        async def stream():
            yield b'{"result":"'
            yield b"X" * 131072
            yield b'"}'

        streamed = await api.post(
            "/api/v1/afp-lab/reports",
            content=stream(),
            headers={
                "Content-Type": "application/json",
            },
        )

        assert streamed.status_code == 413


@pytest.mark.asyncio
async def test_invalid_length_and_malformed_json():
    async with client(make_app()) as api:
        invalid = await api.post(
            "/api/v1/afp-lab/reports",
            content=b"{}",
            headers={
                "Content-Type": "application/json",
                "Content-Length": "NaN",
            },
        )

        assert invalid.status_code == 400

        malformed = await api.post(
            "/api/v1/afp-lab/reports",
            content=b"{not-json}",
            headers={
                "Content-Type": "application/json",
            },
        )

        assert malformed.status_code == 422


@pytest.mark.asyncio
async def test_access_disabled_and_remote_spoof(
    monkeypatch,
):
    app = make_app()

    monkeypatch.setenv(
        "AFP_LAB_ENABLE_LOCAL_DEV_API",
        "false",
    )
    get_security_settings.cache_clear()

    async with client(app) as api:
        result = await api.post(
            "/api/v1/afp-lab/reports",
            content=b"invalid",
            headers={
                "Content-Type": "text/plain",
            },
        )

        # Access gate rejects before request parsing.
        assert result.status_code == 403
        assert result.headers[
            "cache-control"
        ] == "no-store"

    monkeypatch.setenv(
        "AFP_LAB_ENABLE_LOCAL_DEV_API",
        "true",
    )
    get_security_settings.cache_clear()

    async with client(
        app,
        address="203.0.113.8",
    ) as api:
        result = await api.get(
            "/api/v1/afp-lab/reports",
            headers={
                "X-Forwarded-For": "127.0.0.1",
            },
        )

        assert result.status_code == 403


@pytest.mark.asyncio
async def test_host_header_enforced():
    async with client(make_app()) as api:
        allowed = await api.get(
            "/api/v1/afp-lab/reports",
            headers={
                "Host": "localhost:8000",
            },
        )

        denied = await api.get(
            "/api/v1/afp-lab/reports",
            headers={
                "Host": "example.org",
            },
        )

        assert allowed.status_code == 200
        assert denied.status_code == 400


@pytest.mark.asyncio
async def test_cors_disabled_by_default():
    async with client(make_app()) as api:
        result = await api.get(
            "/api/v1/afp-lab/reports",
            headers={
                "Origin": "http://localhost:5173",
            },
        )

        assert (
            "access-control-allow-origin"
            not in result.headers
        )


@pytest.mark.asyncio
async def test_cors_exact_allowed_origin(
    monkeypatch,
):
    monkeypatch.setenv(
        "AFP_LAB_CORS_ORIGINS",
        "http://localhost:5173",
    )
    get_security_settings.cache_clear()

    app = make_app()

    async with client(app) as api:
        good = await api.options(
            "/api/v1/afp-lab/reports",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": (
                    "Content-Type"
                ),
            },
        )

        assert good.status_code == 200
        assert good.headers[
            "access-control-allow-origin"
        ] == "http://localhost:5173"

        bad = await api.options(
            "/api/v1/afp-lab/reports",
            headers={
                "Origin": "http://example.org",
                "Access-Control-Request-Method": "POST",
            },
        )

        assert bad.status_code == 400
        assert bad.headers.get(
            "access-control-allow-origin"
        ) != "http://example.org"


@pytest.mark.parametrize(
    "kwargs",
    [
        {"afp_lab_environment": "staging"},
        {"afp_lab_max_request_bytes": 100},
        {
            "afp_lab_cors_origins": (
                "https://example.com"
            )
        },
        {
            "afp_lab_environment": "production",
            "afp_lab_enable_local_dev_api": True,
        },
    ],
)
def test_invalid_configuration_fails_fast(
    kwargs,
):
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        SecuritySettings(**kwargs)
