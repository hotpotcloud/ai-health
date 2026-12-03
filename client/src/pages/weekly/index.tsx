import { Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'

function WeeklyPage() {
  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">周报</Text>
          <Text className="header-sub">每周回看，轻装前进</Text>
        </View>
        <Text className="date-label">WEEKLY</Text>
      </View>
      <View className="editorial-intro">
        <Text className="section-kicker">WEEK IN REVIEW</Text>
        <Text className="display-title" style={{ marginTop: '12rpx' }}>看见这一周的努力</Text>
        <Text className="display-copy">周报会汇总体重、能量与打卡变化，并给出下一周最容易执行的一步。</Text>
      </View>
      <View className="screen-pad">
        <View className="empty" style={{ paddingTop: '96rpx' }}>
          <View className="empty-icon"><Icon name="trend" size={56} color="#3E6B4F" /></View>
          <Text className="empty-title">AI 周报解读即将开放</Text>
          <Text className="empty-copy">当前可在「报告」页查看体重趋势、能量进度与打卡统计。</Text>
          <Text className="tag" style={{ marginTop: '28rpx' }}>COMING SOON</Text>
        </View>
      </View>
    </View>
  )
}

export default WeeklyPage
