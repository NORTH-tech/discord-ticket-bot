const { EmbedBuilder } = require('discord.js');
const config = require('../config');

/**
 * 成功Embedを生成
 */
function successEmbed(title, description) {
    const embed = new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle(`✅ ${title}`)
        .setTimestamp();
    
    if (description) {
        embed.setDescription(description);
    }
    
    return embed;
}

/**
 * エラーEmbedを生成
 */
function errorEmbed(title, description) {
    const embed = new EmbedBuilder()
        .setColor(config.colors.error)
        .setTitle(`❌ ${title}`)
        .setTimestamp();
    
    if (description) {
        embed.setDescription(description);
    }
    
    return embed;
}

/**
 * 警告Embedを生成
 */
function warningEmbed(title, description) {
    const embed = new EmbedBuilder()
        .setColor(config.colors.warning)
        .setTitle(`⚠️ ${title}`)
        .setTimestamp();
    
    if (description) {
        embed.setDescription(description);
    }
    
    return embed;
}

/**
 * 情報Embedを生成
 */
function infoEmbed(title, description) {
    const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(title)
        .setTimestamp();
    
    if (description) {
        embed.setDescription(description);
    }
    
    return embed;
}

/**
 * カスタムEmbedを生成
 */
function customEmbed(options) {
    const embed = new EmbedBuilder();
    
    if (options.title) embed.setTitle(options.title);
    if (options.description) embed.setDescription(options.description);
    if (options.color) embed.setColor(options.color);
    if (options.fields) embed.addFields(options.fields);
    if (options.image) embed.setImage(options.image);
    if (options.thumbnail) embed.setThumbnail(options.thumbnail);
    if (options.footer) embed.setFooter({ text: options.footer });
    if (options.timestamp !== false) embed.setTimestamp();
    
    return embed;
}

module.exports = {
    successEmbed,
    errorEmbed,
    warningEmbed,
    infoEmbed,
    customEmbed
};

