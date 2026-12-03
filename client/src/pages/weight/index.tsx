import { useEffect, useState } from 'react'
import { Button, Input, Text, View } from 'virtual:taro/components'
import { addWeight, listWeights, type WeightRecord } from '../../services/api'

function WeightPage() {
  const [value, setValue] = useState('')
  const [rows, setRows] = useState<WeightRecord[]>([])
  const [error, setError] = useState('')

  const load = () => {
    listWeights()
      .then((data) => setRows([...data].reverse()))
      .catch((e) => setError(e instanceof Error ? e.message : '加载失败'))
  }

  useEffect(() => load(), [])

  const submit = async () => {
    const weight = Number(value)
    if (!weight || weight <= 0) {
      setError('请输入有效体重')
      return
    }
    try {
      setError('')
      await addWeight(weight)
      setValue('')
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : '记录失败')
    }
  }

  const change =
    rows.length >= 2
      ? Math.round((rows[0].weight_kg - rows[rows.length - 1].weight_kg) * 10) / 10
      : null

  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">体重记录</Text>
          <Text className="ui-topbar-sub">每一次记录都算数</Text>
        </View>
      </View>

      <View className="ui-wrap">
        <View className="ui-card">
          <View className="ui-section-head">
            <Text className="ui-section-title">记录今日体重</Text>
            <Text className="ui-badge">kg</Text>
          </View>
          <Input
            className="ui-input"
            type="number"
            value={value}
            placeholder="例如 70.5"
            onInput={(e: { detail: { value: string } }) => setValue(e.detail.value)}
          />
          <Button className="ui-btn-primary" style={{ marginTop: '24rpx' }} onClick={submit}>
            保存记录
          </Button>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">历史记录</Text>
            <Text className="ui-section-more">
              {change !== null ? `累计变化 ${change > 0 ? '+' : ''}${change} kg` : `${rows.length} 条`}
            </Text>
          </View>
          {rows.length === 0 ? (
            <View className="ui-empty">
              <Text className="ui-empty-icon">⚖️</Text>
              <Text className="ui-empty-text">暂无记录，写下第一个体重吧</Text>
            </View>
          ) : (
            rows.map((row) => (
              <View key={row.id} className="ui-timeline-item">
                <View className="ui-timeline-dot ui-quick-green"><Text>⚖️</Text></View>
                <View className="ui-timeline-main">
                  <Text className="ui-timeline-title">{row.weight_kg} kg</Text>
                  <Text className="ui-timeline-sub">{row.local_date}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {error && <Text className="ui-error">{error}</Text>}
      </View>
    </View>
  )
}

export default WeightPage
