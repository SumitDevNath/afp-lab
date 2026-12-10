
"""Local development API for AFP laboratory reports."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_local_development_access
from app.db.session import get_db
from app.schemas.laboratory import AFPLabCreateRequest, AFPLabReportResponse
from app.services import laboratory_service as service


router = APIRouter(
    prefix="/afp-lab/reports",
    tags=["AFP Laboratory Reports"],
    dependencies=[Depends(require_local_development_access)],
)

DbSession = Annotated[AsyncSession, Depends(get_db)]
ReportId = Annotated[int, Path(ge=1)]


class AFPLabReportPage(BaseModel):
    items: list[AFPLabReportResponse]
    total: int = Field(ge=0)
    limit: int = Field(ge=1, le=100)
    offset: int = Field(ge=0)


def _translate_service_error(exc: Exception) -> HTTPException:
    if isinstance(exc, service.ReportNotFoundError):
        return HTTPException(
            404,
            detail="Laboratory report not found",
        )

    if isinstance(exc, service.CaseReferenceConflictError):
        return HTTPException(
            409,
            detail="Case reassignment is not permitted",
        )

    if isinstance(exc, service.IncompleteReportError):
        return HTTPException(
            500,
            detail="Laboratory report is incomplete",
        )

    raise exc


@router.post(
    "",
    response_model=AFPLabReportResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_lab_report(
    payload: AFPLabCreateRequest,
    session: DbSession,
):
    return await service.create_report(session, payload)


@router.get("", response_model=AFPLabReportPage)
async def find_lab_reports(
    session: DbSession,
    caseId: Annotated[str | None, Query()] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
):
    case_id = (caseId or "").strip()

    if not case_id or len(case_id) > 80:
        message = (
            "Case ID is required."
            if not case_id
            else "Case ID must not exceed 80 characters."
        )
        return JSONResponse(
            status_code=422,
            content={"errors": {"caseId": message}},
        )

    try:
        items, total = await service.list_reports(
            session,
            case_id=case_id,
            limit=limit,
            offset=offset,
        )
    except service.IncompleteReportError as exc:
        raise _translate_service_error(exc) from None

    return AFPLabReportPage(
        items=items,
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get(
    "/{report_id}",
    response_model=AFPLabReportResponse,
)
async def get_lab_report(
    report_id: ReportId,
    session: DbSession,
):
    try:
        return await service.get_report(session, report_id)
    except (
        service.ReportNotFoundError,
        service.IncompleteReportError,
    ) as exc:
        raise _translate_service_error(exc) from None


@router.put(
    "/{report_id}",
    response_model=AFPLabReportResponse,
)
async def replace_lab_report(
    report_id: ReportId,
    payload: AFPLabCreateRequest,
    session: DbSession,
):
    try:
        return await service.update_report(
            session,
            report_id,
            payload,
        )
    except (
        service.ReportNotFoundError,
        service.CaseReferenceConflictError,
        service.IncompleteReportError,
    ) as exc:
        raise _translate_service_error(exc) from None
