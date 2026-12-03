"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings. Never commit real secrets to the repository."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "ai-health"
    debug: bool = False

    # Database
    database_url: str = "sqlite:///./ai-health.db"

    # Auth
    # Development placeholder only; override with JWT_SECRET in every deployed
    # environment. Kept >= 32 bytes so HS256 does not emit a short-key warning.
    jwt_secret: str = Field(default="dev-only-secret-change-me-please-replace-32b")
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7

    # WeChat login
    wechat_app_id: str = Field(default="")
    wechat_app_secret: str = Field(default="")
    wechat_login_url: str = "https://api.weixin.qq.com/sns/jscode2session"
    # When true, allow a dev-only openid field in the login payload.
    wechat_dev_login_enabled: bool = False

    # Encryption key for openid_enc and other sensitive fields (Fernet key).
    # Generate with: python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
    field_encryption_key: str = Field(default="")

    # AI platform key (never returned by any API)
    platform_llm_key: str = Field(default="")
    platform_llm_base_url: str = Field(default="")

    # Object storage placeholders
    object_storage_bucket: str = Field(default="")
    object_storage_region: str = Field(default="")

    # CORS
    cors_origins: list[str] = Field(default_factory=lambda: ["*"])

    @property
    def project_root(self) -> Path:
        return Path(__file__).resolve().parents[2]


@lru_cache
def get_settings() -> Settings:
    return Settings()


def get_env(name: str, default: str | None = None) -> str | None:
    return os.getenv(name, default)
