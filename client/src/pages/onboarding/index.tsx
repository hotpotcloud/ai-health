import { useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Input, Picker, Text, View } from 'virtual:taro/components'
import { PageHeader } from '../../components/page-header'
import { PrivacyButton } from '../../components/privacy-button'
import {
  getProfile,
  recordConsent,
  saveGoal,
  updateProfile,
} from '../../services/api'
import { calculateEnergy } from '../../services/energy'

const GENDERS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
]

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: '久坐' },
  { value: 'light', label: '轻度活动' },
  { value: 'moderate', label: '中度活动' },
  { value: 'high', label: '高强度' },
]

const CURRENT_YEAR = new Date().getFullYear()
const BIRTH_YEARS = Array.from({ length: 70 }, (_, i) => String(CURRENT_YEAR - 18 - i))

function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [privacyAgreed, setPrivacyAgreed] = useState(false)
  const [healthAgreed, setHealthAgreed] = useState(false)
  const [gender, setGender] = useState('male')
  const [birthYear, setBirthYear] = useState('1990')
  const [heightCm, setHeightCm] = useState('170')
  const [weightKg, setWeightKg] = useState('70')
  const [activityLevel, setActivityLevel] = useState('sedentary')
  const [targetWeight, setTargetWeight] = useState('65')
  const [deadline, setDeadline] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [targetIntake, setTargetIntake] = useState<number | null>(null)

  const next = () => {
    setError('')
    if (step === 0 && (!privacyAgreed || !healthAgreed)) {
      setError('请先同意隐私政策与健康数据单独同意')
      return
    }
    setStep(step + 1)
  }

  const submit = async () => {
    setError('')
    const year = Number(birthYear)
    const height = Number(heightCm)
    const weight = Number(weightKg)
    const target = Number(targetWeight)
    if (!year || year > CURRENT_YEAR - 18) {
      setError('本产品仅面向成年人，请检查出生年份')
      return
    }
    if (!height || !weight || !target || target <= 0) {
      setError('请填写有效的身高、体重与目标体重')
      return
    }

    setSubmitting(true)
    try {
      await recordConsent('privacy')
      await recordConsent('health_data')
      await updateProfile({
        gender,
        birth_year: year,
        height_cm: height,
        activity_level: activityLevel,
      })
      const goal = await saveGoal({
        target_weight_kg: target,
        deadline: deadline || null,
        pace_kg_per_week: 0.5,
      })
      if (goal.warning) setError(goal.warning)

      const estimate = calculateEnergy({
        weightKg: weight,
        heightCm: height,
        age: CURRENT_YEAR - year,
        gender,
        activityLevel,
      })
      setTargetIntake(estimate.targetIntake)
      await getProfile()
      setStep(4)
    } catch (e) {
      const message = e instanceof Error ? e.message : '提交失败，请重试'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  const finish = async () => {
    await Taro.switchTab({ url: '/pages/today/index' })
  }

  return (
    <View className="flex min-h-screen flex-col bg-canvas pb-10">
      <PageHeader title="开始使用" />
      <View className="mx-5 rounded-2xl bg-white p-5">
        <Text className="block text-sm text-muted">
          第 {step + 1} / 5 步
        </Text>

        {step === 0 && (
          <View className="mt-4">
            <Text className="block text-lg font-bold text-heading">隐私与健康数据</Text>
            <Text className="mt-2 block text-sm text-muted">
              我们仅在本地数据库保存你的健康数据，用于生成记录与建议。可随时在「我的」中注销账号。
            </Text>
            <View className="mt-4">
              <PrivacyButton
                text={privacyAgreed ? '已同意隐私政策' : '同意隐私政策'}
                onAgree={() => setPrivacyAgreed(true)}
              />
            </View>
            <Button
              className="mt-3 rounded-xl bg-primary-surface"
              onClick={() => setHealthAgreed(!healthAgreed)}
            >
              {healthAgreed ? '已同意健康数据单独同意' : '同意健康数据单独同意'}
            </Button>
          </View>
        )}

        {step === 1 && (
          <View className="mt-4">
            <Text className="block text-lg font-bold text-heading">基本信息</Text>
            <Text className="mt-3 block text-sm text-muted">性别</Text>
            <View className="mt-2 flex flex-row gap-3">
              {GENDERS.map((item) => (
                <Button
                  key={item.value}
                  className={`rounded-xl px-5 ${gender === item.value ? 'bg-primary' : 'bg-outline'}`}
                  onClick={() => setGender(item.value)}
                >
                  {item.label}
                </Button>
              ))}
            </View>
            <Text className="mt-4 block text-sm text-muted">出生年份（仅成年人）</Text>
            <Picker
              mode="selector"
              range={BIRTH_YEARS}
              onChange={(e) =>
                setBirthYear(BIRTH_YEARS[Number(String(e.detail.value))])
              }
            >
              <View className="mt-2 rounded-xl bg-canvas p-3">
                <Text className="block text-base text-heading">{birthYear} 年</Text>
              </View>
            </Picker>
            <Text className="mt-4 block text-sm text-muted">身高（cm）</Text>
            <Input
              className="mt-2 rounded-xl bg-canvas p-3"
              type="number"
              value={heightCm}
              onInput={(e: { detail: { value: string } }) => setHeightCm(e.detail.value)}
            />
          </View>
        )}

        {step === 2 && (
          <View className="mt-4">
            <Text className="block text-lg font-bold text-heading">活动量</Text>
            {ACTIVITY_LEVELS.map((item) => (
              <Button
                key={item.value}
                className={`mt-2 rounded-xl ${activityLevel === item.value ? 'bg-primary' : 'bg-outline'}`}
                onClick={() => setActivityLevel(item.value)}
              >
                {item.label}
              </Button>
            ))}
            <Text className="mt-4 block text-sm text-muted">当前体重（kg）</Text>
            <Input
              className="mt-2 rounded-xl bg-canvas p-3"
              type="number"
              value={weightKg}
              onInput={(e: { detail: { value: string } }) => setWeightKg(e.detail.value)}
            />
          </View>
        )}

        {step === 3 && (
          <View className="mt-4">
            <Text className="block text-lg font-bold text-heading">减重目标</Text>
            <Text className="mt-3 block text-sm text-muted">目标体重（kg）</Text>
            <Input
              className="mt-2 rounded-xl bg-canvas p-3"
              type="number"
              value={targetWeight}
              onInput={(e: { detail: { value: string } }) => setTargetWeight(e.detail.value)}
            />
            <Text className="mt-4 block text-sm text-muted">目标日期（可选，YYYY-MM-DD）</Text>
            <Input
              className="mt-2 rounded-xl bg-canvas p-3"
              value={deadline}
              placeholder="留空由系统按安全速度推算"
              onInput={(e: { detail: { value: string } }) => setDeadline(e.detail.value)}
            />
          </View>
        )}

        {step === 4 && (
          <View className="mt-4">
            <Text className="block text-lg font-bold text-heading">你的基础热量目标</Text>
            <Text className="mt-3 block text-3xl font-bold text-primary">
              {targetIntake ?? '--'} kcal / 日
            </Text>
            <Text className="mt-3 block text-sm text-muted">
              该目标由公式计算，安全速度不超过 1.0 kg/周。AI 方案将在后续版本提供。
            </Text>
          </View>
        )}

        {error && <Text className="mt-4 block text-sm text-danger">{error}</Text>}

        {step < 4 && (
          <Button
            className="mt-6 rounded-xl bg-primary"
            disabled={submitting}
            onClick={step === 3 ? submit : next}
          >
            {submitting ? '提交中...' : step === 3 ? '完成引导' : '下一步'}
          </Button>
        )}

        {step === 4 && (
          <Button className="mt-6 rounded-xl bg-primary" onClick={finish}>
            进入今日
          </Button>
        )}
      </View>
    </View>
  )
}

export default OnboardingPage
