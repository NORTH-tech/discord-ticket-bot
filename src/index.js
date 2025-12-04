const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const logger = require('./utils/logger');
const { loadCommands } = require('./handlers/commandHandler');

// クライアントの作成
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// コマンドコレクションの初期化
client.commands = new Collection();

// コマンドを読み込む
loadCommands(client);

// イベントハンドラーを読み込む
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
    
    logger.debug(`Loaded event: ${event.name}`);
}

// Botにログイン
client.login(config.token).catch(error => {
    logger.error(`Failed to login: ${error.message}`);
    process.exit(1);
});

// エラーハンドリング
process.on('unhandledRejection', error => {
    logger.error(`Unhandled promise rejection: ${error.message}`);
    console.error(error);
});

process.on('uncaughtException', error => {
    logger.error(`Uncaught exception: ${error.message}`);
    console.error(error);
    process.exit(1);
});

