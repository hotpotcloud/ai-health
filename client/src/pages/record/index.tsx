import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'
import {
  addWater,
  doCheckin,
  getToday,
  listCheckins,
  type TodayOverview,
} from '../../services/api'

function RecordPage() {
  const [today, setToday] = useState<TodayOverview | null>(null)
  const [monthCount, setMonthCount] = useState(0)
  const [busy, setBusy] = useState<'water' | 'checkin' | null>(null)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setError('')
      const [todayData, checkins] = await Promise.all([
        getToday(),
        listCheckins(new Date().toISOString().slice(0, 7)),
      ])
      setToday(todayData)
      setMonthCount(checkins.length)
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const go = (url: string) => Taro.navigateTo({ url })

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

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">记录</Text>
          <Text className="header-sub">把每天的小变化留下来</Text>
        </View>
        <Text className="date-label">{today?.local_date.replace(/-/g, ' / ') || ''}</Text>
      </View>

      <View className="editorial-intro">
        <Text className="section-kicker">DAILY LOG</Text>
        <Text className="display-title" style={{ marginTop: '12rpx' }}>今天，记下这些</Text>
        <Text className="display-copy">不用事无巨细。抓住最重要的体重、饮食、饮水和打卡，就已经很好。</Text>
      </View>

      <View className="screen-pad">
        <View className="metric-strip" style={{ borderTop: 'none', paddingTop: 0 }}>
          <View className="metric">
            <Text className="metric-label">体重</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{today?.current_weight_kg ?? '--'}</Text>
              <Text className="metric-unit">kg</Text>
            </View>
          </View>
          <View className="metric">
            <Text className="metric-label">摄入</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{today?.meals_kcal ?? 0}</Text>
              <Text className="metric-unit">kcal</Text>
            </View>
          </View>
          <View className="metric">
            <Text className="metric-label">饮水</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text className="metric-value">{today?.water_ml ?? 0}</Text>
              <Text className="metric-unit">ml</Text>
            </View>
          </View>
        </View>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">记录分类</Text>
          <Text className="tag">ADD ENTRY</Text>
        </View>
        <View className="list">
          <View className="list-row" onClick={() => go('/record/pages/weight/index')}>
            <View className="list-icon"><Icon name="weight" size={38} color="#3E6B4F" /></View>
            <View className="list-main">
              <Text className="list-title">体重记录</Text>
              <Text className="list-sub">观察趋势，不被单日波动影响</Text>
            </View>
            <Icon name="chevron" size={28} color="#6B786D" />
          </View>
          <View className="list-row" onClick={() => go('/record/pages/meal/index')}>
            <View className="list-icon tone-clay"><Icon name="meal" size={38} color="#B86B4B" /></View>
            <View className="list-main">
              <Text className="list-title">饮食记录</Text>
              <Text className="list-sub">记下吃了什么，以及大致热量</Text>
            </View>
            <Icon name="chevron" size={28} color="#6B786D" />
          </View>
          <View className="list-row" onClick={drink}>
            <View className="list-icon tone-water"><Icon name="water" size={38} color="#5F8390" /></View>
            <View className="list-main">
              <Text className="list-title">饮水记录</Text>
              <Text className="list-sub">{busy === 'water' ? '正在记录…' : '轻触增加 250 ml'}</Text>
            </View>
            <Text className="list-value">{today?.water_ml ?? 0}<Text className="metric-unit">ml</Text></Text>
          </View>
          <View className="list-row" onClick={checkin}>
            <View className="list-icon"><Icon name={today?.checked_in ? 'check' : 'calendar'} size={38} color="#3E6B4F" /></View>
            <View className="list-main">
              <Text className="list-title">每日打卡</Text>
              <Text className="list-sub">{today?.checked_in ? '今天已完成，做得很好' : busy === 'checkin' ? '正在打卡…' : '为今天留下一个完成标记'}</Text>
            </View>
            <Text className="tag">{today?.checked_in ? 'DONE' : 'CHECK IN'}</Text>
          </View>
        </View>
      </View>

      <View className="section">
        <View className="section-head">
          <View>
            <Text className="section-title">本月坚持</Text>
            <Text className="hint" style={{ marginTop: '8rpx' }}>记录的次数，不如记录的习惯重要。</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text className="balance-number" style={{ fontSize: '64rpx' }}>{monthCount}</Text>
            <Text className="metric-unit">天</Text>
          </View>
        </View>
        <View className="progress-track">
          <View className="progress-fill" style={{ width: `${Math.min(100, (monthCount / 30) * 100)}%` }} />
        </View>
      </View>

      {error && <Text className="error screen-pad">{error}</Text>}
    </View>
  )
}

export default RecordPage
