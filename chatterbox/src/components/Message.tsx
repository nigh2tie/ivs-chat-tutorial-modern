import { useState } from 'react'
import type { ChatMessage } from 'amazon-ivs-chat-messaging'

interface MessageProps {
  message: ChatMessage
  currentUserId: string
  onDelete: (messageId: string) => Promise<void>
}

const timeFormatter = new Intl.DateTimeFormat('ja-JP', {
  hour: '2-digit',
  minute: '2-digit',
})

// AWSチュートリアル Part 2「メッセージコンポーネントの作成」
// AWSチュートリアル Part 2「現在のユーザーにより送信されたメッセージの認識」
// 1件の受信済みメッセージを表示し、送信者が自分かどうかで見た目を変えます。
export function Message({
  message,
  currentUserId,
  onDelete,
}: MessageProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const isMine = message.sender.userId === currentUserId

  // AWSチュートリアル Part 2「メッセージの削除」
  // 同じメッセージに対する削除リクエストの連続送信を防ぎます。
  const handleDelete = async () => {
    if (isDeleting) {
      return
    }

    setIsDeleting(true)
    try {
      await onDelete(message.id)
    } catch {
      // エラー表示はApp側に集約します。
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <article className={`message ${isMine ? 'message--mine' : ''}`}>
      <div className="message-meta">
        <strong>{isMine ? 'あなた' : message.sender.userId}</strong>
        <time dateTime={message.sendTime.toISOString()}>
          {timeFormatter.format(message.sendTime)}
        </time>
      </div>
      <p>{message.content}</p>
      <button
        type="button"
        className="delete-button"
        onClick={handleDelete}
        disabled={isDeleting}
        aria-label={`${message.content}を削除`}
      >
        {isDeleting ? '削除中…' : '削除'}
      </button>
    </article>
  )
}
