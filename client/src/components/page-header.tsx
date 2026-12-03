// 统一页面头部，避免依赖 VPT 示例工程的自定义 navigation-bar。
import { Text, View } from 'virtual:taro/components'

export function PageHeader({ title }: { title: string }) {
  return (
    <View className="flex flex-row items-center px-5 pb-3 pt-8">
      <Text className="block text-xl font-bold text-heading">{title}</Text>
    </View>
  )
}
