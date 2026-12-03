import { Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'

function PlanPage() {
  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">我的方案</Text>
          <Text className="header-sub">把建议放进真实生活</Text>
        </View>
        <Text className="date-label">PLAN</Text>
      </View>
      <View className="editorial-intro">
        <Text className="section-kicker">PERSONALISED PLAN</Text>
        <Text className="display-title" style={{ marginTop: '12rpx' }}>适合你的，才留得下来</Text>
        <Text className="display-copy">未来的方案会结合你的口味、节奏与记录，给出可调整的饮食和运动建议。</Text>
      </View>
      <View className="screen-pad">
        <View className="empty" style={{ paddingTop: '96rpx' }}>
          <View className="empty-icon"><Icon name="record" size={56} color="#3E6B4F" /></View>
          <Text className="empty-title">AI 方案正在准备中</Text>
          <Text className="empty-copy">当前可以先通过基础热量目标与每日记录管理健康。方案生成后，你仍可以随时调整。</Text>
          <Text className="tag" style={{ marginTop: '28rpx' }}>COMING SOON</Text>
        </View>
      </View>
    </View>
  )
}

export default PlanPage
