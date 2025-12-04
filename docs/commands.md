# コマンド仕様書

## 1. コマンド一覧

| コマンド | 説明 | 権限 |
|---------|------|------|
| `/setup` | チケットパネルを設置 | Administrator / ManageGuild |
| `/config` | サーバー設定を管理 | Administrator / ManageGuild |
| `/close` | チケットをクローズ | スタッフロール |

---

## 2. `/setup` コマンド

### 2.1 概要

チケットパネル（Embed + ボタン）を指定したチャンネルに設置する。

### 2.2 構文

```
/setup channel:<チャンネル> [title:<タイトル>] [description:<説明>] [color:<色>] [image:<画像>] [thumbnail:<サムネイル>] [footer:<フッター>] [button-label:<ボタンラベル>] [button-emoji:<絵文字>]
```

### 2.3 オプション

| オプション | 型 | 必須 | 説明 | デフォルト |
|-----------|-----|:----:|------|-----------|
| channel | Channel | ✅ | パネルを設置するチャンネル | - |
| title | String | ❌ | Embedのタイトル | サポートチケット |
| description | String | ❌ | Embedの説明文 | サポートが必要な場合は... |
| color | String | ❌ | Embedの色（16進数） | #5865F2 |
| image | Attachment | ❌ | メイン画像 | なし |
| thumbnail | Attachment | ❌ | サムネイル画像 | なし |
| footer | String | ❌ | フッターテキスト | なし |
| button-label | String | ❌ | ボタンのラベル | チケットを作成 |
| button-emoji | String | ❌ | ボタンの絵文字 | 📩 |

### 2.4 discord.js 実装

```javascript
const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');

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
        .addStringOption(option =>
            option
                .setName('title')
                .setDescription('Embedのタイトル')
                .setRequired(false)
        )
        .addStringOption(option =>
            option
                .setName('description')
                .setDescription('Embedの説明文')
                .setRequired(false)
        )
        .addStringOption(option =>
            option
                .setName('color')
                .setDescription('Embedの色（例: #5865F2）')
                .setRequired(false)
        )
        .addAttachmentOption(option =>
            option
                .setName('image')
                .setDescription('Embed内に表示する画像')
                .setRequired(false)
        )
        .addAttachmentOption(option =>
            option
                .setName('thumbnail')
                .setDescription('サムネイル画像')
                .setRequired(false)
        )
        .addStringOption(option =>
            option
                .setName('footer')
                .setDescription('フッターテキスト')
                .setRequired(false)
        )
        .addStringOption(option =>
            option
                .setName('button-label')
                .setDescription('ボタンのラベル')
                .setRequired(false)
        )
        .addStringOption(option =>
            option
                .setName('button-emoji')
                .setDescription('ボタンの絵文字')
                .setRequired(false)
        ),

    async execute(interaction) {
        // 実装
    }
};
```

### 2.5 レスポンス

#### 成功時

```javascript
{
    embeds: [{
        color: 0x57F287,
        title: '✅ パネルを設置しました',
        description: `${channel} にチケットパネルを設置しました。`
    }],
    ephemeral: true
}
```

#### エラー時（設定未完了）

```javascript
{
    embeds: [{
        color: 0xED4245,
        title: '❌ エラー',
        description: 'サーバー設定が完了していません。\n先に `/config` で設定を行ってください。'
    }],
    ephemeral: true
}
```

---

## 3. `/config` コマンド

### 3.1 概要

サーバーのチケット設定を管理する。

### 3.2 サブコマンド一覧

| サブコマンド | 説明 |
|-------------|------|
| staff-role | スタッフロールを設定 |
| log-channel | ログチャンネルを設定 |
| ticket-category | チケットカテゴリを設定 |
| view | 現在の設定を表示 |

### 3.3 `/config staff-role`

#### 構文

```
/config staff-role role:<ロール>
```

#### オプション

| オプション | 型 | 必須 | 説明 |
|-----------|-----|:----:|------|
| role | Role | ✅ | スタッフロール |

#### discord.js 実装

```javascript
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
```

### 3.4 `/config log-channel`

#### 構文

```
/config log-channel channel:<チャンネル>
```

#### オプション

| オプション | 型 | 必須 | 説明 |
|-----------|-----|:----:|------|
| channel | Channel | ✅ | ログチャンネル |

#### discord.js 実装

```javascript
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
```

### 3.5 `/config ticket-category`

#### 構文

```
/config ticket-category category:<カテゴリ>
```

#### オプション

| オプション | 型 | 必須 | 説明 |
|-----------|-----|:----:|------|
| category | Channel | ✅ | チケットカテゴリ |

#### discord.js 実装

```javascript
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
```

### 3.6 `/config view`

#### 構文

```
/config view
```

#### レスポンス

```javascript
{
    embeds: [{
        color: 0x5865F2,
        title: '⚙️ サーバー設定',
        fields: [
            {
                name: 'スタッフロール',
                value: '<@&123456789012345678>' || '未設定',
                inline: true
            },
            {
                name: 'ログチャンネル',
                value: '<#123456789012345678>' || '未設定',
                inline: true
            },
            {
                name: 'チケットカテゴリ',
                value: 'カテゴリ名' || '未設定',
                inline: true
            },
            {
                name: 'チケット総数',
                value: '42',
                inline: true
            }
        ]
    }],
    ephemeral: true
}
```

### 3.7 完全な discord.js 実装

```javascript
const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');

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
        // サブコマンドに応じた処理
    }
};
```

---

## 4. `/close` コマンド

### 4.1 概要

現在のチケットチャンネルをクローズする。

### 4.2 構文

```
/close [reason:<理由>]
```

### 4.3 オプション

| オプション | 型 | 必須 | 説明 | デフォルト |
|-----------|-----|:----:|------|-----------|
| reason | String | ❌ | クローズ理由 | なし |

### 4.4 discord.js 実装

```javascript
const { SlashCommandBuilder } = require('discord.js');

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
        // 実装
    }
};
```

### 4.5 実行フロー

```
1. チケットチャンネルかどうかを確認
   - DBでchannel_idを検索
   - チケットでなければエラー

2. 実行者の権限を確認
   - スタッフロールを持っているか
   - 持っていなければエラー

3. クローズ確認メッセージを表示（オプション）
   - 確認ボタン / キャンセルボタン

4. チャンネル内の全メッセージを取得

5. HTMLログを生成

6. ログチャンネルにHTMLファイルをアップロード

7. DBのステータスを 'closed' に更新

8. チケットチャンネルを削除
```

### 4.6 レスポンス

#### チケットチャンネル以外で実行

```javascript
{
    embeds: [{
        color: 0xED4245,
        title: '❌ エラー',
        description: 'このコマンドはチケットチャンネル内でのみ使用できます。'
    }],
    ephemeral: true
}
```

#### 権限不足

```javascript
{
    embeds: [{
        color: 0xED4245,
        title: '❌ エラー',
        description: 'このコマンドを実行する権限がありません。'
    }],
    ephemeral: true
}
```

#### クローズ処理中

```javascript
{
    embeds: [{
        color: 0xFEE75C,
        title: '🔒 チケットをクローズしています...',
        description: 'ログを保存中です。しばらくお待ちください。'
    }]
}
```

---

## 5. ボタンインタラクション

### 5.1 チケット作成ボタン

#### Custom ID

```
create_ticket
```

#### 処理フロー

```
1. サーバー設定を取得

2. 設定が完了しているか確認
   - 未完了ならエラー

3. 重複チケットをチェック
   - カテゴリ内のチャンネルを取得
   - 各チャンネルのトピックを確認
   - ユーザーIDが存在するか検索

4. [重複あり] エラーメッセージを返却
   - 既存チケットへのリンクを含める

5. [重複なし] チケットカウンターをインクリメント

6. チケットチャンネルを作成
   - 名前: ticket-{username}
   - カテゴリ: 設定されたカテゴリ
   - トピック: User ID: {user_id}

7. チャンネル権限を設定
   - @everyone: ViewChannel = false
   - チケット作成者: ViewChannel, SendMessages = true
   - スタッフロール: ViewChannel, SendMessages, ManageMessages = true

8. DBにチケット情報を保存

9. ウェルカムEmbedを送信

10. ユーザーに作成完了を通知（ephemeral）
```

#### レスポンス（成功）

```javascript
{
    embeds: [{
        color: 0x57F287,
        title: '✅ チケットを作成しました',
        description: `${channel} が作成されました。`
    }],
    ephemeral: true
}
```

#### レスポンス（重複）

```javascript
{
    embeds: [{
        color: 0xED4245,
        title: '❌ チケットが既に存在します',
        description: `既にオープン中のチケットがあります。\n${existingChannel}`
    }],
    ephemeral: true
}
```

### 5.2 チケットクローズボタン

#### Custom ID

```
close_ticket
```

#### 処理

`/close` コマンドと同様の処理を実行。

---

## 6. エラーメッセージ一覧

| エラー | メッセージ |
|-------|-----------|
| 設定未完了 | サーバー設定が完了していません。管理者に連絡してください。 |
| 重複チケット | 既にオープン中のチケットがあります。{チャンネルリンク} |
| チケットチャンネル以外 | このコマンドはチケットチャンネル内でのみ使用できます。 |
| 権限不足 | このコマンドを実行する権限がありません。 |
| チャンネル作成失敗 | チケットチャンネルの作成に失敗しました。Botの権限を確認してください。 |
| ログ保存失敗 | ログの保存に失敗しました。ログチャンネルの設定を確認してください。 |

