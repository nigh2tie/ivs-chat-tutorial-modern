import { createContext, useContext } from 'react'

// AWSチュートリアル Part 2「現在のユーザーにより送信されたメッセージの認識」
// 現在のuserIdを深い階層のコンポーネントから参照できるようにします。
export const UserContext = createContext<string | null>(null)

export function useUserId() {
  const userId = useContext(UserContext)

  if (userId === null) {
    throw new Error('useUserIdはUserContextの内側で使用してください。')
  }

  return userId
}
