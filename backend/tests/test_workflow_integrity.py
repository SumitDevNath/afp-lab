"""Read-only consistency checks against synthetic ORM-like persisted records."""
from datetime import date
from types import SimpleNamespace

from app.schemas.laboratory import AFPLabCreateRequest
from app.services.laboratory_workflow import persisted_workflow_issues
from app.utils.report_mapping import to_orm_values


def pair(raw):
    request = AFPLabCreateRequest.model_validate(raw)
    parent, child = to_orm_values(request)
    return SimpleNamespace(id=25, **parent), SimpleNamespace(specimen_collection_id=25, **child)


def codes(parent, child):
    return persisted_workflow_issues(parent, child, today=date(2026, 12, 9))


def test_healthy_pair(valid_request):
    assert codes(*pair(valid_request)) == ()


def test_missing_child(valid_request):
    parent, _ = pair(valid_request)
    assert codes(parent, None) == ('assessment.missing',)


def test_mismatched_relationship(valid_request):
    parent, child = pair(valid_request)
    child.specimen_collection_id = 77
    assert 'assessment.link_mismatch' in codes(parent, child)


def test_stale_unavailable_specimen_data(valid_request):
    parent, child = pair(valid_request)
    child.specimen2_moist = 'no'
    assert 'specimen2.unavailable_has_data' in codes(parent, child)


def test_missing_condition_in_persisted_row(valid_request):
    parent, child = pair(valid_request)
    child.specimen1_cold = None
    assert 'specimen1.cold_invalid' in codes(parent, child)


def test_cross_table_received_before_dispatch(valid_request):
    parent, child = pair(valid_request)
    child.specimen1_date_received = date(2026, 12, 1)
    assert 'specimen1.receipt_before_dispatch' in codes(parent, child)


def test_missing_handover_field(valid_request):
    parent, child = pair(valid_request)
    child.received_by_name = '  '
    assert 'received_by.name_invalid' in codes(parent, child)


def test_available_both_false_is_invalid(valid_request):
    parent, child = pair(valid_request)
    parent.specimen1_available = False
    assert 'collection.no_available_specimen' in codes(parent, child)


def test_future_persisted_date(valid_request):
    parent, child = pair(valid_request)
    parent.specimen1_date_sent_to_npml = date(2026, 12, 10)
    assert 'specimen1.date_sent_to_npml_future' in codes(parent, child)


def test_no_mutation(valid_request):
    parent, child = pair(valid_request)
    before_parent, before_child = dict(vars(parent)), dict(vars(child))
    codes(parent, child)
    assert vars(parent) == before_parent
    assert vars(child) == before_child
