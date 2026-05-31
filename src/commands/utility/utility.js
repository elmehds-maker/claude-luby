const { EmbedBuilder } = require('discord.js');

module.exports = [
{
    name: 'ping',
    description: 'Bot latency',
    wlOnly: true,
    async execute(message, args, client, db) {
        const sent = await message.reply('🏓 Pinging...');
        sent.edit(`🏓 Pong! Latency: **${sent.createdTimestamp - message.createdTimestamp}ms** | API: **${Math.round(client.ws.ping)}ms**`);
    }
},
{
    name: 'uptime',
    description: 'Bot uptime',
    wlOnly: true,
    async execute(message, args, client, db) {
        const s = Math.floor(client.uptime / 1000);
        const m = Math.floor(s / 60);
        const h = Math.floor(m / 60);
        const d = Math.floor(h / 24);
        message.reply(`⏱️ Uptime: **${d}d ${h%24}h ${m%60}m ${s%60}s**`);
    }
},
{
    name: 'userinfo',
    aliases: ['ui', 'whois'],
    description: 'User information',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : message.author);
        if (!user) return message.reply('❌ User not found!');
        const member = message.guild.members.cache.get(user.id);
        const embed = new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle(`👤 ${user.tag}`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
            .addFields(
                { name: '🆔 ID', value: user.id, inline: true },
                { name: '🤖 Bot', value: user.bot ? 'Yes' : 'No', inline: true },
                { name: '📅 Account Created', value: `<t:${Math.floor(user.createdTimestamp/1000)}:R>`, inline: true },
            );
        if (member) {
            embed.addFields(
                { name: '📥 Joined Server', value: `<t:${Math.floor(member.joinedTimestamp/1000)}:R>`, inline: true },
                { name: '🎭 Top Role', value: `${member.roles.highest}`, inline: true },
                { name: '📊 Roles', value: `${member.roles.cache.size - 1}`, inline: true },
            );
        }
        message.reply({ embeds: [embed] });
    }
},
{
    name: 'serverinfo',
    aliases: ['si', 'server'],
    description: 'Server information',
    wlOnly: true,
    async execute(message, args, client, db) {
        const g = message.guild;
        const embed = new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle(`🌐 ${g.name}`)
            .setThumbnail(g.iconURL({ dynamic: true }))
            .addFields(
                { name: '🆔 ID', value: g.id, inline: true },
                { name: '👑 Owner', value: `<@${g.ownerId}>`, inline: true },
                { name: '👥 Members', value: `${g.memberCount}`, inline: true },
                { name: '💬 Channels', value: `${g.channels.cache.size}`, inline: true },
                { name: '🎭 Roles', value: `${g.roles.cache.size}`, inline: true },
                { name: '😀 Emojis', value: `${g.emojis.cache.size}`, inline: true },
                { name: '📅 Created', value: `<t:${Math.floor(g.createdTimestamp/1000)}:R>`, inline: true },
                { name: '🔒 Verification', value: g.verificationLevel.toString(), inline: true },
                { name: '🚀 Boost Level', value: `Level ${g.premiumTier}`, inline: true },
            );
        message.reply({ embeds: [embed] });
    }
},
{
    name: 'avatar',
    aliases: ['av', 'pfp'],
    description: 'Show avatar',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : message.author);
        if (!user) return message.reply('❌ User not found!');
        message.reply({ embeds: [{
            color: 0x9b59b6,
            title: `🖼️ ${user.tag}'s Avatar`,
            image: { url: user.displayAvatarURL({ dynamic: true, size: 1024 }) }
        }] });
    }
},
{
    name: 'banner',
    description: 'Show banner',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : message.author);
        if (!user) return message.reply('❌ User not found!');
        const target = await client.users.fetch(user.id, { force: true });
        const url = target.bannerURL({ dynamic: true, size: 1024 });
        if (!url) return message.reply('❌ This user has no banner!');
        message.reply({ embeds: [{
            color: 0x9b59b6,
            title: `🖼️ ${target.tag}'s Banner`,
            image: { url }
        }] });
    }
},
{
    name: 'stats',
    description: 'Bot statistics',
    wlOnly: true,
    async execute(message, args, client, db) {
        const embed = new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle('📊 Luby Bot Stats')
            .addFields(
                { name: '🌐 Servers', value: `${client.guilds.cache.size}`, inline: true },
                { name: '👥 Users', value: `${client.users.cache.size}`, inline: true },
                { name: '💬 Commands', value: `${client.commands.size}`, inline: true },
                { name: '⏱️ Ping', value: `${Math.round(client.ws.ping)}ms`, inline: true },
                { name: '🖥️ Memory', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)}MB`, inline: true },
                { name: '📦 Node.js', value: process.version, inline: true },
            )
            .setThumbnail(client.user.displayAvatarURL());
        message.reply({ embeds: [embed] });
    }
},
{
    name: 'snipe',
    description: 'Show last deleted message',
    wlOnly: true,
    async execute(message, args, client, db) {
        const snipe = client.snipes?.get(message.channel.id);
        if (!snipe) return message.reply('❌ No recently deleted messages!');
        message.reply({ embeds: [{
            color: 0xff0000,
            author: { name: snipe.author.tag, icon_url: snipe.author.displayAvatarURL() },
            description: snipe.content,
            footer: { text: `Deleted` },
            timestamp: snipe.time
        }] });
    }
},
{
    name: 'follow',
    description: 'Follow a user (notify when they message)',
    wlOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        if (!id) return message.reply('❌ Provide a user ID!');
        const followData = db.get('follow') || {};
        if (!followData[message.author.id]) followData[message.author.id] = [];
        if (!followData[message.author.id].includes(id)) {
            followData[message.author.id].push(id);
            db.set('follow', followData);
        }
        message.reply(`✅ Now following <@${id}>!`);
    }
},
{
    name: 'unfollow',
    description: 'Unfollow a user',
    wlOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        if (!id) return message.reply('❌ Provide a user ID!');
        const followData = db.get('follow') || {};
        if (followData[message.author.id]) {
            followData[message.author.id] = followData[message.author.id].filter(u => u !== id);
            db.set('follow', followData);
        }
        message.reply(`✅ Unfollowed <@${id}>!`);
    }
},
{
    name: 'set',
    description: 'Configure server settings',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const settings = db.getSettings(message.guild.id);
        const sub = args[0]?.toLowerCase();
        if (sub === 'welcome') {
            const ch = message.mentions.channels.first();
            if (!ch) return message.reply('❌ Mention a channel!');
            settings.welcomeChannel = ch.id;
            db.setSettings(message.guild.id, settings);
            message.reply(`✅ Welcome channel set to ${ch}`);
        } else if (sub === 'autorole') {
            const role = message.mentions.roles.first();
            if (!role) return message.reply('❌ Mention a role!');
            settings.autoRole = role.id;
            db.setSettings(message.guild.id, settings);
            message.reply(`✅ Auto role set to ${role}`);
        } else if (sub === 'logs') {
            const ch = message.mentions.channels.first();
            if (!ch) return message.reply('❌ Mention a channel!');
            settings.logsChannel = ch.id;
            db.setSettings(message.guild.id, settings);
            message.reply(`✅ Logs channel set to ${ch}`);
        } else {
            message.reply('❌ Options: `welcome`, `autorole`, `logs`');
        }
    }
},
];
