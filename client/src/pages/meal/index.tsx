import { useEffect, useState } from 'react'
import { Button, Input, Text, View } from 'virtual:taro/components'
import { addMeal, listMeals, type MealRecord } from '../../services/api'

function MealPage() {
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [rows, setRows] = useState<MealRecord[]>([])
  const [error, setError] = useState('')

  const load = () => {
    listMeals()
      .then(setRows)
      .catch((e) => setError(e instanceof Error ? e.message : '加载失败'))
  }

  useEffect(() => load(), [])

  const submit = async () => {
    const kcal = Number(calories)
    if (!name.trim() || !kcal || kcal <= 0) {
      setError('请填写饮食名称与热量')
      return
    }
    try {
      setError('')
      await addMeal(kcal, name.trim())
      setName('')
      setCalories('')
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : '记录失败')
    }
  }

  const total = rows.reduce((sum, row) => sum + row.calories, 0)

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">饮食记录</Text>
          <Text className="ui-topbar-sub">好好吃饭，好好生活</Text>
        </View>
      </View>

      <View className="ui-wrap">
        <View className="ui-card">
          <View className="ui-section-head">
            <Text className="ui-section-title">添加一餐</Text>
            <Text className="ui-badge">手动记录</Text>
          </View>
          <Text className="ui-field-label">饮食名称</Text>
          <Input
            className="ui-input"
            value={name}
            placeholder="例如 午餐：米饭 + 鸡胸肉"
            onInput={(e: { detail: { value: string } }) => setName(e.detail.value)}
          />
          <Text className="ui-field-label" style={{ marginTop: '24rpx' }}>热量（kcal）</Text>
          <Input
            className="ui-input"
            type="number"
            value={calories}
            placeholder="例如 500"
            onInput={(e: { detail: { value: string } }) => setCalories(e.detail.value)}
          />
          <Button className="ui-btn-primary" style={{ marginTop: '24rpx' }} onClick={submit}>
            保存记录
          </Button>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">今日饮食</Text>
            <Text className="ui-section-more">合计 {total} kcal</Text>
          </View>
          {rows.length === 0 ? (
            <View className="ui-empty">
              <Text className="ui-empty-icon">🍽️</Text>
              <Text className="ui-empty-text">还没有饮食记录</Text>
            </View>
          ) : (
            rows.map((row) => (
              <View key={row.id} className="ui-timeline-item">
                <View className="ui-timeline-dot ui-quick-orange"><Text>🍽️</Text></View>
                <View className="ui-timeline-main">
                  <Text className="ui-timeline-title">
                    {row.items.map((item) => item.name).join('、')}
                  </Text>
                  <Text className="ui-timeline-sub">{row.source === 'manual' ? '手动记录' : row.source}</Text>
                </View>
                <Text className="ui-timeline-value">{row.calories} kcal</Text>
              </View>
            ))
          )}
        </View>

        {error && <Text className="ui-error">{error}</Text>}
      </View>
    </View>
  )
}

export default MealPage
