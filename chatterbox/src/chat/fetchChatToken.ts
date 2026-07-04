import type { ChatToken } from 'amazon-ivs-chat-messaging'

// AWSチュートリアル Part 1「トークンプロバイダーの作成」
// バックエンドへトークン発行を依頼するための入力を定義します。
export type UserCapability =
  | 'DELETE_MESSAGE'
  | 'DISCONNECT_USER'
  | 'SEND_MESSAGE'

interface FetchChatTokenOptions {
  backendBaseUrl: string
  roomIdentifier: string
  userId: string
  capabilities?: UserCapability[]
  attributes?: Record<string, string>
  sessionDurationInMinutes?: number
}

function parseTokenResponse(value: unknown): ChatToken {
  if (!value || typeof value !== 'object') {
    throw new Error('トークンサーバーのレスポンス形式が不正です。')
  }

  const response = value as Record<string, unknown>
  if (typeof response.token !== 'string' || response.token.length === 0) {
    throw new Error('トークンサーバーのレスポンスにtokenがありません。')
  }

  return {
    token: response.token,
    sessionExpirationTime: parseOptionalDate(
      response.sessionExpirationTime,
      'sessionExpirationTime',
    ),
    tokenExpirationTime: parseOptionalDate(
      response.tokenExpirationTime,
      'tokenExpirationTime',
    ),
  }
}

function parseOptionalDate(value: unknown, fieldName: string) {
  if (value === undefined || value === null) {
    return undefined
  }

  if (typeof value !== 'string') {
    throw new Error(`トークンサーバーの${fieldName}が文字列ではありません。`)
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new Error(`トークンサーバーの${fieldName}が不正な日時です。`)
  }

  return date
}

export async function fetchChatToken({
  backendBaseUrl,
  roomIdentifier,
  userId,
  capabilities = [],
  attributes,
  sessionDurationInMinutes,
}: FetchChatTokenOptions): Promise<ChatToken> {
  // AWSチュートリアル Part 1「トークンプロバイダーの作成」
  // AWS認証情報はブラウザへ渡さず、バックエンドからChatTokenだけを取得します。
  const endpoint = `${backendBaseUrl.replace(/\/+$/, '')}/create_chat_token`
  let response: Response

  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomIdentifier,
        userId,
        capabilities,
        attributes,
        sessionDurationInMinutes,
      }),
    })
  } catch {
    throw new Error(
      `トークンサーバーへ接続できませんでした（${endpoint}）。バックエンドの起動状態とCORS設定を確認してください。`,
    )
  }

  const responseBody = await response.text()

  if (!response.ok) {
    throw new Error(
      `チャットトークンの取得に失敗しました（HTTP ${response.status}）${
        responseBody ? `: ${responseBody}` : ''
      }`,
    )
  }

  try {
    return parseTokenResponse(JSON.parse(responseBody))
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('トークンサーバーからJSON以外の応答を受信しました。')
    }
    throw error
  }
}
