
"""Security validation for the existing AFP Laboratory report contract."""

from datetime import date

import pytest

from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest


@pytest.fixture(autouse=True)
def frozen_date(monkeypatch):
    import app.utils.date_validation as dates

    monkeypatch.setattr(
        dates,
        "business_today",
        lambda: date(2026, 12, 10),
    )


@pytest.fixture
def report():
    return {
        "caseId": "LAB-TEST-001",
        "specimens": {
            "specimen1": {
                "available": True,
                "specimenId": "S1",
                "dateCollected": "01-12-2026",
                "dateSentToNPML": "02-12-2026",
                "dateReceived": "03-12-2026",
                "cold": "no",
                "moist": "yes",
                "sufficientQuantity": "yes",
                "leakage": "no",
                "result": "line one\nline two",
            },
            "specimen2": {
                "available": False,
            },
        },
        "deliveredBy": {
            "name": "রহিম",
            "designation": "Lab worker",
            "date": "02-12-2026",
        },
        "receivedBy": {
            "name": "Receiver",
            "designation": "Lab officer",
            "date": "03-12-2026",
        },
    }


def error_locations(report):
    with pytest.raises(ValidationError) as exc:
        AFPLabCreateRequest.model_validate(
            report
        )

    return {
        tuple(error["loc"])
        for error in exc.value.errors()
    }


def test_valid_unicode_and_multiline_result(report):
    result = AFPLabCreateRequest.model_validate(
        report
    )

    assert result.deliveredBy.name == "রহিম"
    assert "\n" in result.specimens.specimen1.result


def test_reject_control_characters_with_paths(report):
    report["caseId"] = "CASE\x00X"
    report["specimens"]["specimen1"][
        "result"
    ] = "bad\x00result"
    report["receivedBy"]["name"] = "line\nbreak"

    paths = error_locations(report)

    assert ("caseId",) in paths
    assert (
        "specimens",
        "specimen1",
        "result",
    ) in paths
    assert ("receivedBy", "name") in paths


def test_control_and_other_validation_errors_together(
    report,
):
    item = report["specimens"]["specimen1"]

    item["dateCollected"] = "not-a-date"
    item["cold"] = None
    report["receivedBy"]["name"] = "bad\x00value"

    paths = error_locations(report)

    assert (
        "specimens",
        "specimen1",
        "dateCollected",
    ) in paths
    assert (
        "specimens",
        "specimen1",
        "cold",
    ) in paths
    assert ("receivedBy", "name") in paths


def test_inapplicable_and_extra_fields(report):
    report["specimens"]["specimen2"][
        "dateReceived"
    ] = "01-12-2026"

    report["createdAt"] = (
        "2026-12-10T09:00:00Z"
    )

    paths = error_locations(report)

    assert (
        "specimens",
        "specimen2",
        "dateReceived",
    ) in paths or ("createdAt",) in paths


def test_invalid_type_and_yes_no(report):
    item = report["specimens"]["specimen1"]

    item["available"] = "true"
    item["cold"] = "unknown"

    paths = error_locations(report)

    assert (
        "specimens",
        "specimen1",
        "available",
    ) in paths
    assert (
        "specimens",
        "specimen1",
        "cold",
    ) in paths


def test_html_and_sql_are_data(report):
    report["specimens"]["specimen1"][
        "result"
    ] = "<script>alert('x')</script>"

    report["caseId"] = "LAB' OR TRUE --"

    model = AFPLabCreateRequest.model_validate(
        report
    )

    assert model.specimens.specimen1.result == (
        "<script>alert('x')</script>"
    )
    assert model.caseId == "LAB' OR TRUE --"
