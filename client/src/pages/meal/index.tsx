import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Input, Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'
import { addMeal, listMeals, type MealRecord } from '../../services/api'

function MealPage() {
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [rows, setRows] = useState<MealRecord[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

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
    setSaving(true)
    try {
      setError('')
      await addMeal(kcal, name.trim())
      setName('')
      setCalories('')
      load()
      Taro.showToast({ title: '已保存', icon: 'success' })
    } catch (e) {
      setError(e instanceof Error ? e.message : '记录失败')
    } finally {
      setSaving(false)
    }
  }

  const total = rows.reduce((sum, row) => sum + row.calories, 0)

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">饮食记录</Text>
          <Text className="header-sub">好好吃饭，也是健康的一部分</Text>
        </View>
        <View className="avatar"><Icon name="meal" size={34} color="#B86B4B" /></View>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">添加一餐</Text>
          <Text className="tag">MANUAL</Text>
        </View>
        <Text className="field-label">吃了什么</Text>
        <Input
          className="field"
          value={name}
          placeholder="例如 午餐：米饭 + 鸡胸肉"
          onInput={(e: { detail: { value: string } }) => setName(e.detail.value)}
        />
        <Text className="field-label field-block">大致热量</Text>
        <Input
          className="field"
          type="digit"
          value={calories}
          placeholder="例如 500"
          onInput={(e: { detail: { value: string } }) => setCalories(e.detail.value)}
        />
        <Text className="hint">单位：千卡（kcal）。估算即可，准确比完美更重要。</Text>
        <Button className="button-primary" style={{ marginTop: '24rpx' }} disabled={saving} onClick={submit}>
          {saving ? '保存中…' : '保存记录'}
        </Button>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">饮食记录</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text className="balance-number" style={{ fontSize: '52rpx' }}>{total}</Text>
            <Text className="balance-unit">kcal</Text>
          </View>
        </View>
        {rows.length === 0 ? (
          <View className="empty">
            <View className="empty-icon tone-clay"><Icon name="meal" size={52} color="#B86B4B" /></View>
            <Text className="empty-title">今天还没有饮食记录</Text>
            <Text className="empty-copy">从下一餐开始，简单记下食物和大致热量。</Text>
          </View>
        ) : (
          <View className="list">
            {rows.map((row) => (
              <View key={row.id} className="list-row">
                <View className="list-icon tone-clay"><Icon name="meal" size={34} color="#B86B4B" /></View>
                <View className="list-main">
                  <Text className="list-title">{row.items.map((item) => item.name).join('、')}</Text>
                  <Text className="list-sub">{row.local_date} · {row.source === 'manual' ? '手动记录' : row.source}</Text>
                </View>
                <Text className="list-value">{row.calories}<Text className="metric-unit">kcal</Text></Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {error && <Text className="error screen-pad">{error}</Text>}
    </View>
  )
}

export default MealPage
