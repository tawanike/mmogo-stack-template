from uuid import UUID

from app.core.exceptions import DomainError


class PasskeyNotFoundError(DomainError):
    """Raised when a passkey cannot be found for the user."""

    def __init__(self, passkey_id: UUID) -> None:
        super().__init__(f"Passkey {passkey_id} was not found.")
        self.passkey_id = passkey_id
