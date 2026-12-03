import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vpt, { type VptJsonObject, type VptTarget } from 'vite-plugin-taro'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))
const fromRoot = (...segments: string[]) => path.resolve(projectRoot, ...segments)

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, 'VITE_VPT_')
  const target = (env.VITE_VPT_TARGET ?? 'wx') as VptTarget

  return {
    build: {
      outDir: fromRoot('dist', target)
    },
    plugins: [
      vpt({
        target,
        renderer: 'template',
        app: 'src/app.tsx',
        pages: [
          { path: 'pages/today/index', entry: true, config: pageConfig(target) },
          { path: 'pages/onboarding/index', config: pageConfig(target) },
          { path: 'pages/record/index', config: pageConfig(target) },
          { path: 'pages/coach/index', config: pageConfig(target) },
          { path: 'pages/report/index', config: pageConfig(target) },
          { path: 'pages/mine/index', config: pageConfig(target) },
          // 分包页面：source 仍在 src/pages/**，public route 为 /<subpackage>/<path>
          { path: 'pages/weight/index', subpackage: 'record', config: pageConfig(target) },
          { path: 'pages/meal/index', subpackage: 'record', config: pageConfig(target) },
          { path: 'pages/weekly/index', subpackage: 'report', config: pageConfig(target) },
          { path: 'pages/plan/index', subpackage: 'me', config: pageConfig(target) }
        ],
        appJson: createAppJson(target),
        projectConfigJson: {
          appid: env.VITE_VPT_WECHAT_APP_ID ?? '',
          projectname: 'ai-health',
          compileType: 'miniprogram',
          setting: {
            skylineRenderEnable: false,
            urlCheck: false,
            es6: false,
            postcss: false,
            minified: false,
            enhance: false,
            minifyWXSS: false,
            minifyWXML: false,
            compileHotReLoad: false,
            newFeature: true
          }
        }
      })
    ]
  }
})

function pageConfig(target: VptTarget): VptJsonObject {
  return target === 'wx'
    ? { navigationStyle: 'custom', navigationBarTextStyle: 'black' }
    : {}
}

function createAppJson(target: VptTarget): VptJsonObject {
  if (target !== 'wx') return {}
  return {
    lazyCodeLoading: 'requiredComponents',
    tabBar: {
      custom: false,
      color: '#64786a',
      selectedColor: '#17673d',
      backgroundColor: '#f8fbf4',
      list: [
        { pagePath: 'pages/today/index', text: '今日' },
        { pagePath: 'pages/record/index', text: '记录' },
        { pagePath: 'pages/coach/index', text: '教练' },
        { pagePath: 'pages/report/index', text: '报告' },
        { pagePath: 'pages/mine/index', text: '我的' }
      ]
    },
    window: {
      navigationStyle: 'custom',
      navigationBarTextStyle: 'black'
    }
  }
}
