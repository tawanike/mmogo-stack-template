from uuid import uuid4

import pytest

from app.apps.account.exceptions import PasskeyNotFoundError
from app.apps.account.repository import InMemoryAccountRepository
from app.apps.account.schemas import (
    NotificationPreferencesUpdate,
    PasskeyCreate,
    UserProfileUpdate,
)
from app.apps.account.services import AccountService


@pytest.mark.asyncio
async def test_profile_and_notifications_in_memory() -> None:
    repo = InMemoryAccountRepository()
    service = AccountService(repo)

    default_profile = await service.get_profile("user-1")
    assert default_profile.display_name == ""

    updated_profile = await service.update_profile(
        "user-1",
        UserProfileUpdate(display_name="  Tawanda  ", bio="Engineer"),
    )
    assert updated_profile.display_name == "Tawanda"
    assert updated_profile.bio == "Engineer"

    default_prefs = await service.get_notifications("user-1")
    assert default_prefs.email_notifications is True

    updated_prefs = await service.update_notifications(
        "user-1",
        NotificationPreferencesUpdate(
            email_notifications=False,
            security_alerts=True,
            product_updates=True,
        ),
    )
    assert updated_prefs.email_notifications is False
    assert updated_prefs.product_updates is True


@pytest.mark.asyncio
async def test_passkey_lifecycle_in_memory() -> None:
    repo = InMemoryAccountRepository()
    service = AccountService(repo)

    pk = await service.add_passkey(
        "user-1",
        PasskeyCreate(credential_id="cred-abc-123", name="MacBook Touch ID"),
    )
    assert pk.name == "MacBook Touch ID"
    assert len(await service.list_passkeys("user-1")) == 1

    await service.delete_passkey("user-1", pk.id)
    assert len(await service.list_passkeys("user-1")) == 0

    with pytest.raises(PasskeyNotFoundError):
        await service.delete_passkey("user-1", uuid4())
