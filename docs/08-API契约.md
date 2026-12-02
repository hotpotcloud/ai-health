# ai-health API 契约

> 文档状态：评审稿 · 版本 v0.1（待 M0 冻结） · 依赖《01》《02》《03》《04》
> 说明：本文为前后端并行开发的冻结基准。冻结后变更须走评审并同步版本号。

## 1. 通用约定

- 协议：HTTPS，JSON 请求/响应，UTF-8。
- 前缀：所有业务接口以 `/api` 开头。
- 时间：ISO 8601，服务端统一 UTC 存储，响应带时区偏移。
- 鉴权：除登录与健康检查外，均需 `Authorization: Bearer <JWT>`；缺失/失效返回 401。
- 归属：所有用户数据接口强制校验 `user_id` 归属，越权返回 403。
- 幂等：写接口支持 `Idempotency-Key` 请求头，重复提交不重复生效（尤其 AI 估算确认、建议采纳）。
- 分页：列表统一 `page` / `page_size`，响应含 `total`。
- 错误体：`{ "code": "STRING_CODE", "message": "人类可读", "details": {} }`。

## 2. 认证与用户

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/auth/wx-login` | code 换 openid_hash，签发 JWT | 否 |
| GET | `/api/auth/me` | 当前用户基础信息 | 是 |
| GET | `/api/profile` | 获取画像 | 是 |
| PUT | `/api/profile` | 更新画像（触发能量基准重算） | 是 |
| GET | `/api/health` | 健康检查（含版本号） | 否 |

## 3. 目标

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/goal` | 当前目标 | 是 |
| PUT | `/api/goal` | 设定/修改目标（返回是否需重算方案） | 是 |

## 4. 记录

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/weights` | 新增体重 | 是 |
| GET | `/api/weights` | 查询（`from`/`to`） | 是 |
| DELETE | `/api/weights/{id}` | 删除体重 | 是 |
| GET | `/api/weights/trend` | 体重趋势聚合 | 是 |
| POST | `/api/meals` | 手动新增饮食 | 是 |
| GET | `/api/meals` | 按日期查询饮食（`date`） | 是 |
| DELETE | `/api/meals/{id}` | 删除饮食 | 是 |
| POST | `/api/exercises` | 新增运动 | 是 |
| GET | `/api/exercises` | 按日期查询运动 | 是 |
| DELETE | `/api/exercises/{id}` | 删除运动 | 是 |
| POST | `/api/water` | 新增饮水 | 是 |
| GET | `/api/water` | 按日期查询饮水 | 是 |
| POST | `/api/checkins` | 当日打卡 | 是 |
| GET | `/api/checkins` | 按月查询打卡（`month`） | 是 |
| GET | `/api/achievements` | 成就列表与解锁状态 | 是 |

## 5. AI 估算与建议

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/meals/estimate` | 上传图片/文本，返回估算（**不落库**，返回建议态） | 是 |
| POST | `/api/meals/estimate/confirm` | 确认估算结果入账（幂等） | 是 |
| GET | `/api/suggestions` | 待确认建议队列（`status`） | 是 |
| POST | `/api/suggestions/{id}/accept` | 采纳建议并执行 | 是 |
| POST | `/api/suggestions/{id}/modify` | 修改后采纳 | 是 |
| POST | `/api/suggestions/{id}/ignore` | 忽略建议 | 是 |

## 6. 方案

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/plans/active` | 当前生效方案 | 是 |
| POST | `/api/plans/generate` | 生成方案草案（draft，需确认） | 是 |
| POST | `/api/plans/{id}/confirm` | 确认草案并生效 | 是 |
| PUT | `/api/plans/{id}` | 手动调整方案 | 是 |

## 7. 报告

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/reports/overview` | 趋势总览（体重/热量/打卡） | 是 |
| GET | `/api/reports/weekly` | 周报（`week`；支持 `refresh=1` 手动刷新） | 是 |
| GET | `/api/reports/plateau` | 平台期分析 | 是 |

## 8. 教练对话

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/coach/messages` | 发送消息，返回回答 + 可选建议卡片 | 是 |
| GET | `/api/coach/sessions/{id}` | 会话历史（分页） | 是 |

## 9. 设置

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/settings` | 通知、偏好等设置 | 是 |
| PUT | `/api/settings` | 更新设置 | 是 |
| GET | `/api/settings/quota` | 演示 Key 配额与使用情况 | 是 |
| PUT | `/api/settings/key` | 设置自带 Key（**V1 起**，加密存储，不回传） | 是 |

## 10. 契约冻结与校验

- M0 冻结本契约；实现阶段以本文件为准，路由注册需与本文逐条核对（见《06》第 6 节）。
- 新增/变更接口：先改本文并升版本，再改代码，避免前后端漂移。
- 建议在 CI 中比对"本文声明的路径集合"与"FastAPI 实际注册路由集合"，不一致即失败。

## 11. 评审结论与待确认项

**仍待确认**
- [ ] 列表是否统一分页、默认页大小
- [ ] 周报 `refresh` 用查询参数还是独立接口
- [ ] 错误码字典的完整清单由谁维护
- [ ] 是否提供 OpenAPI 自动导出替代手写契约
