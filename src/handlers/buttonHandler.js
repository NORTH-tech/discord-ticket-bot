const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

/**
 * ボタンハンドラーを読み込む
 */
function loadButtons() {
    const buttons = new Map();
    
    const buttonsPath = path.join(__dirname, '../buttons');
    const buttonFiles = fs.readdirSync(buttonsPath).filter(file => file.endsWith('.js'));
    
    for (const file of buttonFiles) {
        const filePath = path.join(buttonsPath, file);
        const button = require(filePath);
        
        if ('customId' in button && 'execute' in button) {
            buttons.set(button.customId, button);
            logger.debug(`Loaded button: ${button.customId}`);
        } else {
            logger.warn(`Button ${file} is missing required "customId" or "execute" property`);
        }
    }
    
    logger.info(`Loaded ${buttons.size} buttons`);
    return buttons;
}

/**
 * ボタンインタラクションを処理
 */
async function handleButton(interaction, buttons) {
    const customId = interaction.customId;
    const button = buttons.get(customId);
    
    if (!button) {
        logger.warn(`Unknown button interaction: ${customId}`);
        return;
    }
    
    try {
        await button.execute(interaction);
    } catch (error) {
        logger.error(`Error executing button ${customId}: ${error.message}`);
        console.error(error);
        
        const errorMessage = {
            content: 'ボタンの処理中にエラーが発生しました。',
            ephemeral: true
        };
        
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMessage);
        } else {
            await interaction.reply(errorMessage);
        }
    }
}

module.exports = {
    loadButtons,
    handleButton
};

