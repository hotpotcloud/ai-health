import { useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Input, Picker, Text, View } from 'virtual:taro/components'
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
  { value: 'sedentary', label: '久坐', desc: '很少运动' },
  { value: 'light', label: '轻度', desc: '每周 1-3 次' },
  { value: 'moderate', label: '中度', desc: '每周 3-5 次' },
  { value: 'high', label: '高强度', desc: '几乎每天' },
]

const CURRENT_YEAR = new Date().getFullYear()
const BIRTH_YEARS = Array.from({ length: 70 }, (_, i) => String(CURRENT_YEAR - 18 - i))
const TOTAL_STEPS = 5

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
      setError('请先完成两项同意')
      return
    }
    setStep(step + 1)
  }

  const back = () => {
    setError('')
    if (step > 0) setStep(step - 1)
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

  const progress = Math.round(((step + 1) / TOTAL_STEPS) * 100)

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">欢迎使用</Text>
          <Text className="ui-topbar-sub">几步设置，开启健康之旅</Text>
        </View>
      </View>

      <View className="ui-wrap">
        <View style={{ marginBottom: '32rpx' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: '24rpx', color: '#8aa093' }}>第 {step + 1} / {TOTAL_STEPS} 步</Text>
            <Text style={{ fontSize: '24rpx', color: '#1f8a5b', fontWeight: '600' }}>{progress}%</Text>
          </View>
          <View className="ui-track" style={{ marginTop: '12rpx' }}>
            <View className="ui-track-fill" style={{ width: `${progress}%` }} />
          </View>
        </View>

        <View className="ui-card">
          {step === 0 && (
            <View>
              <Text style={{ fontSize: '24rpx', color: '#8aa093' }}>01 · 隐私与同意</Text>
              <Text style={{ fontSize: '40rpx', fontWeight: '700', color: '#172a21', marginTop: '12rpx' }}>
                你的数据，你做主
              </Text>
              <Text className="ui-hint" style={{ marginTop: '16rpx' }}>
                我们仅保存你主动记录的健康数据，用于生成统计与建议。你可以随时在「我的」中注销账号。
              </Text>
              <View style={{ marginTop: '32rpx' }}>
                <PrivacyButton
                  text={privacyAgreed ? '✓ 已同意隐私政策' : '同意隐私政策'}
                  onAgree={() => setPrivacyAgreed(true)}
                />
              </View>
              <Button
                className="ui-btn-ghost"
                style={{ marginTop: '20rpx' }}
                onClick={() => setHealthAgreed(!healthAgreed)}
              >
                {healthAgreed ? '✓ 已同意健康数据单独同意' : '同意健康数据单独同意'}
              </Button>
              <Text className="ui-hint">
                体重、饮食等属于敏感个人信息，需要你的单独同意。
              </Text>
            </View>
          )}

          {step === 1 && (
            <View>
              <Text style={{ fontSize: '24rpx', color: '#8aa093' }}>02 · 基本信息</Text>
              <Text style={{ fontSize: '40rpx', fontWeight: '700', color: '#172a21', marginTop: '12rpx' }}>
                介绍一下你自己
              </Text>
              <Text className="ui-field-label" style={{ marginTop: '32rpx' }}>性别</Text>
              <View style={{ flexDirection: 'row', marginTop: '12rpx' }}>
                {GENDERS.map((item) => (
                  <Button
                    key={item.value}
                    className={gender === item.value ? 'ui-chip ui-chip-active' : 'ui-chip'}
                    style={{ marginRight: '16rpx' }}
                    onClick={() => setGender(item.value)}
                  >
                    {item.label}
                  </Button>
                ))}
              </View>
              <Text className="ui-field-label" style={{ marginTop: '32rpx' }}>出生年份（仅成年人）</Text>
              <Picker
                mode="selector"
                range={BIRTH_YEARS}
                onChange={(e) => setBirthYear(BIRTH_YEARS[Number(String(e.detail.value))])}
              >
                <View className="ui-input">
                  <Text style={{ fontSize: '30rpx', color: '#172a21' }}>{birthYear} 年</Text>
                </View>
              </Picker>
              <Text className="ui-field-label" style={{ marginTop: '32rpx' }}>身高（cm）</Text>
              <Input
                className="ui-input"
                type="number"
                value={heightCm}
                onInput={(e: { detail: { value: string } }) => setHeightCm(e.detail.value)}
              />
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={{ fontSize: '24rpx', color: '#8aa093' }}>03 · 活动水平</Text>
              <Text style={{ fontSize: '40rpx', fontWeight: '700', color: '#172a21', marginTop: '12rpx' }}>
                平时运动多吗？
              </Text>
              <View style={{ flexWrap: 'wrap', flexDirection: 'row', marginTop: '28rpx' }}>
                {ACTIVITY_LEVELS.map((item) => (
                  <View
                    key={item.value}
                    className={activityLevel === item.value ? 'ui-chip ui-chip-active' : 'ui-chip'}
                    style={{ marginBottom: '16rpx' }}
                    onClick={() => setActivityLevel(item.value)}
                  >
                    <Text>{item.label} · {item.desc}</Text>
                  </View>
                ))}
              </View>
              <Text className="ui-field-label" style={{ marginTop: '24rpx' }}>当前体重（kg）</Text>
              <Input
                className="ui-input"
                type="number"
                value={weightKg}
                onInput={(e: { detail: { value: string } }) => setWeightKg(e.detail.value)}
              />
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={{ fontSize: '24rpx', color: '#8aa093' }}>04 · 减重目标</Text>
              <Text style={{ fontSize: '40rpx', fontWeight: '700', color: '#172a21', marginTop: '12rpx' }}>
                想去到哪里？
              </Text>
              <Text className="ui-field-label" style={{ marginTop: '32rpx' }}>目标体重（kg）</Text>
              <Input
                className="ui-input"
                type="number"
                value={targetWeight}
                onInput={(e: { detail: { value: string } }) => setTargetWeight(e.detail.value)}
              />
              <Text className="ui-field-label" style={{ marginTop: '32rpx' }}>目标日期（可选）</Text>
              <Input
                className="ui-input"
                value={deadline}
                placeholder="留空由系统按安全速度推算"
                onInput={(e: { detail: { value: string } }) => setDeadline(e.detail.value)}
              />
              <Text className="ui-hint">我们会把减重速度控制在 1.0 kg/周以内，保护你的健康。</Text>
            </View>
          )}

          {step === 4 && (
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: '72rpx', marginTop: '12rpx' }}>🎉</Text>
              <Text style={{ fontSize: '40rpx', fontWeight: '700', color: '#172a21', marginTop: '16rpx' }}>
                设置完成
              </Text>
              <Text style={{ fontSize: '24rpx', color: '#8aa093', marginTop: '12rpx' }}>
                你的基础热量目标
              </Text>
              <Text style={{ fontSize: '80rpx', fontWeight: '700', color: '#1f8a5b', marginTop: '16rpx' }}>
                {targetIntake ?? '--'}
              </Text>
              <Text style={{ fontSize: '26rpx', color: '#4c6356', marginTop: '8rpx' }}>kcal / 日</Text>
              <Text className="ui-hint" style={{ marginTop: '24rpx', textAlign: 'center' }}>
                该目标由公式计算，安全速度不超过 1.0 kg/周。AI 方案将在后续版本提供。
              </Text>
            </View>
          )}

          {error && <Text className="ui-error">{error}</Text>}

          <View style={{ flexDirection: 'row', marginTop: '40rpx' }}>
            {step > 0 && step < 4 && (
              <Button className="ui-btn-ghost" style={{ flex: 1, marginRight: '16rpx' }} onClick={back}>
                上一步
              </Button>
            )}
            {step < 4 && (
              <Button
                className="ui-btn-primary"
                style={{ flex: 1 }}
                disabled={submitting}
                onClick={step === 3 ? submit : next}
              >
                {submitting ? '提交中...' : step === 3 ? '完成设置' : '下一步'}
              </Button>
            )}
            {step === 4 && (
              <Button className="ui-btn-primary" style={{ flex: 1 }} onClick={finish}>
                进入今日
              </Button>
            )}
          </View>
        </View>
      </View>
    </View>
  )
}

export default OnboardingPage
