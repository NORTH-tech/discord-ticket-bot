/**
 * チケットログのHTMLを生成
 */
function generateTicketLog(channel, messages, ticket) {
    const guild = channel.guild;
    const createdAt = new Date(ticket.created_at).toLocaleString('ja-JP');
    const closedAt = ticket.closed_at ? new Date(ticket.closed_at).toLocaleString('ja-JP') : 'N/A';
    
    let html = `<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>チケット #${ticket.ticket_number} - ${guild.name}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #36393f;
            color: #dcddde;
            margin: 0;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background-color: #2f3136;
            border-radius: 8px;
            padding: 20px;
        }
        .header {
            border-bottom: 2px solid #5865f2;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .header h1 {
            color: #5865f2;
            margin: 0;
        }
        .info {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        .info-item {
            background-color: #202225;
            padding: 10px;
            border-radius: 4px;
        }
        .info-label {
            font-size: 12px;
            color: #72767d;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .info-value {
            font-size: 14px;
            color: #dcddde;
        }
        .messages {
            margin-top: 20px;
        }
        .message {
            background-color: #36393f;
            border-left: 4px solid #5865f2;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 4px;
        }
        .message-header {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
        }
        .message-author {
            font-weight: bold;
            color: #5865f2;
            margin-right: 10px;
        }
        .message-timestamp {
            font-size: 12px;
            color: #72767d;
        }
        .message-content {
            color: #dcddde;
            line-height: 1.5;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .message-attachments {
            margin-top: 10px;
        }
        .attachment {
            background-color: #202225;
            padding: 10px;
            border-radius: 4px;
            margin-top: 5px;
        }
        .attachment-name {
            color: #5865f2;
            font-size: 14px;
        }
        .embed {
            background-color: #2f3136;
            border-left: 4px solid #5865f2;
            padding: 15px;
            margin-top: 10px;
            border-radius: 4px;
        }
        .embed-title {
            color: #5865f2;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .embed-description {
            color: #dcddde;
            line-height: 1.5;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #5865f2;
            text-align: center;
            color: #72767d;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎫 チケット #${ticket.ticket_number}</h1>
        </div>
        
        <div class="info">
            <div class="info-item">
                <div class="info-label">サーバー</div>
                <div class="info-value">${escapeHtml(guild.name)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">作成者</div>
                <div class="info-value">User ID: ${ticket.user_id}</div>
            </div>
            <div class="info-item">
                <div class="info-label">作成日時</div>
                <div class="info-value">${createdAt}</div>
            </div>
            <div class="info-item">
                <div class="info-label">クローズ日時</div>
                <div class="info-value">${closedAt}</div>
            </div>
            ${ticket.closed_by ? `
            <div class="info-item">
                <div class="info-label">クローズしたユーザー</div>
                <div class="info-value">User ID: ${ticket.closed_by}</div>
            </div>
            ` : ''}
            ${ticket.closed_reason ? `
            <div class="info-item">
                <div class="info-label">クローズ理由</div>
                <div class="info-value">${escapeHtml(ticket.closed_reason)}</div>
            </div>
            ` : ''}
        </div>
        
        <div class="messages">
            <h2>メッセージ履歴</h2>`;
    
    // メッセージを追加
    for (const message of messages) {
        const author = message.author;
        const timestamp = new Date(message.createdTimestamp).toLocaleString('ja-JP');
        
        html += `
            <div class="message">
                <div class="message-header">
                    <span class="message-author">${escapeHtml(author.tag)}</span>
                    <span class="message-timestamp">${timestamp}</span>
                </div>
                <div class="message-content">${escapeHtml(message.content || '(メッセージなし)')}</div>`;
        
        // 添付ファイル
        if (message.attachments.size > 0) {
            html += '<div class="message-attachments">';
            for (const attachment of message.attachments.values()) {
                html += `
                    <div class="attachment">
                        <div class="attachment-name">📎 ${escapeHtml(attachment.name)}</div>
                        <div style="font-size: 12px; color: #72767d; margin-top: 5px;">
                            ${attachment.url}
                        </div>
                    </div>`;
            }
            html += '</div>';
        }
        
        // Embed
        if (message.embeds.length > 0) {
            for (const embed of message.embeds) {
                html += '<div class="embed">';
                if (embed.title) {
                    html += `<div class="embed-title">${escapeHtml(embed.title)}</div>`;
                }
                if (embed.description) {
                    html += `<div class="embed-description">${escapeHtml(embed.description)}</div>`;
                }
                html += '</div>';
            }
        }
        
        html += '</div>';
    }
    
    html += `
        </div>
        
        <div class="footer">
            <p>このログは自動生成されました。</p>
            <p>生成日時: ${new Date().toLocaleString('ja-JP')}</p>
        </div>
    </div>
</body>
</html>`;
    
    return html;
}

/**
 * HTMLエスケープ
 */
function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

module.exports = {
    generateTicketLog
};

