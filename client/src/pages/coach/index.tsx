import { useState } from 'react'
import { Input, Text, View } from 'virtual:taro/components'
import { Icon } from '../../components/icon'

const QUICK_QUESTIONS = [
  { text: '今天还能吃什么？', icon: 'meal' as const },
  { text: '我最近进展如何？', icon: 'trend' as const },
  { text: '怎么安排运动？', icon: 'flame' as const },
  { text: '如何保持饮水？', icon: 'water' as const },
]

function CoachPage() {
  const [draft, setDraft] = useState('')

  return (
    <View className="app-shell">
      <View className="screen-header">
        <View>
          <Text className="header-title">教练</Text>
          <Text className="header-sub">专业、克制，也只给需要的建议</Text>
        </View>
        <View className="avatar"><Icon name="sprout" size={34} color="#2C513B" /></View>
      </View>

      <View className="editorial-intro">
        <Text className="section-kicker">YOUR HEALTH COMPANION</Text>
        <Text className="display-title" style={{ marginTop: '12rpx' }}>先理解你，再回答你</Text>
        <Text className="display-copy">
          AI 教练会结合你的记录与画像，给出可执行的下一步。所有建议都需要你确认，才会成为计划。
        </Text>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">从一个问题开始</Text>
          <Text className="tag">COMING SOON</Text>
        </View>
        <Input
          className="coach-input"
          value={draft}
          placeholder="例如：今天下午有点饿，可以吃什么？"
          onInput={(e: { detail: { value: string } }) => setDraft(e.detail.value)}
        />
        <Text className="hint">AI 对话能力将在后续版本开放，当前可以先整理你想问的问题。</Text>
      </View>

      <View className="section">
        <View className="section-head">
          <Text className="section-title">也许你想问</Text>
          <Text className="tag">PROMPTS</Text>
        </View>
        {QUICK_QUESTIONS.map((item) => (
          <View key={item.text} className="coach-question" onClick={() => setDraft(item.text)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Icon
                name={item.icon}
                size={34}
                color={item.icon === 'meal' ? '#B86B4B' : item.icon === 'water' ? '#5F8390' : '#3E6B4F'}
              />
              <Text className="list-title" style={{ marginLeft: '20rpx' }}>{item.text}</Text>
            </View>
            <Icon name="arrow" size={28} color="#6B786D" />
          </View>
        ))}
      </View>

      <View className="section">
        <View className="notice">
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="info" size={30} color="#3E6B4F" />
            <Text className="list-title" style={{ marginLeft: '16rpx' }}>关于健康建议</Text>
          </View>
          <Text className="hint">
            本产品仅面向成年人，提供健康管理与生活建议，不构成医疗诊断。如有疾病或特殊身体状况，请咨询专业医生。
          </Text>
        </View>
      </View>
    </View>
  )
}

export default CoachPage
