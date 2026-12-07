from datetime import UTC, datetime
from typing import Protocol
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.apps.account.domain import (
    NotificationPreferences,
    PasskeyCredential,
    UserProfile,
)
from app.apps.account.models import (
    NotificationPreferencesModel,
    PasskeyCredentialModel,
    UserProfileModel,
)


class AccountRepository(Protocol):
    """Outbound port for account profile, notifications, and passkey persistence."""

    async def get_profile(self, user_id: str) -> UserProfile | None: ...

    async def upsert_profile(self, profile: UserProfile) -> UserProfile: ...

    async def get_notifications(self, user_id: str) -> NotificationPreferences | None: ...

    async def upsert_notifications(
        self, prefs: NotificationPreferences
    ) -> NotificationPreferences: ...

    async def list_passkeys(self, user_id: str) -> list[PasskeyCredential]: ...

    async def add_passkey(self, passkey: PasskeyCredential) -> PasskeyCredential: ...

    async def delete_passkey(self, user_id: str, passkey_id: UUID) -> bool: ...


class SqlAlchemyAccountRepository:
    """SQLAlchemy async implementation of AccountRepository."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_profile(self, user_id: str) -> UserProfile | None:
        res = await self._session.execute(
            select(UserProfileModel).where(UserProfileModel.user_id == user_id)
        )
        model = res.scalar_one_or_none()
        if not model:
            return None
        return UserProfile(
            user_id=model.user_id,
            display_name=model.display_name,
            bio=model.bio,
            avatar_url=model.avatar_url,
            updated_at=model.updated_at,
        )

    async def upsert_profile(self, profile: UserProfile) -> UserProfile:
        res = await self._session.execute(
            select(UserProfileModel).where(UserProfileModel.user_id == profile.user_id)
        )
        model = res.scalar_one_or_none()
        if model is None:
            model = UserProfileModel(
                user_id=profile.user_id,
                display_name=profile.display_name,
                bio=profile.bio,
                avatar_url=profile.avatar_url,
            )
            self._session.add(model)
        else:
            model.display_name = profile.display_name
            model.bio = profile.bio
            model.avatar_url = profile.avatar_url
            model.updated_at = datetime.now(UTC)

        await self._session.commit()
        await self._session.refresh(model)
        return UserProfile(
            user_id=model.user_id,
            display_name=model.display_name,
            bio=model.bio,
            avatar_url=model.avatar_url,
            updated_at=model.updated_at,
        )

    async def get_notifications(self, user_id: str) -> NotificationPreferences | None:
        res = await self._session.execute(
            select(NotificationPreferencesModel).where(
                NotificationPreferencesModel.user_id == user_id
            )
        )
        model = res.scalar_one_or_none()
        if not model:
            return None
        return NotificationPreferences(
            user_id=model.user_id,
            email_notifications=model.email_notifications,
            security_alerts=model.security_alerts,
            product_updates=model.product_updates,
            updated_at=model.updated_at,
        )

    async def upsert_notifications(
        self, prefs: NotificationPreferences
    ) -> NotificationPreferences:
        res = await self._session.execute(
            select(NotificationPreferencesModel).where(
                NotificationPreferencesModel.user_id == prefs.user_id
            )
        )
        model = res.scalar_one_or_none()
        if model is None:
            model = NotificationPreferencesModel(
                user_id=prefs.user_id,
                email_notifications=prefs.email_notifications,
                security_alerts=prefs.security_alerts,
                product_updates=prefs.product_updates,
            )
            self._session.add(model)
        else:
            model.email_notifications = prefs.email_notifications
            model.security_alerts = prefs.security_alerts
            model.product_updates = prefs.product_updates
            model.updated_at = datetime.now(UTC)

        await self._session.commit()
        await self._session.refresh(model)
        return NotificationPreferences(
            user_id=model.user_id,
            email_notifications=model.email_notifications,
            security_alerts=model.security_alerts,
            product_updates=model.product_updates,
            updated_at=model.updated_at,
        )

    async def list_passkeys(self, user_id: str) -> list[PasskeyCredential]:
        res = await self._session.execute(
            select(PasskeyCredentialModel)
            .where(PasskeyCredentialModel.user_id == user_id)
            .order_by(PasskeyCredentialModel.created_at.desc())
        )
        return [
            PasskeyCredential(
                id=row.id,
                user_id=row.user_id,
                credential_id=row.credential_id,
                name=row.name,
                created_at=row.created_at,
            )
            for row in res.scalars().all()
        ]

    async def add_passkey(self, passkey: PasskeyCredential) -> PasskeyCredential:
        model = PasskeyCredentialModel(
            id=passkey.id,
            user_id=passkey.user_id,
            credential_id=passkey.credential_id,
            name=passkey.name,
            created_at=passkey.created_at,
        )
        self._session.add(model)
        await self._session.commit()
        await self._session.refresh(model)
        return PasskeyCredential(
            id=model.id,
            user_id=model.user_id,
            credential_id=model.credential_id,
            name=model.name,
            created_at=model.created_at,
        )

    async def delete_passkey(self, user_id: str, passkey_id: UUID) -> bool:
        res = await self._session.execute(
            delete(PasskeyCredentialModel).where(
                PasskeyCredentialModel.id == passkey_id,
                PasskeyCredentialModel.user_id == user_id,
            )
        )
        await self._session.commit()
        return (res.rowcount or 0) > 0


class InMemoryAccountRepository:
    """In-memory fake repository for unit and route tests."""

    def __init__(self) -> None:
        self._profiles: dict[str, UserProfile] = {}
        self._notifications: dict[str, NotificationPreferences] = {}
        self._passkeys: dict[UUID, PasskeyCredential] = {}

    async def get_profile(self, user_id: str) -> UserProfile | None:
        return self._profiles.get(user_id)

    async def upsert_profile(self, profile: UserProfile) -> UserProfile:
        self._profiles[profile.user_id] = profile
        return profile

    async def get_notifications(self, user_id: str) -> NotificationPreferences | None:
        return self._notifications.get(user_id)

    async def upsert_notifications(
        self, prefs: NotificationPreferences
    ) -> NotificationPreferences:
        self._notifications[prefs.user_id] = prefs
        return prefs

    async def list_passkeys(self, user_id: str) -> list[PasskeyCredential]:
        return sorted(
            [p for p in self._passkeys.values() if p.user_id == user_id],
            key=lambda p: p.created_at,
            reverse=True,
        )

    async def add_passkey(self, passkey: PasskeyCredential) -> PasskeyCredential:
        self._passkeys[passkey.id] = passkey
        return passkey

    async def delete_passkey(self, user_id: str, passkey_id: UUID) -> bool:
        existing = self._passkeys.get(passkey_id)
        if existing and existing.user_id == user_id:
            del self._passkeys[passkey_id]
            return True
        return False
