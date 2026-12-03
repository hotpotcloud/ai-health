import { useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Input, Picker, Text, View } from 'virtual:taro/components'
import { BrandMark, Icon } from '../../components/icon'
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
  { value: 'light', label: '轻度', desc: '每周 1–3 次' },
  { value: 'moderate', label: '中度', desc: '每周 3–5 次' },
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
      setError(e instanceof Error ? e.message : '提交失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  const finish = async () => {
    await Taro.switchTab({ url: '/pages/today/index' })
  }

  const progress = Math.round(((step + 1) / TOTAL_STEPS) * 100)

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View className="brand-lockup">
          <BrandMark size={40} />
          <Text className="brand-name">知食 · 轻生活</Text>
        </View>
        {step > 0 && step < 4 && (
          <Button className="button-quiet" style={{ padding: 0 }} onClick={back}>上一步</Button>
        )}
      </View>

      <View className="onboard-progress">
        <Text className="onboard-count">0{step + 1} / 0{TOTAL_STEPS}</Text>
        <View className="onboard-track">
          <View className="onboard-fill" style={{ width: `${progress}%` }} />
        </View>
      </View>

      <View className="editorial-intro">
        <Text className="section-kicker">
          {step === 0 && 'PRIVACY FIRST'}
          {step === 1 && 'ABOUT YOU'}
          {step === 2 && 'DAILY RHYTHM'}
          {step === 3 && 'YOUR GOAL'}
          {step === 4 && 'READY TO BEGIN'}
        </Text>
        <Text className="display-title" style={{ marginTop: '12rpx' }}>
          {step === 0 && '你的数据，你做主'}
          {step === 1 && '先认识你'}
          {step === 2 && '找到你的日常节奏'}
          {step === 3 && '给努力一个方向'}
          {step === 4 && '准备好了'}
        </Text>
        <Text className="display-copy">
          {step === 0 && '我们只保存你主动记录的数据，用于生成统计与建议。你可以随时撤回同意。'}
          {step === 1 && '这些信息只用于计算基础能量与健康指标，不会公开展示。'}
          {step === 2 && '没有标准答案，选择最接近你真实生活的一项。'}
          {step === 3 && '目标可以调整。安全、可持续的速度，比短期数字更重要。'}
          {step === 4 && '从今天开始，用很小的行动靠近想要的生活。'}
        </Text>
      </View>

      <View className="screen-pad">
        {step === 0 && (
          <View>
            <View className="consent-row">
              <View style={{ flex: 1 }}>
                <Text className="list-title">隐私政策</Text>
                <Text className="list-sub">了解数据如何被收集、使用与删除</Text>
              </View>
              <PrivacyButton text={privacyAgreed ? '已同意' : '阅读并同意'} onAgree={() => setPrivacyAgreed(true)} />
            </View>
            <View className="consent-row" onClick={() => setHealthAgreed(!healthAgreed)}>
              <View className={`check-box ${healthAgreed ? 'check-box-active' : ''}`}>
                {healthAgreed && <Icon name="check" size={26} color="#FFFDF8" strokeWidth={2} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text className="list-title">健康数据单独同意</Text>
                <Text className="list-sub">体重、饮食等属于敏感个人信息，需要你的单独同意。</Text>
              </View>
            </View>
          </View>
        )}

        {step === 1 && (
          <View>
            <Text className="field-label">性别</Text>
            <View className="choice-row">
              {GENDERS.map((item) => (
                <Button
                  key={item.value}
                  className={`choice ${gender === item.value ? 'choice-active' : ''}`}
                  onClick={() => setGender(item.value)}
                >
                  {item.label}
                </Button>
              ))}
            </View>
            <Text className="field-label field-block">出生年份</Text>
            <Picker
              mode="selector"
              range={BIRTH_YEARS}
              onChange={(e) => setBirthYear(BIRTH_YEARS[Number(String(e.detail.value))])}
            >
              <View className="field"><Text>{birthYear} 年</Text></View>
            </Picker>
            <Text className="field-label field-block">身高</Text>
            <Input
              className="field"
              type="number"
              value={heightCm}
              onInput={(e: { detail: { value: string } }) => setHeightCm(e.detail.value)}
            />
            <Text className="hint">单位：厘米</Text>
          </View>
        )}

        {step === 2 && (
          <View>
            <Text className="field-label">平时的活动水平</Text>
            <View className="choice-row">
              {ACTIVITY_LEVELS.map((item) => (
                <View
                  key={item.value}
                  className={`choice ${activityLevel === item.value ? 'choice-active' : ''}`}
                  onClick={() => setActivityLevel(item.value)}
                >
                  <Text>{item.label}</Text>
                  <Text className="list-sub">{item.desc}</Text>
                </View>
              ))}
            </View>
            <Text className="field-label field-block">当前体重</Text>
            <Input
              className="field"
              type="number"
              value={weightKg}
              onInput={(e: { detail: { value: string } }) => setWeightKg(e.detail.value)}
            />
            <Text className="hint">单位：千克。体重会随时间波动，不必追求每天完美。</Text>
          </View>
        )}

        {step === 3 && (
          <View>
            <Text className="field-label">目标体重</Text>
            <Input
              className="field"
              type="number"
              value={targetWeight}
              onInput={(e: { detail: { value: string } }) => setTargetWeight(e.detail.value)}
            />
            <Text className="field-label field-block">目标日期（可选）</Text>
            <Input
              className="field"
              value={deadline}
              placeholder="例如 2026-12-31"
              onInput={(e: { detail: { value: string } }) => setDeadline(e.detail.value)}
            />
            <Text className="notice" style={{ marginTop: '32rpx' }}>
              我们会把减重速度控制在 1.0 kg/周以内。留空日期时，系统会按安全速度推算。
            </Text>
          </View>
        )}

        {step === 4 && (
          <View className="balance-panel">
            <View style={{ alignItems: 'center' }}>
              <View className="empty-icon"><Icon name="sprout" size={56} color="#3E6B4F" /></View>
              <Text className="balance-label" style={{ marginTop: '24rpx' }}>你的基础热量目标</Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center' }}>
                <Text className="balance-number">{targetIntake ?? '--'}</Text>
                <Text className="balance-unit">kcal / 日</Text>
              </View>
              <Text className="balance-caption" style={{ textAlign: 'center', marginTop: '20rpx' }}>
                该目标由公式计算，之后会随着你的记录与身体变化动态调整。
              </Text>
            </View>
          </View>
        )}

        {error && <Text className="error">{error}</Text>}

        <View className="button-row">
          {step < 4 ? (
            <Button
              className="button-primary"
              style={{ flex: 1 }}
              disabled={submitting}
              onClick={step === 3 ? submit : next}
            >
              {submitting ? '正在保存…' : step === 3 ? '完成设置' : '下一步'}
            </Button>
          ) : (
            <Button className="button-primary" style={{ flex: 1 }} onClick={finish}>进入今日</Button>
          )}
        </View>
      </View>
    </View>
  )
}

export default OnboardingPage
