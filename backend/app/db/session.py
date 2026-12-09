"""Async engine and one session per API request."""

from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings


engine = create_async_engine(
    get_settings().database_url,
    echo=False,
    pool_pre_ping=True,
    connect_args={"connect_timeout": 5},
)


AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncIterator[AsyncSession]:
    """
    Provide one AsyncSession per request.

    The calling service or endpoint is responsible for
    transaction commits. Closing an uncommitted session
    rolls back its outstanding transaction.
    """
    async with AsyncSessionLocal() as session:
        yield session