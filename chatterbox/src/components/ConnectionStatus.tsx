import type { ConnectionState } from 'amazon-ivs-chat-messaging'

interface ConnectionStatusProps {
  state: ConnectionState
}

const connectionLabels: Record<ConnectionState, string> = {
  disconnected: '未接続',
  connecting: '接続中',
  connected: '接続済み',
}

// AWSチュートリアル Part 1「接続の更新を確認する」
// ChatRoomの接続状態を利用者向けの表示へ変換します。
export function ConnectionStatus({ state }: ConnectionStatusProps) {
  return (
    <div
      className={`connection-status connection-status--${state}`}
      role="status"
      aria-live="polite"
    >
      <span aria-hidden="true" />
      {connectionLabels[state]}
    </div>
  )
}
