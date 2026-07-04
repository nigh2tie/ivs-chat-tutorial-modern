# Chatterbox

Amazon IVS ChatのJavaScriptチュートリアルPart 1・Part 2を、React 19、TypeScript、Vite向けに読み替えたフロントエンドです。

AWS公式チュートリアルで扱う次の動作を確認できます。

- IVS Chatルームへの接続と接続状態の表示
- メッセージの送受信
- 自分と他ユーザーのメッセージの表示分け
- メッセージの削除と削除イベントの反映

## 前提条件

- Node.js 22.12以降
- IVS Chatルームが作成済みであること
- `../backend`のトークン発行サーバーが起動していること

フロントエンドにAWS認証情報は設定しません。ブラウザはバックエンドから一時的なチャットトークンだけを取得します。

## セットアップ

依存関係をインストールします。

```bash
npm install
```

環境変数ファイルを作成します。

```bash
cp .env.example .env.local
```

`.env.local`を実際の環境に合わせて変更します。

```env
VITE_AWS_REGION=ap-northeast-1
VITE_BACKEND_BASE_URL=http://127.0.0.1:3000
VITE_ROOM_ID=IVS ChatルームのARN
VITE_CHAT_USER_ID=Q-Q
```

| 変数 | 用途 |
| --- | --- |
| `VITE_AWS_REGION` | IVS Chatルームを作成したリージョン |
| `VITE_BACKEND_BASE_URL` | チャットトークンを発行するバックエンド |
| `VITE_ROOM_ID` | IVS ChatルームのARN |
| `VITE_CHAT_USER_ID` | チャット画面で使用するユーザーID |

`VITE_`で始まる値はブラウザへ公開されます。アクセスキーやシークレットアクセスキーは絶対に設定しないでください。

## 起動

先に`../backend`を起動し、別のターミナルで次を実行します。

```bash
npm run dev:host
```

ブラウザで`http://127.0.0.1:5173`を開きます。

`.env.local`はViteの起動時に読み込まれます。値を変更した場合は開発サーバーを再起動してください。

## コードの構成

```text
src/
├── chat/
│   └── fetchChatToken.ts      バックエンドからチャットトークンを取得
├── components/                表示に専念するReactコンポーネント
├── config/
│   └── chatConfig.ts          Vite環境変数の読み込みと不足項目の検出
├── context/
│   └── UserContext.ts         現在のユーザーIDを子コンポーネントへ共有
├── hooks/
│   └── useChatRoom.ts         接続、イベント購読、送信、削除を管理
├── App.tsx                    状態とUIコンポーネントを組み立てる画面
└── main.tsx                   Reactアプリケーションのエントリーポイント
```

`useChatRoom`はReactのStrict Modeでも接続が残らないよう、イベント購読の解除と`room.disconnect()`をクリーンアップ時に実行します。

## チュートリアルとの対応表

ソースコード内にも、対応するPartと節名を`// AWSチュートリアル ...`形式で記載しています。

| チュートリアルの項目 | 主なファイル |
| --- | --- |
| Part 1「チャットルームに接続する」 | `config/chatConfig.ts`、`hooks/useChatRoom.ts` |
| Part 1「トークンプロバイダーの作成」 | `chat/fetchChatToken.ts`、`hooks/useChatRoom.ts` |
| Part 1「接続の更新を確認する」 | `hooks/useChatRoom.ts`、`components/ConnectionStatus.tsx` |
| Part 1「送信ボタンコンポーネントの作成」 | `components/SendButton.tsx`、`App.tsx` |
| Part 1「メッセージ入力の作成」 | `components/MessageInput.tsx`、`App.tsx` |
| Part 2「チャットメッセージイベントへのサブスクライブ」 | `hooks/useChatRoom.ts` |
| Part 2「受信済みメッセージの表示」 | `hooks/useChatRoom.ts`、`components/Message.tsx` |
| Part 2「現在のユーザーにより送信されたメッセージの認識」 | `context/UserContext.ts`、`components/Message.tsx` |
| Part 2「メッセージリストコンポーネントの作成」 | `components/MessageList.tsx` |
| Part 2「メッセージの送信」 | `hooks/useChatRoom.ts`、`App.tsx` |
| Part 2「メッセージの削除」 | `hooks/useChatRoom.ts`、`components/Message.tsx` |

## AWSチュートリアルからの主な変更

- Create React Appの代わりにViteを使用
- JavaScriptの代わりにTypeScriptを使用
- `process.env`の代わりに`import.meta.env`を使用
- React 19のContextプロバイダー記法を使用
- IVS Chatの接続処理を`useChatRoom`へ分離
- 削除イベントではイベントIDではなく`messageId`を使用
- 通信失敗時に原因を画面へ表示

## 確認コマンド

Lintと本番ビルドをまとめて実行できます。

```bash
npm run check
```

## このサンプルに含まれないもの

- 認証・ログイン
- 本番環境向けの権限管理
- 過去メッセージの取得と永続化
- 本番環境向けのCORS設定

チュートリアルに合わせて、クライアントは`SEND_MESSAGE`と`DELETE_MESSAGE`をバックエンドへ要求します。実運用ではクライアントの要求をそのまま許可せず、バックエンドで認証済みユーザーの権限を判定してください。

受信メッセージはReactのstateだけに保持しています。ページを再読み込みすると表示は消えます。

## 既知の依存関係警告

2026年7月4日時点では、`amazon-ivs-chat-messaging@1.1.1`が内部で`uuid@9`を使用しているため、`npm audit`はmoderate 2件を報告します。

この警告に対して自動適用できる修正版はありません。このリポジトリでは、AWS SDKの依存関係を非公式にメジャーバージョン上書きせず、AWS側の更新を待つ方針です。

## トラブルシューティング

### 環境変数が不足している

画面に表示された変数を`.env.local`へ追加し、Viteを再起動してください。

### トークンサーバーへ接続できない

`../backend`がポート`3000`で起動していることと、`VITE_BACKEND_BASE_URL`を確認してください。`localhost`と`127.0.0.1`は別のオリジンとして扱われるため、このREADMEでは`127.0.0.1`に統一しています。

### `ResourceNotFoundException`になる

`VITE_ROOM_ID`が現在存在するIVS ChatルームのARNであることと、`VITE_AWS_REGION`がルームのリージョンと一致していることを確認してください。
