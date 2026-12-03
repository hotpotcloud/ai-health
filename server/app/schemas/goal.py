"""Goal schemas."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, Field


class GoalCreate(BaseModel):
    target_weight_kg: float = Field(gt=0, le=500)
    deadline: date | None = None
    pace_kg_per_week: float | None = Field(default=None, gt=0, le=2)


class GoalResponse(BaseModel):
    id: int
    target_weight_kg: float
    deadline: date | None
    pace_kg_per_week: float | None
    status: str
    suggested_deadline: date | None = None
    warning: str | None = None
