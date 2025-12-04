const { getGuildConfig, getTicketByChannel } = require('../utils/database');
const { errorEmbed, warningEmbed } = require('../utils/embed');
const ticketManager = require('../utils/ticketManager');
const logger = require('../utils/logger');

module.exports = {
    customId: 'close_ticket',
    
    async execute(interaction) {
        const channel = interaction.channel;
        const guildId = interaction.guild.id;
        
        // チケットチャンネルかどうかを確認
        const ticket = getTicketByChannel(channel.id);
        if (!ticket) {
            return await interaction.reply({
                embeds: [errorEmbed(
                    'エラー',
                    'このボタンはチケットチャンネル内でのみ使用できます。'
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
                    'このボタンを実行する権限がありません。'
                )],
                ephemeral: true
            });
        }
        
        try {
            // クローズ処理中メッセージ
            await interaction.reply({
                embeds: [warningEmbed(
                    '🔒 チケットをクローズしています...',
                    'ログを保存中です。しばらくお待ちください。'
                )]
            });
            
            // チケットクローズ処理
            await ticketManager.closeTicketChannel(channel, interaction.user.id, null);
            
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

