const { Events } = require('discord.js');
const logger = require('../utils/logger');
const { registerCommands } = require('../handlers/commandHandler');

module.exports = {
    name: Events.ClientReady,
    once: true,
    
    async execute(client) {
        logger.info(`Logged in as ${client.user.tag}`);
        logger.info(`Ready! Serving ${client.guilds.cache.size} guilds`);
        
        // コマンドを登録
        try {
            await registerCommands(client);
        } catch (error) {
            logger.error(`Failed to register commands: ${error.message}`);
        }
    }
};

