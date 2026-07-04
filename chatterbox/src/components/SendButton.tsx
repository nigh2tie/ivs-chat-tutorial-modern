interface SendButtonProps {
  onPress: () => Promise<void>
  disabled?: boolean
  isSending?: boolean
}

// AWSチュートリアル Part 1「送信ボタンコンポーネントの作成」
// 未接続時と送信処理中はボタンを無効化できるようにします。
export function SendButton({
  onPress,
  disabled = false,
  isSending = false,
}: SendButtonProps) {
  return (
    <button type="button" onClick={onPress} disabled={disabled}>
      {isSending ? '送信中…' : '送信'}
    </button>
  )
}
