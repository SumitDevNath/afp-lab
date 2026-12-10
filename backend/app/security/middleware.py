
"""Pure ASGI security protections applied before request body parsing."""

from collections import deque
from ipaddress import ip_address
from typing import Any

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.security.config import get_security_settings


REPORT_PREFIX = "/api/v1/afp-lab/reports"

DOC_PATHS = frozenset({
    "/docs",
    "/redoc",
    "/openapi.json",
    "/docs/oauth2-redirect",
})


def _protected(path: str) -> bool:
    return (
        path == REPORT_PREFIX
        or path.startswith(REPORT_PREFIX + "/")
        or path in DOC_PATHS
    )


def _loopback_client(scope: Scope) -> bool:
    client = scope.get("client")

    if not client or not client[0]:
        return False

    try:
        return ip_address(client[0]).is_loopback
    except ValueError:
        return False


def _single_header(scope: Scope, name: bytes) -> bytes | None:
    values = [
        value
        for key, value in scope.get("headers", [])
        if key.lower() == name
    ]

    if len(values) > 1:
        raise ValueError("Duplicate header")

    return values[0] if values else None


def _json_content_type(value: bytes | None) -> bool:
    if value is None:
        return False

    try:
        parts = [
            part.strip().lower()
            for part in value.decode("ascii").split(";")
        ]
    except UnicodeDecodeError:
        return False

    return (
        parts == ["application/json"]
        or parts == [
            "application/json",
            "charset=utf-8",
        ]
    )


class LabRequestGuard:
    """Local API access gate and size-limited JSON request handling."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(
        self,
        scope: Scope,
        receive: Receive,
        send: Send,
    ) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path = scope.get("path", "")
        method = scope.get("method", "GET").upper()

        if not _protected(path) or method == "OPTIONS":
            await self.app(scope, receive, send)
            return

        settings = get_security_settings()

        if not (
            settings.afp_lab_environment == "local"
            and settings.afp_lab_enable_local_dev_api
            and _loopback_client(scope)
        ):
            response = JSONResponse(
                {"detail": "Access denied"},
                status_code=403,
            )
            await response(scope, receive, send)
            return

        if method not in {"POST", "PUT"} or not (
            path == REPORT_PREFIX
            or path.startswith(REPORT_PREFIX + "/")
        ):
            await self.app(scope, receive, send)
            return

        try:
            content_type = _single_header(
                scope,
                b"content-type",
            )
            content_length = _single_header(
                scope,
                b"content-length",
            )
        except ValueError:
            await JSONResponse(
                {"detail": "Invalid request headers"},
                status_code=400,
            )(scope, receive, send)
            return

        if not _json_content_type(content_type):
            await JSONResponse(
                {"detail": "Content type must be application/json"},
                status_code=415,
            )(scope, receive, send)
            return

        declared: int | None = None

        if content_length is not None:
            try:
                value = content_length.decode("ascii")

                if (
                    not value
                    or not value.isdecimal()
                    or not value.isascii()
                ):
                    raise ValueError("Invalid length")

                declared = int(value)

            except (ValueError, UnicodeDecodeError):
                await JSONResponse(
                    {"detail": "Invalid Content-Length"},
                    status_code=400,
                )(scope, receive, send)
                return

            if declared > settings.afp_lab_max_request_bytes:
                await JSONResponse(
                    {"detail": "Request body too large"},
                    status_code=413,
                )(scope, receive, send)
                return

        # Buffer only laboratory JSON requests, with a strict size cap.
        # Preserve the ASGI request frames for replay into FastAPI.
        frames: deque[Message] = deque()
        total = 0
        frame_count = 0

        while True:
            message = await receive()

            if message["type"] == "http.disconnect":
                return

            if message["type"] != "http.request":
                await JSONResponse(
                    {"detail": "Invalid request body"},
                    status_code=400,
                )(scope, receive, send)
                return

            frame_count += 1

            if frame_count > 2048:
                await JSONResponse(
                    {"detail": "Request body too large"},
                    status_code=413,
                )(scope, receive, send)
                return

            chunk = message.get("body", b"")

            if not isinstance(chunk, bytes):
                await JSONResponse(
                    {"detail": "Invalid request body"},
                    status_code=400,
                )(scope, receive, send)
                return

            total += len(chunk)

            if total > settings.afp_lab_max_request_bytes:
                await JSONResponse(
                    {"detail": "Request body too large"},
                    status_code=413,
                )(scope, receive, send)
                return

            frames.append(message)

            if not message.get("more_body", False):
                break

        if declared is not None and declared != total:
            await JSONResponse(
                {"detail": "Content-Length mismatch"},
                status_code=400,
            )(scope, receive, send)
            return

        async def replay() -> Message:
            if frames:
                return frames.popleft()

            return await receive()

        await self.app(scope, replay, send)


class SafeResponseHeaders:
    """Apply non-cacheable and no-sniff headers to HTTP responses."""

    _HEADERS = (
        (b"x-content-type-options", b"nosniff"),
        (b"cache-control", b"no-store"),
        (b"referrer-policy", b"no-referrer"),
    )

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(
        self,
        scope: Scope,
        receive: Receive,
        send: Send,
    ) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def protected_send(message: Message) -> None:
            if message["type"] == "http.response.start":
                existing = list(message.get("headers", []))
                names = {
                    key for key, _ in self._HEADERS
                }

                message = dict(message)
                message["headers"] = [
                    (key, value)
                    for key, value in existing
                    if key.lower() not in names
                ] + list(self._HEADERS)

            await send(message)

        await self.app(scope, receive, protected_send)


def install_security_middleware(app: Any) -> None:
    """Register the security middleware in its required order."""

    from starlette.middleware.cors import CORSMiddleware
    from starlette.middleware.trustedhost import TrustedHostMiddleware

    settings = get_security_settings()

    # CORS is disabled unless exact origins are configured.
    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=False,
            allow_methods=["GET", "POST", "PUT"],
            allow_headers=["Content-Type"],
            max_age=600,
        )

    app.add_middleware(LabRequestGuard)

    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=[
            "127.0.0.1",
            "localhost",
            "[::1]",
        ],
        www_redirect=False,
    )

    # Last registered = outermost among user middleware.
    app.add_middleware(SafeResponseHeaders)
