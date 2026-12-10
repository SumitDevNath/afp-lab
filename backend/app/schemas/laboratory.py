
"""Whole-report request/response schemas with independent error accumulation."""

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
    def include_missing_conditional_errors(
        cls,
        raw: Any,
        handler: Any,
    ) -> Any:
        """Collect missing applicable fields even when another field is invalid."""
        try:
            return handler(raw)
        except ValidationError as exc:
            if not isinstance(raw, dict):
                raise

            specimens = raw.get("specimens")
            if not isinstance(specimens, dict):
                raise

            existing = exc.errors()
            locations = {
                tuple(error["loc"]) for error in existing
            }

            supplemental: list[dict[str, Any]] = []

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
                    location = ("specimens", slot, field)

                    if (
                        location not in locations
                        and item.get(field) in (None, "")
                    ):
                        supplemental.append({
                            "type": PydanticCustomError(
                                "afp_lab_field_error",
                                message,
                            ),
                            "loc": location,
                            "input": None,
                        })

            if not supplemental:
                raise

            previous: list[dict[str, Any]] = []

            for error in existing:
                entry = {
                    "type": error["type"],
                    "loc": error["loc"],
                    "input": error.get("input"),
                }
                if "ctx" in error:
                    entry["ctx"] = error["ctx"]

                previous.append(entry)

            raise ValidationError.from_exception_data(
                cls.__name__,
                previous + supplemental,
            ) from None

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
                    "afp_lab_form_error"
                    if form else "afp_lab_field_error",
                    message,
                ),
                "loc": path,
                "input": None,
            })

        if not (
            self.specimens.specimen1.available
            or self.specimens.specimen2.available
        ):
            add(
                (),
                "At least one specimen record must be available "
                "before preparing a laboratory report.",
                form=True,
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
                        "Date Sent to NPML cannot be before "
                        "Date collected.",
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
