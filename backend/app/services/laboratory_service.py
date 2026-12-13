
"""Atomic AFP laboratory operations with persisted-data integrity checks."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.specimen_assessment import AFPLabSpecimenAssessment
from app.models.specimen_collection import AFPLabSpecimenCollection
from app.schemas.laboratory import (
    AFPLabCreateRequest,
    AFPLabReportResponse,
)
from app.services.laboratory_workflow import persisted_workflow_issues
from app.utils.report_mapping import from_orm_records, to_orm_values


class ReportNotFoundError(Exception):
    pass


class CaseReferenceConflictError(Exception):
    pass


class IncompleteReportError(Exception):
    pass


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


def _complete(
    parent: AFPLabSpecimenCollection,
    child: AFPLabSpecimenAssessment | None,
) -> None:
    if persisted_workflow_issues(parent, child):
        # No patient details or diagnostic codes leave this layer.
        raise IncompleteReportError()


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

        await session.refresh(parent)
        await session.refresh(child)

        _complete(parent, child)

        # Build the response before commit.
        # Serialization failure can still roll back the transaction.
        response = from_orm_records(parent, child)

    return response


async def _load_report(
    session: AsyncSession,
    report_id: int,
) -> tuple[AFPLabSpecimenCollection, AFPLabSpecimenAssessment]:

    result = await session.execute(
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

    pair = result.one_or_none()

    if pair is None:
        raise ReportNotFoundError()

    parent, child = pair

    _complete(parent, child)
    assert child is not None

    return parent, child


async def get_report(
    session: AsyncSession,
    report_id: int,
) -> AFPLabReportResponse:

    parent, child = await _load_report(
        session,
        report_id,
    )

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
        .where(
            AFPLabSpecimenCollection.case_id == case_id
        )
    )

    result = await session.execute(
        select(
            AFPLabSpecimenCollection,
            AFPLabSpecimenAssessment,
        )
        .outerjoin(
            AFPLabSpecimenAssessment,
            AFPLabSpecimenAssessment.specimen_collection_id
            == AFPLabSpecimenCollection.id,
        )
        .where(
            AFPLabSpecimenCollection.case_id == case_id
        )
        .order_by(
            AFPLabSpecimenCollection.id.asc()
        )
        .limit(limit)
        .offset(offset)
    )

    items: list[AFPLabReportResponse] = []

    for parent, child in result.all():
        _complete(parent, child)
        assert child is not None

        items.append(
            from_orm_records(parent, child)
        )

    return items, int(total or 0)


async def update_report(
    session: AsyncSession,
    report_id: int,
    payload: AFPLabCreateRequest,
) -> AFPLabReportResponse:

    parent_values, child_values = to_orm_values(payload)

    async with session.begin():

        # Lock parent before child for a consistent ordering.
        parent = (
            await session.execute(
                select(AFPLabSpecimenCollection)
                .where(
                    AFPLabSpecimenCollection.id == report_id
                )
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

        # Reject pre-existing incomplete records.
        _complete(parent, child)
        assert child is not None

        changed = False

        for field in _COLLECTION_EDITABLE:
            if getattr(parent, field) != parent_values[field]:
                setattr(
                    parent,
                    field,
                    parent_values[field],
                )
                changed = True

        for field in _ASSESSMENT_EDITABLE:
            if getattr(child, field) != child_values[field]:
                setattr(
                    child,
                    field,
                    child_values[field],
                )
                changed = True

        if changed:
            # Reflect changes made to either table.
            # PostgreSQL clock_timestamp() remains current
            # even inside SAVEPOINT-based integration tests.
            parent.updated_at = func.clock_timestamp()

        await session.flush()

        await session.refresh(parent)
        await session.refresh(child)

        # Validate the final persisted shape before committing.
        _complete(parent, child)

        response = from_orm_records(parent, child)

    return response
