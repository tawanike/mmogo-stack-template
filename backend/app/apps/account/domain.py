from dataclasses import dataclass, field
from datetime import UTC, datetime
from uuid import UUID, uuid4


@dataclass
class UserProfile:
    """Domain entity for user profile."""

    user_id: str
    display_name: str = ""
    bio: str | None = None
    avatar_url: str | None = None
    updated_at: datetime = field(default_factory=lambda: datetime.now(UTC))


@dataclass
class NotificationPreferences:
    """Domain entity for user notification preferences."""

    user_id: str
    email_notifications: bool = True
    security_alerts: bool = True
    product_updates: bool = False
    updated_at: datetime = field(default_factory=lambda: datetime.now(UTC))


@dataclass
class PasskeyCredential:
    """Domain entity for a registered WebAuthn passkey."""

    user_id: str
    credential_id: str
    name: str
    id: UUID = field(default_factory=uuid4)
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))
