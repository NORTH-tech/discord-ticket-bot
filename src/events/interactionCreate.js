const { Events } = require('discord.js');
const logger = require('../utils/logger');
const { handleButton } = require('../handlers/buttonHandler');

// ボタンハンドラーを読み込み
const buttons = require('../handlers/buttonHandler').loadButtons();

module.exports = {
    name: Events.InteractionCreate,
    
    async execute(interaction) {
        // スラッシュコマンドの処理
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);
            
            if (!command) {
                logger.warn(`Unknown command: ${interaction.commandName}`);
                return;
            }
            
            try {
                await command.execute(interaction);
                logger.debug(`Command executed: ${interaction.commandName} by ${interaction.user.tag}`);
            } catch (error) {
                logger.error(`Error executing command ${interaction.commandName}: ${error.message}`);
                console.error(error);
                
                const errorMessage = {
                    content: 'コマンドの実行中にエラーが発生しました。',
                    ephemeral: true
                };
                
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(errorMessage);
                } else {
                    await interaction.reply(errorMessage);
                }
            }
        }
        // ボタンインタラクションの処理
        else if (interaction.isButton()) {
            await handleButton(interaction, buttons);
        }
        // モーダルインタラクションの処理
        else if (interaction.isModalSubmit()) {
            // setupコマンドのモーダル処理
            if (interaction.customId.startsWith('setup_modal_')) {
                const setupCommand = interaction.client.commands.get('setup');
                if (setupCommand && setupCommand.handleModal) {
                    await setupCommand.handleModal(interaction);
                }
            }
        }
    }
};

