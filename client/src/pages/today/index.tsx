import { Text, View } from 'virtual:taro/components'
import { PageHeader } from '../../components/page-header'
import { PrivacyButton } from '../../components/privacy-button'

function TodayPage() {
  return (
    <View className="flex min-h-screen flex-col bg-canvas">
      <PageHeader title="今日" />
      <View className="mx-5 rounded-2xl bg-primary-surface p-5">
        <Text className="block text-2xl font-bold text-heading">技术验证页</Text>
        <Text className="mt-2 block text-sm text-muted">React 19 + Tailwind v4 样式生效</Text>
      </View>

      {/* 验证点：隐私授权按钮走原生组件，open-type 由原生 wxml 直接声明 */}
      <View className="mx-5 mt-5">
        <PrivacyButton text="同意隐私协议" onAgree={() => console.log('privacy agreed')} />
      </View>
    </View>
  )
}

export default TodayPage
