# ai-health

一个以对话式 AI 教练为核心的健康减重小程序。

## 状态

开发中。`docs/` 为设计契约，M1（骨架 + 登录 + 引导）与 M2（记录闭环 + 今日概览）前后端已实现并联调通过。

## 文档索引

| 文档 | 内容 |
| --- | --- |
| [00-产品定位](docs/00-产品定位.md) | 定位、用户、价值主张、功能边界、指标、分期 |
| [01-总体设计](docs/01-总体设计.md) | 系统全景、模块、用户旅程、端到端流程、设计决策 |
| [02-技术架构](docs/02-技术架构.md) | 技术栈、仓库结构、前后端分层、数据模型、构建注意事项、分包 |
| [03-AI能力设计](docs/03-AI能力设计.md) | 单 Agent + Skill、建议确认制、安全护栏、数值基线、Key 策略 |
| [04-页面设计](docs/04-页面设计.md) | TabBar、页面清单、关键页面、Onboarding、设计规范 |
| [05-任务拆分](docs/05-任务拆分.md) | 里程碑、任务清单、工作量估算、依赖与并行、风险 |
| [06-验收标准](docs/06-验收标准.md) | 按里程碑分级的验收清单与发布门槛 |
| [07-合规与风险](docs/07-合规与风险.md) | 深度合成资质、隐私、敏感数据、AI 合规、风险登记 |
| [08-API契约](docs/08-API契约.md) | 端点级接口契约基准（v1.0 已冻结） |
| [09-技术验证结论](docs/09-技术验证结论.md) | T00S 前端技术验证结果 |
| [10-数据库迁移记录](docs/10-数据库迁移记录.md) | Alembic revision 台账、迁移操作规范与回滚 |

## 目录规划

```
ai-health/
├── docs/      # 设计文档
├── client/    # 小程序前端（React 19 + Taro + Vite）
└── server/    # 后端服务（FastAPI + SQLAlchemy）
```

## 开发环境要求（前端）

- **Node**：`^22.18.0` 或 `>=24.11.0`（由 vite-plugin-taro 要求）。
- Node 22 缺少 `RegExp.escape`，构建与开发脚本已通过 `cross-env` 注入 polyfill（`client/scripts/node-polyfill.cjs`），无需手工设置环境变量。
- 详细说明见《02-技术架构》3.3 节。

## 本地联调

1. 后端（终端 1）：
   ```bash
   cd server
   .venv/Scripts/python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
   开发登录需设置环境变量 `WECHAT_DEV_LOGIN_ENABLED=true`，此时前端以固定 `dev_openid` 登录（默认 `dev-user-001`），无需真实微信 code。
2. 前端（终端 2）：`cd client && npm run dev:wx`，或在微信开发者工具中打开 `client/dist/wx` 目录（需先 `npm run build:wx`）。
3. API 地址默认 `http://127.0.0.1:8000`，可通过 `VITE_API_BASE_URL` 覆盖。开发者工具需关闭域名校验（`urlCheck: false` 已固化在产物配置中）。
4. 数据库为 SQLite 文件 `server/ai-health.db`，可执行 `alembic upgrade head` 初始化；用 DBX 以 SQLite 连接该文件即可查看写入数据。
5. 数据库 schema 变更须走 Alembic 并在《10-数据库迁移记录》登记，禁止手工改库；常用命令见该文档第 5 节。

## 回归命令

```bash
cd server && .venv/Scripts/python.exe -m pytest -q
cd server && .venv/Scripts/python.exe -m alembic check   # 模型与迁移脚本无漂移
cd client && npm run typecheck && npm run build:wx
```

## 评审说明

各文档末尾列有"评审结论与待确认项"。契约 v1.0 已冻结，后续变更须走评审并升版本。
