import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Canvas, Text, View } from 'virtual:taro/components'
import { getToday, listWeights, listCheckins, type TodayOverview, type WeightRecord } from '../../services/api'

function ReportPage() {
  const [today, setToday] = useState<TodayOverview | null>(null)
  const [weights, setWeights] = useState<WeightRecord[]>([])
  const [checkinCount, setCheckinCount] = useState(0)

  useEffect(() => {
    getToday().then(setToday).catch(() => setToday(null))
    listWeights().then(setWeights).catch(() => setWeights([]))
    const month = new Date().toISOString().slice(0, 7)
    listCheckins(month).then((rows) => setCheckinCount(rows.length)).catch(() => setCheckinCount(0))
  }, [])

  const weightChange =
    weights.length >= 2
      ? Math.round((weights[weights.length - 1].weight_kg - weights[0].weight_kg) * 10) / 10
      : null

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">报告</Text>
          <Text className="ui-topbar-sub">用数据看见改变</Text>
        </View>
      </View>

      <View className="ui-wrap">
        <View className="ui-card">
          <View className="ui-section-head">
            <Text className="ui-section-title">关键指标</Text>
            <Text className="ui-section-more">持续更新</Text>
          </View>
          <View className="ui-stat-row">
            <View className="ui-stat">
              <Text className="ui-stat-label">体重变化</Text>
              <Text className="ui-stat-value">
                {weightChange !== null ? `${weightChange > 0 ? '+' : ''}${weightChange}` : '--'}
                <Text className="ui-stat-unit">kg</Text>
              </Text>
            </View>
            <View className="ui-stat">
              <Text className="ui-stat-label">本月打卡</Text>
              <Text className="ui-stat-value">
                {checkinCount}
                <Text className="ui-stat-unit">天</Text>
              </Text>
            </View>
            <View className="ui-stat">
              <Text className="ui-stat-label">连续打卡</Text>
              <Text className="ui-stat-value">
                {today?.streak_days ?? 0}
                <Text className="ui-stat-unit">天</Text>
              </Text>
            </View>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">体重趋势</Text>
            <Text className="ui-section-more">近 {weights.length} 条记录</Text>
          </View>
          {weights.length > 0 ? (
            <Canvas type="2d" id="weight-chart" style={{ width: '100%', height: '280rpx' }} />
          ) : (
            <View className="ui-empty">
              <Text className="ui-empty-icon">📈</Text>
              <Text className="ui-empty-text">记录体重后，这里会显示趋势</Text>
            </View>
          )}
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">今日能量</Text>
            <Text className="ui-badge">基础模式</Text>
          </View>
          <View style={{ marginTop: '8rpx' }}>
            <Text className="ui-field-label">摄入进度</Text>
            <View className="ui-track">
              <View
                className="ui-track-fill-orange"
                style={{
                  width: `${
                    today?.target_intake_kcal
                      ? Math.min(100, Math.round((today.meals_kcal / today.target_intake_kcal) * 100))
                      : 0
                  }%`,
                }}
              />
            </View>
            <Text className="ui-hint">
              {today?.target_intake_kcal
                ? `已摄入 ${today.meals_kcal} / 目标 ${today.target_intake_kcal} kcal`
                : '完成引导后生成热量目标'}
            </Text>
          </View>
          <View style={{ marginTop: '24rpx' }}>
            <Text className="ui-field-label">饮水进度</Text>
            <View className="ui-track">
              <View
                className="ui-track-fill"
                style={{ width: `${Math.min(100, Math.round(((today?.water_ml ?? 0) / 2000) * 100))}%` }}
              />
            </View>
            <Text className="ui-hint">{today?.water_ml ?? 0} / 2000 ml</Text>
          </View>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">周报</Text>
            <Text className="ui-section-more" onClick={() => Taro.navigateTo({ url: '/report/pages/weekly/index' })}>
              查看 ›
            </Text>
          </View>
          <Text className="ui-hint">每周日为你生成一份周报，汇总体重、热量与打卡变化，并给出下一步建议。</Text>
        </View>
      </View>
    </View>
  )
}

export default ReportPage
