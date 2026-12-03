import Taro from 'virtual:taro/api'
import { DEV_OPENID, POLICY_VERSION } from './config'
import { clearToken, request, setToken } from './request'

export type Me = {
  id: number
  nickname: string | null
  timezone: string
  status: string
}

export type LoginResult = {
  token: string
  token_type: string
  expires_in: number
  is_new_user: boolean
}

export type Profile = {
  gender: 'male' | 'female' | 'other' | null
  birth_year: number | null
  height_cm: number | null
  activity_level: 'sedentary' | 'light' | 'moderate' | 'high' | null
  current_weight_kg: number | null
  bmi: number | null
  age: number | null
}

export type Goal = {
  id?: number
  target_weight_kg: number
  deadline: string | null
  pace_kg_per_week: number | null
  status?: string
  suggested_deadline?: string | null
  warning?: string | null
}

export type Consent = { type: string; policy_version: string; granted_at: string }

/** 开发联调登录：先用 wx.login 取 code；拿不到时回退到固定 dev_openid。 */
export async function login(): Promise<LoginResult> {
  let code = 'dev-code'
  try {
    const result = await Taro.login()
    if (result?.code) code = result.code
  } catch {
    // 开发者工具或真机调试阶段允许回退
  }

  const data = await request<LoginResult>({
    url: '/api/auth/wx-login',
    method: 'POST',
    auth: false,
    data: { code, dev_openid: DEV_OPENID },
  })
  setToken(data.token)
  return data
}

export function logout(): void {
  clearToken()
}

export function getMe(): Promise<Me> {
  return request<Me>({ url: '/api/auth/me' })
}

export function getProfile(): Promise<Profile> {
  return request<Profile>({ url: '/api/profile' })
}

export function updateProfile(data: {
  gender: string
  birth_year: number
  height_cm: number
  activity_level: string
}): Promise<Profile> {
  return request<Profile>({ url: '/api/profile', method: 'PUT', data })
}

export function getGoal(): Promise<Goal | null> {
  return request<Goal | null>({ url: '/api/goal' })
}

export function saveGoal(data: {
  target_weight_kg: number
  deadline?: string | null
  pace_kg_per_week?: number | null
}): Promise<Goal> {
  return request<Goal>({ url: '/api/goal', method: 'PUT', data })
}

export function recordConsent(type: string): Promise<{ type: string; policy_version: string; already_recorded: boolean }> {
  return request({ url: '/api/consents', method: 'POST', data: { type, policy_version: POLICY_VERSION } })
}

export function listConsents(): Promise<Consent[]> {
  return request<Consent[]>({ url: '/api/consents' })
}

export function deleteAccount(): Promise<{ ok: boolean }> {
  return request({ url: '/api/auth/account', method: 'DELETE' })
}

// ---- M2 记录闭环 ----

export type TodayOverview = {
  local_date: string
  current_weight_kg: number | null
  target_weight_kg: number | null
  target_intake_kcal: number | null
  meals_kcal: number
  exercise_kcal: number
  water_ml: number
  checked_in: boolean
  streak_days: number
}

export type WeightRecord = { id: number; weight_kg: number; local_date: string; recorded_at: string }
export type MealRecord = { id: number; items: Array<{ name: string; calories?: number | null }>; calories: number; source: string; local_date: string; recorded_at: string }
export type ExerciseRecord = { id: number; type: string; duration_min: number; calories: number; local_date: string; recorded_at: string }
export type WaterRecord = { id: number; ml: number; local_date: string; recorded_at: string }
export type Checkin = { id: number; local_date: string }

export function getToday(): Promise<TodayOverview> {
  return request<TodayOverview>({ url: '/api/today' })
}

export function addWeight(weightKg: number, localDate?: string): Promise<WeightRecord> {
  return request<WeightRecord>({ url: '/api/weights', method: 'POST', data: { weight_kg: weightKg, local_date: localDate } })
}

export function listWeights(from?: string, to?: string): Promise<WeightRecord[]> {
  const query = new URLSearchParams()
  if (from) query.set('from', from)
  if (to) query.set('to', to)
  const suffix = query.toString() ? `?${query}` : ''
  return request<WeightRecord[]>({ url: `/api/weights${suffix}` })
}

export function addMeal(calories: number, name: string, localDate?: string): Promise<MealRecord> {
  return request<MealRecord>({ url: '/api/meals', method: 'POST', data: {
    items: [{ name, calories }], calories, local_date: localDate,
  } })
}

export function listMeals(localDate?: string): Promise<MealRecord[]> {
  const suffix = localDate ? `?date=${encodeURIComponent(localDate)}` : ''
  return request<MealRecord[]>({ url: `/api/meals${suffix}` })
}

export function addExercise(type: string, durationMin: number, calories: number, localDate?: string): Promise<ExerciseRecord> {
  return request<ExerciseRecord>({ url: '/api/exercises', method: 'POST', data: { type, duration_min: durationMin, calories, local_date: localDate } })
}

export function listExercises(localDate?: string): Promise<ExerciseRecord[]> {
  const suffix = localDate ? `?date=${encodeURIComponent(localDate)}` : ''
  return request<ExerciseRecord[]>({ url: `/api/exercises${suffix}` })
}

export function addWater(ml: number, localDate?: string): Promise<WaterRecord> {
  return request<WaterRecord>({ url: '/api/water', method: 'POST', data: { ml, local_date: localDate } })
}

export function listWater(localDate?: string): Promise<WaterRecord[]> {
  const suffix = localDate ? `?date=${encodeURIComponent(localDate)}` : ''
  return request<WaterRecord[]>({ url: `/api/water${suffix}` })
}

export function doCheckin(): Promise<Checkin> {
  return request<Checkin>({ url: '/api/checkins', method: 'POST', data: {} })
}

export function listCheckins(month: string): Promise<Checkin[]> {
  return request<Checkin[]>({ url: `/api/checkins?month=${month}` })
}
