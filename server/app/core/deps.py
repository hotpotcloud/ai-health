"""FastAPI dependency providers."""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends, Header, Request
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import forbidden, unauthorized
from app.core.security import decode_access_token
from app.db.base import get_db
from app.models import User

SettingsDep = Annotated[Settings, Depends(get_settings)]
DbDep = Annotated[Session, Depends(get_db)]


def get_current_user(
    request: Request,
    db: DbDep,
    settings: SettingsDep,
    authorization: Annotated[str | None, Header()] = None,
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise unauthorized()
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(settings, token)
    subject = payload.get("sub")
    if not subject or not subject.isdigit():
        raise unauthorized()
    user = db.get(User, int(subject))
    if user is None or user.status != "active":
        raise unauthorized()
    request.state.user_id = user.id
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def ensure_owner(resource_user_id: int, current_user: User) -> None:
    if resource_user_id != current_user.id:
        raise forbidden()
