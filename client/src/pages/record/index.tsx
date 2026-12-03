import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Text, View } from 'virtual:taro/components'
import { getToday, listCheckins, type TodayOverview } from '../../services/api'

function RecordPage() {
  const [today, setToday] = useState<TodayOverview | null>(null)
  const [monthCount, setMonthCount] = useState(0)

  useEffect(() => {
    getToday().then(setToday).catch(() => setToday(null))
    const month = new Date().toISOString().slice(0, 7)
    listCheckins(month).then((rows) => setMonthCount(rows.length)).catch(() => setMonthCount(0))
  }, [])

  const go = (url: string) => Taro.navigateTo({ url })

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">记录</Text>
          <Text className="ui-topbar-sub">记录每一点进步</Text>
        </View>
      </View>

      <View className="ui-wrap">
        <View className="ui-card">
          <View className="ui-section-head">
            <Text className="ui-section-title">今日概览</Text>
            <Text className="ui-section-more">{today?.local_date || ''}</Text>
          </View>
          <View className="ui-stat-row">
            <View className="ui-stat">
              <Text className="ui-stat-label">体重</Text>
              <Text className="ui-stat-value">
                {today?.current_weight_kg ?? '--'}
                <Text className="ui-stat-unit">kg</Text>
              </Text>
            </View>
            <View className="ui-stat">
              <Text className="ui-stat-label">摄入</Text>
              <Text className="ui-stat-value">
                {today?.meals_kcal ?? 0}
                <Text className="ui-stat-unit">kcal</Text>
              </Text>
            </View>
            <View className="ui-stat">
              <Text className="ui-stat-label">饮水</Text>
              <Text className="ui-stat-value">
                {today?.water_ml ?? 0}
                <Text className="ui-stat-unit">ml</Text>
              </Text>
            </View>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">记录分类</Text>
            <Text className="ui-section-more">点击进入</Text>
          </View>
          <View className="ui-timeline-item" onClick={() => go('/record/pages/weight/index')}>
            <View className="ui-timeline-dot ui-quick-green"><Text>⚖️</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">体重记录</Text>
              <Text className="ui-timeline-sub">追踪体重变化趋势</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
          <View className="ui-timeline-item" onClick={() => go('/record/pages/meal/index')}>
            <View className="ui-timeline-dot ui-quick-orange"><Text>🍽️</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">饮食记录</Text>
              <Text className="ui-timeline-sub">记录每餐摄入热量</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
          <View className="ui-timeline-item">
            <View className="ui-timeline-dot ui-quick-blue"><Text>🏃</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">运动记录</Text>
              <Text className="ui-timeline-sub">记录活动与消耗</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
          <View className="ui-timeline-item">
            <View className="ui-timeline-dot ui-quick-purple"><Text>💧</Text></View>
            <View className="ui-timeline-main">
              <Text className="ui-timeline-title">饮水记录</Text>
              <Text className="ui-timeline-sub">今日 {today?.water_ml ?? 0} ml</Text>
            </View>
            <Text className="ui-section-more">›</Text>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">本月打卡</Text>
            <Text className="ui-badge">{monthCount} 天</Text>
          </View>
          <Text className="ui-hint">坚持记录，让每一天的努力都看得见。</Text>
        </View>
      </View>
    </View>
  )
}

export default RecordPage
