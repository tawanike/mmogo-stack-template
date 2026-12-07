from uuid import uuid4

from fastapi.testclient import TestClient

from app.apps.items.dependencies import get_item_repository
from app.apps.items.repository import InMemoryItemRepository
from app.main import app


def test_items_crud_routes_with_in_memory_repo() -> None:
    in_memory_repo = InMemoryItemRepository()
    app.dependency_overrides[get_item_repository] = lambda: in_memory_repo

    try:
        client = TestClient(app)

        create_resp = client.post(
            "/api/v1/items",
            json={"name": "Lookout Item", "description": "Created via route test"},
        )
        assert create_resp.status_code == 201
        created = create_resp.json()
        assert created["name"] == "Lookout Item"

        list_resp = client.get("/api/v1/items")
        assert list_resp.status_code == 200
        assert len(list_resp.json()) == 1

        get_resp = client.get(f"/api/v1/items/{created['id']}")
        assert get_resp.status_code == 200
        assert get_resp.json()["id"] == created["id"]

        missing_resp = client.get(f"/api/v1/items/{uuid4()}")
        assert missing_resp.status_code == 404
    finally:
        app.dependency_overrides.clear()
