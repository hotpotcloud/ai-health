"""Pydantic schemas package."""

from app.schemas.auth import LoginRequest, LoginResponse, MeResponse
from app.schemas.goal import GoalCreate, GoalResponse
from app.schemas.profile import ConsentCreate, ProfileCreate, ProfileResponse

__all__ = [
    "LoginRequest",
    "LoginResponse",
    "MeResponse",
    "ProfileCreate",
    "ProfileResponse",
    "ConsentCreate",
    "GoalCreate",
    "GoalResponse",
]
