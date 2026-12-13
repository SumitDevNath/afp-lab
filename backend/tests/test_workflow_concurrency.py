"""True independent-session concurrency test against the dedicated test DB.

Unlike the normal db_client SAVEPOINT fixture, multiple PostgreSQL connections
must see a committed synthetic row. We clean up only the row created here.
"""
import asyncio
import os
from copy import deepcopy
from uuid import uuid4

import pytest
from sqlalchemy import delete, func, select, text
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.core.config import get_settings
from app.models.specimen_assessment import AFPLabSpecimenAssessment
from app.models.specimen_collection import AFPLabSpecimenCollection
from app.schemas.laboratory import AFPLabCreateRequest
from app.services.laboratory_service import create_report, get_report, update_report

pytestmark = pytest.mark.asyncio


async def test_concurrent_puts_use_independent_transactions(valid_request):
    if os.environ.get('AFP_LAB_RUN_DB_TESTS') != '1':
        pytest.skip('Real test-db integration is opt-in')

    settings = get_settings()
    if settings.db_name != 'afp_lab_db':
        pytest.fail('Refusing to test against an unexpected development DB')
    url = settings.database_url.set(database='afp_lab_test_db')
    if url.database != 'afp_lab_test_db':
        pytest.fail('Invalid test database target')
    engine = create_async_engine(
        url, echo=False, hide_parameters=True, pool_pre_ping=True,
        connect_args={'connect_timeout': 5},
    )
    maker = async_sessionmaker(engine, expire_on_commit=False)
    report_id: int | None = None
    synthetic_case = f'PHASE7-CONC-{uuid4().hex[:12]}'
    original = deepcopy(valid_request)
    original['caseId'] = synthetic_case

    try:
        async with engine.connect() as connection:
            db_name = await connection.scalar(text('SELECT current_database()'))
            revision = await connection.scalar(
                text('SELECT version_num FROM alembic_version LIMIT 1')
            )
        if db_name != 'afp_lab_test_db' or revision != 'afplab_20261209_01':
            pytest.fail('Separate test DB and revision must be verified before writes')

        async with maker() as session:
            created = await create_report(
                session, AFPLabCreateRequest.model_validate(original)
            )
            report_id = created.id

        first = deepcopy(original)
        first['specimens']['specimen1']['cold'] = 'no'
        first['receivedBy']['name'] = 'Receiver A'
        second = deepcopy(original)
        second['specimens']['specimen1']['cold'] = 'yes'
        second['receivedBy']['name'] = 'Receiver B'

        start = asyncio.Event()

        async def writer(payload):
            async with maker() as session:
                await start.wait()
                return await update_report(
                    session, report_id,
                    AFPLabCreateRequest.model_validate(payload),
                )

        task_a = asyncio.create_task(writer(first))
        task_b = asyncio.create_task(writer(second))
        start.set()
        responses = await asyncio.wait_for(
            asyncio.gather(task_a, task_b), timeout=20,
        )
        assert len(responses) == 2
        assert all(response.id == report_id for response in responses)

        async with maker() as session:
            final = await get_report(session, report_id)
            count = await session.scalar(
                select(func.count()).select_from(AFPLabSpecimenAssessment)
                .where(AFPLabSpecimenAssessment.specimen_collection_id == report_id)
            )
        assert count == 1
        # No interleaving of fields across separate complete PUT requests.
        outcome = (final.specimens.specimen1.cold, final.receivedBy.name)
        assert outcome in {('no', 'Receiver A'), ('yes', 'Receiver B')}

    finally:
        # No DELETE endpoint is introduced. These DELETE statements clean up
        # only the synthetic committed test row in afp_lab_test_db.
        if report_id is not None:
            async with engine.begin() as connection:
                actual = await connection.scalar(text('SELECT current_database()'))
                case = await connection.scalar(
                    select(AFPLabSpecimenCollection.case_id).where(
                        AFPLabSpecimenCollection.id == report_id
                    )
                )
                if actual == 'afp_lab_test_db' and case == synthetic_case:
                    await connection.execute(
                        delete(AFPLabSpecimenAssessment).where(
                            AFPLabSpecimenAssessment.specimen_collection_id == report_id
                        )
                    )
                    await connection.execute(
                        delete(AFPLabSpecimenCollection).where(
                            AFPLabSpecimenCollection.id == report_id,
                            AFPLabSpecimenCollection.case_id == synthetic_case,
                        )
                    )
        await engine.dispose()
