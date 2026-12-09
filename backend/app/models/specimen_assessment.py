
"""Condition assessments for both specimens and shared handover personnel."""

from __future__ import annotations

from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger, CheckConstraint, Date, DateTime, ForeignKey,
    Identity, PrimaryKeyConstraint, String, Text,
    UniqueConstraint, func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.specimen_collection import AFPLabSpecimenCollection


class AFPLabSpecimenAssessment(Base):
    __tablename__ = "afp_lab_specimen_assessments"

    __table_args__ = (
        PrimaryKeyConstraint(
            "id",
            name="pk_afp_lab_specimen_assessments",
        ),
        UniqueConstraint(
            "specimen_collection_id",
            name="uq_afp_lab_assessment_collection",
        ),
        *(
            CheckConstraint(
                f"{slot}_{field} IN ('yes', 'no')",
                name=f"ck_afp_lab_assessment_{slot}_{field}_yes_no",
            )
            for slot in ("specimen1", "specimen2")
            for field in (
                "cold",
                "moist",
                "sufficient_quantity",
                "leakage",
            )
        ),
        CheckConstraint(
            "length(btrim(delivered_by_name)) > 0",
            name="ck_afp_lab_assessment_delivered_name_not_blank",
        ),
        CheckConstraint(
            "length(btrim(delivered_by_designation)) > 0",
            name="ck_afp_lab_assessment_delivered_designation_not_blank",
        ),
        CheckConstraint(
            "length(btrim(received_by_name)) > 0",
            name="ck_afp_lab_assessment_received_name_not_blank",
        ),
        CheckConstraint(
            "length(btrim(received_by_designation)) > 0",
            name="ck_afp_lab_assessment_received_designation_not_blank",
        ),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(),
        primary_key=True,
    )

    specimen_collection_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "afp_lab_specimen_collections.id",
            ondelete="RESTRICT",
            name="fk_afp_lab_assessment_collection",
        ),
        nullable=False,
    )

    # Specimen #1
    specimen1_date_received: Mapped[date | None] = mapped_column(Date)
    specimen1_cold: Mapped[str | None] = mapped_column(String(3))
    specimen1_moist: Mapped[str | None] = mapped_column(String(3))
    specimen1_sufficient_quantity: Mapped[str | None] = mapped_column(String(3))
    specimen1_leakage: Mapped[str | None] = mapped_column(String(3))
    specimen1_result: Mapped[str | None] = mapped_column(Text)

    # Specimen #2
    specimen2_date_received: Mapped[date | None] = mapped_column(Date)
    specimen2_cold: Mapped[str | None] = mapped_column(String(3))
    specimen2_moist: Mapped[str | None] = mapped_column(String(3))
    specimen2_sufficient_quantity: Mapped[str | None] = mapped_column(String(3))
    specimen2_leakage: Mapped[str | None] = mapped_column(String(3))
    specimen2_result: Mapped[str | None] = mapped_column(Text)

    # Person delivering specimen
    delivered_by_name: Mapped[str] = mapped_column(
        String(200), nullable=False,
    )
    delivered_by_designation: Mapped[str] = mapped_column(
        String(200), nullable=False,
    )
    delivered_by_signature_reference: Mapped[str | None] = mapped_column(
        String(500),
    )
    delivered_by_date: Mapped[date] = mapped_column(
        Date, nullable=False,
    )

    # Person receiving specimen
    received_by_name: Mapped[str] = mapped_column(
        String(200), nullable=False,
    )
    received_by_designation: Mapped[str] = mapped_column(
        String(200), nullable=False,
    )
    received_by_signature: Mapped[str | None] = mapped_column(
        String(500),
    )
    received_by_date: Mapped[date] = mapped_column(
        Date, nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    collection: Mapped[AFPLabSpecimenCollection] = relationship(
        back_populates="assessment",
        lazy="raise",
    )
