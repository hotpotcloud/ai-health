import { useEffect, useState } from 'react'
import { Button, Input, Text, View } from 'virtual:taro/components'
import { PageHeader } from '../../components/page-header'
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
    <View className="flex min-h-screen flex-col bg-canvas">
      <PageHeader title="饮食记录" />
      <View className="mx-5 rounded-2xl bg-white p-5">
        <Text className="block text-sm text-muted">饮食名称</Text>
        <Input
          className="mt-2 rounded-xl bg-canvas p-3"
          value={name}
          placeholder="例如 午餐：米饭 + 鸡胸肉"
          onInput={(e: { detail: { value: string } }) => setName(e.detail.value)}
        />
        <Text className="mt-4 block text-sm text-muted">热量（kcal）</Text>
        <Input
          className="mt-2 rounded-xl bg-canvas p-3"
          type="number"
          value={calories}
          placeholder="例如 500"
          onInput={(e: { detail: { value: string } }) => setCalories(e.detail.value)}
        />
        <Button className="mt-4 rounded-xl bg-primary" onClick={submit}>
          保存记录
        </Button>
      </View>

      <View className="mx-5 mt-5 rounded-2xl bg-white p-5">
        <Text className="block text-base font-bold text-heading">今日饮食 · 合计 {total} kcal</Text>
        {rows.length === 0 && <Text className="mt-2 block text-sm text-muted">暂无记录</Text>}
        {rows.map((row) => (
          <View key={row.id} className="mt-2 flex flex-row justify-between">
            <Text className="block text-sm text-muted">
              {row.items.map((item) => item.name).join('、')}
            </Text>
            <Text className="block text-sm font-bold text-heading">{row.calories} kcal</Text>
          </View>
        ))}
      </View>

      {error && <Text className="mx-5 mt-4 block text-sm text-danger">{error}</Text>}
    </View>
  )
}

export default MealPage
