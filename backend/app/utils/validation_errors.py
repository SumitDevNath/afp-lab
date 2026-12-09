
"""Safe error normalization to AFP Lab frontend field paths."""

from typing import Any, Mapping, Sequence

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


_FORM_ERROR = "Invalid laboratory report. Please review the fields."

_SPECIMEN_INHERITED = {
    "specimenId",
    "dateCollected",
    "dateSentToNPML",
}

_DATE_LABELS = {
    "dateCollected": "Date collected is required.",
    "dateSentToNPML": "Date Sent to NPML is required.",
    "dateReceived": "Date received is required.",
}

_CONDITION_FIELDS = {
    "cold",
    "moist",
    "sufficientQuantity",
    "leakage",
}

_TEXT_REQUIRED = {
    "caseId": "Case ID is required.",
    "deliveredBy.name": "Person Delivering Specimen is required.",
    "deliveredBy.designation": (
        "Delivering person's designation is required."
    ),
    "receivedBy.name": "Receiving person's name is required.",
    "receivedBy.designation": "Designation is required.",
    "deliveredBy.date": "Delivering person's date is required.",
    "receivedBy.date": "Date is required.",
}

_ALLOWED_SPECIMEN_FIELDS = (
    {
        "available",
        "specimenId",
        "dateCollected",
        "dateSentToNPML",
        "dateReceived",
        "result",
    }
    | _CONDITION_FIELDS
)

_ALLOWED_PERSONNEL = {
    "deliveredBy": {
        "name",
        "designation",
        "signatureReference",
        "date",
    },
    "receivedBy": {
        "name",
        "designation",
        "signature",
        "date",
    },
}


def frontend_field_path(location: Sequence[Any]) -> str | None:
    parts = tuple(str(part) for part in location)

    if parts and parts[0] == "body":
        parts = parts[1:]

    if len(parts) == 1 and parts[0] == "caseId":
        return "caseId"

    if (
        len(parts) == 3
        and parts[:2] in (
            ("specimens", "specimen1"),
            ("specimens", "specimen2"),
        )
        and parts[2] in _ALLOWED_SPECIMEN_FIELDS
    ):
        prefix = (
            "inherited."
            if parts[2] in _SPECIMEN_INHERITED
            else ""
        )
        return prefix + ".".join(parts)

    if (
        len(parts) == 2
        and parts[0] in _ALLOWED_PERSONNEL
        and parts[1] in _ALLOWED_PERSONNEL[parts[0]]
    ):
        prefix = (
            "inherited."
            if parts[0] == "deliveredBy"
            else ""
        )
        return prefix + ".".join(parts)

    return None


def _message(error: Mapping[str, Any], path: str) -> str:
    error_type = str(error.get("type", ""))

    if error_type in {
        "afp_lab_field_error",
        "afp_lab_form_error",
    }:
        return str(error["msg"])

    if error_type == "value_error":
        # Pass through only known server-generated messages.
        # Never expose the rejected input.
        msg = str(error.get("msg", "")).removeprefix(
            "Value error, "
        )

        if msg in {
            "Enter a valid date in DD-MM-YYYY format.",
            "Future dates are not allowed.",
            "Invalid selection. Please select Yes or No.",
        }:
            return msg

    leaf = path.rsplit(".", 1)[-1]

    if error_type in {"missing", "date_type"}:
        if leaf in _DATE_LABELS:
            return _DATE_LABELS[leaf]

        if leaf == "date":
            return _TEXT_REQUIRED.get(
                path.removeprefix("inherited."),
                "Date is required.",
            )

        if path in _TEXT_REQUIRED:
            return _TEXT_REQUIRED[path]

        if (
            path.removeprefix("inherited.")
            in _TEXT_REQUIRED
        ):
            return _TEXT_REQUIRED[
                path.removeprefix("inherited.")
            ]

        if leaf in _CONDITION_FIELDS:
            return "Please select Yes or No."

        return "This field is required."

    if leaf in _CONDITION_FIELDS:
        return "Invalid selection. Please select Yes or No."

    if leaf == "available":
        return (
            "Select a valid specimen availability value "
            "(true or false)."
        )

    if error_type == "string_too_long":
        return "Value exceeds the allowed length."

    if error_type == "string_too_short":
        return _TEXT_REQUIRED.get(
            path.removeprefix("inherited."),
            "This field is required.",
        )

    if leaf in (*_DATE_LABELS, "date"):
        return "Enter a valid date in DD-MM-YYYY format."

    return "Invalid field value."


def format_validation_errors(
    errors: Sequence[Mapping[str, Any]],
) -> dict[str, Any]:
    fields: dict[str, str] = {}
    form_error: str | None = None

    for error in errors:
        if error.get("type") == "extra_forbidden":
            form_error = "Request contains unsupported fields."
            continue

        if error.get("type") == "afp_lab_form_error":
            form_error = str(error.get("msg", _FORM_ERROR))
            continue

        path = frontend_field_path(error.get("loc", ()))

        if path is None:
            form_error = form_error or _FORM_ERROR
            continue

        fields.setdefault(path, _message(error, path))

    result: dict[str, Any] = {"errors": fields}

    if form_error is not None:
        result["formError"] = form_error

    return result


async def handle_request_validation_error(
    _request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=format_validation_errors(exc.errors()),
    )
