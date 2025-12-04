# システム設計書

## 1. アーキテクチャ概要

```
┌─────────────────────────────────────────────────────────────┐
│                        Discord API                          │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │ discord.js v14
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Ticket Bot                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    Event Handler                      │  │
│  │  - ready          - interactionCreate                 │  │
│  │  - guildCreate    - guildDelete                       │  │
│  └───────────────────────────────────────────────────────┘  │
│                              │                              │
│          ┌───────────────────┼───────────────────┐          │
│          ▼                   ▼                   ▼          │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│  │  Commands   │    │   Buttons   │    │   Utils     │     │
│  │  - setup    │    │  - create   │    │  - logger   │     │
│  │  - config   │    │  - close    │    │  - embed    │     │
│  │  - close    │    │             │    │  - html     │     │
│  └─────────────┘    └─────────────┘    └─────────────┘     │
│          │                   │                   │          │
│          └───────────────────┼───────────────────┘          │
│                              ▼                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    Database Layer                     │  │
│  │                    (better-sqlite3)                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  SQLite File    │
                    │  (data/bot.db)  │
                    └─────────────────┘
```

---

## 2. モジュール構成

### 2.1 コアモジュール

| モジュール | ファイル | 責務 |
|-----------|---------|------|
| Client | `src/index.js` | Botの起動、クライアント初期化 |
| Event Handler | `src/events/*.js` | Discordイベントの処理 |
| Command Handler | `src/handlers/commandHandler.js` | スラッシュコマンドの登録・実行 |
| Button Handler | `src/handlers/buttonHandler.js` | ボタンインタラクションの処理 |

### 2.2 コマンドモジュール

| コマンド | ファイル | 機能 |
|---------|---------|------|
| /setup | `src/commands/setup.js` | チケットパネルの設置 |
| /config | `src/commands/config.js` | サーバー設定の管理 |
| /close | `src/commands/close.js` | チケットのクローズ |

### 2.3 ボタンモジュール

| ボタン | ファイル | 機能 |
|-------|---------|------|
| create_ticket | `src/buttons/createTicket.js` | チケット作成処理 |
| close_ticket | `src/buttons/closeTicket.js` | チケットクローズ処理 |

### 2.4 ユーティリティモジュール

| モジュール | ファイル | 機能 |
|-----------|---------|------|
| Database | `src/utils/database.js` | DB操作のラッパー |
| Logger | `src/utils/logger.js` | ログ出力 |
| Embed Builder | `src/utils/embed.js` | Embed生成ヘルパー |
| HTML Generator | `src/utils/htmlGenerator.js` | チケットログのHTML生成 |
| Ticket Manager | `src/utils/ticketManager.js` | チケット操作のビジネスロジック |

---

## 3. イベントフロー

### 3.1 Bot起動時

```
1. index.js 実行
2. Discord Clientを初期化
3. イベントハンドラーを登録
4. データベースを初期化（テーブル作成）
5. スラッシュコマンドを登録
6. Discord APIにログイン
7. ready イベント発火 → 起動完了ログ出力
```

### 3.2 チケット作成時

```
1. ユーザーがパネルの「チケット作成」ボタンをクリック
2. interactionCreate イベント発火
3. buttonHandler がインタラクションを受信
4. createTicket.js が処理を実行
   4.1 サーバー設定を取得
   4.2 重複チケットをチェック（カテゴリ内チャンネルのトピック検索）
   4.3 [重複あり] エラーメッセージを返却
   4.4 [重複なし] チケットチャンネルを作成
   4.5 チャンネル権限を設定
   4.6 トピックにユーザーIDを設定
   4.7 DBにチケット情報を保存
   4.8 ウェルカムEmbedを送信
5. ユーザーに作成完了を通知（ephemeral）
```

### 3.3 チケットクローズ時

```
1. スタッフが /close コマンドまたはクローズボタンをクリック
2. closeTicket.js が処理を実行
   2.1 チケットチャンネルかどうかを確認
   2.2 実行者の権限を確認（スタッフロール）
   2.3 チャンネル内の全メッセージを取得
   2.4 HTMLログを生成
   2.5 ログチャンネルにHTMLファイルをアップロード
   2.6 DBのステータスを更新
   2.7 チケットチャンネルを削除
```

---

## 4. 権限設計

### 4.1 チケットチャンネルの権限

```javascript
// デフォルト権限（@everyone）
{
  ViewChannel: false,
  SendMessages: false
}

// チケット作成者の権限
{
  ViewChannel: true,
  SendMessages: true,
  ReadMessageHistory: true,
  AttachFiles: true
}

// スタッフロールの権限
{
  ViewChannel: true,
  SendMessages: true,
  ReadMessageHistory: true,
  AttachFiles: true,
  ManageMessages: true
}
```

### 4.2 コマンド権限マトリクス

| コマンド | Administrator | ManageGuild | スタッフロール | 一般ユーザー |
|---------|:-------------:|:-----------:|:-------------:|:------------:|
| /setup  | ✅ | ✅ | ❌ | ❌ |
| /config | ✅ | ✅ | ❌ | ❌ |
| /close  | ✅ | ✅ | ✅ | ❌ |

---

## 5. エラーハンドリング

### 5.1 エラー種別

| エラーコード | 説明 | 対処 |
|-------------|------|------|
| CONFIG_NOT_FOUND | サーバー設定が未完了 | 設定を促すメッセージを表示 |
| DUPLICATE_TICKET | 既にチケットが存在 | 既存チケットへのリンクを表示 |
| NOT_TICKET_CHANNEL | チケットチャンネル以外で実行 | エラーメッセージを表示 |
| PERMISSION_DENIED | 権限不足 | 必要な権限を通知 |
| CHANNEL_CREATE_FAILED | チャンネル作成失敗 | Bot権限の確認を促す |

### 5.2 エラーレスポンス形式

```javascript
{
  embeds: [{
    color: 0xFF0000, // 赤色
    title: '❌ エラー',
    description: 'エラーメッセージ'
  }],
  ephemeral: true
}
```

---

## 6. 設定管理

### 6.1 環境変数

| 変数名 | 必須 | 説明 |
|-------|:----:|------|
| DISCORD_TOKEN | ✅ | BotのトークンID |
| CLIENT_ID | ✅ | BotのクライアントID |
| NODE_ENV | ❌ | 環境（development / production） |

### 6.2 設定ファイル

```javascript
// config.js
module.exports = {
  colors: {
    primary: 0x5865F2,   // Discord Blurple
    success: 0x57F287,   // 緑
    warning: 0xFEE75C,   // 黄
    error: 0xED4245      // 赤
  },
  defaults: {
    panelTitle: 'サポートチケット',
    panelDescription: 'サポートが必要な場合は、下のボタンをクリックしてチケットを作成してください。',
    buttonLabel: 'チケットを作成',
    buttonEmoji: '📩'
  }
};
```

---

## 7. ログ設計

### 7.1 ログレベル

| レベル | 用途 |
|-------|------|
| INFO | 正常な動作ログ |
| WARN | 警告（処理は継続） |
| ERROR | エラー（処理失敗） |
| DEBUG | デバッグ情報（開発時のみ） |

### 7.2 ログ形式

```
[2024-12-04 12:00:00] [INFO] Bot started successfully
[2024-12-04 12:00:01] [INFO] [Guild: 123456789] Ticket created by User#1234
[2024-12-04 12:00:02] [ERROR] [Guild: 123456789] Failed to create channel: Missing Permissions
```

---

## 8. スケーラビリティ考慮

### 8.1 現在の設計（100サーバー規模）

- SQLiteファイルベースDB
- シングルプロセス
- メモリ内キャッシュなし

### 8.2 将来の拡張（1000+サーバー規模）

- PostgreSQL/MySQLへの移行
- Sharding対応
- Redis キャッシュ導入
- コマンドキューイング

