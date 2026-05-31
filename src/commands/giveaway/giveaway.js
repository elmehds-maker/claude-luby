const { EmbedBuilder } = require('discord.js');

function parseTime(str) {
    const units = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    const match = str.match(/^(\d+)([smhd])$/);
    if (!match) return null;
    return parseInt(match[1]) * units[match[2]];
}

module.exports = [
{
    name: 'gstart',
    description: 'Start a giveaway',
    wlOnly: true,
    async execute(message, args, client, db) {
        // Usage: .lbgstart 1h 1 Prize name here
        if (args.length < 3) return message.reply('❌ Usage: `.lbgstart [time] [winners] [prize]`\nExample: `.lbgstart 1h 2 Nitro`');

        const duration = parseTime(args[0]);
        if (!duration) return message.reply('❌ Invalid time! Use: 10s, 5m, 1h, 1d');

        const winners = parseInt(args[1]);
        if (!winners || winners < 1) return message.reply('❌ Invalid number of winners!');

        const prize = args.slice(2).join(' ');
        const endTime = Date.now() + duration;

        const embed = new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle('🎁 GIVEAWAY!')
            .setDescription(`**${prize}**\n\nReact with 🎉 to enter!\n\n🏆 Winners: **${winners}**\n⏰ Ends: <t:${Math.floor(endTime/1000)}:R>\n🎫 Host: ${message.author}`)
            .setFooter({ text: `${winners} winner(s) • Ends` })
            .setTimestamp(endTime);

        const gMsg = await message.channel.send({ embeds: [embed] });
        await gMsg.react('🎉');

        const giveaways = db.get('giveaways');
        giveaways[gMsg.id] = {
            prize, winners, endTime,
            channelId: message.channel.id,
            guildId: message.guild.id,
            hostId: message.author.id,
            active: true
        };
        db.set('giveaways', giveaways);

        // Auto end
        setTimeout(async () => {
            await endGiveaway(gMsg.id, client, db);
        }, duration);

        message.reply(`✅ Giveaway started! [Jump](${gMsg.url})`);
    }
},
{
    name: 'gend',
    description: 'End a giveaway early',
    wlOnly: true,
    async execute(message, args, client, db) {
        const msgId = args[0];
        if (!msgId) return message.reply('❌ Provide the giveaway message ID!');
        await endGiveaway(msgId, client, db, message.channel);
        message.reply('✅ Giveaway ended!');
    }
},
{
    name: 'greroll',
    description: 'Reroll giveaway winner',
    wlOnly: true,
    async execute(message, args, client, db) {
        const msgId = args[0];
        if (!msgId) return message.reply('❌ Provide the giveaway message ID!');
        const giveaways = db.get('giveaways');
        const g = giveaways[msgId];
        if (!g) return message.reply('❌ Giveaway not found!');

        try {
            const ch = await client.channels.fetch(g.channelId);
            const msg = await ch.messages.fetch(msgId);
            const reaction = msg.reactions.cache.get('🎉');
            if (!reaction) return message.reply('❌ No reactions found!');

            const users = await reaction.users.fetch();
            const eligible = users.filter(u => !u.bot).map(u => u);
            if (eligible.length === 0) return message.reply('❌ No eligible participants!');

            const newWinner = eligible[Math.floor(Math.random() * eligible.length)];
            message.channel.send(`🎉 New winner: **${newWinner}**! Congrats on winning **${g.prize}**!`);
        } catch {
            message.reply('❌ Could not reroll!');
        }
    }
},
{
    name: 'glist',
    description: 'List active giveaways',
    wlOnly: true,
    async execute(message, args, client, db) {
        const giveaways = db.get('giveaways');
        const active = Object.entries(giveaways).filter(([,g]) => g.active && g.guildId === message.guild.id);
        if (active.length === 0) return message.reply('❌ No active giveaways!');

        const desc = active.map(([id, g]) =>
            `🎁 **${g.prize}** - ${g.winners} winner(s) - Ends <t:${Math.floor(g.endTime/1000)}:R>`
        ).join('\n');

        message.reply({ embeds: [{ color: 0x9b59b6, title: '🎁 Active Giveaways', description: desc }] });
    }
},
];

async function endGiveaway(msgId, client, db, channel = null) {
    const giveaways = db.get('giveaways');
    const g = giveaways[msgId];
    if (!g || !g.active) return;

    try {
        const ch = channel || await client.channels.fetch(g.channelId);
        const msg = await ch.messages.fetch(msgId);
        const reaction = msg.reactions.cache.get('🎉');

        if (!reaction) {
            ch.send('❌ No reactions found for the giveaway!');
            return;
        }

        const users = await reaction.users.fetch();
        const eligible = users.filter(u => !u.bot).map(u => u);

        if (eligible.length === 0) {
            ch.send(`🎁 Giveaway for **${g.prize}** ended but no one entered 😢`);
        } else {
            const winnersList = [];
            const pool = [...eligible];
            for (let i = 0; i < Math.min(g.winners, pool.length); i++) {
                const idx = Math.floor(Math.random() * pool.length);
                winnersList.push(pool.splice(idx, 1)[0]);
            }
            ch.send(`🎉 Giveaway ended! **${g.prize}** winners:\n${winnersList.join(', ')}\nCongratulations! 🏆`);

            // Update embed
            msg.edit({ embeds: [{
                color: 0x808080,
                title: '🎁 GIVEAWAY ENDED',
                description: `**${g.prize}**\n\n🏆 Winners: ${winnersList.join(', ')}\n🎫 Host: <@${g.hostId}>`,
                footer: { text: 'Giveaway ended' },
                timestamp: new Date()
            }] }).catch(() => null);
        }

        giveaways[msgId].active = false;
        db.set('giveaways', giveaways);
    } catch (err) {
        console.error('Giveaway end error:', err);
    }
}
