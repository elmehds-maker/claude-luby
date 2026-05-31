const db = require('../database/db');
const security = require('../commands/moderation/security');

const PREFIX = '.lb';
const OWNER_ID = '1392915722073542759';

module.exports = {
    name: 'messageCreate',
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;

        // SPECIAL TRIGGERS
        if (message.content.toLowerCase().includes('mehddi')) return message.reply('3yon mehdziii >_<');
        if (message.content === 'perla') return message.reply('mamak perlaaaaaaaaaa');
        if (message.mentions.users.has(OWNER_ID) && !message.mentions.everyone) {
            return message.reply('https://media.giphy.com/media/vFKqnCdLPNOKc/giphy.gif');
        }

        // AUTOMOD
        if (!db.isWL(message.author.id)) {
            const blocked = await security.automod(message, db);
            if (blocked) return;
        }

        // AFK CHECK
        const afkData = db.get('afk') || {};
        if (afkData[message.author.id]) {
            delete afkData[message.author.id];
            db.set('afk', afkData);
            message.reply('👋 Welcome back! AFK removed.').then(m => setTimeout(() => m.delete().catch(() => null), 5000));
        }
        message.mentions.users.forEach(user => {
            if (afkData[user.id]) {
                message.reply(`💤 **${user.username}** is AFK: ${afkData[user.id].reason}`).then(m => setTimeout(() => m.delete().catch(() => null), 8000));
            }
        });

        // AUTO-REACT
        const reacts = db.getReacts(message.author.id);
        for (const emoji of reacts) await message.react(emoji).catch(() => null);

        // XP LEVELING
        const levelData = db.getLevel(message.author.id);
        levelData.xp += Math.floor(Math.random() * 10) + 5;
        levelData.messages = (levelData.messages || 0) + 1;
        const xpNeeded = (levelData.level + 1) * 100;
        if (levelData.xp >= xpNeeded) {
            levelData.xp -= xpNeeded;
            levelData.level++;
            db.setLevel(message.author.id, levelData);
            message.channel.send({ embeds: [{ color: 0x9b59b6, title: '🎉 Level Up!', description: `${message.author} reached **Level ${levelData.level}**! 🚀` }] });
        } else {
            db.setLevel(message.author.id, levelData);
        }

        // SHORT COMMANDS (a / b)
        const argsShort = message.content.trim().split(/ +/);
        const cmdShort = argsShort.shift().toLowerCase();
        if (cmdShort === 'a' || cmdShort === 'b') {
            const user = message.mentions.users.first() || (argsShort[0] ? await client.users.fetch(argsShort[0]).catch(() => null) : message.author);
            if (user) {
                if (cmdShort === 'a') return message.reply(user.displayAvatarURL({ dynamic: true, size: 1024 }));
                const target = await client.users.fetch(user.id, { force: true });
                return message.reply(target.bannerURL({ dynamic: true, size: 1024 }) || '❌ ما دايرش بانر.');
            }
        }

        // PREFIX COMMANDS
        if (!message.content.startsWith(PREFIX)) return;
        const args = message.content.slice(PREFIX.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();
        if (!commandName) return;

        const command = client.commands.get(commandName) || client.commands.get(client.aliases.get(commandName));
        if (!command) return;

        const isOwner = message.author.id === OWNER_ID;
        const isWL = db.isWL(message.author.id);

        if (command.ownerOnly && !isOwner) return message.reply({ embeds: [{ color: 0xff0000, description: '❌ wach smiytk mehdziii ?? sir wla nsrf9 mok' }] });
        if (command.wlOnly && !isWL && !isOwner) return message.reply({ embeds: [{ color: 0xff0000, description: "❌ you don't have enough permission to use this command" }] });

        if (command.cooldown) {
            const key = `${message.author.id}-${command.name}`;
            const now = Date.now();
            const cd = command.cooldown * 1000;
            if (client.cooldowns.has(key)) {
                const exp = client.cooldowns.get(key) + cd;
                if (now < exp) return message.reply(`⏳ Wait **${((exp - now)/1000).toFixed(1)}s**!`);
            }
            client.cooldowns.set(key, now);
            setTimeout(() => client.cooldowns.delete(key), cd);
        }

        try {
            await command.execute(message, args, client, db);
        } catch (err) {
            console.error(`❌ ${commandName}:`, err);
            message.reply({ embeds: [{ color: 0xff0000, description: `❌ \`${err.message}\`` }] }).catch(() => null);
        }
    }
};
