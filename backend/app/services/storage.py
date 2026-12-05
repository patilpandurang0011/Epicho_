import os
import uuid
from abc import ABC, abstractmethod
from typing import Tuple

from app.core.config import settings


class StorageError(Exception):
    pass


class MediaStorageAdapter(ABC):
    @abstractmethod
    def save_bytes(self, content: bytes, subdir: str, ext: str) -> Tuple[str, str]:
        """Save bytes and return (storage_location, public_url)."""
        raise NotImplementedError


class LocalMediaStorage(MediaStorageAdapter):
    def __init__(self, base_path: str, cdn_base_url: str) -> None:
        self.base_path = base_path
        self.cdn_base_url = cdn_base_url.rstrip("/")

    def save_bytes(self, content: bytes, subdir: str, ext: str) -> Tuple[str, str]:
        target_dir = os.path.join(self.base_path, subdir)
        os.makedirs(target_dir, exist_ok=True)
        filename = f"{uuid.uuid4()}{ext}"
        dest = os.path.join(target_dir, filename)
        with open(dest, "wb") as out:
            out.write(content)
        return dest, f"{self.cdn_base_url}/{subdir}/{filename}"


class S3MediaStorage(MediaStorageAdapter):
    """Object-storage adapter for S3 / Cloudflare R2."""

    def __init__(self) -> None:
        self.bucket = os.getenv("S3_BUCKET", "")
        self.region = os.getenv("S3_REGION", "ap-south-1")
        self.endpoint_url = os.getenv("S3_ENDPOINT_URL") or None
        self.cdn_base_url = settings.CDN_BASE_URL.rstrip("/")
        if not self.bucket:
            raise StorageError("S3_BUCKET must be configured when STORAGE_TYPE is s3 or r2.")

    def save_bytes(self, content: bytes, subdir: str, ext: str) -> Tuple[str, str]:
        try:
            import boto3  # type: ignore
        except ImportError as exc:
            raise StorageError("Install boto3 to use S3/R2 object storage.") from exc

        key = f"{subdir}/{uuid.uuid4()}{ext}"
        client = boto3.client("s3", region_name=self.region, endpoint_url=self.endpoint_url)
        client.put_object(Bucket=self.bucket, Key=key, Body=content)
        return key, f"{self.cdn_base_url}/{key}"


def get_media_storage() -> MediaStorageAdapter:
    storage_type = (settings.STORAGE_TYPE or "local").strip().lower()
    if storage_type in {"s3", "r2"}:
        return S3MediaStorage()
    return LocalMediaStorage(settings.STORAGE_PATH, settings.CDN_BASE_URL)
