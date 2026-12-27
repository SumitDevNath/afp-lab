"""Calendar approximations for the supplied AFP stool collection guidance."""

from copy import deepcopy

import pytest
from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest


@pytest.fixture
def valid_report() -> dict:
    def specimen(collected: str, received: str) -> dict:
        return {
            "available": True, "specimenId": None,
            "dateCollected": collected, "dateSentToNPML": collected,
            "dateReceived": received, "cold": "yes", "moist": "yes",
            "sufficientQuantity": "yes", "leakage": "no", "result": None,
        }

    return {
        "caseId": "DEV-AFP-TEST", "specimens": {
            "specimen1": specimen("10-12-2026", "12-12-2026"),
            "specimen2": specimen("11-12-2026", "12-12-2026"),
        },
        "deliveredBy": {"name": "Deliverer", "designation": "Officer",
                        "signatureReference": None, "date": "11-12-2026"},
        "receivedBy": {"name": "Receiver", "designation": "Officer",
                       "signature": None, "date": "12-12-2026"},
    }


def locations(payload: dict) -> set[tuple[str, ...]]:
    with pytest.raises(ValidationError) as exc:
        AFPLabCreateRequest.model_validate(payload)
    return {tuple(error["loc"]) for error in exc.value.errors()}


def test_two_samples_on_separate_calendar_days_are_valid(valid_report: dict) -> None:
    assert AFPLabCreateRequest.model_validate(valid_report).specimens.specimen2.available


def test_both_samples_required(valid_report: dict) -> None:
    payload = deepcopy(valid_report)
    payload["specimens"]["specimen2"] = {
        "available": False, "specimenId": None, "dateCollected": None,
        "dateSentToNPML": None, "dateReceived": None,
        "cold": None, "moist": None, "sufficientQuantity": None,
        "leakage": None, "result": None,
    }
    assert () in locations(payload)


def test_second_collection_must_be_on_later_day(valid_report: dict) -> None:
    payload = deepcopy(valid_report)
    payload["specimens"]["specimen2"]["dateCollected"] = "10-12-2026"
    assert ("specimens", "specimen2", "dateCollected") in locations(payload)


def test_receipt_later_than_three_calendar_days_is_invalid(valid_report: dict) -> None:
    payload = deepcopy(valid_report)
    payload["specimens"]["specimen1"]["dateReceived"] = "14-12-2026"
    assert ("specimens", "specimen1", "dateReceived") in locations(payload)


def test_unfavorable_condition_is_recorded_without_automatic_rejection(valid_report: dict) -> None:
    payload = deepcopy(valid_report)
    payload["specimens"]["specimen1"]["cold"] = "no"
    payload["specimens"]["specimen1"]["sufficientQuantity"] = "no"
    assert AFPLabCreateRequest.model_validate(payload).specimens.specimen1.cold == "no"
