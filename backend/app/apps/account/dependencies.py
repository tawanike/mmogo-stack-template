from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.apps.account.repository import AccountRepository, SqlAlchemyAccountRepository
from app.apps.account.services import AccountService
from app.core.database import get_db


def get_account_repository(
    session: Annotated[AsyncSession, Depends(get_db)],
) -> AccountRepository:
    """Provide a repository instance for account operations."""
    return SqlAlchemyAccountRepository(session)


def get_account_service(
    repository: Annotated[AccountRepository, Depends(get_account_repository)],
) -> AccountService:
    """Provide an AccountService wired with its repository."""
    return AccountService(repository)
