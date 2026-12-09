
import pytest
from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest
from app.utils.validation_errors import format_validation_errors


def errors(payload):
    with pytest.raises(ValidationError) as caught:
        AFPLabCreateRequest.model_validate(payload)

    return format_validation_errors(
        caught.value.errors()
    )["errors"]


def test_trim_and_optional_signatures(valid_request):
    result = AFPLabCreateRequest.model_validate(valid_request)

    assert result.deliveredBy.name == "Test Deliverer"
    assert result.deliveredBy.signatureReference is None
    assert result.receivedBy.signature is None


def test_missing_name_and_blank_designation(valid_request):
    valid_request["deliveredBy"].pop("name")
    valid_request["receivedBy"]["designation"] = "  "

    messages = errors(valid_request)

    assert "inherited.deliveredBy.name" in messages
    assert "receivedBy.designation" in messages


def test_invalid_date(valid_request):
    valid_request["receivedBy"]["date"] = "2026-12-03"

    assert errors(valid_request)["receivedBy.date"] == (
        "Enter a valid date in DD-MM-YYYY format."
    )


def test_future_personnel_date(valid_request):
    valid_request["deliveredBy"]["date"] = "10-12-2026"

    assert errors(valid_request)[
        "inherited.deliveredBy.date"
    ] == "Future dates are not allowed."


def test_overlength_name_and_signature(valid_request):
    valid_request["deliveredBy"]["name"] = "Z" * 201
    valid_request["receivedBy"]["signature"] = "X" * 501

    found = errors(valid_request)

    assert found["inherited.deliveredBy.name"] == (
        "Value exceeds the allowed length."
    )
    assert found["receivedBy.signature"] == (
        "Value exceeds the allowed length."
    )
