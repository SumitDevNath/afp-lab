
"""Atomic create, retrieve and full-update operations for AFP laboratory reports."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.specimen_assessment import AFPLabSpecimenAssessment
from app.models.specimen_collection import AFPLabSpecimenCollection
from app.schemas.laboratory import AFPLabCreateRequest, AFPLabReportResponse
from app.utils.report_mapping import from_orm_records, to_orm_values


class ReportNotFoundError(Exception):
    pass


class CaseReferenceConflictError(Exception):
    pass


class IncompleteReportError(Exception):
    pass


# Explicit allowlists: IDs, case reference, FK and audit columns
# cannot be overwritten.
_COLLECTION_EDITABLE = (
    "specimen1_available",
    "specimen1_id",
    "specimen1_date_collected",
    "specimen1_date_sent_to_npml",
    "specimen2_available",
    "specimen2_id",
    "specimen2_date_collected",
    "specimen2_date_sent_to_npml",
)

_ASSESSMENT_EDITABLE = (
    "specimen1_date_received",
    "specimen1_cold",
    "specimen1_moist",
    "specimen1_sufficient_quantity",
    "specimen1_leakage",
    "specimen1_result",
    "specimen2_date_received",
    "specimen2_cold",
    "specimen2_moist",
    "specimen2_sufficient_quantity",
    "specimen2_leakage",
    "specimen2_result",
    "delivered_by_name",
    "delivered_by_designation",
    "delivered_by_signature_reference",
    "delivered_by_date",
    "received_by_name",
    "received_by_designation",
    "received_by_signature",
    "received_by_date",
)


async def create_report(
    session: AsyncSession,
    payload: AFPLabCreateRequest,
) -> AFPLabReportResponse:
    parent_values, child_values = to_orm_values(payload)

    async with session.begin():
        parent = AFPLabSpecimenCollection(**parent_values)
        session.add(parent)

        await session.flush()

        child = AFPLabSpecimenAssessment(
            specimen_collection_id=parent.id,
            **child_values,
        )
        session.add(child)

        await session.flush()

    # Commit completed successfully before preparing the response.
    await session.refresh(parent)
    await session.refresh(child)

    return from_orm_records(parent, child)


async def _load_report(
    session: AsyncSession,
    report_id: int,
) -> tuple[AFPLabSpecimenCollection, AFPLabSpecimenAssessment]:
    rows = await session.execute(
        select(
            AFPLabSpecimenCollection,
            AFPLabSpecimenAssessment,
        )
        .outerjoin(
            AFPLabSpecimenAssessment,
            AFPLabSpecimenAssessment.specimen_collection_id
            == AFPLabSpecimenCollection.id,
        )
        .where(AFPLabSpecimenCollection.id == report_id)
    )

    pair = rows.one_or_none()

    if pair is None:
        raise ReportNotFoundError()

    parent, child = pair

    if child is None:
        raise IncompleteReportError()

    return parent, child


async def get_report(
    session: AsyncSession,
    report_id: int,
) -> AFPLabReportResponse:
    parent, child = await _load_report(session, report_id)

    return from_orm_records(parent, child)


async def list_reports(
    session: AsyncSession,
    *,
    case_id: str,
    limit: int,
    offset: int,
) -> tuple[list[AFPLabReportResponse], int]:

    total = await session.scalar(
        select(func.count())
        .select_from(AFPLabSpecimenCollection)
        .where(AFPLabSpecimenCollection.case_id == case_id)
    )

    rows = await session.execute(
        select(
            AFPLabSpecimenCollection,
            AFPLabSpecimenAssessment,
        )
        .outerjoin(
            AFPLabSpecimenAssessment,
            AFPLabSpecimenAssessment.specimen_collection_id
            == AFPLabSpecimenCollection.id,
        )
        .where(AFPLabSpecimenCollection.case_id == case_id)
        .order_by(AFPLabSpecimenCollection.id.asc())
        .limit(limit)
        .offset(offset)
    )

    items: list[AFPLabReportResponse] = []

    for parent, child in rows.all():
        if child is None:
            raise IncompleteReportError()

        items.append(from_orm_records(parent, child))

    return items, int(total or 0)


async def update_report(
    session: AsyncSession,
    report_id: int,
    payload: AFPLabCreateRequest,
) -> AFPLabReportResponse:

    parent_values, child_values = to_orm_values(payload)

    async with session.begin():
        # Lock parent first for consistent concurrent-update ordering.
        parent = (
            await session.execute(
                select(AFPLabSpecimenCollection)
                .where(AFPLabSpecimenCollection.id == report_id)
                .with_for_update()
            )
        ).scalar_one_or_none()

        if parent is None:
            raise ReportNotFoundError()

        if parent.case_id != payload.caseId:
            raise CaseReferenceConflictError()

        child = (
            await session.execute(
                select(AFPLabSpecimenAssessment)
                .where(
                    AFPLabSpecimenAssessment.specimen_collection_id
                    == report_id
                )
                .with_for_update()
            )
        ).scalar_one_or_none()

        if child is None:
            raise IncompleteReportError()

        # Only fixed, developer-defined ORM columns are mutable.
        for column in _COLLECTION_EDITABLE:
            setattr(parent, column, parent_values[column])

        for column in _ASSESSMENT_EDITABLE:
            setattr(child, column, child_values[column])

        await session.flush()

    # Refresh after commit to return actual persisted values.
    await session.refresh(parent)
    await session.refresh(child)

    return from_orm_records(parent, child)
