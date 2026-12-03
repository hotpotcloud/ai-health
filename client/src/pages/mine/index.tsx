import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Text, View } from 'virtual:taro/components'
import {
  getGoal,
  getMe,
  getProfile,
  logout,
  type Goal,
  type Me,
  type Profile,
} from '../../services/api'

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

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">我的</Text>
          <Text className="ui-topbar-sub">你的健康档案</Text>
        </View>
      </View>

      <View className="ui-wrap">
        <View className="ui-card" style={{ background: 'linear-gradient(135deg, #0e6b43 0%, #1f8a5b 100%)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View className="ui-avatar" style={{ background: 'rgba(255,255,255,0.18)', boxShadow: 'none' }}>
              {me?.nickname?.slice(0, 1) || '健'}
            </View>
            <View style={{ marginLeft: '24rpx' }}>
              <Text style={{ fontSize: '36rpx', fontWeight: '700', color: '#ffffff' }}>
                {me?.nickname || '健康伙伴'}
              </Text>
              <Text style={{ fontSize: '22rpx', color: 'rgba(255,255,255,0.75)', marginTop: '6rpx' }}>
                保持热爱，继续前行
              </Text>
            </View>
          </View>
          <View className="ui-stat-row" style={{ marginTop: '36rpx' }}>
            <View className="ui-stat">
              <Text style={{ fontSize: '22rpx', color: 'rgba(255,255,255,0.7)' }}>年龄</Text>
              <Text style={{ fontSize: '36rpx', fontWeight: '700', color: '#ffffff', marginTop: '6rpx' }}>
                {profile?.age ?? '--'}
              </Text>
            </View>
            <View className="ui-stat">
              <Text style={{ fontSize: '22rpx', color: 'rgba(255,255,255,0.7)' }}>身高</Text>
              <Text style={{ fontSize: '36rpx', fontWeight: '700', color: '#ffffff', marginTop: '6rpx' }}>
                {profile?.height_cm ?? '--'} cm
              </Text>
            </View>
            <View className="ui-stat">
              <Text style={{ fontSize: '22rpx', color: 'rgba(255,255,255,0.7)' }}>BMI</Text>
              <Text style={{ fontSize: '36rpx', fontWeight: '700', color: '#ffffff', marginTop: '6rpx' }}>
                {profile?.bmi ?? '--'}
              </Text>
            </View>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">我的目标</Text>
            <Text className="ui-badge">{goal?.status === 'active' ? '进行中' : '未设置'}</Text>
          </View>
          {goal && goal.status === 'active' ? (
            <View className="ui-stat-row">
              <View className="ui-stat">
                <Text className="ui-stat-label">目标体重</Text>
                <Text className="ui-stat-value">{goal.target_weight_kg}<Text className="ui-stat-unit">kg</Text></Text>
              </View>
              <View className="ui-stat">
                <Text className="ui-stat-label">每周节奏</Text>
                <Text className="ui-stat-value">{goal.pace_kg_per_week ?? 0.5}<Text className="ui-stat-unit">kg</Text></Text>
              </View>
              <View className="ui-stat">
                <Text className="ui-stat-label">目标日期</Text>
                <Text className="ui-stat-value" style={{ fontSize: '26rpx' }}>{goal.deadline || '待定'}</Text>
              </View>
            </View>
          ) : (
            <View className="ui-empty">
              <Text className="ui-empty-icon">🎯</Text>
              <Text className="ui-empty-text">设置目标，让努力更有方向</Text>
            </View>
          )}
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">更多</Text>
          </View>
          <View className="ui-timeline-item" onClick={() => go('/me/pages/plan/index')}>
            <View className="ui-timeline-dot ui-quick-green"><Text>📋</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">我的方案</Text>
              <Text className="ui-timeline-sub">饮食与运动计划</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
          <View className="ui-timeline-item">
            <View className="ui-timeline-dot ui-quick-orange"><Text>🏅</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">成就</Text>
              <Text className="ui-timeline-sub">解锁你的健康里程碑</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
          <View className="ui-timeline-item">
            <View className="ui-timeline-dot ui-quick-blue"><Text>⚙️</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">设置</Text>
              <Text className="ui-timeline-sub">隐私、配额与账号</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
        </View>

        <Button className="ui-btn-ghost" style={{ marginTop: '32rpx' }} onClick={logout}>
          退出登录
        </Button>
      </View>
    </View>
  )
}

export default MinePage
