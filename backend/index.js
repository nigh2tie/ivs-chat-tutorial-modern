import express from "express";
import {
  CreateChatTokenCommand,
  IvschatClient,
} from "@aws-sdk/client-ivschat";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config({ path: ".env.local", quiet: true });

// AWSチュートリアル Part 1「ローカル認証サーバーおよび認可サーバーのセットアップ」
// ブラウザへAWS認証情報を渡さず、サーバー側でChatTokenを発行します。
const app = express();
const port = Number(process.env.PORT ?? 3000);

// AWS SDK for JavaScript v3のIVS Chatクライアントです。
const ivsChat = new IvschatClient({ region: process.env.AWS_REGION });

// チュートリアルのローカル開発用CORS設定です。本番環境では公開先に限定します。
const allowedOrigins = [
  "http://127.0.0.1:5173",
  "http://localhost:5173",
];

app.use(express.json());
app.use(cors({ origin: allowedOrigins }));

// AWSチュートリアル Part 1「トークンプロバイダーの作成」
// フロントエンドから受け取った情報をCreateChatTokenCommandへ渡します。
app.post("/create_chat_token", async (req, res) => {
  const {
    roomIdentifier,
    userId,
    capabilities,
    attributes,
    sessionDurationInMinutes,
  } = req.body || {};

  if (!roomIdentifier || !userId || !capabilities) {
    res.status(400).json({
      error: "Missing parameters: `roomIdentifier`, `userId`, `capabilities`",
    });
    return;
  }

  try {
    const data = await ivsChat.send(
      new CreateChatTokenCommand({
        roomIdentifier,
        userId,
        capabilities,
        attributes,
        sessionDurationInMinutes,
      }),
    );

    if (!data.token) {
      res.status(502).json({ error: "IVS Chat did not return a token" });
      return;
    }

    const { token, sessionExpirationTime, tokenExpirationTime } = data;
    res.json({ token, sessionExpirationTime, tokenExpirationTime });
  } catch (error) {
    const statusCode =
      typeof error?.$metadata?.httpStatusCode === "number"
        ? error.$metadata.httpStatusCode
        : 500;
    const errorCode =
      error instanceof Error ? error.name : "CreateChatTokenFailed";

    console.error(`CreateChatToken failed: ${errorCode}`);
    res.status(statusCode).json({ error: errorCode });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});
