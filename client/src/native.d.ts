declare module '*privacy-button.js' {
  import type { ComponentType } from 'react'
  type PrivacyButtonProps = {
    text: string
    onAgree: () => void
  }
  const PrivacyButton: ComponentType<PrivacyButtonProps>
  export default PrivacyButton
}

declare module '*.js' {
  const value: unknown
  export default value
}
