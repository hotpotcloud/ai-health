"""SQLAlchemy model registry (import all models so metadata is complete)."""

from app.db.base import Base
from app.models.ai import (
    Achievement,
    AiCallLog,
    AiMessage,
    AiSession,
    ExerciseType,
    FoodItem,
    Plan,
    Suggestion,
    UserSetting,
    WeeklyReport,
)
from app.models.records import (
    Checkin,
    ExerciseRecord,
    MealRecord,
    PendingEstimate,
    WaterRecord,
    WeightRecord,
)
from app.models.user import Consent, Goal, Profile, User

__all__ = [
    "Base",
    "User",
    "Profile",
    "Goal",
    "Consent",
    "WeightRecord",
    "MealRecord",
    "ExerciseRecord",
    "WaterRecord",
    "Checkin",
    "PendingEstimate",
    "Plan",
    "WeeklyReport",
    "Suggestion",
    "AiSession",
    "AiMessage",
    "AiCallLog",
    "Achievement",
    "UserSetting",
    "FoodItem",
    "ExerciseType",
]
