from typing import Protocol

from supabase import Client, create_client

from app.core.config import Settings


class StoragePort(Protocol):
    """Port defining object storage operations."""

    def upload(self, bucket: str, path: str, data: bytes, content_type: str) -> str:
        """Upload bytes to storage and return the stored path."""
        ...

    def get_public_url(self, bucket: str, path: str) -> str:
        """Return a public URL for a stored object."""
        ...


class SupabaseStorageAdapter:
    """Supabase Storage implementation of StoragePort."""

    def __init__(self, client: Client) -> None:
        self._client = client

    def upload(self, bucket: str, path: str, data: bytes, content_type: str) -> str:
        self._client.storage.from_(bucket).upload(
            path=path,
            file=data,
            file_options={"content-type": content_type},
        )
        return path

    def get_public_url(self, bucket: str, path: str) -> str:
        return self._client.storage.from_(bucket).get_public_url(path)


def create_supabase_storage(settings: Settings) -> StoragePort:
    """Create a SupabaseStorageAdapter from application settings."""
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    return SupabaseStorageAdapter(client)
