"""Opt-in PostgreSQL checks for full-report availability transitions."""
from copy import deepcopy

import pytest
from sqlalchemy import select

from app.models.specimen_collection import AFPLabSpecimenCollection
from app.models.specimen_assessment import AFPLabSpecimenAssessment

pytestmark = pytest.mark.asyncio
BASE = '/api/v1/afp-lab/reports'


def make_both(payload):
    data = deepcopy(payload)
    data['specimens']['specimen2'] = deepcopy(data['specimens']['specimen1'])
    data['specimens']['specimen2']['specimenId'] = 'S2-TEST'
    return data


def make_second(payload):
    data = make_both(payload)
    data['specimens']['specimen1'] = {'available': False}
    return data


@pytest.mark.parametrize('initial,target', (
    ('first', 'second'), ('second', 'first'),
    ('first', 'both'), ('second', 'both'),
    ('both', 'first'), ('both', 'second'),
))
async def test_availability_transitions(db_client, valid_request, initial, target):
    client, connection = db_client
    forms = {
        'first': deepcopy(valid_request),
        'second': make_second(valid_request),
        'both': make_both(valid_request),
    }
    created_response = await client.post(BASE, json=forms[initial])
    assert created_response.status_code == 201, created_response.text
    original = created_response.json()
    report_id = original['id']
    updated_response = await client.put(f'{BASE}/{report_id}', json=forms[target])
    assert updated_response.status_code == 200, updated_response.text
    updated = updated_response.json()
    assert updated['createdAt'] == original['createdAt']

    for slot in ('specimen1', 'specimen2'):
        expected = forms[target]['specimens'][slot]['available']
        actual = updated['specimens'][slot]
        assert actual['available'] is expected
        if not expected:
            assert all(actual[field] is None for field in (
                'specimenId', 'dateCollected', 'dateSentToNPML',
                'dateReceived', 'cold', 'moist', 'sufficientQuantity',
                'leakage', 'result',
            ))

    parent = await connection.scalar(
        select(AFPLabSpecimenCollection).where(AFPLabSpecimenCollection.id == report_id)
    )
    child = await connection.scalar(
        select(AFPLabSpecimenAssessment).where(
            AFPLabSpecimenAssessment.specimen_collection_id == report_id
        )
    )
    assert parent is not None and child is not None
    assert (await client.get(f'{BASE}/{report_id}')).json() == updated


async def test_rejected_no_specimens_does_not_change_state(db_client, valid_request):
    client, _ = db_client
    created = (await client.post(BASE, json=valid_request)).json()
    invalid = deepcopy(valid_request)
    invalid['specimens'] = {'specimen1': {'available': False}, 'specimen2': {'available': False}}
    response = await client.put(f'{BASE}/{created["id"]}', json=invalid)
    assert response.status_code == 422
    assert (await client.get(f'{BASE}/{created["id"]}')).json() == created


async def test_child_only_update_refreshes_report_timestamp(db_client, valid_request):
    client, _ = db_client
    created = (await client.post(BASE, json=valid_request)).json()
    replacement = deepcopy(valid_request)
    replacement['receivedBy']['name'] = 'Changed Receiver'
    response = await client.put(f'{BASE}/{created["id"]}', json=replacement)
    assert response.status_code == 200, response.text
    modified = response.json()
    assert modified['createdAt'] == created['createdAt']
    assert modified['updatedAt'] > created['updatedAt']
    assert modified['receivedBy']['name'] == 'Changed Receiver'


async def test_case_reference_is_immutable(db_client, valid_request):
    client, _ = db_client
    created = (await client.post(BASE, json=valid_request)).json()
    replacement = deepcopy(valid_request)
    replacement['caseId'] = 'ANOTHER-CASE'
    assert (await client.put(f'{BASE}/{created["id"]}', json=replacement)).status_code == 409
    assert (await client.get(f'{BASE}/{created["id"]}')).json() == created
