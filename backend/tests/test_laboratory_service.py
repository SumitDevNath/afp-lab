
"""Pure Phase 5 checks that run without a PostgreSQL connection."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.dialects import postgresql

from app.models.specimen_collection import AFPLabSpecimenCollection
from app.models.specimen_assessment import AFPLabSpecimenAssessment
from app.schemas.laboratory import AFPLabCreateRequest
from app.services.laboratory_service import (
    _ASSESSMENT_EDITABLE,
    _COLLECTION_EDITABLE,
)
from app.utils.report_mapping import to_orm_values


def test_update_allowlist_matches_canonical_mapping(valid_request):
    request = AFPLabCreateRequest.model_validate(
        valid_request
    )

    parent_values, child_values = to_orm_values(request)

    assert set(parent_values) == (
        set(_COLLECTION_EDITABLE) | {"case_id"}
    )
    assert set(child_values) == set(_ASSESSMENT_EDITABLE)

    assert all(
        hasattr(AFPLabSpecimenCollection, field)
        for field in _COLLECTION_EDITABLE
    )

    assert all(
        hasattr(AFPLabSpecimenAssessment, field)
        for field in _ASSESSMENT_EDITABLE
    )

    assert not {
        "id",
        "created_at",
        "updated_at",
    } & set(_COLLECTION_EDITABLE)

    assert not {
        "id",
        "specimen_collection_id",
        "created_at",
        "updated_at",
    } & set(_ASSESSMENT_EDITABLE)

    assert parent_values[
        "specimen1_date_collected"
    ] == date(2026, 12, 1)


def test_sqlalchemy_case_query_uses_binding():
    case_id = "TEST-CASE' OR TRUE --"

    statement = select(AFPLabSpecimenCollection).where(
        AFPLabSpecimenCollection.case_id == case_id
    )

    compiled = statement.compile(
        dialect=postgresql.dialect()
    )

    assert case_id not in str(compiled)
    assert case_id in compiled.params.values()


def test_assessment_foreign_key_exists():
    foreign_keys = (
        AFPLabSpecimenAssessment.__table__.foreign_keys
    )

    assert len(foreign_keys) == 1

    assert next(iter(foreign_keys)).target_fullname == (
        "afp_lab_specimen_collections.id"
    )
