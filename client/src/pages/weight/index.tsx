import { useEffect, useState } from 'react'
import Taro from 'virtual:taro/api'
import { Button, Input, Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'
import { addWeight, listWeights, type WeightRecord } from '../../services/api'

function WeightPage() {
  const [value, setValue] = useState('')
  const [rows, setRows] = useState<WeightRecord[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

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
    setSaving(true)
    try {
      setError('')
      await addWeight(weight)
      setValue('')
      load()
      Taro.showToast({ title: '已保存', icon: 'success' })
    } catch (e) {
      setError(e instanceof Error ? e.message : '记录失败')
    } finally {
      setSaving(false)
    }
  }

  const change =
    rows.length >= 2
      ? Math.round((rows[0].weight_kg - rows[rows.length - 1].weight_kg) * 10) / 10
      : null

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">体重记录</Text>
          <Text className="header-sub">看趋势，不纠结单日数字</Text>
        </View>
        <View className="avatar"><Icon name="weight" size={34} color="#2C513B" /></View>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">记录今日体重</Text>
          <Text className="tag">KG</Text>
        </View>
        <Input
          className="field"
          type="digit"
          value={value}
          placeholder="例如 70.5"
          onInput={(e: { detail: { value: string } }) => setValue(e.detail.value)}
        />
        <Button className="button-primary" style={{ marginTop: '24rpx' }} disabled={saving} onClick={submit}>
          {saving ? '保存中…' : '保存记录'}
        </Button>
        <Text className="hint">建议在晨起、如厕后、进食前称重，条件保持一致更有参考价值。</Text>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">历史记录</Text>
          <Text className="tag">
            {change !== null ? `累计变化 ${change > 0 ? '+' : ''}${change} kg` : `${rows.length} 条`}
          </Text>
        </View>
        {rows.length === 0 ? (
          <View className="empty">
            <View className="empty-icon"><Icon name="weight" size={52} color="#3E6B4F" /></View>
            <Text className="empty-title">从今天开始</Text>
            <Text className="empty-copy">写下第一个体重，之后就能看到自己的变化轨迹。</Text>
          </View>
        ) : (
          <View className="list">
            {rows.map((row, index) => (
              <View key={row.id} className="list-row">
                <View className="list-icon"><Icon name="weight" size={34} color="#3E6B4F" /></View>
                <View className="list-main">
                  <Text className="list-title">{row.local_date}</Text>
                  <Text className="list-sub">{index === 0 ? '最近一次记录' : '历史记录'}</Text>
                </View>
                <Text className="list-value">{row.weight_kg}<Text className="metric-unit">kg</Text></Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {error && <Text className="error screen-pad">{error}</Text>}
    </View>
  )
}

export default WeightPage
