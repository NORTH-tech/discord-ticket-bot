const { Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

/**
 * コマンドを読み込む
 */
function loadCommands(client) {
    client.commands = new Collection();
    
    const commandsPath = path.join(__dirname, '../commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            logger.debug(`Loaded command: ${command.data.name}`);
        } else {
            logger.warn(`Command ${file} is missing required "data" or "execute" property`);
        }
    }
    
    logger.info(`Loaded ${client.commands.size} commands`);
}

/**
 * コマンドをDiscordに登録
 */
async function registerCommands(client) {
    const commands = [];
    const commandsPath = path.join(__dirname, '../commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        
        if ('data' in command) {
            commands.push(command.data.toJSON());
        }
    }
    
    try {
        logger.info('Registering commands...');
        
        // グローバルコマンドとして登録
        const data = await client.application.commands.set(commands);
        logger.info(`Successfully registered ${data.size} commands globally`);
    } catch (error) {
        logger.error(`Error registering commands: ${error.message}`);
        throw error;
    }
}

module.exports = {
    loadCommands,
    registerCommands
};

