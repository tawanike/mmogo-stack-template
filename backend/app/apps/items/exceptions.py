from uuid import UUID

from app.core.exceptions import DomainError


class ItemNotFoundError(DomainError):
    """Raised when an item cannot be found."""

    def __init__(self, item_id: UUID) -> None:
        super().__init__(f"Item {item_id} was not found.")
        self.item_id = item_id
