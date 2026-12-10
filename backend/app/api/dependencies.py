
"""Fail-closed loopback-only gate for isolated local development (not authentication)."""

from functools import lru_cache
from ipaddress import ip_address
from pathlib import Path

from fastapi import HTTPException, Request, status
from pydantic_settings import BaseSettings, SettingsConfigDict


class LocalAccessSettings(BaseSettings):
    afp_lab_environment: str = "production"
    afp_lab_enable_local_dev_api: bool = False

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        extra="ignore",
    )


@lru_cache(maxsize=1)
def get_local_access_settings() -> LocalAccessSettings:
    return LocalAccessSettings()


async def require_local_development_access(request: Request) -> None:
    settings = get_local_access_settings()

    if (
        settings.afp_lab_environment != "local"
        or not settings.afp_lab_enable_local_dev_api
        or request.client is None
    ):
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    try:
        is_local = ip_address(request.client.host).is_loopback
    except ValueError:
        is_local = False

    if not is_local:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )
