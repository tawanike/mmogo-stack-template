from uuid import UUID

from app.apps.items.domain import Item
from app.apps.items.exceptions import ItemNotFoundError
from app.apps.items.repository import ItemRepository
from app.apps.items.schemas import ItemCreate


class ItemService:
    """Application use cases for Items."""

    def __init__(self, repository: ItemRepository) -> None:
        self._repository = repository

    async def create_item(self, payload: ItemCreate) -> Item:
        item = Item(name=payload.name.strip(), description=payload.description)
        return await self._repository.create(item)

    async def get_item(self, item_id: UUID) -> Item:
        item = await self._repository.get_by_id(item_id)
        if item is None:
            raise ItemNotFoundError(item_id)
        return item

    async def list_items(self) -> list[Item]:
        return await self._repository.list_all()
