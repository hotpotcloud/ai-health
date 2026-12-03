"""Unit tests for energy model and numeric safety baselines."""

from datetime import date

from app.services.energy import (
    MAX_DEFICIT_KCAL,
    calculate_age,
    calculate_bmi,
    calculate_energy,
    validate_goal_deadline,
)


def test_calculate_age() -> None:
    assert calculate_age(1990, date(2026, 12, 3)) == 36
    assert calculate_age(None) is None


def test_calculate_bmi() -> None:
    assert calculate_bmi(70, 175) == 22.9
    assert calculate_bmi(None, 175) is None


def test_mifflin_st_jeor_male() -> None:
    # 10*70 + 6.25*175 - 5*30 + 5 = 1648.75
    # 1648.75 * 1.2 = 1978.5; 1978.5 - 500 = 1478.5, but the male calorie
    # floor is 1500, so target_intake is clamped and the actual deficit shrinks.
    result = calculate_energy(
        weight_kg=70,
        height_cm=175,
        age=30,
        gender="male",
        activity_level="sedentary",
        requested_deficit=500,
    )
    assert result.bmr == 1648.8
    assert result.tdee == 1978.5
    assert result.calorie_floor == 1500.0
    assert result.target_intake == 1500.0
    assert result.deficit == 478.5


def test_calorie_floor_is_respected() -> None:
    result = calculate_energy(
        weight_kg=50,
        height_cm=160,
        age=30,
        gender="female",
        activity_level="sedentary",
        requested_deficit=5000,
    )
    assert result.target_intake >= 1200.0
    assert result.deficit <= MAX_DEFICIT_KCAL or result.target_intake == 1200.0


def test_goal_deadline_extended_for_fast_pace() -> None:
    suggested, warning = validate_goal_deadline(
        current_weight=80,
        target_weight=70,
        deadline=date(2026, 12, 17),  # 14 days => 5 kg/week
        today=date(2026, 12, 3),
    )
    assert warning is not None
    assert suggested is not None
    assert suggested > date(2026, 12, 17)


def test_goal_deadline_ok_for_safe_pace() -> None:
    suggested, warning = validate_goal_deadline(
        current_weight=80,
        target_weight=79,
        deadline=date(2026, 12, 17),
        today=date(2026, 12, 3),
    )
    assert warning is None
    assert suggested == date(2026, 12, 17)
