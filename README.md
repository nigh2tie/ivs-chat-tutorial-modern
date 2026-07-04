# Amazon IVS Chat Tutorial - Modernized

Amazon IVS ChatのJavaScriptチュートリアルを、2026年時点のNode.js、AWS SDK for JavaScript v3、React 19、TypeScript、Viteで動かすサンプルです。

対象となるAWS公式チュートリアル：

- [Part 1: チャットルーム](https://docs.aws.amazon.com/ja_jp/ivs/latest/ChatUserGuide/chat-sdk-js-tutorial-chat-rooms.html)
- [Part 2: メッセージとイベント](https://docs.aws.amazon.com/ja_jp/ivs/latest/ChatUserGuide/chat-sdk-js-tutorial-messages-events.html)

ソースコードには`// AWSチュートリアル Part 1 ...`のようなコメントを付け、公式チュートリアルのどの節に対応する処理かを追えるようにしています。

## このリポジトリで変更したもの

- AWS SDK for JavaScript v2をv3へ変更
- Create React AppをReact 19＋TypeScript＋Viteへ変更
- バックエンドとフロントエンドをnpm workspacesで管理
- ルートから1回の`npm install`で依存関係をインストール
- ルートから1回の`npm run dev`で両方の開発サーバーを起動
- IVS Chat接続処理をReactコンポーネントから分離
- チュートリアル内の不足コードとプロパティ名の不整合を修正

## 構成

```text
.
├── backend/       AWS SDK v3でChatTokenを発行するExpressサーバー
├── chatterbox/    React 19＋TypeScript＋Viteのチャット画面
├── package.json   workspacesと一括コマンド
└── README.md      全体のセットアップ手順
```

フロントエンドの詳しいファイル構成とチュートリアル対応表は、[chatterbox/README.md](./chatterbox/README.md)を参照してください。

## 前提条件

- Node.js 22.12以降
- npm
- AWSアカウント
- Amazon IVS Chatルーム

## 1. AWS側の準備

AWS側の初期設定は、このリポジトリでは説明しません。次のAWS公式ドキュメントに従って設定してください。

- [AWS公式: Amazon IVS Chatの開始方法](https://docs.aws.amazon.com/ja_jp/ivs/latest/ChatUserGuide/getting-started-chat.html)
- [AWS公式: Node.jsで認証情報を設定する](https://docs.aws.amazon.com/ja_jp/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html)

### IVS Chatルームを作成する

[AWS公式: チャットルームの作成](https://docs.aws.amazon.com/ja_jp/ivs/latest/ChatUserGuide/getting-started-chat-create-room.html)に従ってルームを作成し、ARNとリージョンを控えます。

IVSの配信チャンネルとIVS Chatルームは別のリソースです。このサンプルで必要なのはIVS Chatルームです。

## 2. 依存関係をインストールする

リポジトリのルートで1回だけ実行します。

```bash
npm install
```

## 3. 環境変数を設定する

設定例をコピーします。

```bash
cp backend/.env.example backend/.env.local
cp chatterbox/.env.example chatterbox/.env.local
```

### `backend/.env.local`

コピーしたファイルの記載に従い、`AWS_REGION`とAWS認証情報を設定します。設定方法の詳細は、[AWS公式: Node.jsで認証情報を設定する](https://docs.aws.amazon.com/ja_jp/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html)を参照してください。

### `chatterbox/.env.local`

```env
VITE_AWS_REGION=ap-northeast-1
VITE_BACKEND_BASE_URL=http://127.0.0.1:3000
VITE_ROOM_ID={IVS ChatルームのARN}
VITE_CHAT_USER_ID=Q-Q
```

`AWS_REGION`、`VITE_AWS_REGION`、ルームARN内のリージョンは同じ値にします。

## 4. 開発サーバーを起動する

ルートで次を実行すると、バックエンドとフロントエンドが同時に起動します。

```bash
npm run dev
```

- フロントエンド: <http://127.0.0.1:5173/>
- トークン発行サーバー: `http://127.0.0.1:3000`

停止するときは`Ctrl+C`を押します。両方のプロセスがまとめて停止します。

個別に起動することもできます。

```bash
npm run dev:backend
npm run dev:frontend
```

## 5. 動作を確認する

1. 画面の接続状態が「接続済み」になる
2. メッセージを入力して送信できる
3. 送信したメッセージが一覧へ追加される
4. 削除ボタンでメッセージを削除できる

## 静的チェック

バックエンドの構文、フロントエンドのLintと本番ビルドをまとめて確認します。

```bash
npm run check
```

## セキュリティ上の注意

このリポジトリはチュートリアル用です。そのまま本番環境へ公開しないでください。

- AWS認証情報はバックエンドだけで扱う
- `.env`と`.env.local`をGitへコミットしない
- `VITE_`で始まる変数へ秘密情報を設定しない
- 本番環境ではCORSの許可元を実際のフロントエンドに限定する
- クライアントが要求した`capabilities`をそのまま許可しない
- 認証済みユーザーの権限をバックエンドで判定する

現在のバックエンドはチュートリアル動作を再現するため、クライアントから受け取った`SEND_MESSAGE`と`DELETE_MESSAGE`をそのままChatTokenへ設定しています。

## メッセージ履歴について

受信したメッセージはReactのstateだけに保持しています。ページを再読み込みすると表示は消えます。

履歴を再表示するには、データベースなどの永続化先と履歴取得APIを別途実装する必要があります。IVS Chat LoggingはS3、CloudWatch Logs、Kinesis Data Firehoseへ記録できますが、このサンプルではログをチャット履歴として読み戻しません。

## 既知の依存関係警告

2026年7月4日時点では、`amazon-ivs-chat-messaging@1.1.1`が内部で`uuid@9`を使用しているため、`npm audit`はmoderate 2件を報告します。自動適用できる修正版はありません。

このリポジトリでは、依存関係を非公式にメジャーバージョン上書きせず、Amazon IVS Chat Messaging SDK側の更新を待ちます。

## トラブルシューティング

### `UnrecognizedClientException`

AWS側の設定を確認してください。認証情報の設定方法は、[AWS公式ドキュメント](https://docs.aws.amazon.com/ja_jp/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html)を参照してください。

### `ResourceNotFoundException`

`VITE_ROOM_ID`が現在存在するIVS ChatルームのARNであること、認証情報のAWSアカウントがルームのアカウントと一致すること、3つのリージョン設定が一致することを確認してください。

### `Load failed`またはトークンサーバーへ接続できない

バックエンドがポート`3000`で起動していることを確認してください。バックエンドのCORSは`http://127.0.0.1:5173`と`http://localhost:5173`の2つのオリジンのみ許可しているので、それ以外のホスト名やポートでフロントエンドを開くと失敗します。

以上
