from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.apps.account.dependencies import get_account_service
from app.apps.account.exceptions import PasskeyNotFoundError
from app.apps.account.schemas import (
    NotificationPreferencesRead,
    NotificationPreferencesUpdate,
    PasskeyCreate,
    PasskeyRead,
    UserProfileRead,
    UserProfileUpdate,
)
from app.apps.account.services import AccountService
from app.core.security import AuthenticatedUser, get_current_user

router = APIRouter(prefix="/account", tags=["account"])


@router.get("/profile", response_model=UserProfileRead)
async def get_profile(
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> UserProfileRead:
    """Fetch the current user's profile."""
    profile = await service.get_profile(user.id)
    return UserProfileRead.model_validate(profile)


@router.put("/profile", response_model=UserProfileRead)
async def update_profile(
    payload: UserProfileUpdate,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> UserProfileRead:
    """Update the current user's profile."""
    profile = await service.update_profile(user.id, payload)
    return UserProfileRead.model_validate(profile)


@router.get("/notifications", response_model=NotificationPreferencesRead)
async def get_notifications(
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> NotificationPreferencesRead:
    """Fetch the current user's notification preferences."""
    prefs = await service.get_notifications(user.id)
    return NotificationPreferencesRead.model_validate(prefs)


@router.put("/notifications", response_model=NotificationPreferencesRead)
async def update_notifications(
    payload: NotificationPreferencesUpdate,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> NotificationPreferencesRead:
    """Update the current user's notification preferences."""
    prefs = await service.update_notifications(user.id, payload)
    return NotificationPreferencesRead.model_validate(prefs)


@router.get("/passkeys", response_model=list[PasskeyRead])
async def list_passkeys(
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> list[PasskeyRead]:
    """List passkeys registered to the current user."""
    passkeys = await service.list_passkeys(user.id)
    return [PasskeyRead.model_validate(pk) for pk in passkeys]


@router.post("/passkeys", response_model=PasskeyRead, status_code=status.HTTP_201_CREATED)
async def add_passkey(
    payload: PasskeyCreate,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> PasskeyRead:
    """Register a new passkey for the current user."""
    passkey = await service.add_passkey(user.id, payload)
    return PasskeyRead.model_validate(passkey)


@router.delete("/passkeys/{passkey_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_passkey(
    passkey_id: UUID,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    service: Annotated[AccountService, Depends(get_account_service)],
) -> None:
    """Remove a registered passkey."""
    try:
        await service.delete_passkey(user.id, passkey_id)
    except PasskeyNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=exc.message,
        ) from exc
