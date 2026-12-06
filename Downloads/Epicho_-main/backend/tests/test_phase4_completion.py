import uuid
from urllib.parse import parse_qs, urlparse

from fastapi.testclient import TestClient

from app.core.rbac import BASE_USER_PERMISSIONS
from app.main import app
from app.services.storage import LocalMediaStorage, get_media_storage
from app.api.v1.subscriptions import CURATED_PLANS


client = TestClient(app)


def test_creator_permissions_included_for_all_community_users():
    assert "creator.analytics" in BASE_USER_PERMISSIONS
    assert "creator.collections" in BASE_USER_PERMISSIONS


def test_creator_pro_plan_removed():
    names = [p["name"] for p in CURATED_PLANS]
    assert all("creator" not in n.lower() for n in names)


def test_local_storage_adapter_default():
    storage = get_media_storage()
    assert isinstance(storage, LocalMediaStorage)


def test_creator_dashboard_auto_available_and_business_subtypes_rbac(monkeypatch):
    sent = []
    monkeypatch.setattr(
        "app.api.v1.auth.send_action_email",
        lambda recipient, subject, url: sent.append((recipient, subject, url)),
    )
    suffix = uuid.uuid4().hex[:12]
    email = f"phase4_{suffix}@example.com"
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "full_name": "Community Creator",
            "username": f"creator_{suffix}",
            "diet_preference": "veg",
        },
    )
    assert reg.status_code == 201, reg.text
    token = parse_qs(urlparse(sent[-1][2]).query)["token"][0]
    assert client.post("/api/v1/auth/verify-email", json={"token": token}).status_code == 200
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StrongPassword123!"},
    )
    assert login_res.status_code == 200, login_res.text
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    # Every Community User gets Creator Dashboard automatically
    overview = client.get("/api/v1/creator/overview", headers=headers)
    assert overview.status_code == 200, overview.text
    calendar = client.get("/api/v1/creator/calendar", headers=headers)
    assert calendar.status_code == 200, calendar.text

    # Community User without Business/Subtype role is blocked from Business Subtype endpoints
    assert client.get("/api/v1/business/entitlements", headers=headers).status_code == 403
    assert client.get("/api/v1/business/chef/me", headers=headers).status_code == 403
    assert client.get("/api/v1/business/food-brand/me", headers=headers).status_code == 403
