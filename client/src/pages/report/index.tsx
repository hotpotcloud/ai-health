import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'
import {
  getToday,
  listWeights,
  listCheckins,
  type TodayOverview,
  type WeightRecord,
} from '../../services/api'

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
  const chartRows = weights.slice(-7)
  const chartValues = chartRows.map((row) => row.weight_kg)
  const chartMin = chartValues.length ? Math.min(...chartValues) : 0
  const chartMax = chartValues.length ? Math.max(...chartValues) : 0
  const chartRange = chartMax - chartMin
  const intakePercent = today?.target_intake_kcal
    ? Math.min(100, Math.round((today.meals_kcal / today.target_intake_kcal) * 100))
    : 0
  const waterPercent = Math.min(100, Math.round(((today?.water_ml ?? 0) / 2000) * 100))

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">报告</Text>
          <Text className="header-sub">用数据看见改变，而不是制造焦虑</Text>
        </View>
        <Text className="date-label">OVERVIEW</Text>
      </View>

      <View className="editorial-intro">
        <Text className="section-kicker">YOUR PROGRESS</Text>
        <Text className="display-title" style={{ marginTop: '12rpx' }}>变化正在发生</Text>
        <Text className="display-copy">体重有波动很正常。把注意力放在持续记录和整体趋势上。</Text>
      </View>

      <View className="screen-pad">
        <View className="metric-strip" style={{ borderTop: 'none', paddingTop: 0 }}>
          <View className="metric">
            <Text className="metric-label">体重变化</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{weightChange !== null ? `${weightChange > 0 ? '+' : ''}${weightChange}` : '--'}</Text>
              <Text className="metric-unit">kg</Text>
            </View>
          </View>
          <View className="metric">
            <Text className="metric-label">本月打卡</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{checkinCount}</Text>
              <Text className="metric-unit">天</Text>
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

      <View className="section">
        <View className="section-head">
          <Text className="section-title">体重趋势</Text>
          <Text className="tag">LAST {chartRows.length} ENTRIES</Text>
        </View>
        {chartRows.length > 0 ? (
          <View>
            <View className="chart-frame chart-bars">
              {chartRows.map((row, index) => {
                const ratio = chartRange === 0 ? 0.55 : (row.weight_kg - chartMin) / chartRange
                return (
                  <View key={row.id} className="chart-column">
                    <Text className="chart-value">{row.weight_kg}</Text>
                    <View
                      className="chart-bar"
                      style={{ height: `${Math.round(20 + ratio * 68)}%` }}
                    />
                    <Text className="chart-label">{row.local_date.slice(5)}</Text>
                    {index === chartRows.length - 1 && <Text className="tag" style={{ marginTop: '8rpx' }}>NOW</Text>}
                  </View>
                )
              })}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: '20rpx' }}>
              <Text className="hint" style={{ marginTop: 0 }}>区间 {chartMin}–{chartMax} kg</Text>
              <Text className="hint" style={{ marginTop: 0 }}>最近 {weights.length} 条记录</Text>
            </View>
          </View>
        ) : (
          <View className="empty">
            <View className="empty-icon"><Icon name="trend" size={52} color="#3E6B4F" /></View>
            <Text className="empty-title">先留下第一个数据点</Text>
            <Text className="empty-copy">记录体重后，这里会显示你的近期趋势。</Text>
          </View>
        )}
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">今日能量</Text>
          <Text className="tag">TODAY</Text>
        </View>
        <View style={{ marginBottom: '32rpx' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text className="list-title">摄入进度</Text>
            <Text className="list-value">{intakePercent}%</Text>
          </View>
          <View className="progress-track">
            <View className="progress-fill progress-fill-clay" style={{ width: `${intakePercent}%` }} />
          </View>
          <Text className="hint">
            {today?.target_intake_kcal
              ? `已摄入 ${today.meals_kcal} / 目标 ${today.target_intake_kcal} kcal`
              : '完成引导后生成热量目标'}
          </Text>
        </View>
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text className="list-title">饮水进度</Text>
            <Text className="list-value">{waterPercent}%</Text>
          </View>
          <View className="progress-track">
            <View className="progress-fill progress-fill-water" style={{ width: `${waterPercent}%` }} />
          </View>
          <Text className="hint">{today?.water_ml ?? 0} / 2000 ml</Text>
        </View>
      </View>

      <View className="section">
        <View className="coach-question" onClick={() => Taro.navigateTo({ url: '/report/pages/weekly/index' })}>
          <View style={{ flex: 1 }}>
            <Text className="section-title">周报</Text>
            <Text className="hint">汇总体重、能量与打卡变化，给出下一步建议。</Text>
          </View>
          <Icon name="chevron" size={32} color="#3E6B4F" />
        </View>
      </View>
    </View>
  )
}

export default ReportPage
