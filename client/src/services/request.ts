import Taro from 'virtual:taro/api'
import { API_BASE_URL, TOKEN_KEY } from './config'

export type ApiErrorBody = {
  code: string
  message: string
  details?: Record<string, unknown>
}

export class ApiError extends Error {
  code: string
  status: number
  details?: Record<string, unknown>

  constructor(status: number, body: ApiErrorBody) {
    super(body.message || '请求失败')
    this.code = body.code || 'INTERNAL_ERROR'
    this.status = status
    this.details = body.details
  }
}

export function getToken(): string {
  return String(Taro.getStorageSync(TOKEN_KEY) || '')
}

export function setToken(token: string): void {
  Taro.setStorageSync(TOKEN_KEY, token)
}

export function clearToken(): void {
  Taro.removeStorageSync(TOKEN_KEY)
}

type RequestOptions = {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: unknown
  auth?: boolean
}

/** 统一请求封装：自动带 JWT、解析错误体、抛出 ApiError。 */
export async function request<T>(options: RequestOptions): Promise<T> {
  const header: Record<string, string> = { 'Content-Type': 'application/json' }
  if (options.auth !== false) {
    const token = getToken()
    if (token) header.Authorization = `Bearer ${token}`
  }

  const response = await Taro.request({
    url: `${API_BASE_URL}${options.url}`,
    method: options.method || 'GET',
    data: options.data as never,
    header,
    timeout: 30000,
  })

  const status = response.statusCode
  const payload = response.data as T | ApiErrorBody
  if (status < 200 || status >= 300) {
    throw new ApiError(status, (payload as ApiErrorBody) || { code: 'INTERNAL_ERROR', message: '请求失败' })
  }
  return payload as T
}
