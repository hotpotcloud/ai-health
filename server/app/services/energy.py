"""Energy model and numeric safety baselines.

Baselines are initial engineering values from docs/03-AI能力设计.md section 6.3.
They must be reviewed by a nutrition/medical professional before release.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta

ACTIVITY_FACTORS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "high": 1.725,
}

FLOOR_KCAL = {"male": 1500.0, "female": 1200.0}
DEFAULT_FLOOR_KCAL = 1200.0
MAX_DEFICIT_KCAL = 750.0
MAX_PACE_KG_PER_WEEK = 1.0
MIN_BMI = 18.5
MIN_AGE = 18


@dataclass(frozen=True)
class EnergyResult:
    bmr: float
    tdee: float
    target_intake: float
    deficit: float
    calorie_floor: float


def calculate_age(birth_year: int | None, today: date | None = None) -> int | None:
    if birth_year is None:
        return None
    reference = today or date.today()
    return reference.year - birth_year


def calculate_bmi(weight_kg: float | None, height_cm: float | None) -> float | None:
    if not weight_kg or not height_cm:
        return None
    height_m = height_cm / 100
    return round(weight_kg / (height_m * height_m), 1)


def calculate_bmr(
    weight_kg: float,
    height_cm: float,
    age: int,
    gender: str | None,
) -> float:
    sex_term = 5 if gender == "male" else -161
    return 10 * weight_kg + 6.25 * height_cm - 5 * age + sex_term


def calculate_energy(
    *,
    weight_kg: float,
    height_cm: float,
    age: int,
    gender: str | None,
    activity_level: str | None,
    requested_deficit: float | None = None,
) -> EnergyResult:
    bmr = calculate_bmr(weight_kg, height_cm, age, gender)
    factor = ACTIVITY_FACTORS.get(activity_level or "sedentary", 1.2)
    tdee = bmr * factor
    floor = FLOOR_KCAL.get(gender or "", DEFAULT_FLOOR_KCAL)

    deficit = min(requested_deficit or MAX_DEFICIT_KCAL, MAX_DEFICIT_KCAL)
    deficit = max(0.0, deficit)
    target = max(tdee - deficit, floor)
    # Recompute actual deficit after applying the floor.
    actual_deficit = max(0.0, tdee - target)
    return EnergyResult(
        bmr=round(bmr, 1),
        tdee=round(tdee, 1),
        target_intake=round(target, 1),
        deficit=round(actual_deficit, 1),
        calorie_floor=floor,
    )


def validate_goal_deadline(
    *,
    current_weight: float,
    target_weight: float,
    deadline: date | None,
    today: date | None = None,
) -> tuple[date | None, str | None]:
    """Return (suggested_deadline, warning); adjusts deadlines that exceed pace limit."""
    if deadline is None or target_weight >= current_weight:
        return deadline, None
    reference = today or date.today()
    days = (deadline - reference).days
    if days <= 0:
        return deadline, "目标期限必须晚于今天"

    required_pace = (current_weight - target_weight) / (days / 7)
    if required_pace <= MAX_PACE_KG_PER_WEEK:
        return deadline, None

    needed_days = (current_weight - target_weight) / MAX_PACE_KG_PER_WEEK * 7
    suggested = reference + timedelta(days=int(needed_days) + 1)
    return suggested, f"目标速度超过 {MAX_PACE_KG_PER_WEEK} kg/周，期限已自动延长"
