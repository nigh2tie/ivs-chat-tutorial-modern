import type { ChatMessage } from 'amazon-ivs-chat-messaging'
import { Message } from './Message'

interface MessageListProps {
  messages: ChatMessage[]
  currentUserId: string
  onDelete: (messageId: string) => Promise<void>
}

// AWSチュートリアル Part 2「メッセージリストコンポーネントの作成」
// 受信済みメッセージを時系列の一覧としてMessageコンポーネントへ渡します。
export function MessageList({
  messages,
  currentUserId,
  onDelete,
}: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="empty-messages">
        <strong>メッセージはまだありません。</strong>
        <p>接続後、最初のメッセージを送信できます。</p>
      </div>
    )
  }

  return (
    <div className="message-list" aria-live="polite">
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          currentUserId={currentUserId}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
