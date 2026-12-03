"""API routes package."""

from fastapi import APIRouter

from app.api import auth, consent, goal, health, profile

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(profile.router)
api_router.include_router(goal.router)
api_router.include_router(consent.router)

__all__ = ["api_router"]
