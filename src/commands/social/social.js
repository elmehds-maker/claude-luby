const { EmbedBuilder } = require('discord.js');

module.exports = [
{
    name: 'marry',
    description: 'Propose to someone 💍',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        const target = message.mentions.users.first();
        if (!target) return message.reply('❌ Mention someone to propose to!');
        if (target.id === message.author.id) return message.reply('❌ You can\'t marry yourself 😂');
        if (target.bot) return message.reply('❌ You can\'t marry a bot! 🤖');

        const myRel = db.getRelationship(message.author.id);
        if (myRel) return message.reply(`❌ You're already married to <@${myRel.partnerId}>! Divorce first 💔`);

        const theirRel = db.getRelationship(target.id);
        if (theirRel) return message.reply(`❌ ${target.username} is already married to <@${theirRel.partnerId}>!`);

        await message.channel.send(`💍 ${message.author} is proposing to ${target}!\n\n${target}, type **yes** or **no** in 30 seconds!`);

        const filter = m => m.author.id === target.id && ['yes', 'no'].includes(m.content.toLowerCase());
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 30000 }).catch(() => null);

        if (!collected || collected.size === 0) return message.channel.send(`⏰ ${target.username} didn't respond. Proposal expired 💔`);

        if (collected.first().content.toLowerCase() === 'yes') {
            db.setRelationship(message.author.id, { partnerId: target.id, since: Date.now() });
            db.setRelationship(target.id, { partnerId: message.author.id, since: Date.now() });
            message.channel.send({ embeds: [{
                color: 0xff69b4,
                title: '💒 Just Married!',
                description: `${message.author} 💍 ${target}\n\nCongratulations! 🎉🎊`,
            }]});
        } else {
            message.channel.send(`💔 ${target.username} said **no**... F in chat for ${message.author.username} 😂`);
        }
    }
},
{
    name: 'divorce',
    description: 'Divorce your partner 💔',
    wlOnly: true,
    async execute(message, args, client, db) {
        const rel = db.getRelationship(message.author.id);
        if (!rel) return message.reply('❌ You\'re not married!');
        const partner = await client.users.fetch(rel.partnerId).catch(() => null);
        db.setRelationship(message.author.id, null);
        db.setRelationship(rel.partnerId, null);
        message.reply({ embeds: [{
            color: 0x808080,
            title: '💔 Divorced',
            description: `${message.author} and ${partner || `<@${rel.partnerId}>`} are now divorced.\n\nF in chat 😔`
        }]});
    }
},
{
    name: 'partner',
    description: 'Show your partner',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || message.author;
        const rel = db.getRelationship(user.id);
        if (!rel) return message.reply(`💔 ${user.username} is not married!`);
        const since = `<t:${Math.floor(rel.since / 1000)}:R>`;
        message.reply({ embeds: [{
            color: 0xff69b4,
            title: `💍 ${user.username}'s Partner`,
            description: `Married to <@${rel.partnerId}>\nSince: ${since}`
        }]});
    }
},
{
    name: 'rep',
    description: 'Give reputation to someone',
    wlOnly: true,
    cooldown: 86400,
    async execute(message, args, client, db) {
        const target = message.mentions.users.first();
        if (!target) return message.reply('❌ Mention someone!');
        if (target.id === message.author.id) return message.reply('❌ Can\'t rep yourself!');
        const data = db.get('economy');
        if (!data[target.id]) data[target.id] = { wallet: 0, bank: 0, rep: 0 };
        data[target.id].rep = (data[target.id].rep || 0) + 1;
        db.set('economy', data);
        message.reply(`✅ Gave +1 rep to ${target}! They now have **${data[target.id].rep}** rep ⭐`);
    }
},
{
    name: 'socialprofile',
    aliases: ['sp'],
    description: 'Show social profile',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || message.author;
        const eco = db.getEconomy(user.id);
        const lvl = db.getLevel(user.id);
        const rel = db.getRelationship(user.id);
        const achievs = db.getAchievements(user.id);
        const ecoData = db.get('economy');
        const rep = ecoData[user.id]?.rep || 0;

        message.reply({ embeds: [new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle(`👤 ${user.username}'s Profile`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
            .addFields(
                { name: '⭐ Level', value: `${lvl.level}`, inline: true },
                { name: '💰 Coins', value: `${eco.wallet + eco.bank}`, inline: true },
                { name: '🌟 Rep', value: `${rep}`, inline: true },
                { name: '💍 Partner', value: rel ? `<@${rel.partnerId}>` : 'Single 💔', inline: true },
                { name: '🏆 Achievements', value: `${achievs.length}`, inline: true },
                { name: '💬 Messages', value: `${lvl.messages || 0}`, inline: true },
            )
        ]});
    }
},
{
    name: 'afk',
    description: 'Set AFK status',
    wlOnly: true,
    async execute(message, args, client, db) {
        const reason = args.join(' ') || 'AFK';
        const afkData = db.get('afk') || {};
        afkData[message.author.id] = { reason, since: Date.now() };
        db.set('afk', afkData);
        message.reply(`😴 You're now AFK: **${reason}**`);
    }
},
{
    name: 'familytree',
    description: 'Show family tree',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || message.author;
        const rel = db.getRelationship(user.id);
        if (!rel) return message.reply(`💔 ${user.username} has no family yet!`);
        message.reply({ embeds: [{
            color: 0x27ae60,
            title: `🌳 ${user.username}'s Family Tree`,
            description: `**${user.username}** 💍 <@${rel.partnerId}>\nMarried <t:${Math.floor(rel.since/1000)}:R>`
        }]});
    }
},
];
