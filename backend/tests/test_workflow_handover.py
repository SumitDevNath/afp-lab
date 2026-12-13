"""Handover applicability and personnel requirements, no database writes."""
from copy import deepcopy

import pytest
from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest


def test_optional_signatures_and_unicode(valid_request):
    data = deepcopy(valid_request)
    data['deliveredBy']['name'] = 'রহিম'
    data['deliveredBy']['signatureReference'] = None
    data['receivedBy']['signature'] = None
    report = AFPLabCreateRequest.model_validate(data)
    assert report.deliveredBy.name == 'রহিম'
    assert report.receivedBy.signature is None


@pytest.mark.parametrize('who,field,bad', (
    ('deliveredBy', 'name', ' '), ('deliveredBy', 'designation', ''),
    ('receivedBy', 'name', ''), ('receivedBy', 'designation', '   '),
    ('deliveredBy', 'date', None), ('receivedBy', 'date', None),
    ('deliveredBy', 'date', '10-12-2026'),
))
def test_required_handover_fields(valid_request, who, field, bad):
    data = deepcopy(valid_request)
    data[who][field] = bad
    with pytest.raises(ValidationError):
        AFPLabCreateRequest.model_validate(data)


def test_personnel_dates_not_ordered_against_each_other(valid_request):
    # No frontend rule imposes a relative order between these dates.
    valid_request['deliveredBy']['date'] = '03-12-2026'
    valid_request['receivedBy']['date'] = '02-12-2026'
    assert AFPLabCreateRequest.model_validate(valid_request)
