
"""Read-only integrity checks for already-persisted AFP laboratory reports.

The database enforces same-table constraints; this module checks the complete
parent/assessment pair without silently repairing or writing any values.
"""
from datetime import date
from typing import Any

from app.utils.date_validation import business_today

_CONDITIONS = ("cold", "moist", "sufficient_quantity", "leakage")


def persisted_workflow_issues(
    collection: Any,
    assessment: Any | None,
    *,
    today: date | None = None,
) -> tuple[str, ...]:
    """Return internal diagnostic codes, never patient or specimen values.

    These codes are for test assertions/internal checks, not API responses.
    """
    if assessment is None:
        return ("assessment.missing",)

    issues: list[str] = []

    if getattr(assessment, "specimen_collection_id", None) != collection.id:
        issues.append("assessment.link_mismatch")

    case_id = getattr(collection, "case_id", None)
    if (
        not isinstance(case_id, str)
        or not case_id.strip()
        or len(case_id) > 80
    ):
        issues.append("collection.case_id_invalid")

    available = (
        getattr(collection, "specimen1_available", None),
        getattr(collection, "specimen2_available", None),
    )

    if any(type(value) is not bool for value in available):
        issues.append("collection.availability_invalid")
    elif not any(available):
        issues.append("collection.no_available_specimen")

    effective_today = today if today is not None else business_today()

    for slot in ("specimen1", "specimen2"):
        is_available = getattr(
            collection,
            f"{slot}_available",
            None,
        )

        collection_fields = (
            f"{slot}_id",
            f"{slot}_date_collected",
            f"{slot}_date_sent_to_npml",
        )

        assessment_fields = (
            f"{slot}_date_received",
            *(f"{slot}_{name}" for name in _CONDITIONS),
            f"{slot}_result",
        )

        if is_available is False:
            if any(
                getattr(model, field, None) is not None
                for model, fields in (
                    (collection, collection_fields),
                    (assessment, assessment_fields),
                )
                for field in fields
            ):
                issues.append(f"{slot}.unavailable_has_data")
            continue

        if is_available is not True:
            continue

        collected = getattr(
            collection,
            f"{slot}_date_collected",
            None,
        )
        dispatched = getattr(
            collection,
            f"{slot}_date_sent_to_npml",
            None,
        )
        received = getattr(
            assessment,
            f"{slot}_date_received",
            None,
        )

        for name, value in (
            ("date_collected", collected),
            ("date_sent_to_npml", dispatched),
            ("date_received", received),
        ):
            if not isinstance(value, date):
                issues.append(f"{slot}.{name}_missing")
            elif value > effective_today:
                issues.append(f"{slot}.{name}_future")

        if isinstance(collected, date) and isinstance(dispatched, date):
            if dispatched < collected:
                issues.append(f"{slot}.dispatch_before_collection")

        if isinstance(received, date) and isinstance(collected, date):
            if received < collected:
                issues.append(f"{slot}.receipt_before_collection")

        if isinstance(received, date) and isinstance(dispatched, date):
            if received < dispatched:
                issues.append(f"{slot}.receipt_before_dispatch")

        for field in _CONDITIONS:
            if getattr(
                assessment,
                f"{slot}_{field}",
                None,
            ) not in ("yes", "no"):
                issues.append(f"{slot}.{field}_invalid")

    for role in ("delivered_by", "received_by"):
        for field in ("name", "designation"):
            value = getattr(
                assessment,
                f"{role}_{field}",
                None,
            )

            if (
                not isinstance(value, str)
                or not value.strip()
                or len(value) > 200
            ):
                issues.append(f"{role}.{field}_invalid")

        personnel_date = getattr(
            assessment,
            f"{role}_date",
            None,
        )

        if not isinstance(personnel_date, date):
            issues.append(f"{role}.date_missing")
        elif personnel_date > effective_today:
            issues.append(f"{role}.date_future")

    return tuple(issues)
