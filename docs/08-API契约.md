# ai-health API 契约

> 文档状态：**已冻结** · 版本 v1.0（M0 冻结，变更须走评审并升版本） · 依赖《01》~《04》《07》
> 说明：本文为前后端并行开发的冻结基准。冻结后变更须走评审并同步版本号。标注 (V1) 的接口在 V0 不实现，但路径在此预留。

## 1. 通用约定

- 协议：HTTPS，JSON 请求/响应，UTF-8；图片上传使用 `multipart/form-data`。
- 前缀：所有业务接口以 `/api` 开头。
- 时间：服务端统一以 UTC 存储 `recorded_at`；按日聚合使用 `local_date`（用户所在时区的自然日），两者由服务端根据用户时区推导。
- 鉴权：除登录与健康检查外，均需 `Authorization: Bearer <JWT>`；缺失或失效返回 401。
- 归属：所有用户数据接口强制校验归属，越权返回 403。
- 幂等：写接口支持 `Idempotency-Key` 请求头，重复提交不重复生效（AI 估算确认、建议采纳、打卡必须支持）。
- 分页：会话历史等长列表统一 `page`（默认 1）/ `page_size`（默认 **20**，上限 100），响应含 `total`；按日查询的记录列表不分页。
- 错误体：`{ "code": "STRING_CODE", "message": "人类可读", "details": {} }`。错误码字典见第 12 节。
- 建议动作类型为有限枚举：`add_meal`（补记饮食）、`adjust_plan`（调整方案）、`update_goal`（修改目标）。不在枚举内的动作一律拒绝。

## 2. 认证、用户与同意

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/auth/wx-login` | code 换用户，签发 JWT | 否 |
| GET | `/api/auth/me` | 当前用户基础信息与状态 | 是 |
| DELETE | `/api/auth/account` | 账号注销；二次确认由前端保证 | 是 |
| GET | `/api/profile` | 获取画像 | 是 |
| PUT | `/api/profile` | 更新画像（触发能量基准重算） | 是 |
| POST | `/api/consents` | 记录一次同意（类型、政策版本） | 是 |
| GET | `/api/consents` | 查询同意记录 | 是 |
| GET | `/api/health` | 健康检查（含版本号） | 否 |

## 3. 目标

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/goal` | 当前目标 | 是 |
| PUT | `/api/goal` | 设定或修改目标；服务端校验减重速度，超限时返回调整后的期限并提示 | 是 |

## 4. 今日与记录

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/today` | 今日概览：当前体重、距目标、目标摄入、今日摄入/消耗/饮水、是否打卡 | 是 |
| POST | `/api/weights` | 新增体重 | 是 |
| GET | `/api/weights` | 查询（`from`/`to`） | 是 |
| DELETE | `/api/weights/{id}` | 删除体重 | 是 |
| POST | `/api/meals` | 手动新增饮食 | 是 |
| GET | `/api/meals` | 按日期查询饮食（`date`） | 是 |
| PUT | `/api/meals/{id}` | 编辑饮食 | 是 |
| DELETE | `/api/meals/{id}` | 删除饮食 | 是 |
| POST | `/api/exercises` | 新增运动 | 是 |
| GET | `/api/exercises` | 按日期查询运动 | 是 |
| PUT | `/api/exercises/{id}` | 编辑运动 | 是 |
| DELETE | `/api/exercises/{id}` | 删除运动 | 是 |
| POST | `/api/water` | 新增饮水 | 是 |
| GET | `/api/water` | 按日期查询饮水 | 是 |
| DELETE | `/api/water/{id}` | 撤销一条饮水 | 是 |
| POST | `/api/checkins` | 当日打卡（幂等） | 是 |
| GET | `/api/checkins` | 按月查询打卡与连续天数（`month`） | 是 |
| GET | `/api/achievements` | 成就列表与解锁状态 (V1) | 是 |

## 5. AI 估算与建议

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/meals/estimate` | 上传图片或文本，返回估算结果；**不落饮食记录**，结果写入暂存区并返回 `estimate_id`，24h 过期 | 是 |
| POST | `/api/meals/estimate/confirm` | 按 `estimate_id` 确认入账，可携带用户修正后的清单（幂等） | 是 |
| GET | `/api/suggestions` | 建议队列（`status`，默认 `pending`） | 是 |
| POST | `/api/suggestions/{id}/accept` | 采纳建议并执行对应动作 | 是 |
| POST | `/api/suggestions/{id}/modify` | 修改后采纳 | 是 |
| POST | `/api/suggestions/{id}/ignore` | 忽略建议 | 是 |

## 6. 方案 (V1)

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/plans/active` | 当前生效方案 | 是 |
| GET | `/api/plans` | 查询方案列表（`status`，含草案） | 是 |
| POST | `/api/plans/generate` | 生成方案草案（需确认） | 是 |
| POST | `/api/plans/{id}/confirm` | 确认草案并生效，旧方案置 `superseded` | 是 |
| PUT | `/api/plans/{id}` | 手动调整方案 | 是 |

## 7. 报告

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/reports/overview` | 趋势总览（体重/热量/打卡） | 是 |
| GET | `/api/reports/weekly` | 周报（`week`；`refresh=1` 重新生成 AI 解读）(V1) | 是 |

## 8. 教练对话

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/coach/messages` | 发送消息，返回回答 + 可选建议卡片；非流式，服务端超时 30 秒 | 是 |
| GET | `/api/coach/sessions/{id}` | 会话历史（分页） | 是 |

## 9. 设置

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/settings` | 通知与偏好 | 是 |
| PUT | `/api/settings` | 更新设置 | 是 |
| GET | `/api/settings/quota` | 平台 Key 当日配额与使用情况 | 是 |

## 10. 埋点

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/events` | 批量上报埋点事件 | 是 |

## 11. 契约冻结与校验

- 本契约于 M0 冻结（v1.0），共 47 个接口；实现阶段以本文件为准，路由注册需与本文逐条核对（见《06》第 6 节）。
- 新增或变更接口：先改本文并升版本，再改代码，避免前后端漂移。
- CI 中比对"本文声明的路径集合"与"FastAPI 实际注册路由集合"，不一致即失败；标注 (V1) 的接口按里程碑分批纳入比对。

## 12. 错误码字典与冻结记录

### 12.1 错误码字典（基础集）

| Code | HTTP | 含义 |
| --- | --- | --- |
| `UNAUTHORIZED` | 401 | 未登录或 JWT 失效 |
| `FORBIDDEN` | 403 | 越权访问他人数据 |
| `NOT_FOUND` | 404 | 资源不存在 |
| `VALIDATION_ERROR` | 422 | 参数校验失败（Pydantic） |
| `CONFLICT` | 409 | 重复操作或状态冲突 |
| `RATE_LIMITED` | 429 | 配额或频率限制 |
| `INTERNAL_ERROR` | 500 | 服务内部错误 |
| `AI_UNAVAILABLE` | 503 | 模型不可用，已切兜底 |

业务规则类错误（年龄门槛、BMI 过低、安全阈值超限等）统一用 `VALIDATION_ERROR` + `details.reason` 表达，不另设错误码；`details.reason` 取值：`UNDERAGE` / `LOW_BMI` / `PACE_TOO_FAST` / `CALORIE_FLOOR` / `MEDICAL_BOUNDARY`。

### 12.2 冻结记录

- 冻结版本：v1.0，冻结日期：2026-12-03。
- 已确认的决策：
  - [x] 会话历史默认每页 20 条，上限 100。
  - [x] 错误码字典采用上述基础集。
  - [x] 补齐今日概览、账号注销、同意记录、记录编辑、方案列表接口。
  - [x] 移除自带 Key 接口，只保留配额查询。
  - [x] 建议动作类型为有限枚举。
- 冻结后变更：须走评审并在本节追加变更记录（版本号、日期、变更内容、原因）。
