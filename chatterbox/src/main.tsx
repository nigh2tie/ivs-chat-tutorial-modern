import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { chatUserId } from './config/chatConfig'
import { UserContext } from './context/UserContext'

// AWSチュートリアル Part 2「現在のユーザーにより送信されたメッセージの認識」
// React 19のContextプロバイダー記法で現在のuserIdをアプリ全体へ渡します。
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UserContext value={chatUserId}>
      <App />
    </UserContext>
  </StrictMode>,
)
