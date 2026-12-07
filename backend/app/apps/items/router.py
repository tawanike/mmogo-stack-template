from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.apps.items.dependencies import get_item_service
from app.apps.items.exceptions import ItemNotFoundError
from app.apps.items.schemas import ItemCreate, ItemRead
from app.apps.items.services import ItemService

router = APIRouter(prefix="/items", tags=["items"])


@router.get("", response_model=list[ItemRead])
async def list_items(
    service: Annotated[ItemService, Depends(get_item_service)],
) -> list[ItemRead]:
    """List all items."""
    items = await service.list_items()
    return [ItemRead.model_validate(item) for item in items]


@router.post("", response_model=ItemRead, status_code=status.HTTP_201_CREATED)
async def create_item(
    payload: ItemCreate,
    service: Annotated[ItemService, Depends(get_item_service)],
) -> ItemRead:
    """Create a new item."""
    item = await service.create_item(payload)
    return ItemRead.model_validate(item)


@router.get("/{item_id}", response_model=ItemRead)
async def get_item(
    item_id: UUID,
    service: Annotated[ItemService, Depends(get_item_service)],
) -> ItemRead:
    """Fetch a single item by ID."""
    try:
        item = await service.get_item(item_id)
    except ItemNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=exc.message,
        ) from exc
    return ItemRead.model_validate(item)
