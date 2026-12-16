import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import app


def test_settings_auto_selects_gemini_and_normalizes_postgres_url():
    s = Settings(
        DATABASE_URL="postgres://user:pass@host:5432/db",
        GEMINI_API_KEY="test-gemini-key",
    )
    assert s.DATABASE_URL.startswith("postgresql://")
    assert s.AI_PROVIDER == "gemini"


def test_razorpay_webhook_rejects_invalid_signature():
    client = TestClient(app)
    resp = client.post(
        "/api/v1/subscriptions/webhook",
        content=b'{"event":"payment.captured"}',
        headers={"X-Razorpay-Signature": "invalid-signature"},
    )
    assert resp.status_code == 401


def test_creator_dashboard_requires_auth():
    client = TestClient(app)
    resp = client.get("/api/v1/creator/overview")
    assert resp.status_code in (401, 403)
