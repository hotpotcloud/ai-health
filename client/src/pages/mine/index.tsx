import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'
import {
  getGoal,
  getMe,
  getProfile,
  logout,
  type Goal,
  type Me,
  type Profile,
} from '../../services/api'

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: '久坐',
  light: '轻度活动',
  moderate: '中度活动',
  high: '高强度活动',
}

function MinePage() {
  const [me, setMe] = useState<Me | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [goal, setGoal] = useState<Goal | null>(null)

  useEffect(() => {
    getMe().then(setMe).catch(() => setMe(null))
    getProfile().then(setProfile).catch(() => setProfile(null))
    getGoal().then(setGoal).catch(() => setGoal(null))
  }, [])

  const go = (url: string) => Taro.navigateTo({ url })
  const comingSoon = () => Taro.showToast({ title: '将在后续版本开放', icon: 'none' })
  const confirmLogout = () => {
    Taro.showModal({
      title: '退出登录',
      content: '退出后需要重新登录，本地记录不会删除。',
      confirmText: '退出',
      success: (result) => {
        if (result.confirm) logout()
      },
    })
  }

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">我的</Text>
          <Text className="header-sub">你的健康档案与偏好</Text>
        </View>
        <Text className="date-label">PROFILE</Text>
      </View>

      <View className="profile-head">
        <View className="profile-avatar">{me?.nickname?.slice(0, 1) || '健'}</View>
        <View style={{ marginLeft: '24rpx', flex: 1 }}>
          <Text className="profile-name">{me?.nickname || '健康伙伴'}</Text>
          <Text className="profile-tagline">按自己的节奏，慢慢变好</Text>
        </View>
      </View>

      <View className="screen-pad">
        <View className="data-grid" style={{ padding: 0 }}>
          <View className="data-cell">
            <Text className="metric-label">年龄</Text>
            <Text className="list-value" style={{ display: 'block', marginTop: '8rpx' }}>{profile?.age ?? '--'}<Text className="metric-unit">岁</Text></Text>
          </View>
          <View className="data-cell">
            <Text className="metric-label">身高</Text>
            <Text className="list-value" style={{ display: 'block', marginTop: '8rpx' }}>{profile?.height_cm ?? '--'}<Text className="metric-unit">cm</Text></Text>
          </View>
          <View className="data-cell">
            <Text className="metric-label">BMI</Text>
            <Text className="list-value" style={{ display: 'block', marginTop: '8rpx' }}>{profile?.bmi ?? '--'}</Text>
          </View>
          <View className="data-cell">
            <Text className="metric-label">活动水平</Text>
            <Text className="list-title" style={{ display: 'block', marginTop: '12rpx' }}>
              {ACTIVITY_LABELS[profile?.activity_level || ''] || '待完善'}
            </Text>
          </View>
        </View>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">我的目标</Text>
          <Text className="tag">{goal?.status === 'active' ? 'ACTIVE' : 'NOT SET'}</Text>
        </View>
        {goal && goal.status === 'active' ? (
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
        ) : (
          <View className="empty">
            <View className="empty-icon"><Icon name="target" size={52} color="#3E6B4F" /></View>
            <Text className="empty-title">给努力一个方向</Text>
            <Text className="empty-copy">设置一个安全、可坚持的目标，比追求最快速度更重要。</Text>
            <Button className="button-secondary" style={{ marginTop: '24rpx' }} onClick={() => go('/pages/onboarding/index')}>
              设置目标
            </Button>
          </View>
        )}
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">更多</Text>
          <Text className="tag">MORE</Text>
        </View>
        <View className="list">
          <View className="list-row" onClick={() => go('/me/pages/plan/index')}>
            <View className="list-icon"><Icon name="record" size={36} color="#3E6B4F" /></View>
            <View className="list-main">
              <Text className="list-title">我的方案</Text>
              <Text className="list-sub">饮食与运动计划</Text>
            </View>
            <Icon name="chevron" size={28} color="#6B786D" />
          </View>
          <View className="list-row" onClick={comingSoon}>
            <View className="list-icon tone-sand"><Icon name="target" size={36} color="#B86B4B" /></View>
            <View className="list-main">
              <Text className="list-title">成就</Text>
              <Text className="list-sub">解锁你的健康里程碑</Text>
            </View>
            <Text className="tag">SOON</Text>
          </View>
          <View className="list-row" onClick={comingSoon}>
            <View className="list-icon tone-water"><Icon name="settings" size={36} color="#5F8390" /></View>
            <View className="list-main">
              <Text className="list-title">设置</Text>
              <Text className="list-sub">隐私、配额与账号</Text>
            </View>
            <Text className="tag">SOON</Text>
          </View>
        </View>
      </View>

      <View className="section">
        <Button className="button-quiet" onClick={confirmLogout}>退出登录</Button>
        <Text className="footer-note">知食 · 轻生活{'\n'}让健康回到日常</Text>
      </View>
    </View>
  )
}

export default MinePage
