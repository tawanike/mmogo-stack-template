from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.apps.items.repository import ItemRepository, SqlAlchemyItemRepository
from app.apps.items.services import ItemService
from app.core.database import get_db


def get_item_repository(
    session: Annotated[AsyncSession, Depends(get_db)],
) -> ItemRepository:
    """Provide a repository instance for item operations."""
    return SqlAlchemyItemRepository(session)


def get_item_service(
    repository: Annotated[ItemRepository, Depends(get_item_repository)],
) -> ItemService:
    """Provide an ItemService wired with its repository."""
    return ItemService(repository)
