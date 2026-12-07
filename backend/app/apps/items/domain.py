from dataclasses import dataclass, field
from datetime import UTC, datetime
from uuid import UUID, uuid4


@dataclass
class Item:
    """Pure domain entity for an Item."""

    name: str
    description: str | None = None
    id: UUID = field(default_factory=uuid4)
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))

    def rename(self, new_name: str) -> None:
        """Rename the item, enforcing non-empty invariant."""
        cleaned = new_name.strip()
        if not cleaned:
            raise ValueError("Item name cannot be empty.")
        self.name = cleaned
