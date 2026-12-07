from uuid import UUID

from app.apps.account.domain import (
    NotificationPreferences,
    PasskeyCredential,
    UserProfile,
)
from app.apps.account.exceptions import PasskeyNotFoundError
from app.apps.account.repository import AccountRepository
from app.apps.account.schemas import (
    NotificationPreferencesUpdate,
    PasskeyCreate,
    UserProfileUpdate,
)


class AccountService:
    """Application use cases for account, profile, notifications, and passkeys."""

    def __init__(self, repository: AccountRepository) -> None:
        self._repository = repository

    async def get_profile(self, user_id: str) -> UserProfile:
        profile = await self._repository.get_profile(user_id)
        if profile is None:
            return UserProfile(user_id=user_id, display_name="")
        return profile

    async def update_profile(self, user_id: str, payload: UserProfileUpdate) -> UserProfile:
        profile = UserProfile(
            user_id=user_id,
            display_name=payload.display_name.strip(),
            bio=payload.bio.strip() if payload.bio else None,
            avatar_url=payload.avatar_url.strip() if payload.avatar_url else None,
        )
        return await self._repository.upsert_profile(profile)

    async def get_notifications(self, user_id: str) -> NotificationPreferences:
        prefs = await self._repository.get_notifications(user_id)
        if prefs is None:
            return NotificationPreferences(user_id=user_id)
        return prefs

    async def update_notifications(
        self, user_id: str, payload: NotificationPreferencesUpdate
    ) -> NotificationPreferences:
        prefs = NotificationPreferences(
            user_id=user_id,
            email_notifications=payload.email_notifications,
            security_alerts=payload.security_alerts,
            product_updates=payload.product_updates,
        )
        return await self._repository.upsert_notifications(prefs)

    async def list_passkeys(self, user_id: str) -> list[PasskeyCredential]:
        return await self._repository.list_passkeys(user_id)

    async def add_passkey(self, user_id: str, payload: PasskeyCreate) -> PasskeyCredential:
        passkey = PasskeyCredential(
            user_id=user_id,
            credential_id=payload.credential_id,
            name=payload.name.strip(),
        )
        return await self._repository.add_passkey(passkey)

    async def delete_passkey(self, user_id: str, passkey_id: UUID) -> None:
        deleted = await self._repository.delete_passkey(user_id, passkey_id)
        if not deleted:
            raise PasskeyNotFoundError(passkey_id)
