const { PermissionFlagsBits } = require('discord.js');
const { getGuildConfig, incrementTicketCounter, createTicket, getOpenTicketByUser, closeTicket } = require('./database');
const { errorEmbed, successEmbed } = require('./embed');
const logger = require('./logger');
const htmlGenerator = require('./htmlGenerator');

/**
 * 重複チケットをチェック
 */
async function checkDuplicateTicket(guild, userId, categoryId) {
    if (!categoryId) return null;
    
    const category = await guild.channels.fetch(categoryId);
    if (!category || category.type !== 4) return null; // カテゴリでない
    
    // カテゴリ内の全チャンネルを取得
    const channels = category.children.cache.filter(ch => ch.type === 0); // テキストチャンネルのみ
    
    // 各チャンネルのトピックを確認
    for (const channel of channels.values()) {
        if (channel.topic && channel.topic.includes(`User ID: ${userId}`)) {
            return channel;
        }
    }
    
    return null;
}

/**
 * チケットチャンネルを作成
 */
async function createTicketChannel(guild, user, config) {
    const guildId = guild.id;
    const userId = user.id;
    
    // 重複チェック
    const existingChannel = await checkDuplicateTicket(guild, userId, config.ticket_category_id);
    if (existingChannel) {
        throw new Error('DUPLICATE_TICKET');
    }
    
    // チケットカウンターをインクリメント
    const ticketNumber = incrementTicketCounter(guildId);
    
    // チャンネル名を生成（ticket-{username}）
    const username = user.username.replace(/[^a-zA-Z0-9_-]/g, '');
    const channelName = `ticket-${username}`.toLowerCase().slice(0, 100);
    
    // カテゴリを取得
    const category = config.ticket_category_id ? await guild.channels.fetch(config.ticket_category_id) : null;
    
    // Bot自身のIDを取得
    const botId = guild.client.user.id;
    
    // チャンネルを作成（Bot自身の権限を最初から設定して、アクセスを確保）
    const channel = await guild.channels.create({
        name: channelName,
        type: 0, // テキストチャンネル
        parent: category?.id,
        topic: `User ID: ${userId}`,
        permissionOverwrites: [
            {
                id: guild.id, // @everyone
                deny: [PermissionFlagsBits.ViewChannel]
            },
            {
                id: botId, // Bot自身（これが最重要：Botがチャンネルにアクセスできるようにする）
                allow: [
                    PermissionFlagsBits.ViewChannel,
                    PermissionFlagsBits.SendMessages,
                    PermissionFlagsBits.ReadMessageHistory,
                    PermissionFlagsBits.AttachFiles,
                    PermissionFlagsBits.ManageChannels,
                    PermissionFlagsBits.ManageMessages,
                    PermissionFlagsBits.ManageRoles
                ]
            }
        ]
    });
    
    // 追加の権限を設定
    try {
        // チケット作成者の権限
        await channel.permissionOverwrites.edit(userId, {
            ViewChannel: true,
            SendMessages: true,
            ReadMessageHistory: true,
            AttachFiles: true
        });
        
        // スタッフロールの権限
        await channel.permissionOverwrites.edit(config.staff_role_id, {
            ViewChannel: true,
            SendMessages: true,
            ReadMessageHistory: true,
            AttachFiles: true,
            ManageMessages: true
        });
    } catch (permError) {
        logger.error(`Error setting additional permissions: ${permError.message}`);
        // 権限設定に失敗しても、チャンネルは使用可能なので続行
        // ただしスタッフロールが見えない可能性がある
    }
    
    // DBに保存
    createTicket(guildId, channel.id, userId, ticketNumber);
    
    logger.info(`[Guild: ${guildId}] Ticket created: ${channel.id} by ${user.tag}`);
    
    return { channel, ticketNumber };
}

/**
 * チケットをクローズ
 */
async function closeTicketChannel(channel, closedBy, reason) {
    const ticket = require('./database').getTicketByChannel(channel.id);
    if (!ticket) {
        throw new Error('NOT_TICKET_CHANNEL');
    }
    
    const guild = channel.guild;
    const guildConfig = getGuildConfig(guild.id);
    
    if (!guildConfig?.log_channel_id) {
        throw new Error('LOG_CHANNEL_NOT_SET');
    }
    
    try {
        // メッセージ履歴を取得
        const messages = [];
        let lastMessageId = null;
        
        while (true) {
            const options = { limit: 100 };
            if (lastMessageId) {
                options.before = lastMessageId;
            }
            
            const fetched = await channel.messages.fetch(options);
            if (fetched.size === 0) break;
            
            messages.push(...fetched.values());
            lastMessageId = fetched.last().id;
            
            if (fetched.size < 100) break;
        }
        
        // 古い順にソート
        messages.reverse();
        
        // HTMLログを生成
        const htmlLog = htmlGenerator.generateTicketLog(channel, messages, ticket);
        
        // ログチャンネルに送信
        const logChannel = await guild.channels.fetch(guildConfig.log_channel_id);
        if (!logChannel) {
            throw new Error('LOG_CHANNEL_NOT_FOUND');
        }
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `ticket-${ticket.id}-${timestamp}.html`;
        
        await logChannel.send({
            content: `チケット #${ticket.ticket_number} がクローズされました。`,
            files: [{
                attachment: Buffer.from(htmlLog, 'utf8'),
                name: filename
            }]
        });
        
        // DBを更新
        closeTicket(channel.id, closedBy, reason);
        
        // チャンネルを削除
        await channel.delete();
        
        logger.info(`[Guild: ${guild.id}] Ticket ${ticket.id} closed and deleted`);
    } catch (error) {
        logger.error(`Error closing ticket: ${error.message}`);
        throw error;
    }
}

module.exports = {
    checkDuplicateTicket,
    createTicketChannel,
    closeTicketChannel
};

