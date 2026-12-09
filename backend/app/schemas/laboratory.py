
"""Whole-report request/response schemas and multi-field validation."""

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

    @model_validator(mode="after")
    def validate_report(self) -> "AFPLabCreateRequest":
        issues: list[dict[str, Any]] = []

        def problem(
            path: tuple[str, ...],
            message: str,
            *,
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
            problem(
                (),
                "At least one specimen record must be available "
                "before preparing a laboratory report.",
                form=True,
            )

        for key in ("specimen1", "specimen2"):
            specimen = getattr(self.specimens, key)
            base = ("specimens", key)

            date_fields = (
                ("dateCollected", "Date collected is required."),
                ("dateSentToNPML", "Date Sent to NPML is required."),
                ("dateReceived", "Date received is required."),
            )

            conditions = (
                "cold",
                "moist",
                "sufficientQuantity",
                "leakage",
            )

            if specimen.available:
                for field, message in date_fields:
                    if getattr(specimen, field) is None:
                        problem((*base, field), message)

                for field in conditions:
                    if getattr(specimen, field) is None:
                        problem(
                            (*base, field),
                            "Please select Yes or No.",
                        )

                collected: date | None = specimen.dateCollected
                sent: date | None = specimen.dateSentToNPML
                received: date | None = specimen.dateReceived

                if (
                    collected is not None
                    and sent is not None
                    and sent < collected
                ):
                    problem(
                        (*base, "dateSentToNPML"),
                        "Date Sent to NPML cannot be before "
                        "Date collected.",
                    )

                if (
                    received is not None
                    and collected is not None
                    and received < collected
                ):
                    problem(
                        (*base, "dateReceived"),
                        "Date received cannot be before "
                        "the date collected.",
                    )
                elif (
                    received is not None
                    and sent is not None
                    and received < sent
                ):
                    problem(
                        (*base, "dateReceived"),
                        "Date received cannot be before "
                        "the date sent to NPML.",
                    )
            else:
                for field in (
                    "specimenId",
                    "dateCollected",
                    "dateSentToNPML",
                    "dateReceived",
                    *conditions,
                    "result",
                ):
                    if getattr(specimen, field) is not None:
                        problem(
                            (*base, field),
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
