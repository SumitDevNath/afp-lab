
"""AFP laboratory stool-specimen collection record (two fixed specimen slots)."""

from __future__ import annotations

from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger, Boolean, CheckConstraint, Date, DateTime,
    Identity, Index, PrimaryKeyConstraint, String, func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.specimen_assessment import AFPLabSpecimenAssessment


class AFPLabSpecimenCollection(Base):
    __tablename__ = "afp_lab_specimen_collections"

    __table_args__ = (
        PrimaryKeyConstraint(
            "id",
            name="pk_afp_lab_specimen_collections",
        ),
        CheckConstraint(
            "length(btrim(case_id)) > 0",
            name="ck_afp_lab_collection_case_id_not_blank",
        ),
        CheckConstraint(
            "specimen1_available OR specimen2_available",
            name="ck_afp_lab_collection_has_specimen",
        ),
        CheckConstraint(
            "specimen1_available OR "
            "(specimen1_id IS NULL AND specimen1_date_collected IS NULL "
            "AND specimen1_date_sent_to_npml IS NULL)",
            name="ck_afp_lab_collection_specimen1_unavailable_empty",
        ),
        CheckConstraint(
            "specimen2_available OR "
            "(specimen2_id IS NULL AND specimen2_date_collected IS NULL "
            "AND specimen2_date_sent_to_npml IS NULL)",
            name="ck_afp_lab_collection_specimen2_unavailable_empty",
        ),
        CheckConstraint(
            "NOT specimen1_available OR "
            "(specimen1_date_collected IS NOT NULL "
            "AND specimen1_date_sent_to_npml IS NOT NULL)",
            name="ck_afp_lab_collection_specimen1_dates_required",
        ),
        CheckConstraint(
            "NOT specimen2_available OR "
            "(specimen2_date_collected IS NOT NULL "
            "AND specimen2_date_sent_to_npml IS NOT NULL)",
            name="ck_afp_lab_collection_specimen2_dates_required",
        ),
        CheckConstraint(
            "specimen1_date_collected IS NULL "
            "OR specimen1_date_sent_to_npml IS NULL "
            "OR specimen1_date_sent_to_npml >= specimen1_date_collected",
            name="ck_afp_lab_collection_specimen1_date_order",
        ),
        CheckConstraint(
            "specimen2_date_collected IS NULL "
            "OR specimen2_date_sent_to_npml IS NULL "
            "OR specimen2_date_sent_to_npml >= specimen2_date_collected",
            name="ck_afp_lab_collection_specimen2_date_order",
        ),
        Index("ix_afp_lab_collection_case_id", "case_id"),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(),
        primary_key=True,
    )
    case_id: Mapped[str] = mapped_column(
        String(80),
        nullable=False,
    )

    specimen1_available: Mapped[bool] = mapped_column(
        Boolean, nullable=False,
    )
    specimen1_id: Mapped[str | None] = mapped_column(String(120))
    specimen1_date_collected: Mapped[date | None] = mapped_column(Date)
    specimen1_date_sent_to_npml: Mapped[date | None] = mapped_column(Date)

    specimen2_available: Mapped[bool] = mapped_column(
        Boolean, nullable=False,
    )
    specimen2_id: Mapped[str | None] = mapped_column(String(120))
    specimen2_date_collected: Mapped[date | None] = mapped_column(Date)
    specimen2_date_sent_to_npml: Mapped[date | None] = mapped_column(Date)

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

    # Deliberately no delete-orphan cascade.
    assessment: Mapped[AFPLabSpecimenAssessment | None] = relationship(
        back_populates="collection",
        uselist=False,
        lazy="raise",
    )
