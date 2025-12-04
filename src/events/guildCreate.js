const { Events } = require('discord.js');
const logger = require('../utils/logger');
const { getGuildConfig, setGuildConfig } = require('../utils/database');

module.exports = {
    name: Events.GuildCreate,
    
    async execute(guild) {
        logger.info(`Joined guild: ${guild.name} (${guild.id})`);
        
        // サーバー設定が存在しない場合は初期化
        const config = getGuildConfig(guild.id);
        if (!config) {
            setGuildConfig(guild.id, {});
            logger.info(`Initialized config for guild: ${guild.name}`);
        }
    }
};

