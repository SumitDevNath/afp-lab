
import asyncio
import json

from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest
from app.utils.validation_errors import (
    format_validation_errors,
    frontend_field_path,
    handle_request_validation_error,
)


def test_frontend_field_paths():
    assert frontend_field_path((
        "body", "specimens", "specimen1", "dateCollected"
    )) == "inherited.specimens.specimen1.dateCollected"

    assert frontend_field_path((
        "specimens", "specimen2", "leakage"
    )) == "specimens.specimen2.leakage"

    assert frontend_field_path((
        "deliveredBy", "name"
    )) == "inherited.deliveredBy.name"

    assert frontend_field_path((
        "receivedBy", "date"
    )) == "receivedBy.date"

    assert frontend_field_path(("token",)) is None


def test_form_error_mapping(valid_request):
    valid_request["specimens"]["specimen1"] = {
        "available": False
    }

    try:
        AFPLabCreateRequest.model_validate(valid_request)
    except ValidationError as exc:
        assert format_validation_errors(
            exc.errors()
        )["formError"].startswith("At least one specimen")
    else:
        raise AssertionError("Expected validation error")


def test_safe_error_messages_exclude_payload():
    fake = [{
        "loc": (
            "body", "specimens", "specimen1", "cold"
        ),
        "type": "literal_error",
        "msg": "unexpected PATIENT-SECRET",
        "input": "PATIENT-SECRET",
    }]

    output = format_validation_errors(fake)

    assert "PATIENT-SECRET" not in str(output)
    assert output["errors"][
        "specimens.specimen1.cold"
    ] == "Invalid selection. Please select Yes or No."


def test_handler_returns_http_422():
    fake_errors = [{
        "loc": (
            "body", "specimens", "specimen1", "cold"
        ),
        "type": "missing",
        "msg": "Field required",
    }]

    result = asyncio.run(
        handle_request_validation_error(
            None,
            RequestValidationError(fake_errors),
        )
    )

    assert result.status_code == 422

    data = json.loads(result.body)

    assert data["errors"][
        "specimens.specimen1.cold"
    ] == "Please select Yes or No."
