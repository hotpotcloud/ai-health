import { useLaunch } from 'virtual:taro/api'
import type { PropsWithChildren } from 'react'
import { login } from './services/api'
import './app.css'

function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    console.log('ai-health launched')
    login()
      .then(() => console.log('ai-health login ok'))
      .catch((error) => console.error('ai-health login failed', error))
  })
  return children
}

export default App
