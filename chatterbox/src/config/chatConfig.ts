export interface ChatConfig {
  regionOrUrl: string
  backendBaseUrl: string
  roomIdentifier: string
}

// AWSチュートリアル Part 1「チャットルームに接続する」
// AWSチュートリアル Part 1「トークンプロバイダーの作成」
// Viteの環境変数をChatRoomとトークン取得処理で使う設定へまとめます。
export const chatConfig: ChatConfig = {
  regionOrUrl: import.meta.env.VITE_AWS_REGION?.trim() ?? '',
  backendBaseUrl: import.meta.env.VITE_BACKEND_BASE_URL?.trim() ?? '',
  roomIdentifier: import.meta.env.VITE_ROOM_ID?.trim() ?? '',
}

export const chatUserId =
  import.meta.env.VITE_CHAT_USER_ID?.trim() || 'Mike'

export const missingChatConfigKeys = [
  ['VITE_AWS_REGION', chatConfig.regionOrUrl],
  ['VITE_BACKEND_BASE_URL', chatConfig.backendBaseUrl],
  ['VITE_ROOM_ID', chatConfig.roomIdentifier],
]
  .filter(([, value]) => !value)
  .map(([name]) => name)

export const isChatConfigured = missingChatConfigKeys.length === 0
