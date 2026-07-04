import type { ChangeEvent } from 'react'

interface MessageInputProps {
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
}

// AWSチュートリアル Part 1「メッセージ入力の作成」
// 送信前のメッセージを親コンポーネントで管理する制御コンポーネントです。
export function MessageInput({
  value,
  onValueChange,
  disabled = false,
}: MessageInputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onValueChange(event.target.value)
  }

  return (
    <label className="message-input">
      <span className="visually-hidden">メッセージ</span>
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="メッセージを入力"
        autoComplete="off"
        disabled={disabled}
      />
    </label>
  )
}
