import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Text, View } from 'virtual:taro/components'
import { BrandMark, Icon } from '../../components/icon'
import { PrivacyButton } from '../../components/privacy-button'
import {
  addWater,
  doCheckin,
  getGoal,
  getMe,
  getProfile,
  getToday,
  login,
  recordConsent,
  type Goal,
  type Me,
  type Profile,
  type TodayOverview,
} from '../../services/api'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，早点休息'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

function TodayPage() {
  const [me, setMe] = useState<Me | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [goal, setGoal] = useState<Goal | null>(null)
  const [today, setToday] = useState<TodayOverview | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'water' | 'checkin' | null>(null)
  const [privacyAgreed, setPrivacyAgreed] = useState(false)

  const load = async () => {
    try {
      setError('')
      const [meData, profileData, goalData, todayData] = await Promise.all([
        getMe(),
        getProfile(),
        getGoal(),
        getToday(),
      ])
      setMe(meData)
      setProfile(profileData)
      setGoal(goalData)
      setToday(todayData)
    } catch (e) {
      const message = e instanceof Error ? e.message : '加载失败'
      if (message.includes('401')) {
        await login()
        await load()
        return
      }
      setError(message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const go = (url: string) => Taro.navigateTo({ url })
  const agreePrivacy = async () => {
    await recordConsent('privacy')
    setPrivacyAgreed(true)
  }

  const drink = async () => {
    if (busy) return
    setBusy('water')
    try {
      await addWater(250)
      await load()
      Taro.showToast({ title: '已记录 250 ml', icon: 'success' })
    } catch (e) {
      setError(e instanceof Error ? e.message : '记录失败')
    } finally {
      setBusy(null)
    }
  }

  const checkin = async () => {
    if (busy || today?.checked_in) return
    setBusy('checkin')
    try {
      await doCheckin()
      await load()
      Taro.showToast({ title: '今日已打卡', icon: 'success' })
    } catch (e) {
      setError(e instanceof Error ? e.message : '打卡失败')
    } finally {
      setBusy(null)
    }
  }

  const needsOnboarding = profile && (!profile.birth_year || !profile.height_cm)
  const remaining = today?.target_intake_kcal
    ? Math.max(0, Math.round(today.target_intake_kcal - today.meals_kcal))
    : null
  const intakePercent = today?.target_intake_kcal
    ? Math.min(100, Math.round((today.meals_kcal / today.target_intake_kcal) * 100))
    : 0
  const waterPercent = Math.min(100, Math.round(((today?.water_ml ?? 0) / 2000) * 100))
  const toGoal =
    today?.current_weight_kg && goal?.target_weight_kg
      ? Math.round((today.current_weight_kg - goal.target_weight_kg) * 10) / 10
      : null
  const dateLabel = today?.local_date
    ? today.local_date.replace(/-/g, ' / ')
    : new Date().toLocaleDateString('zh-CN')

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View className="brand-lockup">
          <BrandMark size={36} />
          <Text className="brand-name">知食 · 轻生活</Text>
        </View>
        <Text className="date-label">{dateLabel}</Text>
      </View>

      <View className="editorial-intro">
        <Text className="display-title">{greeting()}</Text>
        <Text className="display-copy">
          {me?.nickname ? `${me.nickname}，` : ''}不用一次做到完美，今天先照顾好自己。
        </Text>
      </View>

      <View className="screen-pad">
        <View className="balance-panel">
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: '24rpx' }}>
              <Text className="balance-label">今日还可摄入</Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text className="balance-number">{remaining ?? '--'}</Text>
                <Text className="balance-unit">kcal</Text>
              </View>
              <Text className="balance-caption">
                {today?.target_intake_kcal
                  ? `目标 ${today.target_intake_kcal} kcal · 已摄入 ${today.meals_kcal} kcal`
                  : '完成引导后生成你的每日目标'}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text className="tag">INTAKE</Text>
              <Text className="list-value" style={{ marginTop: '12rpx', fontSize: '36rpx' }}>
                {intakePercent}%
              </Text>
            </View>
          </View>
          <View className="progress-track">
            <View className="progress-fill progress-fill-clay" style={{ width: `${intakePercent}%` }} />
          </View>
        </View>

        <View className="metric-strip" style={{ marginTop: '32rpx' }}>
          <View className="metric">
            <Text className="metric-label">当前体重</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{today?.current_weight_kg ?? '--'}</Text>
              <Text className="metric-unit">kg</Text>
            </View>
          </View>
          <View className="metric">
            <Text className="metric-label">距目标</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{toGoal ?? '--'}</Text>
              <Text className="metric-unit">kg</Text>
            </View>
          </View>
          <View className="metric">
            <Text className="metric-label">连续记录</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{today?.streak_days ?? 0}</Text>
              <Text className="metric-unit">天</Text>
            </View>
          </View>
        </View>
      </View>

      <View className="section" style={{ marginTop: '8rpx' }}>
        <View className="section-head">
          <Text className="section-title">快速记录</Text>
          <Text className="tag">ONE TAP</Text>
        </View>
        <View className="quick-actions">
          <View className="quick-action" onClick={() => go('/record/pages/weight/index')}>
            <Icon name="weight" size={44} color="#3E6B4F" />
            <Text className="quick-action-label">体重</Text>
          </View>
          <View className="quick-action" onClick={() => go('/record/pages/meal/index')}>
            <Icon name="meal" size={44} color="#B86B4B" />
            <Text className="quick-action-label">饮食</Text>
          </View>
          <View className="quick-action" onClick={drink}>
            <Icon name="water" size={44} color="#5F8390" />
            <Text className="quick-action-label">{busy === 'water' ? '记录中' : '+250 ml'}</Text>
          </View>
          <View className="quick-action" onClick={checkin}>
            <Icon name={today?.checked_in ? 'check' : 'calendar'} size={44} color="#3E6B4F" />
            <Text className="quick-action-label">{today?.checked_in ? '已打卡' : '打卡'}</Text>
          </View>
        </View>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">今日清单</Text>
          <Text className="tag">TODAY</Text>
        </View>
        {!today || (today.meals_kcal === 0 && today.exercise_kcal === 0 && today.water_ml === 0) ? (
          <View className="empty">
            <View className="empty-icon"><Icon name="sprout" size={52} color="#3E6B4F" /></View>
            <Text className="empty-title">从一个小动作开始</Text>
            <Text className="empty-copy">喝一杯水，或记下今天的体重。记录会让改变慢慢发生。</Text>
          </View>
        ) : (
          <View className="list">
            <View className="list-row">
              <View className="list-icon tone-clay"><Icon name="meal" size={36} color="#B86B4B" /></View>
              <View className="list-main">
                <Text className="list-title">饮食摄入</Text>
                <Text className="list-sub">目标 {today.target_intake_kcal} kcal</Text>
              </View>
              <Text className="list-value">{today.meals_kcal}<Text className="metric-unit">kcal</Text></Text>
            </View>
            <View className="list-row">
              <View className="list-icon tone-water"><Icon name="water" size={36} color="#5F8390" /></View>
              <View className="list-main">
                <Text className="list-title">饮水</Text>
                <Text className="list-sub">今日目标 2000 ml</Text>
              </View>
              <Text className="list-value">{today.water_ml}<Text className="metric-unit">ml</Text></Text>
            </View>
            <View className="list-row">
              <View className="list-icon"><Icon name="flame" size={36} color="#3E6B4F" /></View>
              <View className="list-main">
                <Text className="list-title">运动消耗</Text>
                <Text className="list-sub">每一次活动都算数</Text>
              </View>
              <Text className="list-value">{today.exercise_kcal}<Text className="metric-unit">kcal</Text></Text>
            </View>
          </View>
        )}
        <View style={{ marginTop: '24rpx' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text className="hint" style={{ marginTop: 0 }}>饮水进度</Text>
            <Text className="hint" style={{ marginTop: 0 }}>{waterPercent}%</Text>
          </View>
          <View className="progress-track">
            <View className="progress-fill progress-fill-water" style={{ width: `${waterPercent}%` }} />
          </View>
        </View>
      </View>

      {goal && goal.status !== 'none' && (
        <View className="section">
          <View className="section-head">
            <Text className="section-title">正在靠近的目标</Text>
            <Text className="tag">ON TRACK</Text>
          </View>
          <View className="data-grid" style={{ padding: 0 }}>
            <View className="data-cell">
              <Text className="metric-label">目标体重</Text>
              <Text className="list-value" style={{ display: 'block', marginTop: '8rpx' }}>{goal.target_weight_kg} kg</Text>
            </View>
            <View className="data-cell">
              <Text className="metric-label">每周节奏</Text>
              <Text className="list-value" style={{ display: 'block', marginTop: '8rpx' }}>{goal.pace_kg_per_week ?? 0.5} kg</Text>
            </View>
            <View className="data-cell">
              <Text className="metric-label">目标日期</Text>
              <Text className="list-title" style={{ display: 'block', marginTop: '12rpx' }}>{goal.deadline || '待定'}</Text>
            </View>
          </View>
        </View>
      )}

      {needsOnboarding && (
        <View className="section">
          <Text className="section-title">先认识你，再给出建议</Text>
          <Text className="hint">补充身高、年龄和活动水平，生成更合适的每日目标。</Text>
          <Button className="button-primary" style={{ marginTop: '24rpx' }} onClick={() => go('/pages/onboarding/index')}>
            完成引导设置
          </Button>
        </View>
      )}

      <View className="section">
        <PrivacyButton text={privacyAgreed ? '已同意隐私政策' : '同意隐私政策'} onAgree={agreePrivacy} />
      </View>

      {error && (
        <View className="section">
          <Text className="error">{error}</Text>
          <Button className="button-secondary" style={{ marginTop: '20rpx' }} onClick={load}>重新加载</Button>
        </View>
      )}
    </View>
  )
}

export default TodayPage
