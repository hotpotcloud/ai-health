import { Text, View } from 'virtual:taro/components'

const QUICK_QUESTIONS = [
  '今天还能吃什么？',
  '我最近进展如何？',
  '怎么安排运动？',
  '如何保持饮水？',
]

function CoachPage() {
  return (
    <View className="ui-page">
      <View className="ui-topbar">
        <View>
          <Text className="ui-topbar-title">教练</Text>
          <Text className="ui-topbar-sub">你的专属健康伙伴</Text>
        </View>
        <View className="ui-avatar" style={{ fontSize: '36rpx' }}>✦</View>
      </View>

      <View className="ui-wrap">
        <View
          className="ui-card"
          style={{ background: 'linear-gradient(135deg, #fff0e5 0%, #ffffff 100%)' }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: '88rpx',
                height: '88rpx',
                borderRadius: '28rpx',
                background: 'linear-gradient(135deg, #ff9a62 0%, #ef7a3c 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '44rpx',
              }}
            >
              <Text>🤖</Text>
            </View>
            <View style={{ marginLeft: '24rpx' }}>
              <Text style={{ fontSize: '32rpx', fontWeight: '700', color: '#172a21' }}>
                AI 教练
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: '8rpx' }}>
                <Text className="ui-badge">AI 生成</Text>
                <Text style={{ fontSize: '22rpx', color: '#8aa093', marginLeft: '12rpx' }}>
                  即将上线
                </Text>
              </View>
            </View>
          </View>
          <Text className="ui-hint" style={{ marginTop: '24rpx' }}>
            教练会结合你的记录与画像，给出可执行的建议。所有建议都需你确认后才会生效。
          </Text>
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">试试问我</Text>
            <Text className="ui-section-more">基础模式</Text>
          </View>
          {QUICK_QUESTIONS.map((question) => (
            <View key={question} className="ui-timeline-item">
              <View className="ui-timeline-dot ui-quick-orange"><Text>💬</Text></View>
              <View className="ui-timeline-main">
                <Text className="ui-timeline-title">{question}</Text>
              </View>
              <Text className="ui-section-more">›</Text>
            </View>
          ))}
        </View>

        <View className="ui-card" style={{ marginTop: '24rpx' }}>
          <View className="ui-section-head">
            <Text className="ui-section-title">安全提示</Text>
          </View>
          <Text className="ui-hint">
            本产品仅面向成年人，提供健康管理与生活建议，不构成医疗诊断。如有疾病或特殊身体状况，请咨询专业医生。
          </Text>
        </View>
      </View>
    </View>
  )
}

export default CoachPage
