const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const logger = require('./logger');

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

logger.info('Database initialized');

// サーバー設定の取得
function getGuildConfig(guildId) {
    const stmt = db.prepare('SELECT * FROM guilds WHERE guild_id = ?');
    return stmt.get(guildId);
}

// サーバー設定の作成/更新（UPSERT）
function setGuildConfig(guildId, config) {
    const stmt = db.prepare(`
        INSERT INTO guilds (guild_id, staff_role_id, log_channel_id, ticket_category_id)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(guild_id) DO UPDATE SET
            staff_role_id = COALESCE(excluded.staff_role_id, staff_role_id),
            log_channel_id = COALESCE(excluded.log_channel_id, log_channel_id),
            ticket_category_id = COALESCE(excluded.ticket_category_id, ticket_category_id),
            updated_at = CURRENT_TIMESTAMP
    `);
    stmt.run(guildId, config.staff_role_id || null, config.log_channel_id || null, config.ticket_category_id || null);
}

// サーバー設定の削除
function deleteGuildConfig(guildId) {
    // 関連チケットを先に削除
    const deleteTickets = db.prepare('DELETE FROM tickets WHERE guild_id = ?');
    deleteTickets.run(guildId);
    
    // サーバー設定を削除
    const deleteGuild = db.prepare('DELETE FROM guilds WHERE guild_id = ?');
    deleteGuild.run(guildId);
}

// チケットカウンターのインクリメント
function incrementTicketCounter(guildId) {
    const stmt = db.prepare(`
        UPDATE guilds
        SET ticket_counter = ticket_counter + 1, updated_at = CURRENT_TIMESTAMP
        WHERE guild_id = ?
    `);
    stmt.run(guildId);
    
    const getCounter = db.prepare('SELECT ticket_counter FROM guilds WHERE guild_id = ?');
    return getCounter.get(guildId).ticket_counter;
}

// チケットの作成
function createTicket(guildId, channelId, userId, ticketNumber) {
    const stmt = db.prepare(`
        INSERT INTO tickets (guild_id, channel_id, user_id, ticket_number)
        VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(guildId, channelId, userId, ticketNumber);
    return result.lastInsertRowid;
}

// チャンネルIDでチケット取得
function getTicketByChannel(channelId) {
    const stmt = db.prepare('SELECT * FROM tickets WHERE channel_id = ?');
    return stmt.get(channelId);
}

// ユーザーのオープンチケット取得
function getOpenTicketByUser(guildId, userId) {
    const stmt = db.prepare(`
        SELECT * FROM tickets
        WHERE guild_id = ? AND user_id = ? AND status = 'open'
    `);
    return stmt.get(guildId, userId);
}

// チケットのクローズ
function closeTicket(channelId, closedBy, reason) {
    const stmt = db.prepare(`
        UPDATE tickets
        SET status = 'closed',
            closed_by = ?,
            closed_reason = ?,
            closed_at = CURRENT_TIMESTAMP
        WHERE channel_id = ?
    `);
    stmt.run(closedBy, reason || null, channelId);
}

// サーバーのチケット統計
function getTicketStats(guildId) {
    const stmt = db.prepare(`
        SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count,
            SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_count
        FROM tickets
        WHERE guild_id = ?
    `);
    return stmt.get(guildId);
}

module.exports = {
    db,
    getGuildConfig,
    setGuildConfig,
    deleteGuildConfig,
    incrementTicketCounter,
    createTicket,
    getTicketByChannel,
    getOpenTicketByUser,
    closeTicket,
    getTicketStats
};

