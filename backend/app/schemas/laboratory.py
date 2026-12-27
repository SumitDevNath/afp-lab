"""Whole-report schemas with independent security and business validation."""

from datetime import date
from typing import Any

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    ValidationError,
    model_validator,
)

from pydantic_core import PydanticCustomError

from app.schemas.personnel import (
    AFPLabDeliveringPersonnelInput,
    AFPLabDeliveringPersonnelResponse,
    AFPLabReceivingPersonnelInput,
    AFPLabReceivingPersonnelResponse,
)
from app.schemas.specimen import (
    AFPLabSpecimensInput,
    AFPLabSpecimensResponse,
)
from app.security.text import collect_text_issues


class AFPLabCreateRequest(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        strict=True,
        str_strip_whitespace=True,
    )

    caseId: str = Field(min_length=1, max_length=80)
    specimens: AFPLabSpecimensInput
    deliveredBy: AFPLabDeliveringPersonnelInput
    receivedBy: AFPLabReceivingPersonnelInput

    @model_validator(mode="wrap")
    @classmethod
    def include_independent_field_errors(
        cls,
        raw: Any,
        handler: Any,
    ) -> Any:
        """Accumulate independent errors without losing Pydantic errors."""

        original_errors: list[dict[str, Any]] = []
        validated: Any = None

        try:
            validated = handler(raw)

        except ValidationError as exc:
            for error in exc.errors():
                kind = error["type"]

                entry: dict[str, Any] = {
                    "type": (
                        PydanticCustomError(
                            kind,
                            error["msg"],
                        )
                        if kind in {
                            "afp_lab_field_error",
                            "afp_lab_form_error",
                        }
                        else kind
                    ),
                    "loc": error["loc"],
                    "input": error.get("input"),
                }

                if (
                    "ctx" in error
                    and kind not in {
                        "afp_lab_field_error",
                        "afp_lab_form_error",
                    }
                ):
                    entry["ctx"] = error["ctx"]

                original_errors.append(entry)

        issues = collect_text_issues(raw)

        if isinstance(raw, dict):
            specimens = raw.get("specimens")

            if isinstance(specimens, dict):
                existing_locations = {
                    tuple(error["loc"])
                    for error in original_errors + issues
                }

                required = {
                    "dateCollected": "Date collected is required.",
                    "dateSentToNPML": "Date Sent to NPML is required.",
                    "dateReceived": "Date received is required.",
                    "cold": "Please select Yes or No.",
                    "moist": "Please select Yes or No.",
                    "sufficientQuantity": "Please select Yes or No.",
                    "leakage": "Please select Yes or No.",
                }

                for slot in ("specimen1", "specimen2"):
                    item = specimens.get(slot)

                    if (
                        not isinstance(item, dict)
                        or item.get("available") is not True
                    ):
                        continue

                    for field, message in required.items():
                        path = (
                            "specimens",
                            slot,
                            field,
                        )

                        if (
                            path not in existing_locations
                            and item.get(field) in (None, "")
                        ):
                            issues.append({
                                "type": PydanticCustomError(
                                    "afp_lab_field_error",
                                    message,
                                ),
                                "loc": path,
                                "input": None,
                            })

        if original_errors or issues:
            raise ValidationError.from_exception_data(
                cls.__name__,
                original_errors + issues,
            )

        return validated

    @model_validator(mode="after")
    def validate_report(self) -> "AFPLabCreateRequest":
        issues: list[dict[str, Any]] = []

        def add(
            path: tuple[str, ...],
            message: str,
            form: bool = False,
        ) -> None:
            issues.append({
                "type": PydanticCustomError(
                    (
                        "afp_lab_form_error"
                        if form
                        else "afp_lab_field_error"
                    ),
                    message,
                ),
                "loc": path,
                "input": None,
            })

        if not (
            self.specimens.specimen1.available
            and self.specimens.specimen2.available
        ):
            add(
                (),
                "Both stool specimens must be available "
                "before saving a complete laboratory report.",
                form=True,
            )

        first = self.specimens.specimen1
        second = self.specimens.specimen2
        if (first.available and second.available
                and first.dateCollected is not None
                and second.dateCollected is not None
                and (second.dateCollected - first.dateCollected).days < 1):
            add(
                ("specimens", "specimen2", "dateCollected"),
                "Collect specimen #2 on a later calendar day than specimen #1 "
                "(24-hour spacing is not verified without times).",
            )

        for slot in ("specimen1", "specimen2"):
            item = getattr(self.specimens, slot)
            path = ("specimens", slot)

            dates = {
                "dateCollected": "Date collected is required.",
                "dateSentToNPML": "Date Sent to NPML is required.",
                "dateReceived": "Date received is required.",
            }

            yes_no = (
                "cold",
                "moist",
                "sufficientQuantity",
                "leakage",
            )

            if item.available:
                for field, message in dates.items():
                    if getattr(item, field) is None:
                        add((*path, field), message)

                for field in yes_no:
                    if getattr(item, field) is None:
                        add(
                            (*path, field),
                            "Please select Yes or No.",
                        )

                collected: date | None = item.dateCollected
                sent: date | None = item.dateSentToNPML
                received: date | None = item.dateReceived

                if (
                    collected is not None
                    and sent is not None
                    and sent < collected
                ):
                    add(
                        (*path, "dateSentToNPML"),
                        "Date Sent to NPML cannot be "
                        "before Date collected.",
                    )

                if (
                    received is not None
                    and collected is not None
                    and received < collected
                ):
                    add(
                        (*path, "dateReceived"),
                        "Date received cannot be before "
                        "the date collected.",
                    )

                elif (
                    received is not None
                    and sent is not None
                    and received < sent
                ):
                    add(
                        (*path, "dateReceived"),
                        "Date received cannot be before "
                        "the date sent to NPML.",
                    )

                elif (
                    collected is not None
                    and received is not None
                    and (received - collected).days > 3
                ):
                    add(
                        (*path, "dateReceived"),
                        "Receive within 3 calendar days of collection "
                        "(72 hours cannot be verified without times).",
                    )

            else:
                for field in (
                    "specimenId",
                    "dateCollected",
                    "dateSentToNPML",
                    "dateReceived",
                    *yes_no,
                    "result",
                ):
                    if getattr(item, field) is not None:
                        add(
                            (*path, field),
                            "Not applicable when the specimen "
                            "is unavailable.",
                        )

        if issues:
            raise ValidationError.from_exception_data(
                self.__class__.__name__,
                issues,
            )

        return self


class AFPLabReportResponse(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        from_attributes=True,
    )

    id: int
    caseId: str
    specimens: AFPLabSpecimensResponse
    deliveredBy: AFPLabDeliveringPersonnelResponse
    receivedBy: AFPLabReceivingPersonnelResponse
    createdAt: AwareDatetime
    updatedAt: AwareDatetime

