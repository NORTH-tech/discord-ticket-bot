# 環境構築手順

## 1. 前提条件

### 1.1 必要なソフトウェア

| ソフトウェア | バージョン | 確認コマンド |
|-------------|-----------|-------------|
| Node.js | v18.0.0 以上 | `node -v` |
| npm | v9.0.0 以上 | `npm -v` |
| Git | 最新版推奨 | `git --version` |

### 1.2 Discord Developer Portal での準備

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセス
2. 「New Application」をクリック
3. アプリケーション名を入力して作成

---

## 2. Bot の設定

### 2.1 Bot の作成

1. 作成したアプリケーションの「Bot」タブを開く
2. 「Add Bot」をクリック
3. 「Reset Token」でトークンを生成し、**安全に保存**

### 2.2 Privileged Gateway Intents

以下の Intent を有効化:

- [ ] **SERVER MEMBERS INTENT** - 不要
- [ ] **MESSAGE CONTENT INTENT** - 不要（スラッシュコマンドのみ使用）

### 2.3 Bot Permissions

Bot に必要な権限: **Administrator（管理者）**

チケットBotはチャンネルの作成・削除、権限の設定など多くの操作を行うため、管理者権限が必要です。

#### Permission Integer

```
8
```

### 2.4 OAuth2 URL の生成

1. 「OAuth2」→「URL Generator」を開く
2. SCOPES で以下を選択:
   - `bot`
   - `applications.commands`
3. BOT PERMISSIONS で上記の権限を選択
4. 生成されたURLでBotをサーバーに招待

---

## 3. プロジェクトのセットアップ

### 3.1 リポジトリのクローン

```bash
git clone <repository-url>
cd ticket
```

### 3.2 依存パッケージのインストール

```bash
npm install
```

### 3.3 環境変数の設定

```bash
# .env.example をコピー
cp .env.example .env

# .env を編集
nano .env  # または任意のエディタ
```

#### `.env` の内容

```env
# Discord Bot Token
DISCORD_TOKEN=your_bot_token_here

# Discord Client ID (Application ID)
CLIENT_ID=your_client_id_here

# Environment (development / production)
NODE_ENV=development
```

| 変数 | 取得場所 |
|------|---------|
| DISCORD_TOKEN | Developer Portal → Bot → Token |
| CLIENT_ID | Developer Portal → General Information → Application ID |

---

## 4. 起動

### 4.1 開発環境での起動

```bash
# ファイル変更を監視して自動再起動
npm run dev
```

### 4.2 本番環境での起動

```bash
npm start
```

### 4.3 起動確認

正常に起動すると以下のログが表示されます:

```
[INFO] Database initialized
[INFO] Loaded 3 commands
[INFO] Logged in as TicketBot#1234
[INFO] Ready! Serving 0 guilds
```

---

## 5. 初期設定（サーバー側）

Bot をサーバーに招待した後、以下の設定を行います。

### 5.1 スタッフロールの設定

```
/config staff-role role:@Staff
```

### 5.2 ログチャンネルの設定

```
/config log-channel channel:#ticket-logs
```

### 5.3 チケットカテゴリの設定

```
/config ticket-category category:チケット
```

### 5.4 設定の確認

```
/config view
```

### 5.5 チケットパネルの設置

```
/setup channel:#support
```

---

## 6. プロセス管理（本番環境）

### 6.1 PM2 を使用した永続化

```bash
# PM2 のインストール
npm install -g pm2

# アプリケーションの起動
pm2 start src/index.js --name ticket-bot

# 自動起動の設定
pm2 startup
pm2 save

# ログの確認
pm2 logs ticket-bot

# 再起動
pm2 restart ticket-bot

# 停止
pm2 stop ticket-bot
```

### 6.2 PM2 設定ファイル（ecosystem.config.js）

```javascript
module.exports = {
  apps: [{
    name: 'ticket-bot',
    script: 'src/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
```

---

## 7. トラブルシューティング

### 7.1 Bot がオンラインにならない

| 原因 | 対処 |
|------|------|
| トークンが間違っている | `.env` のトークンを確認 |
| トークンがリセットされた | Developer Portal で新しいトークンを取得 |
| Node.js のバージョンが古い | Node.js v18 以上にアップデート |

### 7.2 コマンドが表示されない

| 原因 | 対処 |
|------|------|
| Bot の権限不足 | `applications.commands` スコープで再招待 |
| コマンド登録エラー | ログを確認してエラーを特定 |
| キャッシュの問題 | Discord を再起動、1時間待機 |

### 7.3 チケットチャンネルが作成されない

| 原因 | 対処 |
|------|------|
| Bot の権限不足 | Manage Channels 権限を付与 |
| カテゴリが設定されていない | `/config ticket-category` で設定 |
| カテゴリ内のチャンネル上限 | カテゴリ内のチャンネルを整理 |

### 7.4 ログが保存されない

| 原因 | 対処 |
|------|------|
| ログチャンネルが設定されていない | `/config log-channel` で設定 |
| Bot がログチャンネルにアクセスできない | チャンネル権限を確認 |
| ファイルサイズが大きすぎる | 8MB未満に収まるよう制限 |

---

## 8. アップデート

### 8.1 コードのアップデート

```bash
# 最新コードを取得
git pull origin main

# 依存パッケージを更新
npm install

# Bot を再起動
pm2 restart ticket-bot
```

### 8.2 データベースマイグレーション

スキーマ変更がある場合、Bot 起動時に自動的にマイグレーションが実行されます。

---

## 9. バックアップ

### 9.1 データベースのバックアップ

```bash
# バックアップディレクトリの作成
mkdir -p data/backup

# バックアップの作成
cp data/bot.db data/backup/bot_$(date +%Y%m%d_%H%M%S).db
```

### 9.2 自動バックアップ（cron）

```bash
# crontab を編集
crontab -e

# 毎日午前3時にバックアップ
0 3 * * * cp /path/to/ticket/data/bot.db /path/to/ticket/data/backup/bot_$(date +\%Y\%m\%d).db
```

---

## 10. 開発環境

### 10.1 推奨エディタ

- Visual Studio Code
- Cursor

### 10.2 推奨拡張機能（VSCode）

- ESLint
- Prettier
- DotENV

### 10.3 デバッグ

```javascript
// src/config.js
module.exports = {
    debug: process.env.NODE_ENV === 'development',
    // ...
};

// ログ出力
if (config.debug) {
    console.log('Debug:', data);
}
```

