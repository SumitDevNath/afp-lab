
"""Validate laboratory text without changing legitimate Unicode content."""

import unicodedata
from typing import Any

from pydantic_core import PydanticCustomError


def ensure_safe_text(
    value: object,
    *,
    multiline: bool = False,
) -> bool:
    if not isinstance(value, str):
        # Pydantic will reject incorrect field types separately.
        return True

    for char in value:
        if unicodedata.category(char) == "Cc":
            if multiline and char in {"\n", "\t"}:
                continue

            return False

    return True


def collect_text_issues(
    raw: Any,
) -> list[dict[str, Any]]:
    """Collect control-character errors with exact Pydantic paths."""

    if not isinstance(raw, dict):
        return []

    checks: list[
        tuple[tuple[str, ...], Any, bool]
    ] = []

    if "caseId" in raw:
        checks.append((
            ("caseId",),
            raw["caseId"],
            False,
        ))

    specimens = raw.get("specimens")

    if isinstance(specimens, dict):
        for slot in ("specimen1", "specimen2"):
            item = specimens.get(slot)

            if isinstance(item, dict):
                for name in ("specimenId", "result"):
                    if name in item:
                        checks.append((
                            ("specimens", slot, name),
                            item[name],
                            name == "result",
                        ))

    for role, names in (
        (
            "deliveredBy",
            ("name", "designation", "signatureReference"),
        ),
        (
            "receivedBy",
            ("name", "designation", "signature"),
        ),
    ):
        item = raw.get(role)

        if isinstance(item, dict):
            for name in names:
                if name in item:
                    checks.append((
                        (role, name),
                        item[name],
                        False,
                    ))

    issues = [
        {
            "type": PydanticCustomError(
                "afp_lab_field_error",
                "Unsupported control characters.",
            ),
            "loc": location,
            "input": None,
        }
        for location, value, multiline in checks
        if not ensure_safe_text(
            value,
            multiline=multiline,
        )
    ]

    return issues
