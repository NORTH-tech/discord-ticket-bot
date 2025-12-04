require('dotenv').config();

module.exports = {
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.CLIENT_ID,
    nodeEnv: process.env.NODE_ENV || 'development',
    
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
    },
    
    debug: process.env.NODE_ENV === 'development'
};

