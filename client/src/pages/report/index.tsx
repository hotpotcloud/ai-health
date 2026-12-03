import { Canvas, Text, View } from 'virtual:taro/components'
import { PageHeader } from '../../components/page-header'

function ReportPage() {
  return (
    <View className="flex min-h-screen flex-col bg-canvas">
      <PageHeader title="报告" />
      <View className="mx-5 rounded-2xl border border-outline bg-white p-5">
        <Text className="block text-base text-heading">canvas 图表验证</Text>
        {/* 验证点：canvas 组件能否编译为小程序原生组件 */}
        <Canvas type="2d" id="weight-chart" className="mt-3 h-40 w-full" />
      </View>
    </View>
  )
}

export default ReportPage
