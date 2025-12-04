const { SlashCommandBuilder } = require('discord.js');
const { getTicketByChannel, getGuildConfig } = require('../utils/database');
const { errorEmbed, warningEmbed } = require('../utils/embed');
const logger = require('../utils/logger');
const ticketManager = require('../utils/ticketManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('close')
        .setDescription('チケットをクローズします')
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('クローズ理由')
                .setRequired(false)
        ),

    async execute(interaction) {
        const channel = interaction.channel;
        const guildId = interaction.guild.id;
        
        // チケットチャンネルかどうかを確認
        const ticket = getTicketByChannel(channel.id);
        if (!ticket) {
            return await interaction.reply({
                embeds: [errorEmbed(
                    'エラー',
                    'このコマンドはチケットチャンネル内でのみ使用できます。'
                )],
                ephemeral: true
            });
        }
        
        // 実行者の権限を確認
        const guildConfig = getGuildConfig(guildId);
        if (!guildConfig?.staff_role_id) {
            return await interaction.reply({
                embeds: [errorEmbed('エラー', 'サーバー設定が完了していません。')],
                ephemeral: true
            });
        }
        
        const member = await interaction.guild.members.fetch(interaction.user.id);
        const hasStaffRole = member.roles.cache.has(guildConfig.staff_role_id) || member.permissions.has('Administrator');
        
        if (!hasStaffRole) {
            return await interaction.reply({
                embeds: [errorEmbed(
                    'エラー',
                    'このコマンドを実行する権限がありません。'
                )],
                ephemeral: true
            });
        }
        
        const reason = interaction.options.getString('reason');
        
        try {
            // クローズ処理中メッセージ
            await interaction.reply({
                embeds: [warningEmbed(
                    '🔒 チケットをクローズしています...',
                    'ログを保存中です。しばらくお待ちください。'
                )]
            });
            
            // チケットクローズ処理
            await ticketManager.closeTicketChannel(channel, interaction.user.id, reason);
            
            logger.info(`[Guild: ${guildId}] Ticket ${ticket.id} closed by ${interaction.user.tag}`);
        } catch (error) {
            logger.error(`Error closing ticket: ${error.message}`);
            await interaction.followUp({
                embeds: [errorEmbed('エラー', 'チケットのクローズ中にエラーが発生しました。')],
                ephemeral: true
            });
        }
    }
};

