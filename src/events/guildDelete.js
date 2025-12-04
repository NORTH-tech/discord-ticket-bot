const { Events } = require('discord.js');
const logger = require('../utils/logger');
const { deleteGuildConfig } = require('../utils/database');

module.exports = {
    name: Events.GuildDelete,
    
    async execute(guild) {
        logger.info(`Left guild: ${guild.name} (${guild.id})`);
        
        // サーバー設定と関連データを削除
        try {
            deleteGuildConfig(guild.id);
            logger.info(`Deleted config for guild: ${guild.name}`);
        } catch (error) {
            logger.error(`Error deleting guild config: ${error.message}`);
        }
    }
};

