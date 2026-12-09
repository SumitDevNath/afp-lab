
from copy import deepcopy

import pytest
from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest
from app.utils.validation_errors import format_validation_errors


def errors(payload):
    with pytest.raises(ValidationError) as caught:
        AFPLabCreateRequest.model_validate(payload)
    return format_validation_errors(caught.value.errors())


def test_specimen1_only(valid_request):
    request = AFPLabCreateRequest.model_validate(valid_request)

    assert request.specimens.specimen1.cold == "yes"
    assert request.specimens.specimen1.moist == "no"
    assert request.specimens.specimen2.available is False
    assert request.specimens.specimen1.result is None


def test_specimen2_only(valid_request):
    valid_request["specimens"]["specimen2"] = deepcopy(
        valid_request["specimens"]["specimen1"]
    )
    valid_request["specimens"]["specimen2"]["specimenId"] = None
    valid_request["specimens"]["specimen1"] = {
        "available": False
    }

    assert (
        AFPLabCreateRequest.model_validate(
            valid_request
        ).specimens.specimen2.available is True
    )


def test_both_available(valid_request):
    valid_request["specimens"]["specimen2"] = deepcopy(
        valid_request["specimens"]["specimen1"]
    )

    assert (
        AFPLabCreateRequest.model_validate(
            valid_request
        ).specimens.specimen2.available is True
    )


def test_both_unavailable(valid_request):
    valid_request["specimens"]["specimen1"] = {
        "available": False
    }

    assert "At least one specimen" in errors(
        valid_request
    )["formError"]


def test_multiple_missing_required_fields(valid_request):
    item = valid_request["specimens"]["specimen1"]

    item["dateReceived"] = ""
    item["dateCollected"] = None
    item["cold"] = None

    found = errors(valid_request)["errors"]

    assert found["specimens.specimen1.dateReceived"] == (
        "Date received is required."
    )
    assert found[
        "inherited.specimens.specimen1.dateCollected"
    ] == "Date collected is required."

    assert found["specimens.specimen1.cold"] == (
        "Please select Yes or No."
    )


def test_date_order(valid_request):
    valid_request["specimens"]["specimen1"][
        "dateSentToNPML"
    ] = "01-11-2026"

    assert "before Date collected" in errors(
        valid_request
    )["errors"][
        "inherited.specimens.specimen1.dateSentToNPML"
    ]


def test_receiving_before_collection(valid_request):
    valid_request["specimens"]["specimen1"][
        "dateReceived"
    ] = "30-11-2026"

    assert "before the date collected" in errors(
        valid_request
    )["errors"]["specimens.specimen1.dateReceived"]


def test_receiving_before_dispatch(valid_request):
    valid_request["specimens"]["specimen1"][
        "dateReceived"
    ] = "01-12-2026"

    assert "before the date sent to NPML" in errors(
        valid_request
    )["errors"]["specimens.specimen1.dateReceived"]


def test_same_day_dates_valid(valid_request):
    item = valid_request["specimens"]["specimen1"]

    item["dateSentToNPML"] = (
        item["dateReceived"]
    ) = item["dateCollected"]

    assert AFPLabCreateRequest.model_validate(valid_request)


def test_unavailable_with_values_rejected(valid_request):
    valid_request["specimens"]["specimen2"] = {
        "available": False,
        "cold": "no",
        "result": "not empty",
    }

    found = errors(valid_request)["errors"]

    assert "specimens.specimen2.cold" in found
    assert "specimens.specimen2.result" in found


def test_unavailable_empty_strings_normalize(valid_request):
    valid_request["specimens"]["specimen2"] = {
        "available": False,
        "specimenId": "",
        "dateReceived": "",
        "result": "   ",
    }

    assert (
        AFPLabCreateRequest.model_validate(
            valid_request
        ).specimens.specimen2.result is None
    )


def test_invalid_answer(valid_request):
    valid_request["specimens"]["specimen1"][
        "cold"
    ] = "unknown"

    assert errors(valid_request)["errors"][
        "specimens.specimen1.cold"
    ] == "Invalid selection. Please select Yes or No."


def test_optional_specimen_id(valid_request):
    valid_request["specimens"]["specimen1"][
        "specimenId"
    ] = None

    assert AFPLabCreateRequest.model_validate(
        valid_request
    ).specimens.specimen1.specimenId is None


def test_specimen_id_length(valid_request):
    valid_request["specimens"]["specimen1"][
        "specimenId"
    ] = "A" * 121

    assert errors(valid_request)["errors"][
        "inherited.specimens.specimen1.specimenId"
    ] == "Value exceeds the allowed length."


def test_wrong_availability_type(valid_request):
    valid_request["specimens"]["specimen1"][
        "available"
    ] = "true"

    assert "availability" in errors(
        valid_request
    )["errors"]["specimens.specimen1.available"]


def test_reject_client_timestamps_and_extra_fields(valid_request):
    valid_request["createdAt"] = "not-allowed"

    assert errors(valid_request)["formError"] == (
        "Request contains unsupported fields."
    )
