import { useEffect, useState } from 'react'
import { Button, Input, Text, View } from 'virtual:taro/components'
import { PageHeader } from '../../components/page-header'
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

  return (
    <View className="flex min-h-screen flex-col bg-canvas">
      <PageHeader title="体重记录" />
      <View className="mx-5 rounded-2xl bg-white p-5">
        <Text className="block text-sm text-muted">今日体重（kg）</Text>
        <Input
          className="mt-2 rounded-xl bg-canvas p-3"
          type="number"
          value={value}
          placeholder="例如 70.5"
          onInput={(e: { detail: { value: string } }) => setValue(e.detail.value)}
        />
        <Button className="mt-4 rounded-xl bg-primary" onClick={submit}>
          保存记录
        </Button>
      </View>

      <View className="mx-5 mt-5 rounded-2xl bg-white p-5">
        <Text className="block text-base font-bold text-heading">历史记录</Text>
        {rows.length === 0 && (
          <Text className="mt-2 block text-sm text-muted">暂无记录</Text>
        )}
        {rows.map((row) => (
          <View key={row.id} className="mt-2 flex flex-row justify-between">
            <Text className="block text-sm text-muted">{row.local_date}</Text>
            <Text className="block text-sm font-bold text-heading">{row.weight_kg} kg</Text>
          </View>
        ))}
      </View>

      {error && <Text className="mx-5 mt-4 block text-sm text-danger">{error}</Text>}
    </View>
  )
}

export default WeightPage
