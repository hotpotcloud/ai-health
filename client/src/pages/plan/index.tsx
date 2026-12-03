import { Text, View } from 'virtual:taro/components'

function PlanPage() {
  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">我的方案</Text>
          <Text className="ui-topbar-sub">饮食与运动安排</Text>
        </View>
      </View>
      <View className="ui-wrap">
        <View className="ui-card">
          <View className="ui-empty">
            <Text className="ui-empty-icon">📋</Text>
            <Text className="ui-empty-text">AI 方案将在后续版本提供</Text>
            <Text className="ui-hint" style={{ textAlign: 'center' }}>
              当前版本可先通过基础热量目标与记录功能管理健康。
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export default PlanPage
