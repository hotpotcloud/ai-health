"""JWT helpers and field-level encryption."""

from __future__ import annotations

import hashlib
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from cryptography.fernet import Fernet, InvalidToken

from app.core.config import Settings
from app.core.errors import unauthorized


def hash_openid(openid: str) -> str:
    return hashlib.sha256(openid.encode("utf-8")).hexdigest()


class FieldCipher:
    """Encrypt sensitive fields at rest. Key is provided via env."""

    def __init__(self, key: str) -> None:
        if not key:
            # Valid ephemeral key for local development only.
            key = Fernet.generate_key().decode()
        self._fernet = Fernet(key.encode())

    def encrypt(self, value: str) -> str:
        return self._fernet.encrypt(value.encode()).decode()

    def decrypt(self, token: str) -> str | None:
        try:
            return self._fernet.decrypt(token.encode()).decode()
        except InvalidToken:
            return None


def create_access_token(settings: Settings, subject: str, **extra: Any) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "iat": now,
        "exp": now + timedelta(minutes=settings.jwt_expire_minutes),
        **extra,
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(settings: Settings, token: str) -> dict[str, Any]:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except jwt.PyJWTError as exc:
        raise unauthorized() from exc
