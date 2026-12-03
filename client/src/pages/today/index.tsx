import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Text, View } from 'virtual:taro/components'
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
  if (hour < 6) return '夜深了，注意休息'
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
  const goOnboarding = () => go('/pages/onboarding/index')

  const agreePrivacy = async () => {
    await recordConsent('privacy')
    setPrivacyAgreed(true)
  }

  const drink = async () => {
    await addWater(250)
    await load()
  }

  const checkin = async () => {
    await doCheckin()
    await load()
  }

  const needsOnboarding = profile && (!profile.birth_year || !profile.height_cm)

  const intakePercent = today?.target_intake_kcal
    ? Math.min(100, Math.round((today.meals_kcal / today.target_intake_kcal) * 100))
    : 0
  const toGoal =
    today?.current_weight_kg && goal?.target_weight_kg
      ? Math.round((today.current_weight_kg - goal.target_weight_kg) * 10) / 10
      : null

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">{greeting()}</Text>
          <Text className="ui-topbar-sub">今天也要好好照顾自己</Text>
        </View>
        <View className="ui-avatar">{me?.nickname?.slice(0, 1) || '健'}</View>
      </View>

      <View className="ui-wrap">
        <View className="ui-hero">
          <Text className="ui-hero-label">今日热量余额</Text>
          <View className="ui-hero-row" style={{ justifyContent: 'space-between' }}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text className="ui-hero-value">
                  {today?.target_intake_kcal
                    ? Math.max(0, Math.round(today.target_intake_kcal - today.meals_kcal))
                    : '--'}
                </Text>
                <Text className="ui-hero-unit">kcal</Text>
              </View>
              <Text className="ui-hero-note">
                {today?.target_intake_kcal
                  ? `目标 ${today.target_intake_kcal} · 已摄入 ${today.meals_kcal}`
                  : '完成引导后生成你的目标'}
              </Text>
            </View>
            <View
              className="ui-ring"
              style={{ '--ring-value': `${intakePercent}%` } as Record<string, string>}
            >
              <View className="ui-ring-inner">
                <Text className="ui-ring-value">{intakePercent}%</Text>
                <Text className="ui-ring-label">已摄入</Text>
              </View>
            </View>
          </View>
          <View className="ui-hero-row">
            <View className="ui-hero-stat">
              <Text className="ui-hero-stat-label">当前体重</Text>
              <Text className="ui-hero-stat-value">
                {today?.current_weight_kg ?? '--'} kg
              </Text>
            </View>
            <View className="ui-hero-divider" />
            <View className="ui-hero-stat">
              <Text className="ui-hero-stat-label">距目标</Text>
              <Text className="ui-hero-stat-value">
                {toGoal !== null ? `${toGoal} kg` : '--'}
              </Text>
            </View>
            <View className="ui-hero-divider" />
            <View className="ui-hero-stat">
              <Text className="ui-hero-stat-label">连续打卡</Text>
              <Text className="ui-hero-stat-value">{today?.streak_days ?? 0} 天</Text>
            </View>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">快捷记录</Text>
            <Text className="ui-section-more">轻触即可记录</Text>
          </View>
          <View className="ui-quick-grid">
            <View className="ui-quick-item" onClick={() => go('/record/pages/weight/index')}>
              <View className="ui-quick-icon ui-quick-green">
                <Text>⚖️</Text>
              </View>
              <Text className="ui-quick-label">体重</Text>
            </View>
            <View className="ui-quick-item" onClick={() => go('/record/pages/meal/index')}>
              <View className="ui-quick-icon ui-quick-orange">
                <Text>🍽️</Text>
              </View>
              <Text className="ui-quick-label">饮食</Text>
            </View>
            <View className="ui-quick-item" onClick={drink}>
              <View className="ui-quick-icon ui-quick-blue">
                <Text>💧</Text>
              </View>
              <Text className="ui-quick-label">喝水</Text>
            </View>
            <View className="ui-quick-item" onClick={checkin}>
              <View className="ui-quick-icon ui-quick-purple">
                <Text>{today?.checked_in ? '✅' : '📅'}</Text>
              </View>
              <Text className="ui-quick-label">{today?.checked_in ? '已打卡' : '打卡'}</Text>
            </View>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">今日清单</Text>
            <Text className="ui-section-more">{today?.local_date || ''}</Text>
          </View>

          {!today || (today.meals_kcal === 0 && today.exercise_kcal === 0 && today.water_ml === 0) ? (
            <View className="ui-empty">
              <Text className="ui-empty-icon">🌱</Text>
              <Text className="ui-empty-text">还没有记录，从第一杯水开始吧</Text>
            </View>
          ) : (
            <View>
              <View className="ui-timeline-item">
                <View className="ui-timeline-dot ui-quick-orange">
                  <Text>🍽️</Text>
                </View>
                <View className="ui-timeline-main">
                  <Text className="ui-timeline-title">饮食摄入</Text>
                  <Text className="ui-timeline-sub">今日记录的热量</Text>
                </View>
                <Text className="ui-timeline-value">{today.meals_kcal} kcal</Text>
              </View>
              <View className="ui-timeline-item">
                <View className="ui-timeline-dot ui-quick-blue">
                  <Text>💧</Text>
                </View>
                <View className="ui-timeline-main">
                  <Text className="ui-timeline-title">饮水</Text>
                  <Text className="ui-timeline-sub">保持身体水分</Text>
                </View>
                <Text className="ui-timeline-value">{today.water_ml} ml</Text>
              </View>
              <View className="ui-timeline-item">
                <View className="ui-timeline-dot ui-quick-green">
                  <Text>🏃</Text>
                </View>
                <View className="ui-timeline-main">
                  <Text className="ui-timeline-title">运动消耗</Text>
                  <Text className="ui-timeline-sub">今日活动能量</Text>
                </View>
                <Text className="ui-timeline-value">{today.exercise_kcal} kcal</Text>
              </View>
            </View>
          )}
        </View>

        {goal && goal.status !== 'none' && (
          <View className="ui-card" style={{ marginTop: '24rpx' }}>
            <View className="ui-section-head">
              <Text className="ui-section-title">我的目标</Text>
              <Text className="ui-badge">进行中</Text>
            </View>
            <View className="ui-stat-row">
              <View className="ui-stat">
                <Text className="ui-stat-label">目标体重</Text>
                <Text className="ui-stat-value">
                  {goal.target_weight_kg}
                  <Text className="ui-stat-unit">kg</Text>
                </Text>
              </View>
              <View className="ui-stat">
                <Text className="ui-stat-label">每周节奏</Text>
                <Text className="ui-stat-value">
                  {goal.pace_kg_per_week ?? 0.5}
                  <Text className="ui-stat-unit">kg</Text>
                </Text>
              </View>
              <View className="ui-stat">
                <Text className="ui-stat-label">目标日期</Text>
                <Text className="ui-stat-value" style={{ fontSize: '26rpx' }}>
                  {goal.deadline || '待定'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {needsOnboarding && (
          <Button className="ui-btn-primary" style={{ marginTop: '32rpx' }} onClick={goOnboarding}>
            完成引导设置
          </Button>
        )}

        <View style={{ marginTop: '32rpx' }}>
          <PrivacyButton
            text={privacyAgreed ? '已同意隐私政策' : '同意隐私政策'}
            onAgree={agreePrivacy}
          />
        </View>

        {error && (
          <View className="ui-card" style={{ marginTop: '24rpx' }}>
            <Text className="ui-error">{error}</Text>
            <Button className="ui-btn-ghost" style={{ marginTop: '16rpx' }} onClick={load}>
              重试
            </Button>
          </View>
        )}
      </View>
    </View>
  )
}

export default TodayPage
