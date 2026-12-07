from typing import Protocol
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.apps.items.domain import Item
from app.apps.items.models import ItemModel


class ItemRepository(Protocol):
    """Outbound port for Item persistence."""

    async def create(self, item: Item) -> Item:
        """Persist a new item."""
        ...

    async def get_by_id(self, item_id: UUID) -> Item | None:
        """Fetch an item by its ID."""
        ...

    async def list_all(self) -> list[Item]:
        """List all items."""
        ...


class SqlAlchemyItemRepository:
    """SQLAlchemy async implementation of ItemRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(self, item: Item) -> Item:
        model = ItemModel(
            id=item.id,
            name=item.name,
            description=item.description,
            created_at=item.created_at,
        )
        self._session.add(model)
        await self._session.commit()
        await self._session.refresh(model)
        return self._to_domain(model)

    async def get_by_id(self, item_id: UUID) -> Item | None:
        result = await self._session.execute(select(ItemModel).where(ItemModel.id == item_id))
        model = result.scalar_one_or_none()
        return self._to_domain(model) if model else None

    async def list_all(self) -> list[Item]:
        result = await self._session.execute(
            select(ItemModel).order_by(ItemModel.created_at.desc())
        )
        return [self._to_domain(row) for row in result.scalars().all()]

    @staticmethod
    def _to_domain(model: ItemModel) -> Item:
        return Item(
            id=model.id,
            name=model.name,
            description=model.description,
            created_at=model.created_at,
        )


class InMemoryItemRepository:
    """In-memory fake repository for unit and route tests."""

    def __init__(self) -> None:
        self._items: dict[UUID, Item] = {}

    async def create(self, item: Item) -> Item:
        self._items[item.id] = item
        return item

    async def get_by_id(self, item_id: UUID) -> Item | None:
        return self._items.get(item_id)

    async def list_all(self) -> list[Item]:
        return sorted(self._items.values(), key=lambda x: x.created_at, reverse=True)
