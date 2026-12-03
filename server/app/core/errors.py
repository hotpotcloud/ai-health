"""Structured error codes aligned with docs/08-API契约.md section 12."""

from __future__ import annotations

from typing import Any

from fastapi import Request
from fastapi.responses import JSONResponse


class ApiError(Exception):
    def __init__(
        self,
        status_code: int,
        code: str,
        message: str,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message
        self.details = details or {}


def not_found(message: str = "资源不存在") -> ApiError:
    return ApiError(404, "NOT_FOUND", message)


def unauthorized(message: str = "未登录或登录已失效") -> ApiError:
    return ApiError(401, "UNAUTHORIZED", message)


def forbidden(message: str = "无权访问该资源") -> ApiError:
    return ApiError(403, "FORBIDDEN", message)


def validation(reason: str, message: str, details: dict[str, Any] | None = None) -> ApiError:
    payload = {"reason": reason}
    if details:
        payload.update(details)
    return ApiError(422, "VALIDATION_ERROR", message, payload)


async def api_error_handler(_: Request, exc: ApiError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.code, "message": exc.message, "details": exc.details},
    )
