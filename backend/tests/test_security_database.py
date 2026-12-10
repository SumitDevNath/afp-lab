
"""Opt-in security tests using Phase 5's isolated PostgreSQL fixture."""

from copy import deepcopy

import pytest


pytestmark = pytest.mark.asyncio

BASE = "/api/v1/afp-lab/reports"


async def test_case_search_keeps_sql_like_case_id_literal(
    db_client,
    valid_request,
):
    client, _connection = db_client

    ordinary = deepcopy(valid_request)
    ordinary["caseId"] = "CASE-PLAIN"

    special = deepcopy(valid_request)
    special["caseId"] = "CASE' OR TRUE --"

    assert (
        await client.post(
            BASE,
            json=ordinary,
        )
    ).status_code == 201

    assert (
        await client.post(
            BASE,
            json=special,
        )
    ).status_code == 201

    result = await client.get(
        BASE,
        params={
            "caseId": special["caseId"],
        },
    )

    assert result.status_code == 200
    assert result.json()["total"] == 1

    assert all(
        report["caseId"] == special["caseId"]
        for report in result.json()["items"]
    )


async def test_rejected_oversized_payload_creates_no_records(
    db_client,
    valid_request,
):
    from sqlalchemy import func, select

    from app.models.specimen_collection import (
        AFPLabSpecimenCollection,
    )

    client, connection = db_client

    before = await connection.scalar(
        select(func.count()).select_from(
            AFPLabSpecimenCollection
        )
    )

    result = await client.post(
        BASE,
        content=b"X" * 131073,
        headers={
            "Content-Type": "application/json",
        },
    )

    assert result.status_code == 413

    after = await connection.scalar(
        select(func.count()).select_from(
            AFPLabSpecimenCollection
        )
    )

    assert after == before
