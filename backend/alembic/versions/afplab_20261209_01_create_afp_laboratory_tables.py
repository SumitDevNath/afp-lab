
"""Create the two AFP laboratory application tables.

Revision ID: afplab_20261209_01
Revises:
"""

from collections.abc import Sequence

from alembic import op
import sqlalchemy as sa


revision: str = "afplab_20261209_01"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "afp_lab_specimen_collections",
        sa.Column("id", sa.BigInteger(), sa.Identity(), nullable=False),
        sa.Column("case_id", sa.String(length=80), nullable=False),
        sa.Column("specimen1_available", sa.Boolean(), nullable=False),
        sa.Column("specimen1_id", sa.String(length=120), nullable=True),
        sa.Column("specimen1_date_collected", sa.Date(), nullable=True),
        sa.Column("specimen1_date_sent_to_npml", sa.Date(), nullable=True),
        sa.Column("specimen2_available", sa.Boolean(), nullable=False),
        sa.Column("specimen2_id", sa.String(length=120), nullable=True),
        sa.Column("specimen2_date_collected", sa.Date(), nullable=True),
        sa.Column("specimen2_date_sent_to_npml", sa.Date(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint(
            "id", name="pk_afp_lab_specimen_collections",
        ),
        sa.CheckConstraint(
            "length(btrim(case_id)) > 0",
            name="ck_afp_lab_collection_case_id_not_blank",
        ),
        sa.CheckConstraint(
            "specimen1_available OR specimen2_available",
            name="ck_afp_lab_collection_has_specimen",
        ),
        sa.CheckConstraint(
            "specimen1_available OR "
            "(specimen1_id IS NULL AND specimen1_date_collected IS NULL "
            "AND specimen1_date_sent_to_npml IS NULL)",
            name="ck_afp_lab_collection_specimen1_unavailable_empty",
        ),
        sa.CheckConstraint(
            "specimen2_available OR "
            "(specimen2_id IS NULL AND specimen2_date_collected IS NULL "
            "AND specimen2_date_sent_to_npml IS NULL)",
            name="ck_afp_lab_collection_specimen2_unavailable_empty",
        ),
        sa.CheckConstraint(
            "NOT specimen1_available OR "
            "(specimen1_date_collected IS NOT NULL "
            "AND specimen1_date_sent_to_npml IS NOT NULL)",
            name="ck_afp_lab_collection_specimen1_dates_required",
        ),
        sa.CheckConstraint(
            "NOT specimen2_available OR "
            "(specimen2_date_collected IS NOT NULL "
            "AND specimen2_date_sent_to_npml IS NOT NULL)",
            name="ck_afp_lab_collection_specimen2_dates_required",
        ),
        sa.CheckConstraint(
            "specimen1_date_collected IS NULL "
            "OR specimen1_date_sent_to_npml IS NULL "
            "OR specimen1_date_sent_to_npml >= specimen1_date_collected",
            name="ck_afp_lab_collection_specimen1_date_order",
        ),
        sa.CheckConstraint(
            "specimen2_date_collected IS NULL "
            "OR specimen2_date_sent_to_npml IS NULL "
            "OR specimen2_date_sent_to_npml >= specimen2_date_collected",
            name="ck_afp_lab_collection_specimen2_date_order",
        ),
    )

    op.create_index(
        "ix_afp_lab_collection_case_id",
        "afp_lab_specimen_collections",
        ["case_id"],
        unique=False,
    )

    op.create_table(
        "afp_lab_specimen_assessments",
        sa.Column("id", sa.BigInteger(), sa.Identity(), nullable=False),
        sa.Column(
            "specimen_collection_id",
            sa.BigInteger(),
            nullable=False,
        ),

        # Specimen 1
        sa.Column("specimen1_date_received", sa.Date(), nullable=True),
        sa.Column("specimen1_cold", sa.String(length=3), nullable=True),
        sa.Column("specimen1_moist", sa.String(length=3), nullable=True),
        sa.Column(
            "specimen1_sufficient_quantity",
            sa.String(length=3),
            nullable=True,
        ),
        sa.Column("specimen1_leakage", sa.String(length=3), nullable=True),
        sa.Column("specimen1_result", sa.Text(), nullable=True),

        # Specimen 2
        sa.Column("specimen2_date_received", sa.Date(), nullable=True),
        sa.Column("specimen2_cold", sa.String(length=3), nullable=True),
        sa.Column("specimen2_moist", sa.String(length=3), nullable=True),
        sa.Column(
            "specimen2_sufficient_quantity",
            sa.String(length=3),
            nullable=True,
        ),
        sa.Column("specimen2_leakage", sa.String(length=3), nullable=True),
        sa.Column("specimen2_result", sa.Text(), nullable=True),

        # Delivering personnel
        sa.Column(
            "delivered_by_name", sa.String(length=200), nullable=False,
        ),
        sa.Column(
            "delivered_by_designation", sa.String(length=200), nullable=False,
        ),
        sa.Column(
            "delivered_by_signature_reference",
            sa.String(length=500),
            nullable=True,
        ),
        sa.Column("delivered_by_date", sa.Date(), nullable=False),

        # Receiving personnel
        sa.Column(
            "received_by_name", sa.String(length=200), nullable=False,
        ),
        sa.Column(
            "received_by_designation", sa.String(length=200), nullable=False,
        ),
        sa.Column(
            "received_by_signature",
            sa.String(length=500),
            nullable=True,
        ),
        sa.Column("received_by_date", sa.Date(), nullable=False),

        # Audit timestamps
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),

        sa.PrimaryKeyConstraint(
            "id", name="pk_afp_lab_specimen_assessments",
        ),
        sa.ForeignKeyConstraint(
            ["specimen_collection_id"],
            ["afp_lab_specimen_collections.id"],
            name="fk_afp_lab_assessment_collection",
            ondelete="RESTRICT",
        ),
        sa.UniqueConstraint(
            "specimen_collection_id",
            name="uq_afp_lab_assessment_collection",
        ),

        *(
            sa.CheckConstraint(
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

        sa.CheckConstraint(
            "length(btrim(delivered_by_name)) > 0",
            name="ck_afp_lab_assessment_delivered_name_not_blank",
        ),
        sa.CheckConstraint(
            "length(btrim(delivered_by_designation)) > 0",
            name="ck_afp_lab_assessment_delivered_designation_not_blank",
        ),
        sa.CheckConstraint(
            "length(btrim(received_by_name)) > 0",
            name="ck_afp_lab_assessment_received_name_not_blank",
        ),
        sa.CheckConstraint(
            "length(btrim(received_by_designation)) > 0",
            name="ck_afp_lab_assessment_received_designation_not_blank",
        ),
    )


def downgrade() -> None:
    op.drop_table("afp_lab_specimen_assessments")

    op.drop_index(
        "ix_afp_lab_collection_case_id",
        table_name="afp_lab_specimen_collections",
    )

    op.drop_table("afp_lab_specimen_collections")
