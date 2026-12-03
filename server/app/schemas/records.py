"""Schemas for daily records and today overview."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, Field


class WeightCreate(BaseModel):
    weight_kg: float = Field(gt=0, le=500)
    local_date: date | None = None


class WeightOut(BaseModel):
    id: int
    weight_kg: float
    local_date: date
    recorded_at: str


class MealItemIn(BaseModel):
    name: str = Field(min_length=1, max_length=64)
    amount: float | None = None
    unit: str | None = None
    calories: float | None = None


class MealCreate(BaseModel):
    items: list[MealItemIn] = Field(default_factory=list)
    calories: float = Field(ge=0, le=20000)
    macros: dict[str, float] | None = None
    local_date: date | None = None


class MealOut(BaseModel):
    id: int
    items: list[dict]
    calories: float
    macros: dict
    source: str
    local_date: date
    recorded_at: str


class ExerciseCreate(BaseModel):
    type: str = Field(min_length=1, max_length=64)
    duration_min: int = Field(ge=1, le=1440)
    calories: float = Field(ge=0, le=20000)
    local_date: date | None = None


class ExerciseOut(BaseModel):
    id: int
    type: str
    duration_min: int
    calories: float
    local_date: date
    recorded_at: str


class WaterCreate(BaseModel):
    ml: int = Field(ge=1, le=5000)
    local_date: date | None = None


class WaterOut(BaseModel):
    id: int
    ml: int
    local_date: date
    recorded_at: str


class CheckinOut(BaseModel):
    id: int
    local_date: date


class CheckinQuery(BaseModel):
    month: str  # YYYY-MM


class TodayOverview(BaseModel):
    local_date: date
    current_weight_kg: float | None
    target_weight_kg: float | None
    target_intake_kcal: float | None
    meals_kcal: float
    exercise_kcal: float
    water_ml: int
    checked_in: bool
    streak_days: int
