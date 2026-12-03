"""Profile endpoints."""

from __future__ import annotations

from datetime import date

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbDep
from app.core.errors import validation
from app.models import Profile, WeightRecord
from app.schemas.profile import ProfileCreate, ProfileResponse
from app.services.energy import MIN_AGE, calculate_age, calculate_bmi

router = APIRouter(prefix="/api/profile", tags=["profile"])


def _get_profile(db: DbDep, user_id: int) -> Profile:
    profile = db.query(Profile).filter(Profile.user_id == user_id).first()
    if profile is None:
        profile = Profile(user_id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@router.get("", response_model=ProfileResponse)
def get_profile(current_user: CurrentUser, db: DbDep) -> ProfileResponse:
    profile = _get_profile(db, current_user.id)
    latest = (
        db.query(WeightRecord)
        .filter(WeightRecord.user_id == current_user.id)
        .order_by(WeightRecord.recorded_at.desc())
        .first()
    )
    weight = latest.weight_kg if latest else None
    age = calculate_age(profile.birth_year)
    return ProfileResponse(
        gender=profile.gender,
        birth_year=profile.birth_year,
        height_cm=profile.height_cm,
        activity_level=profile.activity_level,
        current_weight_kg=weight,
        bmi=calculate_bmi(weight, profile.height_cm),
        age=age,
    )


@router.put("", response_model=ProfileResponse)
def update_profile(
    payload: ProfileCreate, current_user: CurrentUser, db: DbDep
) -> ProfileResponse:
    if payload.birth_year is not None:
        age = calculate_age(payload.birth_year)
        if age is None or age < MIN_AGE:
            raise validation("UNDERAGE", "本产品仅面向成年人")
    profile = _get_profile(db, current_user.id)
    profile.gender = payload.gender if payload.gender is not None else profile.gender
    profile.birth_year = (
        payload.birth_year if payload.birth_year is not None else profile.birth_year
    )
    profile.height_cm = (
        payload.height_cm if payload.height_cm is not None else profile.height_cm
    )
    profile.activity_level = (
        payload.activity_level if payload.activity_level is not None else profile.activity_level
    )
    db.commit()
    return get_profile(current_user, db)
