"""Pure business-rule and persisted-consistency tests (no database)."""
from copy import deepcopy
from datetime import date
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from app.schemas.laboratory import AFPLabCreateRequest
from app.services.laboratory_workflow import persisted_workflow_issues
from app.utils.report_mapping import to_orm_values


def make_persisted(payload):
    parsed = AFPLabCreateRequest.model_validate(payload)
    parent_values, child_values = to_orm_values(parsed)
    return (SimpleNamespace(id=17, **parent_values),
            SimpleNamespace(specimen_collection_id=17, **child_values))


def issue_codes(parent, child):
    return persisted_workflow_issues(parent, child, today=date(2026, 12, 9))


def second_available(payload):
    copy = deepcopy(payload)
    copy['specimens']['specimen2'] = deepcopy(copy['specimens']['specimen1'])
    copy['specimens']['specimen2']['specimenId'] = None
    return copy


@pytest.mark.parametrize('configuration', ('first', 'second', 'both'))
def test_valid_specimen_arrangements(valid_request, configuration):
    data = deepcopy(valid_request)
    if configuration in ('second', 'both'):
        data = second_available(data)
    if configuration == 'second':
        data['specimens']['specimen1'] = {'available': False}
    parent, child = make_persisted(data)
    assert issue_codes(parent, child) == ()


def test_both_unavailable_rejected(valid_request):
    data = deepcopy(valid_request)
    data['specimens']['specimen1'] = {'available': False}
    with pytest.raises(ValidationError):
        AFPLabCreateRequest.model_validate(data)


@pytest.mark.parametrize('change', (
    {'dateCollected': None}, {'dateSentToNPML': None},
    {'dateReceived': None}, {'cold': None},
    {'moist': None}, {'sufficientQuantity': None}, {'leakage': None},
    {'cold': 'unknown'}, {'dateSentToNPML': '31-11-2026'},
    {'dateReceived': '01-12-2026'},
))
def test_available_specimen_requires_complete_valid_data(valid_request, change):
    data = deepcopy(valid_request)
    data['specimens']['specimen1'].update(change)
    with pytest.raises(ValidationError):
        AFPLabCreateRequest.model_validate(data)


def test_same_day_dates_and_optional_fields(valid_request):
    item = valid_request['specimens']['specimen1']
    item['dateCollected'] = '01-12-2026'
    item['dateSentToNPML'] = '01-12-2026'
    item['dateReceived'] = '01-12-2026'
    item['specimenId'] = None
    item['result'] = ''
    parent, child = make_persisted(valid_request)
    assert issue_codes(parent, child) == ()


def test_unavailable_slot_nonempty_data_is_invalid(valid_request):
    valid_request['specimens']['specimen2']['cold'] = 'no'
    with pytest.raises(ValidationError):
        AFPLabCreateRequest.model_validate(valid_request)


def test_future_date_is_invalid(valid_request):
    valid_request['specimens']['specimen1']['dateReceived'] = '20-12-2026'
    with pytest.raises(ValidationError):
        AFPLabCreateRequest.model_validate(valid_request)
