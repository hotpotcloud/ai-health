"""Consent endpoints."""

from __future__ import annotations

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbDep
from app.models import Consent
from app.schemas.profile import ConsentCreate
from app.models.base import utcnow

router = APIRouter(prefix="/api/consents", tags=["consent"])


@router.post("", status_code=201)
def record_consent(payload: ConsentCreate, current_user: CurrentUser, db: DbDep) -> dict[str, object]:
    existing = (
        db.query(Consent)
        .filter(
            Consent.user_id == current_user.id,
            Consent.type == payload.type,
            Consent.policy_version == payload.policy_version,
        )
        .first()
    )
    if existing:
        return {"id": existing.id, "already_recorded": True}
    consent = Consent(
        user_id=current_user.id,
        type=payload.type,
        policy_version=payload.policy_version,
        granted_at=utcnow(),
    )
    db.add(consent)
    db.commit()
    db.refresh(consent)
    return {"id": consent.id, "already_recorded": False}


@router.get("")
def list_consents(current_user: CurrentUser, db: DbDep) -> list[dict[str, object]]:
    rows = (
        db.query(Consent)
        .filter(Consent.user_id == current_user.id)
        .order_by(Consent.granted_at.desc())
        .all()
    )
    return [
        {
            "id": row.id,
            "type": row.type,
            "policy_version": row.policy_version,
            "granted_at": row.granted_at.isoformat() if row.granted_at else None,
        }
        for row in rows
    ]
