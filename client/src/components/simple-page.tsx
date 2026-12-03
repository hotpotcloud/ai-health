import { Text, View } from 'virtual:taro/components'
import { PageHeader } from './page-header'

export function SimplePage({ title, note }: { title: string; note: string }) {
  return (
    <View className="flex min-h-screen flex-col bg-canvas">
      <PageHeader title={title} />
      <View className="mx-5 rounded-2xl border border-outline bg-white p-5">
        <Text className="block text-base text-heading">{note}</Text>
      </View>
    </View>
  )
}
