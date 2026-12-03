"""API-level tests for M1 acceptance."""

from __future__ import annotations

from fastapi.testclient import TestClient

# conftest.py sets WECHAT_DEV_LOGIN_ENABLED and an isolated DATABASE_URL
# before pytest imports this module.
from app.main import app  # noqa: E402

client = TestClient(app)


def _login(openid: str = "test-user-001") -> str:
    response = client.post(
        "/api/auth/wx-login",
        json={"code": "dummy", "dev_openid": openid},
    )
    assert response.status_code == 200, response.text
    return response.json()["token"]


def test_health() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["version"] == "0.1.0"


def test_login_and_me() -> None:
    token = _login("test-user-me")
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["status"] == "active"


def test_unauthorized_without_token() -> None:
    response = client.get("/api/auth/me")
    assert response.status_code == 401
    assert response.json()["code"] == "UNAUTHORIZED"


def test_profile_age_gate() -> None:
    token = _login("test-user-underage")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.put(
        "/api/profile",
        headers=headers,
        json={"birth_year": 2015, "height_cm": 160, "gender": "female"},
    )
    assert response.status_code == 422
    assert response.json()["details"]["reason"] == "UNDERAGE"


def test_profile_update_ok() -> None:
    token = _login("test-user-adult")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.put(
        "/api/profile",
        headers=headers,
        json={
            "birth_year": 1990,
            "height_cm": 175,
            "gender": "male",
            "activity_level": "sedentary",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["age"] >= 18
    assert body["height_cm"] == 175


def test_consent_record() -> None:
    token = _login("test-user-consent")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post(
        "/api/consents",
        headers=headers,
        json={"type": "health_data", "policy_version": "v1"},
    )
    assert response.status_code == 201
    assert response.json()["already_recorded"] is False

    response2 = client.post(
        "/api/consents",
        headers=headers,
        json={"type": "health_data", "policy_version": "v1"},
    )
    assert response2.json()["already_recorded"] is True

    listed = client.get("/api/consents", headers=headers)
    assert listed.status_code == 200
    assert any(item["type"] == "health_data" for item in listed.json())


def test_error_body_shape() -> None:
    response = client.get("/api/not-exists")
    assert response.status_code == 404
