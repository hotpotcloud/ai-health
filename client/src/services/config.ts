/** 联调环境配置。生产环境须由 Vite 环境变量覆盖为 HTTPS 域名。 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

/** 开发联调用的固定 openid；后端需开启 WECHAT_DEV_LOGIN_ENABLED。 */
export const DEV_OPENID = import.meta.env.VITE_DEV_OPENID || 'dev-user-001'

export const TOKEN_KEY = 'ai-health-token'
export const POLICY_VERSION = 'v1'
