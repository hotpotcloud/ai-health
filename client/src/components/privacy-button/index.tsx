import { defineNativeComponent } from 'virtual:taro/native'

type PrivacyButtonProps = {
    text: string
    onAgree: () => void
}

// 微信原生 button 的 open-type="agreePrivacyAuthorization" 在 Taro Button 运行时未暴露，
// 因此用原生组件承载隐私授权按钮。
export const PrivacyButton = defineNativeComponent<PrivacyButtonProps>(
    () => import('./privacy-button/privacy-button.js')
)
