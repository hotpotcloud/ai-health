"""Authentication request/response schemas."""

from __future__ import annotations

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    code: str = Field(min_length=1, description="WeChat login code")
    nickname: str | None = None
    # Dev-only openid bypass, enabled by WECHAT_DEV_LOGIN_ENABLED.
    dev_openid: str | None = None


class LoginResponse(BaseModel):
    token: str
    token_type: str = "bearer"
    expires_in: int
    is_new_user: bool


class MeResponse(BaseModel):
    id: int
    nickname: str | None
    timezone: str
    status: str
