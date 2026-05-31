const { EmbedBuilder } = require('discord.js');

module.exports = [
{
    name: 'rank',
    aliases: ['level', 'xp'],
    description: 'Show rank card',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || message.author;
        const data = db.getLevel(user.id);
        const xpNeeded = (data.level + 1) * 100;
        const percent = Math.floor((data.xp / xpNeeded) * 100);
        const bar = '█'.repeat(Math.floor(percent / 10)) + '░'.repeat(10 - Math.floor(percent / 10));

        // Get rank position
        const levels = db.get('levels');
        const sorted = Object.entries(levels)
            .sort(([,a],[,b]) => (b.level * 1000 + b.xp) - (a.level * 1000 + a.xp));
        const rank = sorted.findIndex(([id]) => id === user.id) + 1;

        message.reply({ embeds: [new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle(`📊 ${user.username}'s Rank`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
            .addFields(
                { name: '🏆 Rank', value: `#${rank}`, inline: true },
                { name: '⭐ Level', value: `${data.level}`, inline: true },
                { name: '💬 Messages', value: `${data.messages || 0}`, inline: true },
                { name: `📈 XP Progress [${percent}%]`, value: `\`${bar}\`\n${data.xp} / ${xpNeeded} XP` }
            )
        ]});
    }
},
{
    name: 'leaderboard',
    aliases: ['lb', 'top'],
    description: 'XP Leaderboard',
    wlOnly: true,
    async execute(message, args, client, db) {
        const levels = db.get('levels');
        const sorted = Object.entries(levels)
            .sort(([,a],[,b]) => (b.level * 1000 + b.xp) - (a.level * 1000 + a.xp))
            .slice(0, 10);

        const medals = ['🥇','🥈','🥉'];
        const desc = sorted.map(([id, data], i) =>
            `${medals[i] || `**${i+1}.**`} <@${id}> — Level **${data.level}** | **${data.xp}** XP`
        ).join('\n');

        message.reply({ embeds: [new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle('🏆 XP Leaderboard')
            .setDescription(desc || 'No data yet!')
        ]});
    }
},
{
    name: 'setlevel',
    description: 'Set level for user (owner)',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
        const level = parseInt(args[1]);
        if (!user || isNaN(level)) return message.reply('❌ Usage: `.lbsetlevel [@user] [level]`');
        const data = db.getLevel(user.id);
        data.level = level;
        data.xp = 0;
        db.setLevel(user.id, data);
        message.reply(`✅ Set **${user.tag}**'s level to **${level}**`);
    }
},
{
    name: 'setxp',
    description: 'Set XP for user (owner)',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
        const xp = parseInt(args[1]);
        if (!user || isNaN(xp)) return message.reply('❌ Usage: `.lbsetxp [@user] [xp]`');
        const data = db.getLevel(user.id);
        data.xp = xp;
        db.setLevel(user.id, data);
        message.reply(`✅ Set **${user.tag}**'s XP to **${xp}**`);
    }
},
];
