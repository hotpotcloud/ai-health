/** 与后端 app/services/energy.py 保持一致的基础热量目标计算（V0 数字兜底路径）。 */
const ACTIVITY_FACTORS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
}

const FLOOR_KCAL: Record<string, number> = { male: 1500, female: 1200 }

export type EnergyEstimate = {
  bmr: number
  tdee: number
  targetIntake: number
  calorieFloor: number
}

export function calculateEnergy(input: {
  weightKg: number
  heightCm: number
  age: number
  gender: string
  activityLevel: string
}): EnergyEstimate {
  const sexTerm = input.gender === 'male' ? 5 : -161
  const bmr =
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + sexTerm
  const factor = ACTIVITY_FACTORS[input.activityLevel] || 1.2
  const tdee = bmr * factor
  const floor = FLOOR_KCAL[input.gender] || 1200
  const targetIntake = Math.max(tdee - 500, floor)
  return {
    bmr: Math.round(bmr * 10) / 10,
    tdee: Math.round(tdee * 10) / 10,
    targetIntake: Math.round(targetIntake * 10) / 10,
    calorieFloor: floor,
  }
}
