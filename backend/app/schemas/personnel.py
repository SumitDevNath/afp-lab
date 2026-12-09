
"""Delivering and receiving personnel schemas."""

from datetime import date

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_serializer,
    field_validator,
)

from app.utils.date_validation import (
    format_ddmmyyyy,
    parse_ddmmyyyy,
)


class AFPLabDeliveringPersonnelInput(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        strict=True,
        str_strip_whitespace=True,
    )

    name: str = Field(min_length=1, max_length=200)
    designation: str = Field(min_length=1, max_length=200)
    signatureReference: str | None = Field(
        default=None,
        max_length=500,
    )
    date: date

    @field_validator("signatureReference", mode="before")
    @classmethod
    def empty_signature_as_none(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("date", mode="before")
    @classmethod
    def parse_date(cls, value: object) -> date | None:
        return parse_ddmmyyyy(value)


class AFPLabReceivingPersonnelInput(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        strict=True,
        str_strip_whitespace=True,
    )

    name: str = Field(min_length=1, max_length=200)
    designation: str = Field(min_length=1, max_length=200)
    signature: str | None = Field(default=None, max_length=500)
    date: date

    @field_validator("signature", mode="before")
    @classmethod
    def empty_signature_as_none(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("date", mode="before")
    @classmethod
    def parse_date(cls, value: object) -> date | None:
        return parse_ddmmyyyy(value)


class AFPLabDeliveringPersonnelResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    designation: str
    signatureReference: str | None
    date: date

    @field_serializer("date")
    def serialize_date(self, value: date) -> str:
        return format_ddmmyyyy(value) or ""


class AFPLabReceivingPersonnelResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    designation: str
    signature: str | None
    date: date

    @field_serializer("date")
    def serialize_date(self, value: date) -> str:
        return format_ddmmyyyy(value) or ""
