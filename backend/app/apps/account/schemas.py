from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class UserProfileUpdate(BaseModel):
    """Request DTO for updating user profile."""

    display_name: str = Field(min_length=1, max_length=120)
    bio: str | None = Field(default=None, max_length=500)
    avatar_url: str | None = Field(default=None, max_length=512)


class UserProfileRead(BaseModel):
    """Response DTO for user profile."""

    model_config = ConfigDict(from_attributes=True)

    user_id: str
    display_name: str
    bio: str | None
    avatar_url: str | None
    updated_at: datetime


class NotificationPreferencesUpdate(BaseModel):
    """Request DTO for updating notification preferences."""

    email_notifications: bool
    security_alerts: bool
    product_updates: bool


class NotificationPreferencesRead(BaseModel):
    """Response DTO for notification preferences."""

    model_config = ConfigDict(from_attributes=True)

    user_id: str
    email_notifications: bool
    security_alerts: bool
    product_updates: bool
    updated_at: datetime


class PasskeyCreate(BaseModel):
    """Request DTO for registering a passkey."""

    credential_id: str = Field(min_length=1, max_length=512)
    name: str = Field(min_length=1, max_length=120)


class PasskeyRead(BaseModel):
    """Response DTO for a registered passkey."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    credential_id: str
    name: str
    created_at: datetime
