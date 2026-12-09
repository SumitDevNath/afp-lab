"""Register AFP laboratory ORM models for Alembic metadata discovery."""

from app.models.specimen_collection import AFPLabSpecimenCollection
from app.models.specimen_assessment import AFPLabSpecimenAssessment

__all__ = [
    "AFPLabSpecimenCollection",
    "AFPLabSpecimenAssessment",
]