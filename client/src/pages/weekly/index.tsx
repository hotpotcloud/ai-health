import { Text, View } from 'virtual:taro/components'

function WeeklyPage() {
  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">周报详情</Text>
          <Text className="ui-topbar-sub">每周进步，一目了然</Text>
        </View>
      </View>
      <View className="ui-wrap">
        <View className="ui-card">
          <View className="ui-empty">
            <Text className="ui-empty-icon">📊</Text>
            <Text className="ui-empty-text">AI 周报解读将在后续版本提供</Text>
            <Text className="ui-hint" style={{ textAlign: 'center' }}>
              当前可在「报告」页查看体重趋势、能量进度与打卡统计。
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export default WeeklyPage
