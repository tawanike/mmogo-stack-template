from uuid import uuid4

from fastapi.testclient import TestClient

from app.apps.account.dependencies import get_account_repository
from app.apps.account.repository import InMemoryAccountRepository
from app.core.security import AuthenticatedUser, get_current_user
from app.main import app


def test_account_routes_with_in_memory_repo() -> None:
    repo = InMemoryAccountRepository()
    app.dependency_overrides[get_account_repository] = lambda: repo
    app.dependency_overrides[get_current_user] = lambda: AuthenticatedUser(
        id="user-123", email="user@example.com"
    )

    try:
        client = TestClient(app)

        profile_resp = client.put(
            "/api/v1/account/profile",
            json={"display_name": "Alex", "bio": "Builder"},
        )
        assert profile_resp.status_code == 200
        assert profile_resp.json()["display_name"] == "Alex"

        notif_resp = client.put(
            "/api/v1/account/notifications",
            json={
                "email_notifications": False,
                "security_alerts": True,
                "product_updates": True,
            },
        )
        assert notif_resp.status_code == 200
        assert notif_resp.json()["product_updates"] is True

        pk_resp = client.post(
            "/api/v1/account/passkeys",
            json={"credential_id": "cred-1", "name": "YubiKey"},
        )
        assert pk_resp.status_code == 201
        pk_id = pk_resp.json()["id"]

        list_resp = client.get("/api/v1/account/passkeys")
        assert list_resp.status_code == 200
        assert len(list_resp.json()) == 1

        del_resp = client.delete(f"/api/v1/account/passkeys/{pk_id}")
        assert del_resp.status_code == 204

        missing_resp = client.delete(f"/api/v1/account/passkeys/{uuid4()}")
        assert missing_resp.status_code == 404
    finally:
        app.dependency_overrides.clear()
