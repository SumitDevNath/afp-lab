
"""Deterministic validation tests; no database access or seed records."""

from copy import deepcopy
from datetime import date

import pytest

from app.utils import date_validation


@pytest.fixture(autouse=True)
def frozen_business_date(monkeypatch):
    monkeypatch.setattr(
        date_validation,
        "business_today",
        lambda: date(2026, 12, 9),
    )


@pytest.fixture
def valid_request():
    value = {
        "caseId": "CASE-TEST-001",
        "specimens": {
            "specimen1": {
                "available": True,
                "specimenId": "S1-TEST",
                "dateCollected": "01-12-2026",
                "dateSentToNPML": "02-12-2026",
                "dateReceived": "03-12-2026",
                "cold": "yes",
                "moist": "no",
                "sufficientQuantity": "yes",
                "leakage": "no",
                "result": "",
            },
            "specimen2": {
                "available": False,
            },
        },
        "deliveredBy": {
            "name": "  Test Deliverer  ",
            "designation": "Technician",
            "signatureReference": "",
            "date": "02-12-2026",
        },
        "receivedBy": {
            "name": "Test Receiver",
            "designation": "Lab Officer",
            "signature": "",
            "date": "03-12-2026",
        },
    }
    return deepcopy(value)
