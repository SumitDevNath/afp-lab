
from datetime import date, datetime, timezone
from types import SimpleNamespace

from app.schemas.laboratory import AFPLabCreateRequest
from app.utils.report_mapping import (
    from_orm_records,
    to_orm_values,
)


def test_request_to_two_table_mapping(valid_request):
    report = AFPLabCreateRequest.model_validate(valid_request)

    collection, assessment = to_orm_values(report)

    assert collection["case_id"] == "CASE-TEST-001"
    assert collection["specimen1_date_collected"] == (
        date(2026, 12, 1)
    )
    assert collection["specimen2_available"] is False

    assert assessment[
        "specimen1_sufficient_quantity"
    ] == "yes"

    assert assessment[
        "delivered_by_signature_reference"
    ] is None

    assert assessment["received_by_signature"] is None

    assert "created_at" not in collection
    assert "updated_at" not in assessment


def test_response_serialization_round_trip(valid_request):
    report = AFPLabCreateRequest.model_validate(valid_request)

    parent_data, child_data = to_orm_values(report)

    parent = SimpleNamespace(**parent_data)
    child = SimpleNamespace(**child_data)

    parent.id = 7
    parent.created_at = datetime(
        2026, 12, 9, 4, 0, tzinfo=timezone.utc
    )
    parent.updated_at = datetime(
        2026, 12, 9, 5, 0, tzinfo=timezone.utc
    )

    response = from_orm_records(
        parent, child
    ).model_dump(mode="json")

    assert response["id"] == 7
    assert response["caseId"] == report.caseId

    assert response["specimens"]["specimen1"][
        "dateCollected"
    ] == "01-12-2026"

    assert response["specimens"]["specimen2"][
        "dateReceived"
    ] is None

    assert response["deliveredBy"]["date"] == "02-12-2026"
    assert response["receivedBy"]["date"] == "03-12-2026"

    assert response["createdAt"].startswith(
        "2026-12-09T04:00:00"
    )
    assert response["updatedAt"].startswith(
        "2026-12-09T05:00:00"
    )

    assert "patientName" not in response
