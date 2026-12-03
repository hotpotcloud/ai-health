"""Daily record endpoints and today overview (T09~T14)."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Query

from app.core.deps import CurrentUser, DbDep
from app.core.errors import not_found
from app.models import (
    Checkin,
    ExerciseRecord,
    Goal,
    MealRecord,
    Profile,
    WaterRecord,
    WeightRecord,
)
from app.schemas.records import (
    CheckinOut,
    ExerciseCreate,
    ExerciseOut,
    MealCreate,
    MealOut,
    TodayOverview,
    WaterCreate,
    WaterOut,
    WeightCreate,
    WeightOut,
)
from app.services.energy import calculate_energy

router = APIRouter(tags=["records"])


def _local_date(candidate: date | None, user_timezone: str) -> date:
    """联调阶段以用户传入日期为准；时区严格解析留待 T28。"""
    if candidate is not None:
        return candidate
    return datetime.now(timezone.utc).astimezone().date()


def _iso(value: datetime) -> str:
    return value.isoformat()


@router.get("/api/weights", response_model=list[WeightOut])
def list_weights(
    current_user: CurrentUser,
    db: DbDep,
    from_date: date | None = Query(None, alias="from"),
    to_date: date | None = Query(None, alias="to"),
) -> list[WeightOut]:
    query = db.query(WeightRecord).filter(WeightRecord.user_id == current_user.id)
    if from_date:
        query = query.filter(WeightRecord.local_date >= from_date)
    if to_date:
        query = query.filter(WeightRecord.local_date <= to_date)
    rows = query.order_by(WeightRecord.local_date.asc(), WeightRecord.id.asc()).all()
    return [
        WeightOut(
            id=row.id,
            weight_kg=row.weight_kg,
            local_date=row.local_date,
            recorded_at=_iso(row.recorded_at),
        )
        for row in rows
    ]


@router.post("/api/weights", response_model=WeightOut, status_code=201)
def create_weight(payload: WeightCreate, current_user: CurrentUser, db: DbDep) -> WeightOut:
    row = WeightRecord(
        user_id=current_user.id,
        weight_kg=payload.weight_kg,
        local_date=_local_date(payload.local_date, current_user.timezone),
        recorded_at=datetime.now(timezone.utc),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return WeightOut(
        id=row.id,
        weight_kg=row.weight_kg,
        local_date=row.local_date,
        recorded_at=_iso(row.recorded_at),
    )


@router.delete("/api/weights/{record_id}")
def delete_weight(record_id: int, current_user: CurrentUser, db: DbDep) -> dict[str, bool]:
    row = (
        db.query(WeightRecord)
        .filter(WeightRecord.id == record_id, WeightRecord.user_id == current_user.id)
        .first()
    )
    if row is None:
        raise not_found()
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.get("/api/meals", response_model=list[MealOut])
def list_meals(
    current_user: CurrentUser,
    db: DbDep,
    day: date | None = Query(None, alias="date"),
) -> list[MealOut]:
    target = _local_date(day, current_user.timezone)
    rows = (
        db.query(MealRecord)
        .filter(MealRecord.user_id == current_user.id, MealRecord.local_date == target)
        .order_by(MealRecord.recorded_at.asc())
        .all()
    )
    return [
        MealOut(
            id=row.id,
            items=row.items,
            calories=row.calories,
            macros=row.macros,
            source=row.source,
            local_date=row.local_date,
            recorded_at=_iso(row.recorded_at),
        )
        for row in rows
    ]


@router.post("/api/meals", response_model=MealOut, status_code=201)
def create_meal(payload: MealCreate, current_user: CurrentUser, db: DbDep) -> MealOut:
    row = MealRecord(
        user_id=current_user.id,
        items=[item.model_dump() for item in payload.items],
        calories=payload.calories,
        macros=payload.macros or {},
        source="manual",
        local_date=_local_date(payload.local_date, current_user.timezone),
        recorded_at=datetime.now(timezone.utc),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return MealOut(
        id=row.id,
        items=row.items,
        calories=row.calories,
        macros=row.macros,
        source=row.source,
        local_date=row.local_date,
        recorded_at=_iso(row.recorded_at),
    )


@router.put("/api/meals/{record_id}", response_model=MealOut)
def update_meal(
    record_id: int, payload: MealCreate, current_user: CurrentUser, db: DbDep
) -> MealOut:
    row = (
        db.query(MealRecord)
        .filter(MealRecord.id == record_id, MealRecord.user_id == current_user.id)
        .first()
    )
    if row is None:
        raise not_found()
    row.items = [item.model_dump() for item in payload.items]
    row.calories = payload.calories
    row.macros = payload.macros or {}
    db.commit()
    db.refresh(row)
    return MealOut(
        id=row.id,
        items=row.items,
        calories=row.calories,
        macros=row.macros,
        source=row.source,
        local_date=row.local_date,
        recorded_at=_iso(row.recorded_at),
    )


@router.delete("/api/meals/{record_id}")
def delete_meal(record_id: int, current_user: CurrentUser, db: DbDep) -> dict[str, bool]:
    row = (
        db.query(MealRecord)
        .filter(MealRecord.id == record_id, MealRecord.user_id == current_user.id)
        .first()
    )
    if row is None:
        raise not_found()
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.get("/api/exercises", response_model=list[ExerciseOut])
def list_exercises(
    current_user: CurrentUser,
    db: DbDep,
    day: date | None = Query(None, alias="date"),
) -> list[ExerciseOut]:
    target = _local_date(day, current_user.timezone)
    rows = (
        db.query(ExerciseRecord)
        .filter(ExerciseRecord.user_id == current_user.id, ExerciseRecord.local_date == target)
        .order_by(ExerciseRecord.recorded_at.asc())
        .all()
    )
    return [
        ExerciseOut(
            id=row.id,
            type=row.type,
            duration_min=row.duration_min,
            calories=row.calories,
            local_date=row.local_date,
            recorded_at=_iso(row.recorded_at),
        )
        for row in rows
    ]


@router.post("/api/exercises", response_model=ExerciseOut, status_code=201)
def create_exercise(
    payload: ExerciseCreate, current_user: CurrentUser, db: DbDep
) -> ExerciseOut:
    row = ExerciseRecord(
        user_id=current_user.id,
        type=payload.type,
        duration_min=payload.duration_min,
        calories=payload.calories,
        local_date=_local_date(payload.local_date, current_user.timezone),
        recorded_at=datetime.now(timezone.utc),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return ExerciseOut(
        id=row.id,
        type=row.type,
        duration_min=row.duration_min,
        calories=row.calories,
        local_date=row.local_date,
        recorded_at=_iso(row.recorded_at),
    )


@router.put("/api/exercises/{record_id}", response_model=ExerciseOut)
def update_exercise(
    record_id: int, payload: ExerciseCreate, current_user: CurrentUser, db: DbDep
) -> ExerciseOut:
    row = (
        db.query(ExerciseRecord)
        .filter(ExerciseRecord.id == record_id, ExerciseRecord.user_id == current_user.id)
        .first()
    )
    if row is None:
        raise not_found()
    row.type = payload.type
    row.duration_min = payload.duration_min
    row.calories = payload.calories
    db.commit()
    db.refresh(row)
    return ExerciseOut(
        id=row.id,
        type=row.type,
        duration_min=row.duration_min,
        calories=row.calories,
        local_date=row.local_date,
        recorded_at=_iso(row.recorded_at),
    )


@router.delete("/api/exercises/{record_id}")
def delete_exercise(record_id: int, current_user: CurrentUser, db: DbDep) -> dict[str, bool]:
    row = (
        db.query(ExerciseRecord)
        .filter(ExerciseRecord.id == record_id, ExerciseRecord.user_id == current_user.id)
        .first()
    )
    if row is None:
        raise not_found()
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.get("/api/water", response_model=list[WaterOut])
def list_water(
    current_user: CurrentUser,
    db: DbDep,
    day: date | None = Query(None, alias="date"),
) -> list[WaterOut]:
    target = _local_date(day, current_user.timezone)
    rows = (
        db.query(WaterRecord)
        .filter(WaterRecord.user_id == current_user.id, WaterRecord.local_date == target)
        .order_by(WaterRecord.recorded_at.asc())
        .all()
    )
    return [
        WaterOut(
            id=row.id,
            ml=row.ml,
            local_date=row.local_date,
            recorded_at=_iso(row.recorded_at),
        )
        for row in rows
    ]


@router.post("/api/water", response_model=WaterOut, status_code=201)
def create_water(payload: WaterCreate, current_user: CurrentUser, db: DbDep) -> WaterOut:
    row = WaterRecord(
        user_id=current_user.id,
        ml=payload.ml,
        local_date=_local_date(payload.local_date, current_user.timezone),
        recorded_at=datetime.now(timezone.utc),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return WaterOut(
        id=row.id,
        ml=row.ml,
        local_date=row.local_date,
        recorded_at=_iso(row.recorded_at),
    )


@router.delete("/api/water/{record_id}")
def delete_water(record_id: int, current_user: CurrentUser, db: DbDep) -> dict[str, bool]:
    row = (
        db.query(WaterRecord)
        .filter(WaterRecord.id == record_id, WaterRecord.user_id == current_user.id)
        .first()
    )
    if row is None:
        raise not_found()
    db.delete(row)
    db.commit()
    return {"ok": True}


def _streak_days(rows: list[Checkin], today: date) -> int:
    dates = {row.local_date for row in rows}
    cursor = today
    if cursor not in dates:
        cursor -= timedelta(days=1)
    streak = 0
    while cursor in dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


@router.post("/api/checkins", response_model=CheckinOut)
def checkin(current_user: CurrentUser, db: DbDep) -> CheckinOut:
    today = _local_date(None, current_user.timezone)
    row = (
        db.query(Checkin)
        .filter(Checkin.user_id == current_user.id, Checkin.local_date == today)
        .first()
    )
    if row is None:
        row = Checkin(user_id=current_user.id, local_date=today)
        db.add(row)
        db.commit()
        db.refresh(row)
    return CheckinOut(id=row.id, local_date=row.local_date)


@router.get("/api/checkins", response_model=list[CheckinOut])
def list_checkins(
    current_user: CurrentUser,
    db: DbDep,
    month: str = Query(..., pattern=r"^\d{4}-\d{2}$"),
) -> list[CheckinOut]:
    year, mon = (int(part) for part in month.split("-"))
    start = date(year, mon, 1)
    end = date(year + (mon == 12), (mon % 12) + 1, 1)
    rows = (
        db.query(Checkin)
        .filter(
            Checkin.user_id == current_user.id,
            Checkin.local_date >= start,
            Checkin.local_date < end,
        )
        .order_by(Checkin.local_date.asc())
        .all()
    )
    return [CheckinOut(id=row.id, local_date=row.local_date) for row in rows]


@router.get("/api/today", response_model=TodayOverview)
def today_overview(current_user: CurrentUser, db: DbDep) -> TodayOverview:
    today = _local_date(None, current_user.timezone)
    weight = (
        db.query(WeightRecord)
        .filter(WeightRecord.user_id == current_user.id)
        .order_by(WeightRecord.recorded_at.desc(), WeightRecord.id.desc())
        .first()
    )
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    goal = (
        db.query(Goal)
        .filter(Goal.user_id == current_user.id, Goal.status == "active")
        .first()
    )

    target_intake: float | None = None
    if weight and profile and profile.height_cm and profile.birth_year and profile.gender:
        from app.services.energy import calculate_age

        result = calculate_energy(
            weight_kg=weight.weight_kg,
            height_cm=profile.height_cm,
            age=calculate_age(profile.birth_year) or 30,
            gender=profile.gender,
            activity_level=profile.activity_level,
        )
        target_intake = result.target_intake

    meals_kcal = sum(
        row.calories
        for row in db.query(MealRecord)
        .filter(MealRecord.user_id == current_user.id, MealRecord.local_date == today)
        .all()
    )
    exercise_kcal = sum(
        row.calories
        for row in db.query(ExerciseRecord)
        .filter(ExerciseRecord.user_id == current_user.id, ExerciseRecord.local_date == today)
        .all()
    )
    water_ml = sum(
        row.ml
        for row in db.query(WaterRecord)
        .filter(WaterRecord.user_id == current_user.id, WaterRecord.local_date == today)
        .all()
    )
    checkins = (
        db.query(Checkin)
        .filter(Checkin.user_id == current_user.id)
        .order_by(Checkin.local_date.asc())
        .all()
    )

    return TodayOverview(
        local_date=today,
        current_weight_kg=weight.weight_kg if weight else None,
        target_weight_kg=goal.target_weight_kg if goal else None,
        target_intake_kcal=target_intake,
        meals_kcal=round(meals_kcal, 1),
        exercise_kcal=round(exercise_kcal, 1),
        water_ml=water_ml,
        checked_in=any(row.local_date == today for row in checkins),
        streak_days=_streak_days(checkins, today),
    )
