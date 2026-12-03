"""WeChat login and JWT endpoints."""

from __future__ import annotations

import httpx
from fastapi import APIRouter
from pydantic import ValidationError

from app.core.config import Settings
from app.core.deps import DbDep, SettingsDep
from app.core.errors import ApiError, unauthorized
from app.core.security import FieldCipher, create_access_token, hash_openid
from app.models import User
from app.schemas.auth import LoginRequest, LoginResponse, MeResponse
from app.core.deps import CurrentUser

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _resolve_openid(settings: Settings, payload: LoginRequest) -> str:
    if settings.wechat_dev_login_enabled and payload.dev_openid:
        return payload.dev_openid
    if not settings.wechat_app_id or not settings.wechat_app_secret:
        raise ApiError(503, "AI_UNAVAILABLE", "微信登录未配置")
    params = {
        "appid": settings.wechat_app_id,
        "secret": settings.wechat_app_secret,
        "js_code": payload.code,
        "grant_type": "authorization_code",
    }
    try:
        response = httpx.get(settings.wechat_login_url, params=params, timeout=10)
        data = response.json()
    except (httpx.HTTPError, ValidationError) as exc:
        raise ApiError(503, "AI_UNAVAILABLE", "微信登录服务不可用") from exc
    openid = data.get("openid")
    if not openid:
        raise unauthorized("微信登录失败")
    return str(openid)


@router.post("/wx-login", response_model=LoginResponse)
def wx_login(payload: LoginRequest, db: DbDep, settings: SettingsDep) -> LoginResponse:
    openid = _resolve_openid(settings, payload)
    hashed = hash_openid(openid)
    user = db.query(User).filter(User.openid_hash == hashed).first()
    is_new = user is None
    if user is None:
        cipher = FieldCipher(settings.field_encryption_key)
        user = User(
            openid_hash=hashed,
            openid_enc=cipher.encrypt(openid),
            nickname=payload.nickname,
            timezone="Asia/Shanghai",
            status="active",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    token = create_access_token(settings, str(user.id))
    return LoginResponse(
        token=token,
        expires_in=settings.jwt_expire_minutes * 60,
        is_new_user=is_new,
    )


@router.get("/me", response_model=MeResponse)
def me(current_user: CurrentUser) -> MeResponse:
    return MeResponse(
        id=current_user.id,
        nickname=current_user.nickname,
        timezone=current_user.timezone,
        status=current_user.status,
    )


@router.delete("/account")
def delete_account(current_user: CurrentUser, db: DbDep) -> dict[str, bool]:
    from app.models.base import utcnow

    current_user.status = "deleted"
    current_user.deleted_at = utcnow()
    db.commit()
    return {"ok": True}
