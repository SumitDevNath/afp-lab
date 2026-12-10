
"""Opt-in real PostgreSQL API contract tests."""

from copy import deepcopy

import pytest
from httpx import ASGITransport, AsyncClient

from app.api.dependencies import get_local_access_settings
from app.main import app


pytestmark = pytest.mark.asyncio
BASE = "/api/v1/afp-lab/reports"


async def test_create_get_and_full_response(
    db_client,
    valid_request,
):
    client, _ = db_client

    created = await client.post(
        BASE,
        json=valid_request,
    )
    assert created.status_code == 201, created.text

    data = created.json()

    assert data["id"] > 0
    assert data["caseId"] == valid_request["caseId"]
    assert data["specimens"]["specimen1"]["dateCollected"] == (
        "01-12-2026"
    )
    assert data["specimens"]["specimen2"]["available"] is False
    assert data["createdAt"] and data["updatedAt"]

    got = await client.get(
        f'{BASE}/{data["id"]}'
    )

    assert got.status_code == 200
    assert got.json() == data


async def test_specimen2_only_and_both_available(
    db_client,
    valid_request,
):
    client, _ = db_client

    valid_request["specimens"]["specimen2"] = deepcopy(
        valid_request["specimens"]["specimen1"]
    )
    valid_request["specimens"]["specimen1"] = {
        "available": False
    }

    created = await client.post(
        BASE,
        json=valid_request,
    )
    assert created.status_code == 201, created.text
    assert created.json()["specimens"]["specimen2"]["cold"] == "yes"

    valid_request["specimens"]["specimen1"] = deepcopy(
        valid_request["specimens"]["specimen2"]
    )

    created = await client.post(
        BASE,
        json=valid_request,
    )
    assert created.status_code == 201, created.text

    assert all(
        created.json()["specimens"][slot]["available"]
        for slot in ("specimen1", "specimen2")
    )


async def test_case_filter_and_pagination(
    db_client,
    valid_request,
):
    client, _ = db_client

    for _ in range(3):
        response = await client.post(
            BASE,
            json=valid_request,
        )
        assert response.status_code == 201

    other = deepcopy(valid_request)
    other["caseId"] = "ANOTHER-CASE"

    assert (
        await client.post(BASE, json=other)
    ).status_code == 201

    page = await client.get(
        BASE,
        params={
            "caseId": valid_request["caseId"],
            "limit": 1,
            "offset": 1,
        },
    )

    assert page.status_code == 200, page.text

    data = page.json()

    assert data["total"] == 3
    assert data["limit"] == 1
    assert data["offset"] == 1
    assert len(data["items"]) == 1
    assert data["items"][0]["caseId"] == valid_request["caseId"]

    unknown = await client.get(
        BASE,
        params={"caseId": "NOT-FOUND"},
    )
    assert unknown.json()["total"] == 0

    assert (
        await client.get(BASE, params={"caseId": " "})
    ).status_code == 422

    assert (
        await client.get(
            BASE,
            params={
                "caseId": valid_request["caseId"],
                "limit": 101,
            },
        )
    ).status_code == 422

    assert (
        await client.get(BASE)
    ).status_code == 422


async def test_update_both_tables_and_clear_unavailable(
    db_client,
    valid_request,
):
    client, _ = db_client

    created = (
        await client.post(BASE, json=valid_request)
    ).json()

    report_id = created["id"]

    replacement = deepcopy(valid_request)
    replacement["specimens"]["specimen2"] = deepcopy(
        replacement["specimens"]["specimen1"]
    )
    replacement["specimens"]["specimen1"] = {
        "available": False
    }
    replacement["specimens"]["specimen2"]["cold"] = "no"
    replacement["receivedBy"]["name"] = "Second Receiver"

    result = await client.put(
        f"{BASE}/{report_id}",
        json=replacement,
    )

    assert result.status_code == 200, result.text

    report = result.json()

    assert report["createdAt"] == created["createdAt"]
    assert report["specimens"]["specimen1"]["dateCollected"] is None
    assert report["specimens"]["specimen1"]["cold"] is None
    assert report["specimens"]["specimen2"]["cold"] == "no"
    assert report["receivedBy"]["name"] == "Second Receiver"

    persisted = (
        await client.get(f"{BASE}/{report_id}")
    ).json()

    assert persisted == report


async def test_invalid_422_not_found_and_case_reassignment(
    db_client,
    valid_request,
):
    client, _ = db_client

    bad = deepcopy(valid_request)
    bad["specimens"]["specimen1"]["dateCollected"] = "not-a-date"
    bad["specimens"]["specimen1"]["cold"] = None

    result = await client.post(BASE, json=bad)

    assert result.status_code == 422

    fields = result.json()["errors"]

    assert "inherited.specimens.specimen1.dateCollected" in fields
    assert "specimens.specimen1.cold" in fields

    assert (
        await client.get(f"{BASE}/999999999")
    ).status_code == 404

    assert (
        await client.put(
            f"{BASE}/999999999",
            json=valid_request,
        )
    ).status_code == 404

    created = (
        await client.post(BASE, json=valid_request)
    ).json()

    changed_case = deepcopy(valid_request)
    changed_case["caseId"] = "DIFFERENT-CASE"

    assert (
        await client.put(
            f'{BASE}/{created["id"]}',
            json=changed_case,
        )
    ).status_code == 409

    saved = await client.get(
        f'{BASE}/{created["id"]}'
    )
    assert saved.json()["caseId"] == valid_request["caseId"]

    invalid_extra = deepcopy(valid_request)
    invalid_extra["id"] = 333

    assert (
        await client.post(BASE, json=invalid_extra)
    ).status_code == 422

    assert (
        await client.delete(f'{BASE}/{created["id"]}')
    ).status_code == 405

    assert (
        await client.patch(
            f'{BASE}/{created["id"]}',
            json={},
        )
    ).status_code == 405


async def test_gate_disabled_or_remote(
    db_client,
    valid_request,
    monkeypatch,
):
    client, _ = db_client

    monkeypatch.setenv(
        "AFP_LAB_ENABLE_LOCAL_DEV_API",
        "false",
    )
    get_local_access_settings.cache_clear()

    blocked = await client.post(
        BASE,
        json=valid_request,
    )
    assert blocked.status_code == 403

    monkeypatch.setenv(
        "AFP_LAB_ENABLE_LOCAL_DEV_API",
        "true",
    )
    get_local_access_settings.cache_clear()

    async with AsyncClient(
        transport=ASGITransport(
            app=app,
            raise_app_exceptions=False,
            client=("203.0.113.10", 46100),
        ),
        base_url="http://127.0.0.1",
    ) as remote:
        response = await remote.get(
            BASE,
            params={"caseId": valid_request["caseId"]},
        )
        assert response.status_code == 403
