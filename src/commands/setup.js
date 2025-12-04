const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { getGuildConfig } = require('../utils/database');
const { successEmbed, errorEmbed, customEmbed } = require('../utils/embed');
const config = require('../config');
const logger = require('../utils/logger');

// 一時的な画像URL保存用（モーダル送信まで保持）
const imageUrlCache = new Map();

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('チケットパネルを設置します')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption(option =>
            option
                .setName('channel')
                .setDescription('パネルを設置するチャンネル')
                .setRequired(true)
                .addChannelTypes(ChannelType.GuildText)
        )
        .addAttachmentOption(option =>
            option
                .setName('image')
                .setDescription('Embed内に表示する画像')
                .setRequired(false)
        ),

    async execute(interaction) {
        const guildId = interaction.guild.id;
        const guildConfig = getGuildConfig(guildId);
        
        // 設定が完了しているか確認
        if (!guildConfig || !guildConfig.staff_role_id || !guildConfig.log_channel_id || !guildConfig.ticket_category_id) {
            return await interaction.reply({
                embeds: [errorEmbed(
                    'エラー',
                    'サーバー設定が完了していません。\n先に `/config` で設定を行ってください。'
                )],
                ephemeral: true
            });
        }
        
        const channel = interaction.options.getChannel('channel');
        const image = interaction.options.getAttachment('image');
        
        // 画像URLを一時的に保存（customIdの長さ制限を回避）
        const modalId = `setup_modal_${Date.now()}_${Math.random().toString(36).substring(7)}`;
        if (image?.url) {
            imageUrlCache.set(modalId, image.url);
            // 5分後に自動削除
            setTimeout(() => imageUrlCache.delete(modalId), 5 * 60 * 1000);
        }
        
        // モーダルを表示
        const modal = new ModalBuilder()
            .setCustomId(`${modalId}_${channel.id}`)
            .setTitle('チケットパネル設定');
        
        const titleInput = new TextInputBuilder()
            .setCustomId('title')
            .setLabel('タイトル')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder(config.defaults.panelTitle)
            .setRequired(false)
            .setMaxLength(256);
        
        const descriptionInput = new TextInputBuilder()
            .setCustomId('description')
            .setLabel('説明文')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder(config.defaults.panelDescription)
            .setRequired(false)
            .setMaxLength(4000);
        
        const buttonLabelInput = new TextInputBuilder()
            .setCustomId('button_label')
            .setLabel('ボタンラベル')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder(config.defaults.buttonLabel)
            .setRequired(false)
            .setMaxLength(80);
        
        const buttonEmojiInput = new TextInputBuilder()
            .setCustomId('button_emoji')
            .setLabel('ボタン絵文字')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder(config.defaults.buttonEmoji)
            .setRequired(false)
            .setMaxLength(10);
        
        const titleRow = new ActionRowBuilder().addComponents(titleInput);
        const descriptionRow = new ActionRowBuilder().addComponents(descriptionInput);
        const buttonLabelRow = new ActionRowBuilder().addComponents(buttonLabelInput);
        const buttonEmojiRow = new ActionRowBuilder().addComponents(buttonEmojiInput);
        
        modal.addComponents(titleRow, descriptionRow, buttonLabelRow, buttonEmojiRow);
        
        await interaction.showModal(modal);
    },
    
    async handleModal(interaction) {
        const customId = interaction.customId;
        const parts = customId.split('_');
        // customId形式: setup_modal_{timestamp}_{randomstring}_{channelId}
        const modalId = `${parts[0]}_${parts[1]}_${parts[2]}_${parts[3]}`;
        const channelId = parts[4];
        
        const channel = await interaction.guild.channels.fetch(channelId);
        
        // 画像URLをキャッシュから取得
        const imageUrl = imageUrlCache.get(modalId);
        const image = imageUrl ? { url: imageUrl } : null;
        
        // キャッシュから削除
        imageUrlCache.delete(modalId);
        
        const title = interaction.fields.getTextInputValue('title') || config.defaults.panelTitle;
        const description = interaction.fields.getTextInputValue('description') || config.defaults.panelDescription;
        const buttonLabel = interaction.fields.getTextInputValue('button_label') || config.defaults.buttonLabel;
        const buttonEmoji = interaction.fields.getTextInputValue('button_emoji') || config.defaults.buttonEmoji;
        
        try {
            // Embedを作成
            const embed = customEmbed({
                title: title,
                description: description,
                color: config.colors.primary,
                image: image?.url,
                timestamp: true
            });
            
            // ボタンを作成
            const button = new ButtonBuilder()
                .setCustomId('create_ticket')
                .setLabel(buttonLabel)
                .setStyle(ButtonStyle.Primary);
            
            if (buttonEmoji) {
                button.setEmoji(buttonEmoji);
            }
            
            const row = new ActionRowBuilder().addComponents(button);
            
            // パネルを送信
            await channel.send({
                embeds: [embed],
                components: [row]
            });
            
            await interaction.reply({
                embeds: [successEmbed(
                    'パネルを設置しました',
                    `${channel} にチケットパネルを設置しました。`
                )],
                ephemeral: true
            });
            
            logger.info(`[Guild: ${interaction.guild.id}] Panel setup in channel ${channel.id}`);
        } catch (error) {
            logger.error(`Error setting up panel: ${error.message}`);
            await interaction.reply({
                embeds: [errorEmbed('エラー', 'パネルの設置中にエラーが発生しました。')],
                ephemeral: true
            });
        }
    }
};

