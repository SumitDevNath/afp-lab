
"""Validate atomic parent/child writes and safe handling of incomplete records."""

from datetime import date

import pytest
from sqlalchemy import event, func, insert, select

from app.models.specimen_assessment import AFPLabSpecimenAssessment
from app.models.specimen_collection import AFPLabSpecimenCollection


pytestmark = pytest.mark.asyncio
BASE = "/api/v1/afp-lab/reports"


async def test_child_insert_failure_rolls_back_parent(
    db_client,
    valid_request,
):
    client, connection = db_client

    before = await connection.scalar(
        select(func.count()).select_from(
            AFPLabSpecimenCollection
        )
    )

    def fail_child(_mapper, _connection, _target):
        raise RuntimeError(
            "Synthetic test-only child insert failure"
        )

    event.listen(
        AFPLabSpecimenAssessment,
        "before_insert",
        fail_child,
    )

    try:
        response = await client.post(
            BASE,
            json=valid_request,
        )
        assert response.status_code == 500
    finally:
        event.remove(
            AFPLabSpecimenAssessment,
            "before_insert",
            fail_child,
        )

    after = await connection.scalar(
        select(func.count()).select_from(
            AFPLabSpecimenCollection
        )
    )

    assert after == before


async def test_child_update_failure_rolls_back_parent(
    db_client,
    valid_request,
):
    client, _ = db_client

    created = (
        await client.post(BASE, json=valid_request)
    ).json()

    payload = valid_request.copy()

    payload["specimens"] = {
        "specimen1": {
            **valid_request["specimens"]["specimen1"],
            "cold": "no",
        },
        "specimen2": {"available": False},
    }

    payload["specimens"]["specimen1"][
        "dateCollected"
    ] = "02-12-2026"

    payload["receivedBy"] = {
        **valid_request["receivedBy"],
        "name": "Edited",
    }

    def fail_child(_mapper, _connection, _target):
        raise RuntimeError(
            "Synthetic test-only child update failure"
        )

    event.listen(
        AFPLabSpecimenAssessment,
        "before_update",
        fail_child,
    )

    try:
        response = await client.put(
            f'{BASE}/{created["id"]}',
            json=payload,
        )
        assert response.status_code == 500
    finally:
        event.remove(
            AFPLabSpecimenAssessment,
            "before_update",
            fail_child,
        )

    recovered = await client.get(
        f'{BASE}/{created["id"]}'
    )

    assert recovered.status_code == 200
    assert recovered.json() == created


async def test_missing_assessment_is_not_silently_returned(
    db_client,
):
    client, connection = db_client

    result = await connection.execute(
        insert(AFPLabSpecimenCollection)
        .values(
            case_id="ORPHAN-TEST",
            specimen1_available=True,
            specimen1_date_collected=date(2026, 12, 1),
            specimen1_date_sent_to_npml=date(2026, 12, 2),
            specimen2_available=False,
        )
        .returning(AFPLabSpecimenCollection.id)
    )

    parent_id = result.scalar_one()

    response = await client.get(
        f"{BASE}/{parent_id}"
    )

    assert response.status_code == 500
    assert "SQL" not in response.text
