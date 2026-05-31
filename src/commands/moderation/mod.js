const { EmbedBuilder, PermissionsBitField } = require('discord.js');

// ==============================
//      ms7 - Delete Messages
// ==============================
module.exports = [
{
    name: 'ms7',
    aliases: ['purge', 'clear'],
    description: 'Delete messages',
    wlOnly: true,
    async execute(message, args, client, db) {
        const num = Math.min(parseInt(args[0]) || 10, 100);
        await message.delete().catch(() => null);
        const deleted = await message.channel.bulkDelete(num, true).catch(err => {
            message.channel.send(`❌ Error: ${err.message}`);
        });
        const msg = await message.channel.send(`✅ Deleted **${deleted?.size || 0}** messages.`);
        setTimeout(() => msg.delete().catch(() => null), 3000);
    }
},

// ==============================
//      kick
// ==============================
{
    name: 'kick',
    description: 'Kick a member',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        if (!member.kickable) return message.reply('❌ I cannot kick this member!');
        const reason = args.slice(1).join(' ') || 'No reason provided';
        await member.kick(reason);
        message.reply({ embeds: [{ color: 0xff6b6b, description: `✅ **${member.user.tag}** has been kicked!\n📝 Reason: ${reason}` }] });
    }
},

// ==============================
//      ban
// ==============================
{
    name: 'ban',
    description: 'Ban a member',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        if (!member.bannable) return message.reply('❌ I cannot ban this member!');
        const reason = args.slice(1).join(' ') || 'No reason provided';
        await member.ban({ reason });
        message.reply({ embeds: [{ color: 0xff0000, description: `🔨 **${member.user.tag}** has been banned!\n📝 Reason: ${reason}` }] });
    }
},

// ==============================
//      unban
// ==============================
{
    name: 'unban',
    description: 'Unban a user',
    wlOnly: true,
    async execute(message, args, client, db) {
        if (!args[0]) return message.reply('❌ Provide a user ID!');
        try {
            await message.guild.members.unban(args[0]);
            message.reply(`✅ Unbanned user **${args[0]}**`);
        } catch {
            message.reply('❌ Could not find banned user with that ID.');
        }
    }
},

// ==============================
//      timeout
// ==============================
{
    name: 'timeout',
    aliases: ['mute'],
    description: 'Timeout a member',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        const minutes = parseInt(args[1]) || 10;
        const reason = args.slice(2).join(' ') || 'No reason provided';
        await member.timeout(minutes * 60 * 1000, reason);
        message.reply({ embeds: [{ color: 0xffa500, description: `🔇 **${member.user.tag}** timed out for **${minutes} minutes**!\n📝 Reason: ${reason}` }] });
    }
},

// ==============================
//      untimeout
// ==============================
{
    name: 'untimeout',
    aliases: ['unmute'],
    description: 'Remove timeout',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        await member.timeout(null);
        message.reply(`✅ Removed timeout from **${member.user.tag}**`);
    }
},

// ==============================
//      warn
// ==============================
{
    name: 'warn',
    description: 'Warn a member',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        const reason = args.slice(1).join(' ') || 'No reason provided';
        db.addWarn(member.id, reason, message.author.id);
        const warns = db.getWarns(member.id);
        message.reply({ embeds: [{ color: 0xffd700, description: `⚠️ **${member.user.tag}** warned!\n📝 Reason: ${reason}\n📊 Total warns: **${warns.length}**` }] });
        member.send(`⚠️ You have been warned in **${message.guild.name}**\nReason: ${reason}`).catch(() => null);
    }
},

// ==============================
//      warns
// ==============================
{
    name: 'warns',
    description: 'Show warns',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]) || message.member;
        const warns = db.getWarns(member.id);
        if (warns.length === 0) return message.reply(`✅ **${member.user.tag}** has no warnings.`);
        const embed = new EmbedBuilder()
            .setColor(0xffd700)
            .setTitle(`⚠️ Warnings for ${member.user.tag}`)
            .setDescription(warns.map((w, i) => `**${i+1}.** ${w.reason} - <@${w.modId}> - <t:${Math.floor(w.date/1000)}:R>`).join('\n'));
        message.reply({ embeds: [embed] });
    }
},

// ==============================
//      clearwarns
// ==============================
{
    name: 'clearwarns',
    description: 'Clear all warnings',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        db.clearWarns(member.id);
        message.reply(`✅ Cleared all warnings for **${member.user.tag}**`);
    }
},

// ==============================
//      lock / unlock
// ==============================
{
    name: 'lock',
    description: 'Lock a channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
        message.reply('🔒 Channel locked!');
    }
},
{
    name: 'unlock',
    description: 'Unlock a channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
        message.reply('🔓 Channel unlocked!');
    }
},

// ==============================
//      nuke
// ==============================
{
    name: 'nuke',
    description: 'Nuke a channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        const channel = message.channel;
        const newChannel = await channel.clone();
        await channel.delete();
        newChannel.send({ embeds: [{ color: 0xff0000, title: '💣 NUKED!', description: 'Channel has been nuked by ' + message.author }] });
    }
},

// ==============================
//      slowmode
// ==============================
{
    name: 'slow',
    aliases: ['slowmode'],
    description: 'Set slowmode',
    wlOnly: true,
    async execute(message, args, client, db) {
        const seconds = parseInt(args[0]) || 0;
        await message.channel.setRateLimitPerUser(seconds);
        message.reply(`✅ Slowmode set to **${seconds}s**`);
    }
},

// ==============================
//      hide / unhide
// ==============================
{
    name: 'hide',
    description: 'Hide a channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { ViewChannel: false });
        message.reply('👁️ Channel hidden!');
    }
},
{
    name: 'unhide',
    description: 'Unhide a channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { ViewChannel: null });
        message.reply('👁️ Channel visible!');
    }
},

// ==============================
//      role
// ==============================
{
    name: 'role',
    description: 'Add/Remove role from member',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first();
        const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[1]);
        if (!member || !role) return message.reply('❌ Usage: `.lbrole [@user] [@role]`');
        if (member.roles.cache.has(role.id)) {
            await member.roles.remove(role);
            message.reply(`✅ Removed **${role.name}** from ${member}`);
        } else {
            await member.roles.add(role);
            message.reply(`✅ Added **${role.name}** to ${member}`);
        }
    }
},

// ==============================
//      nick
// ==============================
{
    name: 'nick',
    aliases: ['nickname'],
    description: 'Change nickname',
    wlOnly: true,
    async execute(message, args, client, db) {
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!member) return message.reply('❌ Mention a valid member!');
        const nick = args.slice(1).join(' ') || null;
        await member.setNickname(nick);
        message.reply(`✅ Changed nickname to **${nick || 'Reset'}**`);
    }
},

// ==============================
//      wl / 9wd
// ==============================
{
    name: 'wl',
    description: 'Add to whitelist',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        if (!id) return message.reply('❌ Provide a user ID or mention!');
        db.addWL(id);
        message.reply(`✅ Added <@${id}> to whitelist!`);
    }
},
{
    name: '9wd',
    description: 'Remove from whitelist',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        if (!id) return message.reply('❌ Provide a user ID or mention!');
        db.removeWL(id);
        message.reply(`✅ Removed <@${id}> from whitelist!`);
    }
},
{
    name: 'wllist',
    description: 'Show whitelist',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const wl = db.get('wl');
        message.reply({ embeds: [{ color: 0x9b59b6, title: '🔐 Whitelist', description: wl.map(id => `<@${id}>`).join('\n') || 'Empty' }] });
    }
},
];
