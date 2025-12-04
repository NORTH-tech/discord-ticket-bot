# ディレクトリ構成

## プロジェクト構造

```
ticket/
├── 📁 docs/                      # ドキュメント
│   ├── requirement.md            # 要件定義書
│   ├── design.md                 # システム設計書
│   ├── database.md               # データベース設計書
│   ├── commands.md               # コマンド仕様書
│   ├── structure.md              # ディレクトリ構成（本ファイル）
│   └── setup.md                  # 環境構築手順
│
├── 📁 src/                       # ソースコード
│   ├── index.js                  # エントリーポイント
│   ├── config.js                 # 設定ファイル
│   │
│   ├── 📁 commands/              # スラッシュコマンド
│   │   ├── setup.js              # /setup コマンド
│   │   ├── config.js             # /config コマンド
│   │   └── close.js              # /close コマンド
│   │
│   ├── 📁 buttons/               # ボタンハンドラー
│   │   ├── createTicket.js       # チケット作成ボタン
│   │   └── closeTicket.js        # クローズボタン
│   │
│   ├── 📁 events/                # イベントハンドラー
│   │   ├── ready.js              # Bot起動時
│   │   ├── interactionCreate.js  # インタラクション処理
│   │   ├── guildCreate.js        # サーバー参加時
│   │   └── guildDelete.js        # サーバー退出時
│   │
│   ├── 📁 handlers/              # ハンドラー
│   │   ├── commandHandler.js     # コマンド登録・実行
│   │   └── buttonHandler.js      # ボタン処理振り分け
│   │
│   └── 📁 utils/                 # ユーティリティ
│       ├── database.js           # データベース操作
│       ├── logger.js             # ログ出力
│       ├── embed.js              # Embed生成ヘルパー
│       ├── htmlGenerator.js      # HTMLログ生成
│       └── ticketManager.js      # チケット操作ロジック
│
├── 📁 data/                      # データ（gitignore）
│   └── bot.db                    # SQLiteデータベース
│
├── 📁 logs/                      # ログファイル（gitignore）
│   └── bot.log                   # アプリケーションログ
│
├── .env                          # 環境変数（gitignore）
├── .env.example                  # 環境変数サンプル
├── .gitignore                    # Git除外設定
├── package.json                  # npm設定
├── package-lock.json             # 依存関係ロック
└── README.md                     # プロジェクト説明
```

---

## 各ディレクトリ・ファイルの説明

### `/docs` - ドキュメント

プロジェクトの設計・仕様に関するドキュメントを格納。

| ファイル | 説明 |
|---------|------|
| requirement.md | 要件定義書 |
| design.md | システム設計書 |
| database.md | データベース設計書 |
| commands.md | コマンド仕様書 |
| structure.md | ディレクトリ構成 |
| setup.md | 環境構築手順 |

---

### `/src` - ソースコード

#### `index.js`

Botのエントリーポイント。クライアントの初期化、イベント登録、ログインを行う。

```javascript
// 主な処理
// 1. Discord Clientの作成
// 2. イベントハンドラーの登録
// 3. コマンドの読み込み
// 4. ログイン
```

#### `config.js`

アプリケーション設定を管理。

```javascript
module.exports = {
    colors: {
        primary: 0x5865F2,
        success: 0x57F287,
        warning: 0xFEE75C,
        error: 0xED4245
    },
    defaults: {
        panelTitle: 'サポートチケット',
        panelDescription: '...',
        buttonLabel: 'チケットを作成',
        buttonEmoji: '📩'
    }
};
```

---

### `/src/commands` - スラッシュコマンド

各スラッシュコマンドの定義と実行ロジック。

| ファイル | コマンド | 説明 |
|---------|---------|------|
| setup.js | /setup | チケットパネル設置 |
| config.js | /config | サーバー設定管理 |
| close.js | /close | チケットクローズ |

#### コマンドファイルの構造

```javascript
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('command-name')
        .setDescription('説明'),
    
    async execute(interaction) {
        // コマンドの実行ロジック
    }
};
```

---

### `/src/buttons` - ボタンハンドラー

ボタンインタラクションの処理ロジック。

| ファイル | Custom ID | 説明 |
|---------|----------|------|
| createTicket.js | create_ticket | チケット作成 |
| closeTicket.js | close_ticket | チケットクローズ |

#### ボタンファイルの構造

```javascript
module.exports = {
    customId: 'button_id',
    
    async execute(interaction) {
        // ボタンクリック時の処理
    }
};
```

---

### `/src/events` - イベントハンドラー

Discordイベントの処理。

| ファイル | イベント | 説明 |
|---------|---------|------|
| ready.js | ready | Bot起動完了時 |
| interactionCreate.js | interactionCreate | インタラクション受信時 |
| guildCreate.js | guildCreate | サーバー参加時 |
| guildDelete.js | guildDelete | サーバー退出時 |

#### イベントファイルの構造

```javascript
module.exports = {
    name: 'ready',
    once: true, // 一度だけ実行する場合
    
    async execute(client) {
        // イベント処理
    }
};
```

---

### `/src/handlers` - ハンドラー

コマンドやボタンの登録・振り分け処理。

| ファイル | 説明 |
|---------|------|
| commandHandler.js | コマンドの読み込み・登録・実行 |
| buttonHandler.js | ボタンインタラクションの振り分け |

---

### `/src/utils` - ユーティリティ

共通処理・ヘルパー関数。

| ファイル | 説明 |
|---------|------|
| database.js | SQLite操作のラッパー |
| logger.js | ログ出力ユーティリティ |
| embed.js | Embed生成ヘルパー |
| htmlGenerator.js | チケットログのHTML生成 |
| ticketManager.js | チケット操作のビジネスロジック |

#### `database.js` の主な関数

```javascript
// サーバー設定
getGuildConfig(guildId)
setGuildConfig(guildId, config)
deleteGuildConfig(guildId)

// チケット
createTicket(guildId, channelId, userId, ticketNumber)
getTicketByChannel(channelId)
closeTicket(channelId, closedBy, reason)
getOpenTicketByUser(guildId, userId)
incrementTicketCounter(guildId)
```

#### `ticketManager.js` の主な関数

```javascript
// チケット作成
createTicketChannel(guild, user, config)

// 重複チェック
checkDuplicateTicket(guild, userId, categoryId)

// チケットクローズ
closeTicketChannel(channel, closedBy, reason)

// ログ生成
generateTicketLog(channel)
```

---

### `/data` - データ

SQLiteデータベースファイルを格納。Gitで管理しない。

```
data/
└── bot.db          # SQLiteデータベース
```

---

### `/logs` - ログ

アプリケーションログを格納。Gitで管理しない。

```
logs/
└── bot.log         # ログファイル
```

---

## 設定ファイル

### `.env`

環境変数を定義（Gitで管理しない）。

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
NODE_ENV=development
```

### `.env.example`

環境変数のサンプル（Gitで管理する）。

```env
DISCORD_TOKEN=
CLIENT_ID=
NODE_ENV=development
```

### `.gitignore`

```gitignore
# Dependencies
node_modules/

# Environment
.env

# Data
data/

# Logs
logs/

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db
```

### `package.json`

```json
{
  "name": "ticket-bot",
  "version": "1.0.0",
  "description": "Discord Ticket Support Bot",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "dev": "node --watch src/index.js"
  },
  "dependencies": {
    "discord.js": "^14.14.1",
    "better-sqlite3": "^9.4.3",
    "dotenv": "^16.4.1"
  }
}
```

---

## ファイル作成順序（推奨）

1. **設定ファイル**
   - package.json
   - .env.example
   - .gitignore

2. **ユーティリティ**
   - src/config.js
   - src/utils/logger.js
   - src/utils/database.js
   - src/utils/embed.js

3. **ハンドラー**
   - src/handlers/commandHandler.js
   - src/handlers/buttonHandler.js

4. **イベント**
   - src/events/ready.js
   - src/events/interactionCreate.js
   - src/events/guildCreate.js
   - src/events/guildDelete.js

5. **コマンド**
   - src/commands/config.js
   - src/commands/setup.js
   - src/commands/close.js

6. **ボタン**
   - src/buttons/createTicket.js
   - src/buttons/closeTicket.js

7. **チケット管理**
   - src/utils/ticketManager.js
   - src/utils/htmlGenerator.js

8. **エントリーポイント**
   - src/index.js

