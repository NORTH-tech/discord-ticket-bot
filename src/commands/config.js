const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { getGuildConfig, setGuildConfig, getTicketStats } = require('../utils/database');
const { successEmbed, errorEmbed, infoEmbed } = require('../utils/embed');
const logger = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('config')
        .setDescription('サーバー設定を管理します')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('staff-role')
                .setDescription('スタッフロールを設定します')
                .addRoleOption(option =>
                    option
                        .setName('role')
                        .setDescription('スタッフロール')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('log-channel')
                .setDescription('ログチャンネルを設定します')
                .addChannelOption(option =>
                    option
                        .setName('channel')
                        .setDescription('ログチャンネル')
                        .setRequired(true)
                        .addChannelTypes(ChannelType.GuildText)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('ticket-category')
                .setDescription('チケットカテゴリを設定します')
                .addChannelOption(option =>
                    option
                        .setName('category')
                        .setDescription('チケットカテゴリ')
                        .setRequired(true)
                        .addChannelTypes(ChannelType.GuildCategory)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('現在の設定を表示します')
        ),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.guild.id;
        
        try {
            switch (subcommand) {
                case 'staff-role': {
                    const role = interaction.options.getRole('role');
                    const config = getGuildConfig(guildId) || {};
                    setGuildConfig(guildId, {
                        ...config,
                        staff_role_id: role.id
                    });
                    
                    await interaction.reply({
                        embeds: [successEmbed(
                            'スタッフロールを設定しました',
                            `スタッフロールを ${role} に設定しました。`
                        )],
                        ephemeral: true
                    });
                    logger.info(`[Guild: ${guildId}] Staff role set to ${role.id}`);
                    break;
                }
                
                case 'log-channel': {
                    const channel = interaction.options.getChannel('channel');
                    const config = getGuildConfig(guildId) || {};
                    setGuildConfig(guildId, {
                        ...config,
                        log_channel_id: channel.id
                    });
                    
                    await interaction.reply({
                        embeds: [successEmbed(
                            'ログチャンネルを設定しました',
                            `ログチャンネルを ${channel} に設定しました。`
                        )],
                        ephemeral: true
                    });
                    logger.info(`[Guild: ${guildId}] Log channel set to ${channel.id}`);
                    break;
                }
                
                case 'ticket-category': {
                    const category = interaction.options.getChannel('category');
                    const config = getGuildConfig(guildId) || {};
                    setGuildConfig(guildId, {
                        ...config,
                        ticket_category_id: category.id
                    });
                    
                    await interaction.reply({
                        embeds: [successEmbed(
                            'チケットカテゴリを設定しました',
                            `チケットカテゴリを ${category} に設定しました。`
                        )],
                        ephemeral: true
                    });
                    logger.info(`[Guild: ${guildId}] Ticket category set to ${category.id}`);
                    break;
                }
                
                case 'view': {
                    const config = getGuildConfig(guildId);
                    const stats = getTicketStats(guildId) || { total: 0, open_count: 0, closed_count: 0 };
                    
                    const staffRole = config?.staff_role_id ? `<@&${config.staff_role_id}>` : '未設定';
                    const logChannel = config?.log_channel_id ? `<#${config.log_channel_id}>` : '未設定';
                    const ticketCategory = config?.ticket_category_id ? `<#${config.ticket_category_id}>` : '未設定';
                    
                    await interaction.reply({
                        embeds: [infoEmbed(
                            '⚙️ サーバー設定',
                            ''
                        ).addFields(
                            {
                                name: 'スタッフロール',
                                value: staffRole,
                                inline: true
                            },
                            {
                                name: 'ログチャンネル',
                                value: logChannel,
                                inline: true
                            },
                            {
                                name: 'チケットカテゴリ',
                                value: ticketCategory,
                                inline: true
                            },
                            {
                                name: 'チケット総数',
                                value: String(stats.total || 0),
                                inline: true
                            },
                            {
                                name: 'オープンチケット',
                                value: String(stats.open_count || 0),
                                inline: true
                            },
                            {
                                name: 'クローズ済み',
                                value: String(stats.closed_count || 0),
                                inline: true
                            }
                        )],
                        ephemeral: true
                    });
                    break;
                }
            }
        } catch (error) {
            logger.error(`Error in config command: ${error.message}`);
            await interaction.reply({
                embeds: [errorEmbed('エラー', '設定の更新中にエラーが発生しました。')],
                ephemeral: true
            });
        }
    }
};

