
"""Strict AFP laboratory display-date parsing and business-calendar access."""

import re
from datetime import date, datetime
from functools import lru_cache
from pathlib import Path
from zoneinfo import ZoneInfo

from pydantic_settings import BaseSettings, SettingsConfigDict


_DATE_PATTERN = re.compile(r"\d{2}-\d{2}-\d{4}\Z", re.ASCII)


class _CalendarSettings(BaseSettings):
    """Read the timezone from backend/.env or process environment."""

    afp_lab_business_timezone: str = "Asia/Dhaka"

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        extra="ignore",
    )


@lru_cache(maxsize=1)
def _calendar_settings() -> _CalendarSettings:
    return _CalendarSettings()


@lru_cache(maxsize=8)
def _business_zone(name: str) -> ZoneInfo:
    return ZoneInfo(name)


def business_today() -> date:
    """Return today's calendar date in the configured business timezone."""
    timezone_name = _calendar_settings().afp_lab_business_timezone
    return datetime.now(_business_zone(timezone_name)).date()


def parse_ddmmyyyy(
    value: object,
    *,
    today: date | None = None,
) -> date | None:
    """
    Parse DD-MM-YYYY strictly.

    Empty optional input returns None. Other types/formats are rejected.
    """
    if value is None or value == "":
        return None

    if not isinstance(value, str) or not _DATE_PATTERN.fullmatch(value):
        raise ValueError("Enter a valid date in DD-MM-YYYY format.")

    day, month, year = (int(piece) for piece in value.split("-"))

    try:
        parsed = date(year, month, day)
    except ValueError:
        raise ValueError(
            "Enter a valid date in DD-MM-YYYY format."
        ) from None

    if parsed > (today if today is not None else business_today()):
        raise ValueError("Future dates are not allowed.")

    return parsed


def format_ddmmyyyy(value: date | None) -> str | None:
    return value.strftime("%d-%m-%Y") if value is not None else None
