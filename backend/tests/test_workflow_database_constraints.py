"""Opt-in checks for existing PostgreSQL constraints and read-only corruption detection."""
from datetime import date

import pytest
from sqlalchemy import insert
from sqlalchemy.exc import IntegrityError

from app.models.specimen_assessment import AFPLabSpecimenAssessment
from app.models.specimen_collection import AFPLabSpecimenCollection

pytestmark = pytest.mark.asyncio
BASE = '/api/v1/afp-lab/reports'


def parent_values(**updates):
    values = {
        'case_id': 'PHASE7-SYNTHETIC-CASE',
        'specimen1_available': True,
        'specimen1_date_collected': date(2026, 12, 1),
        'specimen1_date_sent_to_npml': date(2026, 12, 2),
        'specimen2_available': False,
    }
    values.update(updates)
    return values


def child_values(collection_id, **updates):
    values = {
        'specimen_collection_id': collection_id,
        'delivered_by_name': 'Test Deliverer',
        'delivered_by_designation': 'Staff',
        'delivered_by_date': date(2026, 12, 2),
        'received_by_name': 'Test Receiver',
        'received_by_designation': 'Staff',
        'received_by_date': date(2026, 12, 3),
        'specimen1_date_received': date(2026, 12, 3),
        'specimen1_cold': 'yes',
        'specimen1_moist': 'no',
        'specimen1_sufficient_quantity': 'yes',
        'specimen1_leakage': 'no',
    }
    values.update(updates)
    return values


async def test_postgres_dispatch_check_rejects_invalid_date(db_client):
    _, connection = db_client
    with pytest.raises(IntegrityError):
        async with connection.begin_nested():
            await connection.execute(
                insert(AFPLabSpecimenCollection).values(
                    parent_values(specimen1_date_sent_to_npml=date(2026, 11, 30))
                )
            )


async def test_postgres_unavailable_slot_rejects_stale_id(db_client):
    _, connection = db_client
    with pytest.raises(IntegrityError):
        async with connection.begin_nested():
            await connection.execute(
                insert(AFPLabSpecimenCollection).values(
                    parent_values(specimen2_id='STALE')
                )
            )


async def test_postgres_fk_rejects_orphan_assessment(db_client):
    _, connection = db_client
    with pytest.raises(IntegrityError):
        async with connection.begin_nested():
            await connection.execute(
                insert(AFPLabSpecimenAssessment).values(
                    child_values(-123456789)
                )
            )


async def test_postgres_unique_assessment_per_collection(db_client):
    client, connection = db_client
    result = await connection.execute(
        insert(AFPLabSpecimenCollection).values(parent_values())
        .returning(AFPLabSpecimenCollection.id)
    )
    report_id = result.scalar_one()
    await connection.execute(
        insert(AFPLabSpecimenAssessment).values(child_values(report_id))
    )
    with pytest.raises(IntegrityError):
        async with connection.begin_nested():
            await connection.execute(
                insert(AFPLabSpecimenAssessment).values(child_values(report_id))
            )
    fetched = await client.get(f'{BASE}/{report_id}')
    assert fetched.status_code == 200


async def test_read_corrupt_cross_table_dates_without_mutation(db_client):
    client, connection = db_client
    result = await connection.execute(
        insert(AFPLabSpecimenCollection).values(parent_values())
        .returning(AFPLabSpecimenCollection.id)
    )
    report_id = result.scalar_one()
    await connection.execute(
        insert(AFPLabSpecimenAssessment).values(
            child_values(report_id, specimen1_date_received=date(2026, 12, 1))
        )
    )
    response = await client.get(f'{BASE}/{report_id}')
    assert response.status_code == 500
    assert 'PHASE7-SYNTHETIC-CASE' not in response.text
    # Subsequent read still fails: the API did not silently repair the row.
    assert (await client.get(f'{BASE}/{report_id}')).status_code == 500


async def test_read_missing_persisted_required_condition(db_client):
    client, connection = db_client
    result = await connection.execute(
        insert(AFPLabSpecimenCollection).values(parent_values())
        .returning(AFPLabSpecimenCollection.id)
    )
    report_id = result.scalar_one()
    await connection.execute(
        insert(AFPLabSpecimenAssessment).values(
            child_values(report_id, specimen1_cold=None)
        )
    )
    response = await client.get(f'{BASE}/{report_id}')
    assert response.status_code == 500
    assert 'SELECT' not in response.text
