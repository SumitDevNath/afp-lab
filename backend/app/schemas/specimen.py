
"""Exactly two typed specimen slots, matching the AFP Lab frontend."""

from datetime import date
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StrictBool,
    field_serializer,
    field_validator,
)

from app.utils.date_validation import (
    format_ddmmyyyy,
    parse_ddmmyyyy,
)


YesNo = Literal["yes", "no"]


class AFPLabSpecimenInput(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        strict=True,
        str_strip_whitespace=True,
    )

    available: StrictBool
    specimenId: str | None = Field(default=None, max_length=120)

    dateCollected: date | None = None
    dateSentToNPML: date | None = None
    dateReceived: date | None = None

    cold: YesNo | None = None
    moist: YesNo | None = None
    sufficientQuantity: YesNo | None = None
    leakage: YesNo | None = None

    result: str | None = None

    @field_validator("specimenId", "result", mode="before")
    @classmethod
    def empty_text_as_none(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator(
        "dateCollected",
        "dateSentToNPML",
        "dateReceived",
        mode="before",
    )
    @classmethod
    def parse_display_date(cls, value: object) -> date | None:
        return parse_ddmmyyyy(value)

    @field_validator(
        "cold",
        "moist",
        "sufficientQuantity",
        "leakage",
        mode="before",
    )
    @classmethod
    def validate_yes_no(cls, value: object) -> object:
        if value is None or (
            value in ("yes", "no") and type(value) is str
        ):
            return value

        raise ValueError(
            "Invalid selection. Please select Yes or No."
        )


class AFPLabSpecimensInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    specimen1: AFPLabSpecimenInput
    specimen2: AFPLabSpecimenInput


class AFPLabSpecimenResponse(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        from_attributes=True,
    )

    available: bool
    specimenId: str | None

    dateCollected: date | None
    dateSentToNPML: date | None
    dateReceived: date | None

    cold: YesNo | None
    moist: YesNo | None
    sufficientQuantity: YesNo | None
    leakage: YesNo | None

    result: str | None

    @field_serializer(
        "dateCollected",
        "dateSentToNPML",
        "dateReceived",
    )
    def serialize_date(self, value: date | None) -> str | None:
        return format_ddmmyyyy(value)


class AFPLabSpecimensResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    specimen1: AFPLabSpecimenResponse
    specimen2: AFPLabSpecimenResponse
