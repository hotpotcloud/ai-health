"""Goal endpoints with numeric safety checks."""

from __future__ import annotations

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbDep
from app.core.errors import validation
from app.models import Goal, Profile, WeightRecord
from app.schemas.goal import GoalCreate, GoalResponse
from app.services.energy import MIN_BMI, calculate_bmi, validate_goal_deadline

router = APIRouter(prefix="/api/goal", tags=["goal"])


def _current_weight(db: DbDep, user_id: int) -> float | None:
    record = (
        db.query(WeightRecord)
        .filter(WeightRecord.user_id == user_id)
        .order_by(WeightRecord.recorded_at.desc())
        .first()
    )
    return record.weight_kg if record else None


@router.get("", response_model=GoalResponse)
def get_goal(current_user: CurrentUser, db: DbDep) -> GoalResponse:
    goal = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.status == "active").first()
    if goal is None:
        return GoalResponse(
            id=0,
            target_weight_kg=0,
            deadline=None,
            pace_kg_per_week=None,
            status="none",
        )
    return GoalResponse(
        id=goal.id,
        target_weight_kg=goal.target_weight_kg,
        deadline=goal.deadline,
        pace_kg_per_week=goal.pace_kg_per_week,
        status=goal.status,
    )


@router.put("", response_model=GoalResponse)
def set_goal(payload: GoalCreate, current_user: CurrentUser, db: DbDep) -> GoalResponse:
    weight = _current_weight(db, current_user.id)
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    height = profile.height_cm if profile else None

    bmi = calculate_bmi(weight, height)
    if bmi is not None and bmi < MIN_BMI:
        raise validation("LOW_BMI", "当前体重过低，不建议设定减重目标")

    suggested_deadline, warning = (
        validate_goal_deadline(
            current_weight=weight,
            target_weight=payload.target_weight_kg,
            deadline=payload.deadline,
        )
        if weight is not None
        else (payload.deadline, None)
    )

    goal = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.status == "active").first()
    if goal is None:
        goal = Goal(user_id=current_user.id, status="active")
        db.add(goal)
    goal.target_weight_kg = payload.target_weight_kg
    goal.deadline = suggested_deadline or payload.deadline
    goal.pace_kg_per_week = payload.pace_kg_per_week
    db.commit()
    db.refresh(goal)

    return GoalResponse(
        id=goal.id,
        target_weight_kg=goal.target_weight_kg,
        deadline=goal.deadline,
        pace_kg_per_week=goal.pace_kg_per_week,
        status=goal.status,
        suggested_deadline=suggested_deadline if warning else None,
        warning=warning,
    )
