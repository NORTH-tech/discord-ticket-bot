# データベース設計書

## 1. 概要

| 項目 | 内容 |
|------|------|
| DBMS | SQLite |
| ライブラリ | better-sqlite3 |
| ファイル名 | `data/bot.db` |
| 文字コード | UTF-8 |

---

## 2. ER図

```
┌─────────────────────┐       ┌─────────────────────┐
│       guilds        │       │       tickets       │
├─────────────────────┤       ├─────────────────────┤
│ PK guild_id    TEXT │◄──────│ FK guild_id    TEXT │
│    staff_role_id    │       │ PK id       INTEGER │
│    log_channel_id   │       │    channel_id       │
│    ticket_category  │       │    user_id          │
│    ticket_counter   │       │    ticket_number    │
│    created_at       │       │    status           │
│    updated_at       │       │    closed_by        │
└─────────────────────┘       │    closed_reason    │
                              │    created_at       │
                              │    closed_at        │
                              └─────────────────────┘
```

---

## 3. テーブル定義

### 3.1 guilds テーブル

サーバーごとの設定を管理するテーブル。

| カラム名 | データ型 | NULL | デフォルト | 説明 |
|---------|---------|:----:|-----------|------|
| guild_id | TEXT | NO | - | サーバーID（主キー） |
| staff_role_id | TEXT | YES | NULL | スタッフロールID |
| log_channel_id | TEXT | YES | NULL | ログチャンネルID |
| ticket_category_id | TEXT | YES | NULL | チケットカテゴリID |
| ticket_counter | INTEGER | NO | 0 | チケット連番カウンター |
| created_at | TEXT | NO | CURRENT_TIMESTAMP | 作成日時 |
| updated_at | TEXT | NO | CURRENT_TIMESTAMP | 更新日時 |

#### インデックス

| インデックス名 | カラム | 用途 |
|--------------|-------|------|
| PRIMARY | guild_id | 主キー |

#### SQL

```sql
CREATE TABLE IF NOT EXISTS guilds (
    guild_id TEXT PRIMARY KEY,
    staff_role_id TEXT,
    log_channel_id TEXT,
    ticket_category_id TEXT,
    ticket_counter INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

---

### 3.2 tickets テーブル

チケット情報を管理するテーブル。

| カラム名 | データ型 | NULL | デフォルト | 説明 |
|---------|---------|:----:|-----------|------|
| id | INTEGER | NO | AUTO | チケットID（主キー） |
| guild_id | TEXT | NO | - | サーバーID |
| channel_id | TEXT | NO | - | チケットチャンネルID |
| user_id | TEXT | NO | - | 作成者ユーザーID |
| ticket_number | INTEGER | NO | - | サーバー内チケット番号 |
| status | TEXT | NO | 'open' | ステータス（open/closed） |
| closed_by | TEXT | YES | NULL | クローズしたユーザーID |
| closed_reason | TEXT | YES | NULL | クローズ理由 |
| created_at | TEXT | NO | CURRENT_TIMESTAMP | 作成日時 |
| closed_at | TEXT | YES | NULL | クローズ日時 |

#### インデックス

| インデックス名 | カラム | 用途 |
|--------------|-------|------|
| PRIMARY | id | 主キー |
| idx_tickets_guild | guild_id | サーバー別チケット検索 |
| idx_tickets_channel | channel_id | チャンネルIDでの検索 |
| idx_tickets_user_status | guild_id, user_id, status | 重複チケットチェック |

#### SQL

```sql
CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    channel_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    ticket_number INTEGER NOT NULL,
    status TEXT DEFAULT 'open',
    closed_by TEXT,
    closed_reason TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    closed_at TEXT,
    FOREIGN KEY (guild_id) REFERENCES guilds(guild_id)
);

CREATE INDEX IF NOT EXISTS idx_tickets_guild ON tickets(guild_id);
CREATE INDEX IF NOT EXISTS idx_tickets_channel ON tickets(channel_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user_status ON tickets(guild_id, user_id, status);
```

---

## 4. データ操作クエリ

### 4.1 guilds テーブル

#### サーバー設定の取得

```sql
SELECT * FROM guilds WHERE guild_id = ?;
```

#### サーバー設定の作成/更新（UPSERT）

```sql
INSERT INTO guilds (guild_id, staff_role_id, log_channel_id, ticket_category_id)
VALUES (?, ?, ?, ?)
ON CONFLICT(guild_id) DO UPDATE SET
    staff_role_id = COALESCE(excluded.staff_role_id, staff_role_id),
    log_channel_id = COALESCE(excluded.log_channel_id, log_channel_id),
    ticket_category_id = COALESCE(excluded.ticket_category_id, ticket_category_id),
    updated_at = CURRENT_TIMESTAMP;
```

#### チケットカウンターのインクリメント

```sql
UPDATE guilds
SET ticket_counter = ticket_counter + 1, updated_at = CURRENT_TIMESTAMP
WHERE guild_id = ?
RETURNING ticket_counter;
```

#### サーバー設定の削除（Bot退出時）

```sql
DELETE FROM guilds WHERE guild_id = ?;
```

---

### 4.2 tickets テーブル

#### チケットの作成

```sql
INSERT INTO tickets (guild_id, channel_id, user_id, ticket_number)
VALUES (?, ?, ?, ?);
```

#### チャンネルIDでチケット取得

```sql
SELECT * FROM tickets WHERE channel_id = ?;
```

#### ユーザーのオープンチケット取得

```sql
SELECT * FROM tickets
WHERE guild_id = ? AND user_id = ? AND status = 'open';
```

#### チケットのクローズ

```sql
UPDATE tickets
SET status = 'closed',
    closed_by = ?,
    closed_reason = ?,
    closed_at = CURRENT_TIMESTAMP
WHERE channel_id = ?;
```

#### サーバーのチケット履歴取得

```sql
SELECT * FROM tickets
WHERE guild_id = ?
ORDER BY created_at DESC
LIMIT ? OFFSET ?;
```

#### サーバーのチケット統計

```sql
SELECT
    COUNT(*) as total,
    SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count,
    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_count
FROM tickets
WHERE guild_id = ?;
```

---

## 5. データベース初期化

### 5.1 初期化スクリプト

```javascript
// src/utils/database.js
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'bot.db');

// データディレクトリの作成
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);

// WALモードを有効化（パフォーマンス向上）
db.pragma('journal_mode = WAL');

// 外部キー制約を有効化
db.pragma('foreign_keys = ON');

// テーブル作成
db.exec(`
    CREATE TABLE IF NOT EXISTS guilds (
        guild_id TEXT PRIMARY KEY,
        staff_role_id TEXT,
        log_channel_id TEXT,
        ticket_category_id TEXT,
        ticket_counter INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        guild_id TEXT NOT NULL,
        channel_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        ticket_number INTEGER NOT NULL,
        status TEXT DEFAULT 'open',
        closed_by TEXT,
        closed_reason TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        closed_at TEXT,
        FOREIGN KEY (guild_id) REFERENCES guilds(guild_id)
    );

    CREATE INDEX IF NOT EXISTS idx_tickets_guild ON tickets(guild_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_channel ON tickets(channel_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_user_status ON tickets(guild_id, user_id, status);
`);

module.exports = db;
```

---

## 6. データ整合性

### 6.1 制約

| 制約 | テーブル | 説明 |
|------|---------|------|
| PRIMARY KEY | guilds | guild_id の一意性 |
| PRIMARY KEY | tickets | id の自動採番 |
| FOREIGN KEY | tickets | guild_id は guilds.guild_id を参照 |
| NOT NULL | tickets | guild_id, channel_id, user_id, ticket_number |

### 6.2 データクリーンアップ

Bot がサーバーから退出した際、関連データを削除する。

```sql
-- 関連チケットを先に削除
DELETE FROM tickets WHERE guild_id = ?;

-- サーバー設定を削除
DELETE FROM guilds WHERE guild_id = ?;
```

---

## 7. バックアップ

### 7.1 バックアップ方法

SQLiteファイルを直接コピーするか、`.backup` コマンドを使用。

```javascript
// バックアップ作成
const backupPath = `data/backup/bot_${Date.now()}.db`;
db.backup(backupPath);
```

### 7.2 推奨バックアップ頻度

| 環境 | 頻度 |
|------|------|
| 開発 | 不要 |
| 本番 | 日次 |

---

## 8. マイグレーション

### 8.1 バージョン管理

将来のスキーマ変更に備え、`schema_version` を管理。

```sql
CREATE TABLE IF NOT EXISTS schema_info (
    version INTEGER PRIMARY KEY,
    applied_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### 8.2 マイグレーション例

```javascript
const migrations = [
    {
        version: 1,
        up: `
            -- 初期スキーマ
            CREATE TABLE IF NOT EXISTS guilds (...);
            CREATE TABLE IF NOT EXISTS tickets (...);
        `
    },
    {
        version: 2,
        up: `
            -- 例: 新しいカラムを追加
            ALTER TABLE tickets ADD COLUMN priority TEXT DEFAULT 'normal';
        `
    }
];

function runMigrations(db) {
    const currentVersion = db.prepare(
        'SELECT MAX(version) as version FROM schema_info'
    ).get()?.version || 0;

    for (const migration of migrations) {
        if (migration.version > currentVersion) {
            db.exec(migration.up);
            db.prepare(
                'INSERT INTO schema_info (version) VALUES (?)'
            ).run(migration.version);
        }
    }
}
```

