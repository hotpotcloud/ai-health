import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Text, View } from 'virtual:taro/components'
import { PageHeader } from '../../components/page-header'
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

  const goOnboarding = () => Taro.navigateTo({ url: '/pages/onboarding/index' })
  const goWeight = () => Taro.navigateTo({ url: '/record/pages/weight/index' })
  const goMeal = () => Taro.navigateTo({ url: '/record/pages/meal/index' })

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

  return (
    <View className="flex min-h-screen flex-col bg-canvas">
      <PageHeader title="今日" />
      <View className="mx-5 rounded-2xl bg-primary-surface p-5">
        <Text className="block text-2xl font-bold text-heading">
          {me?.nickname || '欢迎使用 ai-health'}
        </Text>
        <Text className="mt-2 block text-sm text-muted">
          {today?.local_date || '--'} · 连续打卡 {today?.streak_days ?? 0} 天
        </Text>
      </View>

      {today && (
        <View className="mx-5 mt-4 rounded-2xl bg-white p-5">
          <Text className="block text-base font-bold text-heading">今日概览</Text>
          <View className="mt-3 flex flex-row justify-between">
            <Text className="block text-sm text-muted">当前体重</Text>
            <Text className="block text-sm font-bold text-heading">
              {today.current_weight_kg ?? '--'} kg
            </Text>
          </View>
          <View className="mt-2 flex flex-row justify-between">
            <Text className="block text-sm text-muted">目标摄入</Text>
            <Text className="block text-sm font-bold text-heading">
              {today.target_intake_kcal ?? '--'} kcal
            </Text>
          </View>
          <View className="mt-2 flex flex-row justify-between">
            <Text className="block text-sm text-muted">已摄入 / 已消耗</Text>
            <Text className="block text-sm font-bold text-heading">
              {today.meals_kcal} / {today.exercise_kcal} kcal
            </Text>
          </View>
          <View className="mt-2 flex flex-row justify-between">
            <Text className="block text-sm text-muted">饮水</Text>
            <Text className="block text-sm font-bold text-heading">{today.water_ml} ml</Text>
          </View>
        </View>
      )}

      <View className="mx-5 mt-4 flex flex-row gap-3">
        <Button className="flex-1 rounded-xl bg-primary-surface" onClick={goWeight}>
          记体重
        </Button>
        <Button className="flex-1 rounded-xl bg-primary-surface" onClick={goMeal}>
          记饮食
        </Button>
        <Button className="flex-1 rounded-xl bg-primary-surface" onClick={drink}>
          +250ml
        </Button>
        <Button
          className="flex-1 rounded-xl bg-primary-surface"
          disabled={today?.checked_in}
          onClick={checkin}
        >
          {today?.checked_in ? '已打卡' : '打卡'}
        </Button>
      </View>

      {goal && goal.status !== 'none' && (
        <View className="mx-5 mt-4 rounded-2xl bg-white p-5">
          <Text className="block text-base font-bold text-heading">当前目标</Text>
          <Text className="mt-2 block text-sm text-muted">
            目标体重：{goal.target_weight_kg} kg · 期限：{goal.deadline || '未设置'}
          </Text>
        </View>
      )}

      {needsOnboarding && (
        <View className="mx-5 mt-4">
          <Button className="rounded-xl bg-primary" onClick={goOnboarding}>
            完成引导设置
          </Button>
        </View>
      )}

      <View className="mx-5 mt-4">
        <PrivacyButton
          text={privacyAgreed ? '已同意隐私政策' : '同意隐私政策'}
          onAgree={agreePrivacy}
        />
      </View>

      {error && (
        <View className="mx-5 mt-4 rounded-2xl bg-white p-4">
          <Text className="block text-sm text-danger">{error}</Text>
          <Button className="mt-2 rounded-xl bg-outline" onClick={load}>
            重试
          </Button>
        </View>
      )}
    </View>
  )
}

export default TodayPage
