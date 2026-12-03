interface ImportMetaEnv {
  readonly VITE_VPT_TARGET: 'wx' | 'zfb' | 'tb' | 'tt' | 'xhs' | 'h5'
  readonly VITE_VPT_WECHAT_APP_ID?: string
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
