const fs = require('fs');
const path = require('path');
const config = require('../config');

const LOG_DIR = path.join(__dirname, '../../logs');
const LOG_FILE = path.join(LOG_DIR, 'bot.log');

// ログディレクトリの作成
if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * ログレベル
 */
const LogLevel = {
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR',
    DEBUG: 'DEBUG'
};

/**
 * タイムスタンプを取得
 */
function getTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * ログをファイルに書き込む
 */
function writeToFile(level, message) {
    const logMessage = `[${getTimestamp()}] [${level}] ${message}\n`;
    fs.appendFileSync(LOG_FILE, logMessage, 'utf8');
}

/**
 * ログを出力
 */
function log(level, message) {
    const timestamp = getTimestamp();
    const logMessage = `[${timestamp}] [${level}] ${message}`;
    
    // コンソールに出力
    console.log(logMessage);
    
    // ファイルに書き込み
    writeToFile(level, message);
}

/**
 * INFO ログ
 */
function info(message) {
    log(LogLevel.INFO, message);
}

/**
 * WARN ログ
 */
function warn(message) {
    log(LogLevel.WARN, message);
}

/**
 * ERROR ログ
 */
function error(message) {
    log(LogLevel.ERROR, message);
}

/**
 * DEBUG ログ（開発環境のみ）
 */
function debug(message) {
    if (config.debug) {
        log(LogLevel.DEBUG, message);
    }
}

module.exports = {
    info,
    warn,
    error,
    debug,
    LogLevel
};

