"""Profile and consent schemas."""

from __future__ import annotations

from pydantic import BaseModel, Field


class ProfileCreate(BaseModel):
    gender: str | None = Field(default=None, pattern="^(male|female|other)?$")
    birth_year: int | None = Field(default=None, ge=1900, le=2100)
    height_cm: float | None = Field(default=None, ge=50, le=250)
    activity_level: str | None = Field(
        default=None, pattern="^(sedentary|light|moderate|high)?$"
    )


class ProfileResponse(BaseModel):
    gender: str | None
    birth_year: int | None
    height_cm: float | None
    activity_level: str | None
    current_weight_kg: float | None
    bmi: float | None
    age: int | None


class ConsentCreate(BaseModel):
    type: str = Field(min_length=1, max_length=32)
    policy_version: str = Field(min_length=1, max_length=32)
