import { useEffect, useRef, useState } from 'react'
import {
  ChatRoom,
  DeleteMessageRequest,
  SendMessageRequest,
  type ChatMessage,
  type ConnectionState,
  type DisconnectReason,
} from 'amazon-ivs-chat-messaging'
import { fetchChatToken } from '../chat/fetchChatToken'
import type { ChatConfig } from '../config/chatConfig'

interface UseChatRoomOptions {
  config: ChatConfig
  enabled: boolean
  userId: string
}

const disconnectMessages: Partial<Record<DisconnectReason, string>> = {
  serverDisconnect: 'サーバーによって接続が終了されました。',
  socketError: 'IVS Chatとの接続を確立できませんでした。',
  fetchTokenError: 'チャットトークンを取得できませんでした。',
}

function toErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : '不明なエラーが発生しました。'
}

export function useChatRoom({
  config,
  enabled,
  userId,
}: UseChatRoomOptions) {
  const roomRef = useRef<ChatRoom | null>(null)
  const isSendingRef = useRef(false)
  const [connectionState, setConnectionState] =
    useState<ConnectionState>('disconnected')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) {
      return
    }

    let isActive = true
    // AWSチュートリアル Part 1「チャットルームに接続する」
    // ChatRoomを生成し、必要になったタイミングで新しいChatTokenを取得させます。
    const room = new ChatRoom({
      regionOrUrl: config.regionOrUrl,
      tokenProvider: async () => {
        // AWSチュートリアル Part 1「トークンプロバイダーの作成」
        try {
          const token = await fetchChatToken({
            backendBaseUrl: config.backendBaseUrl,
            roomIdentifier: config.roomIdentifier,
            userId,
            capabilities: ['SEND_MESSAGE', 'DELETE_MESSAGE'],
          })

          if (isActive) {
            setErrorMessage(null)
          }

          return token
        } catch (error) {
          if (isActive) {
            setErrorMessage(toErrorMessage(error))
          }
          throw error
        }
      },
    })
    roomRef.current = room

    // AWSチュートリアル Part 1「接続の更新を確認する」
    // 接続状態のイベントをReactのstateへ反映します。
    const unsubscribeFromConnecting = room.addListener('connecting', () => {
      setConnectionState('connecting')
    })
    const unsubscribeFromConnect = room.addListener('connect', () => {
      setConnectionState('connected')
      setErrorMessage(null)
    })
    const unsubscribeFromDisconnect = room.addListener(
      'disconnect',
      (reason) => {
        setConnectionState('disconnected')
        const message = disconnectMessages[reason]
        if (message) {
          setErrorMessage((currentMessage) => currentMessage ?? message)
        }
      },
    )

    // AWSチュートリアル Part 2「チャットメッセージイベントへのサブスクライブ」
    // AWSチュートリアル Part 2「受信済みメッセージの表示」
    // 受信したメッセージを重複させずに画面表示用の配列へ追加します。
    const unsubscribeFromMessage = room.addListener('message', (message) => {
      setMessages((currentMessages) => {
        const isDuplicate = currentMessages.some(
          (currentMessage) => currentMessage.id === message.id,
        )
        return isDuplicate ? currentMessages : [...currentMessages, message]
      })
    })

    // AWSチュートリアル Part 2「メッセージの削除」
    // 自分または他ユーザーによる削除イベントを受けて表示から取り除きます。
    const unsubscribeFromMessageDelete = room.addListener(
      'messageDelete',
      (event) => {
        // event.idは削除イベント自体のIDです。削除対象にはmessageIdを使います。
        setMessages((currentMessages) =>
          currentMessages.filter((message) => message.id !== event.messageId),
        )
      },
    )

    // AWSチュートリアル Part 1「チャットルームに接続する」
    room.connect()

    return () => {
      // React Strict Modeで再実行されても接続やイベント購読を残しません。
      isActive = false
      unsubscribeFromConnecting()
      unsubscribeFromConnect()
      unsubscribeFromDisconnect()
      unsubscribeFromMessage()
      unsubscribeFromMessageDelete()
      if (roomRef.current === room) {
        roomRef.current = null
      }
      room.disconnect()
    }
  }, [config, enabled, userId])

  // AWSチュートリアル Part 2「メッセージの送信」
  // SendMessageRequestの完了まで多重送信を防止し、成功可否を呼び出し元へ返します。
  const sendMessage = async (content: string) => {
    const room = roomRef.current
    const normalizedContent = content.trim()

    if (
      !room ||
      room.state !== 'connected' ||
      !normalizedContent ||
      isSendingRef.current
    ) {
      return false
    }

    isSendingRef.current = true
    setIsSending(true)
    setErrorMessage(null)

    try {
      await room.sendMessage(new SendMessageRequest(normalizedContent))
      return true
    } catch (error) {
      setErrorMessage(`メッセージを送信できませんでした: ${toErrorMessage(error)}`)
      return false
    } finally {
      isSendingRef.current = false
      setIsSending(false)
    }
  }

  // AWSチュートリアル Part 2「メッセージの削除」
  // 表示の削除はここでは行わず、messageDeleteイベントに一本化します。
  const deleteMessage = async (messageId: string) => {
    const room = roomRef.current

    if (!room || room.state !== 'connected') {
      throw new Error('チャットルームに接続されていません。')
    }

    setErrorMessage(null)

    try {
      await room.deleteMessage(new DeleteMessageRequest(messageId))
    } catch (error) {
      setErrorMessage(`メッセージを削除できませんでした: ${toErrorMessage(error)}`)
      throw error
    }
  }

  return {
    connectionState,
    messages,
    isSending,
    errorMessage,
    sendMessage,
    deleteMessage,
  }
}
