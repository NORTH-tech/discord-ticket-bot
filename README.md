# Discord Ticket Bot

Discordサーバー向けのサポート・問い合わせ対応チケットシステムBotです。

## 機能

- 🎫 ボタンクリックで簡単にチケット作成
- 🔒 重複チケット防止機能（1ユーザー1チケット）
- 📝 HTML形式のログ保存
- ⚙️ サーバーごとのカスタマイズ設定
- 🎨 カスタマイズ可能なチケットパネル

## 必要な環境

- Node.js v18.0.0 以上
- npm v9.0.0 以上

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example` を `.env` にコピーして、以下の値を設定してください：

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
NODE_ENV=development
```

### 3. Discord Bot の作成

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセス
2. 「New Application」をクリックしてアプリケーションを作成
3. 「Bot」タブでBotを作成し、トークンを取得
4. 「OAuth2」→「URL Generator」でBotをサーバーに招待
   - SCOPES: `bot`, `applications.commands`
   - BOT PERMISSIONS: `Manage Channels`, `Manage Roles`, `Send Messages`, `Embed Links`, `Attach Files`, `Read Message History`

### 4. Bot の起動

```bash
# 開発環境（ファイル変更を監視）
npm run dev

# 本番環境
npm start
```

## 使用方法

### 初期設定

1. **スタッフロールの設定**
   ```
   /config staff-role role:@Staff
   ```

2. **ログチャンネルの設定**
   ```
   /config log-channel channel:#ticket-logs
   ```

3. **チケットカテゴリの設定**
   ```
   /config ticket-category category:チケット
   ```

4. **チケットパネルの設置**
   ```
   /setup channel:#support
   ```

### コマンド一覧

| コマンド | 説明 | 権限 |
|---------|------|------|
| `/setup` | チケットパネルを設置 | Administrator / ManageGuild |
| `/config` | サーバー設定を管理 | Administrator / ManageGuild |
| `/close` | チケットをクローズ | スタッフロール |

## プロジェクト構造

```
ticket/
├── docs/              # ドキュメント
├── src/               # ソースコード
│   ├── commands/      # スラッシュコマンド
│   ├── buttons/       # ボタンハンドラー
│   ├── events/        # イベントハンドラー
│   ├── handlers/      # ハンドラー
│   └── utils/         # ユーティリティ
├── data/              # データベース（自動生成）
└── logs/              # ログファイル（自動生成）
```

## ライセンス

MIT

## ドキュメント

詳細なドキュメントは `docs/` フォルダを参照してください：

- [要件定義書](docs/requirement.md)
- [システム設計書](docs/design.md)
- [データベース設計書](docs/database.md)
- [コマンド仕様書](docs/commands.md)
- [環境構築手順](docs/setup.md)
- [進捗管理](docs/progress.md)

