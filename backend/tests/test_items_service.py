from uuid import uuid4

import pytest

from app.apps.items.exceptions import ItemNotFoundError
from app.apps.items.repository import InMemoryItemRepository
from app.apps.items.schemas import ItemCreate
from app.apps.items.services import ItemService


@pytest.mark.asyncio
async def test_create_and_get_item_in_memory() -> None:
    repo = InMemoryItemRepository()
    service = ItemService(repo)

    created = await service.create_item(
        ItemCreate(name="  First Item  ", description="Sample description")
    )

    assert created.name == "First Item"
    assert created.description == "Sample description"

    fetched = await service.get_item(created.id)
    assert fetched.id == created.id
    assert len(await service.list_items()) == 1


@pytest.mark.asyncio
async def test_get_missing_item_raises_domain_error() -> None:
    repo = InMemoryItemRepository()
    service = ItemService(repo)

    with pytest.raises(ItemNotFoundError):
        await service.get_item(uuid4())
