
"""Local development access dependency; not authentication."""

from ipaddress import ip_address

from fastapi import HTTPException, Request, status

from app.security.config import (
    SecuritySettings,
    get_security_settings,
)


# Backwards-compatible names for the Phase 5 test fixtures.
LocalAccessSettings = SecuritySettings
get_local_access_settings = get_security_settings


async def require_local_development_access(
    request: Request,
) -> None:
    settings = get_local_access_settings()

    if (
        settings.afp_lab_environment != "local"
        or not settings.afp_lab_enable_local_dev_api
        or request.client is None
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    try:
        is_local = ip_address(request.client.host).is_loopback
    except ValueError:
        is_local = False

    if not is_local:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )
