
"""Pure mapping between canonical API schemas and two ORM tables."""

from typing import Any

from app.schemas.laboratory import (
    AFPLabCreateRequest,
    AFPLabReportResponse,
)


def to_orm_values(
    request: AFPLabCreateRequest,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Return collection and assessment values without database I/O."""
    collection: dict[str, Any] = {
        "case_id": request.caseId,
    }
    assessment: dict[str, Any] = {}

    for key in ("specimen1", "specimen2"):
        item = getattr(request.specimens, key)

        collection.update({
            f"{key}_available": item.available,
            f"{key}_id": item.specimenId,
            f"{key}_date_collected": item.dateCollected,
            f"{key}_date_sent_to_npml": item.dateSentToNPML,
        })

        assessment.update({
            f"{key}_date_received": item.dateReceived,
            f"{key}_cold": item.cold,
            f"{key}_moist": item.moist,
            f"{key}_sufficient_quantity": item.sufficientQuantity,
            f"{key}_leakage": item.leakage,
            f"{key}_result": item.result,
        })

    assessment.update({
        "delivered_by_name": request.deliveredBy.name,
        "delivered_by_designation": (
            request.deliveredBy.designation
        ),
        "delivered_by_signature_reference": (
            request.deliveredBy.signatureReference
        ),
        "delivered_by_date": request.deliveredBy.date,
        "received_by_name": request.receivedBy.name,
        "received_by_designation": (
            request.receivedBy.designation
        ),
        "received_by_signature": request.receivedBy.signature,
        "received_by_date": request.receivedBy.date,
    })

    return collection, assessment


def from_orm_records(
    collection: Any,
    assessment: Any,
) -> AFPLabReportResponse:
    """
    Serialize two explicitly supplied ORM records.

    Never access an ORM relationship or trigger implicit lazy I/O.
    """
    if assessment is None:
        raise ValueError(
            "A complete report requires an assessment record."
        )

    specimens: dict[str, dict[str, Any]] = {}

    for key in ("specimen1", "specimen2"):
        specimens[key] = {
            "available": getattr(
                collection, f"{key}_available"
            ),
            "specimenId": getattr(
                collection, f"{key}_id"
            ),
            "dateCollected": getattr(
                collection, f"{key}_date_collected"
            ),
            "dateSentToNPML": getattr(
                collection, f"{key}_date_sent_to_npml"
            ),
            "dateReceived": getattr(
                assessment, f"{key}_date_received"
            ),
            "cold": getattr(assessment, f"{key}_cold"),
            "moist": getattr(assessment, f"{key}_moist"),
            "sufficientQuantity": getattr(
                assessment, f"{key}_sufficient_quantity"
            ),
            "leakage": getattr(
                assessment, f"{key}_leakage"
            ),
            "result": getattr(assessment, f"{key}_result"),
        }

    return AFPLabReportResponse.model_validate({
        "id": collection.id,
        "caseId": collection.case_id,
        "specimens": specimens,
        "deliveredBy": {
            "name": assessment.delivered_by_name,
            "designation": (
                assessment.delivered_by_designation
            ),
            "signatureReference": (
                assessment.delivered_by_signature_reference
            ),
            "date": assessment.delivered_by_date,
        },
        "receivedBy": {
            "name": assessment.received_by_name,
            "designation": (
                assessment.received_by_designation
            ),
            "signature": assessment.received_by_signature,
            "date": assessment.received_by_date,
        },
        "createdAt": collection.created_at,
        "updatedAt": collection.updated_at,
    })
