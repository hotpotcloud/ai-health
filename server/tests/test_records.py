"""API tests for M2 daily records and today overview."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app
from tests.test_api import _login

client = TestClient(app)


def _auth() -> dict[str, str]:
    return {"Authorization": f"Bearer {_login('test-user-records')}"}


def test_record_lifecycle_and_today() -> None:
    headers = _auth()

    created = client.post(
        "/api/weights", headers=headers, json={"weight_kg": 72.5, "local_date": "2026-12-03"}
    )
    assert created.status_code == 201, created.text
    weight_id = created.json()["id"]

    client.post(
        "/api/meals",
        headers=headers,
        json={
            "items": [{"name": "米饭", "calories": 400}],
            "calories": 600,
            "local_date": "2026-12-03",
        },
    )
    client.post(
        "/api/exercises",
        headers=headers,
        json={"type": "跑步", "duration_min": 30, "calories": 250, "local_date": "2026-12-03"},
    )
    client.post("/api/water", headers=headers, json={"ml": 250, "local_date": "2026-12-03"})
    client.post("/api/checkins", headers=headers, json={})

    weights = client.get("/api/weights", headers=headers)
    assert any(item["id"] == weight_id for item in weights.json())

    today = client.get("/api/today", headers=headers)
    assert today.status_code == 200
    body = today.json()
    assert body["current_weight_kg"] == 72.5
    assert body["meals_kcal"] == 600
    assert body["exercise_kcal"] == 250
    assert body["water_ml"] == 250
    assert body["checked_in"] is True
    assert body["streak_days"] >= 1

    deleted = client.delete(f"/api/weights/{weight_id}", headers=headers)
    assert deleted.status_code == 200
    assert all(item["id"] != weight_id for item in client.get("/api/weights", headers=headers).json())


def test_foreign_record_delete_is_not_found() -> None:
    headers = _auth()
    other = client.post(
        "/api/weights", headers=headers, json={"weight_kg": 70, "local_date": "2026-12-03"}
    ).json()["id"]

    other_headers = {"Authorization": f"Bearer {_login('test-user-records-other')}"}
    response = client.delete(f"/api/weights/{other}", headers=other_headers)
    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"
