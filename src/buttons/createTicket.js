const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getGuildConfig } = require('../utils/database');
const { errorEmbed, successEmbed } = require('../utils/embed');
const ticketManager = require('../utils/ticketManager');
const logger = require('../utils/logger');

module.exports = {
    customId: 'create_ticket',
    
    async execute(interaction) {
        const guild = interaction.guild;
        const user = interaction.user;
        const guildId = guild.id;
        
        // サーバー設定を取得
        const config = getGuildConfig(guildId);
        
        if (!config || !config.staff_role_id || !config.log_channel_id || !config.ticket_category_id) {
            return await interaction.reply({
                embeds: [errorEmbed(
                    'エラー',
                    'サーバー設定が完了していません。管理者に連絡してください。'
                )],
                ephemeral: true
            });
        }
        
        try {
            // 重複チェック
            const existingChannel = await ticketManager.checkDuplicateTicket(
                guild,
                user.id,
                config.ticket_category_id
            );
            
            if (existingChannel) {
                return await interaction.reply({
                    embeds: [errorEmbed(
                        '❌ チケットが既に存在します',
                        `既にオープン中のチケットがあります。\n${existingChannel}`
                    )],
                    ephemeral: true
                });
            }
            
            // チケットチャンネルを作成
            const { channel, ticketNumber } = await ticketManager.createTicketChannel(
                guild,
                user,
                config
            );
            
            // クローズボタンを作成
            const closeButton = new ButtonBuilder()
                .setCustomId('close_ticket')
                .setLabel('🔒 クローズ')
                .setStyle(ButtonStyle.Danger);
            
            const row = new ActionRowBuilder().addComponents(closeButton);
            
            // ウェルカムメッセージを送信
            await channel.send({
                embeds: [{
                    color: 0x5865F2,
                    title: `🎫 チケット #${ticketNumber}`,
                    description: `作成者: ${user}\n作成日時: <t:${Math.floor(Date.now() / 1000)}:F>\n\nスタッフが対応するまでお待ちください。`,
                    timestamp: new Date().toISOString()
                }],
                components: [row]
            });
            
            // ユーザーに通知
            await interaction.reply({
                embeds: [successEmbed(
                    '✅ チケットを作成しました',
                    `${channel} が作成されました。`
                )],
                ephemeral: true
            });
            
            logger.info(`[Guild: ${guildId}] Ticket created by ${user.tag}`);
        } catch (error) {
            logger.error(`Error creating ticket: ${error.message}`);
            console.error('Full error:', error);
            
            if (error.message === 'DUPLICATE_TICKET') {
                return await interaction.reply({
                    embeds: [errorEmbed(
                        '❌ チケットが既に存在します',
                        '既にオープン中のチケットがあります。'
                    )],
                    ephemeral: true
                });
            }
            
            // エラーの詳細をログに出力
            let errorDetail = 'Botの権限を確認してください。';
            if (error.code === 50013) {
                errorDetail = 'Botに必要な権限がありません。\n\n**確認してください:**\n• Botのロールがスタッフロールより上位か\n• チケットカテゴリでBotに「チャンネルを見る」「チャンネルの管理」権限があるか';
            }
            
            await interaction.reply({
                embeds: [errorEmbed(
                    'エラー',
                    `チケットの作成中にエラーが発生しました。\n\n${errorDetail}`
                )],
                ephemeral: true
            });
        }
    }
};

