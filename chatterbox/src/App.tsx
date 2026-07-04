import { useState } from 'react'
import { ConnectionStatus } from './components/ConnectionStatus'
import { MessageInput } from './components/MessageInput'
import { MessageList } from './components/MessageList'
import { SendButton } from './components/SendButton'
import {
  chatConfig,
  isChatConfigured,
  missingChatConfigKeys,
} from './config/chatConfig'
import { useUserId } from './context/UserContext'
import { useChatRoom } from './hooks/useChatRoom'
import './App.css'

function App() {
  // AWSチュートリアル Part 2「現在のユーザーにより送信されたメッセージの認識」
  const userId = useUserId()

  // AWSチュートリアル Part 1「メッセージ入力の作成」
  const [messageToSend, setMessageToSend] = useState('')

  // Part 1・Part 2のIVS Chat処理はuseChatRoomへ集約しています。
  const {
    connectionState,
    messages,
    isSending,
    errorMessage,
    sendMessage,
    deleteMessage,
  } = useChatRoom({
    config: chatConfig,
    enabled: isChatConfigured,
    userId,
  })

  // AWSチュートリアル Part 2「メッセージの送信」
  const onMessageSend = async () => {
    const wasSent = await sendMessage(messageToSend)
    if (wasSent) {
      setMessageToSend('')
    }
  }

  const isSendDisabled =
    connectionState !== 'connected' ||
    isSending ||
    messageToSend.trim().length === 0

  return (
    <main className="chat-page">
      <section className="chat-card" aria-labelledby="chat-title">
        <header className="chat-header">
          <div>
            <p className="eyebrow">Amazon IVS Chat</p>
            <h1 id="chat-title">Chatterbox</h1>
            <p className="current-user">ユーザー: {userId}</p>
          </div>
          <ConnectionStatus state={connectionState} />
        </header>

        <div className="chat-body">
          {!isChatConfigured && (
            <div className="notice notice--error" role="alert">
              <strong>環境変数が不足しています。</strong>
              <p>
                <code>{missingChatConfigKeys.join(', ')}</code>
                を<code>.env.local</code>に設定してください。
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="notice notice--error" role="alert">
              <strong>エラー</strong>
              <p>{errorMessage}</p>
            </div>
          )}

          {/* AWSチュートリアル Part 2「チャットメッセージのリストのレンダリング」 */}
          {/* AWSチュートリアル Part 2「受信済みメッセージの表示」 */}
          <MessageList
            messages={messages}
            currentUserId={userId}
            onDelete={deleteMessage}
          />
        </div>

        {/* AWSチュートリアル Part 1「メッセージ入力の作成」 */}
        {/* AWSチュートリアル Part 1「送信ボタンコンポーネントの作成」 */}
        <div className="message-bar">
          <MessageInput
            value={messageToSend}
            onValueChange={setMessageToSend}
            disabled={connectionState !== 'connected'}
          />
          <SendButton
            disabled={isSendDisabled}
            isSending={isSending}
            onPress={onMessageSend}
          />
        </div>
      </section>
    </main>
  )
}

export default App
