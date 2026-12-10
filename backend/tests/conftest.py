
"""Phase 4 fixtures and opt-in, rollback-isolated Phase 5 tests."""

import asyncio
import os
import sys
from copy import deepcopy
from datetime import date

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from app.api.dependencies import get_local_access_settings
from app.core.config import get_settings
from app.db.session import get_db
from app.main import app
from app.utils import date_validation


# Windows / Psycopg 3 compatibility:
# Select the correct event loop BEFORE pytest-asyncio creates one.
# Requires pytest-asyncio >= 1.4.
def pytest_asyncio_loop_factories(config, item):
    if sys.platform == "win32":
        return {
            "windows_selector": asyncio.SelectorEventLoop,
        }

    return {
        "default": asyncio.new_event_loop,
    }


@pytest.fixture(autouse=True)
def frozen_business_date(monkeypatch):
    monkeypatch.setattr(
        date_validation,
        "business_today",
        lambda: date(2026, 12, 9),
    )


@pytest.fixture
def valid_request():
    return deepcopy({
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
            "name": "Test Deliverer",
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
    })


@pytest_asyncio.fixture
async def db_client(monkeypatch):
    """Use a separate PostgreSQL test database with transaction rollback."""

    if os.environ.get("AFP_LAB_RUN_DB_TESTS") != "1":
        pytest.skip(
            "Set AFP_LAB_RUN_DB_TESTS=1 to run PostgreSQL tests"
        )

    settings = get_settings()

    if settings.db_name != "afp_lab_db":
        pytest.fail(
            "Refusing to run: unexpected development database name"
        )

    url = settings.database_url.set(
        database="afp_lab_test_db"
    )

    test_engine = create_async_engine(
        url,
        echo=False,
        pool_pre_ping=True,
        connect_args={"connect_timeout": 5},
    )

    connection = None
    transaction = None
    previous_overrides = dict(app.dependency_overrides)

    try:
        connection = await test_engine.connect()

        # Begin the outer test transaction before executing any SQL.
        transaction = await connection.begin()

        # Verify the actual database before creating test records.
        actual_db = await connection.scalar(
            text("SELECT current_database()")
        )

        if actual_db != "afp_lab_test_db":
            pytest.fail(
                "Connection is not to the designated test database"
            )

        version = await connection.scalar(
            text(
                "SELECT version_num "
                "FROM alembic_version LIMIT 1"
            )
        )

        if version != "afplab_20261209_01":
            pytest.fail(
                "Apply the Phase 3 migration to the test database"
            )

        monkeypatch.setenv(
            "AFP_LAB_ENVIRONMENT",
            "local",
        )
        monkeypatch.setenv(
            "AFP_LAB_ENABLE_LOCAL_DEV_API",
            "true",
        )

        get_local_access_settings.cache_clear()

        async def override_get_db():
            async with AsyncSession(
                bind=connection,
                expire_on_commit=False,
                join_transaction_mode="create_savepoint",
            ) as session:
                yield session

        app.dependency_overrides[get_db] = override_get_db

        async with AsyncClient(
            transport=ASGITransport(
                app=app,
                raise_app_exceptions=False,
                client=("127.0.0.1", 46000),
            ),
            base_url="http://127.0.0.1",
        ) as client:
            yield client, connection

    finally:
        app.dependency_overrides.clear()
        app.dependency_overrides.update(previous_overrides)

        get_local_access_settings.cache_clear()

        if transaction is not None and transaction.is_active:
            await transaction.rollback()

        if connection is not None:
            await connection.close()

        await test_engine.dispose()
