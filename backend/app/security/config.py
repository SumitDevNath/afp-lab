
"""Local-only defensive configuration; not an authentication mechanism."""

from functools import lru_cache
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class SecuritySettings(BaseSettings):
    afp_lab_environment: Literal["production", "local"] = "production"
    afp_lab_enable_local_dev_api: bool = False
    afp_lab_max_request_bytes: int = Field(
        default=131072,
        ge=1024,
        le=1048576,
    )
    afp_lab_cors_origins: str = ""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        return [
            part.strip()
            for part in self.afp_lab_cors_origins.split(",")
            if part.strip()
        ]

    @model_validator(mode="after")
    def validate_configuration(self) -> "SecuritySettings":
        if (
            self.afp_lab_enable_local_dev_api
            and self.afp_lab_environment != "local"
        ):
            raise ValueError(
                "Local development access requires "
                "AFP_LAB_ENVIRONMENT=local"
            )

        origins = self.cors_origins

        if origins and not (
            self.afp_lab_environment == "local"
            and self.afp_lab_enable_local_dev_api
        ):
            raise ValueError(
                "CORS origins are permitted only for "
                "enabled local development"
            )

        for origin in origins:
            parsed = urlsplit(origin)

            if (
                parsed.scheme != "http"
                or parsed.hostname not in {
                    "localhost",
                    "127.0.0.1",
                    "::1",
                }
                or parsed.port is None
                or parsed.username is not None
                or parsed.password is not None
                or parsed.path != ""
                or parsed.query
                or parsed.fragment
                or parsed.netloc.endswith(".")
            ):
                raise ValueError(
                    "CORS origins must be explicit "
                    "HTTP loopback origins with a port"
                )

        return self


@lru_cache(maxsize=1)
def get_security_settings() -> SecuritySettings:
    return SecuritySettings()
