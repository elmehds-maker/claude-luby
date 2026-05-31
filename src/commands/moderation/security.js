const { EmbedBuilder } = require('discord.js');

// Anti-spam tracker
const spamTracker = new Map();

// ==============================
//     AUTOMOD EVENT HANDLER
//     (called from messageCreate)
// ==============================
async function handleAutoMod(message, db) {
    if (!message.guild) return false;
    const settings = db.getSettings(message.guild.id);
    const automod = db.get('automod');

    // Anti-spam
    if (automod.antiSpam) {
        const key = `${message.guild.id}-${message.author.id}`;
        const now = Date.now();
        if (!spamTracker.has(key)) spamTracker.set(key, []);
        const timestamps = spamTracker.get(key).filter(t => now - t < 5000);
        timestamps.push(now);
        spamTracker.set(key, timestamps);
        if (timestamps.length >= 5) {
            await message.member.timeout(60000, 'Auto-mod: Spam').catch(() => null);
            message.reply('⚠️ You have been timed out for spamming!').then(m => setTimeout(() => m.delete().catch(() => null), 5000));
            return true;
        }
    }

    // Anti-links
    if (automod.antiLinks) {
        const linkRegex = /(https?:\/\/|discord\.gg\/|www\.)/i;
        if (linkRegex.test(message.content)) {
            if (!db.isWL(message.author.id)) {
                await message.delete().catch(() => null);
                message.channel.send(`${message.author} ⚠️ Links are not allowed!`).then(m => setTimeout(() => m.delete().catch(() => null), 5000));
                return true;
            }
        }
    }

    // Bad words filter
    if (automod.badwords?.length > 0) {
        const content = message.content.toLowerCase();
        const found = automod.badwords.some(w => content.includes(w.toLowerCase()));
        if (found && !db.isWL(message.author.id)) {
            await message.delete().catch(() => null);
            message.channel.send(`${message.author} ⚠️ Watch your language!`).then(m => setTimeout(() => m.delete().catch(() => null), 5000));
            return true;
        }
    }

    // Max mentions
    if (message.mentions.users.size > automod.maxMentions) {
        if (!db.isWL(message.author.id)) {
            await message.delete().catch(() => null);
            await message.member.timeout(30000, 'Auto-mod: Mass mention').catch(() => null);
            message.channel.send(`${message.author} ⚠️ Too many mentions!`).then(m => setTimeout(() => m.delete().catch(() => null), 5000));
            return true;
        }
    }

    return false;
}

// Anti-raid tracker
const joinTracker = new Map();
async function handleAntiRaid(member, db) {
    const automod = db.get('automod');
    if (!automod.antiRaid) return;

    const key = member.guild.id;
    const now = Date.now();
    if (!joinTracker.has(key)) joinTracker.set(key, []);
    const joins = joinTracker.get(key).filter(t => now - t < 10000);
    joins.push(now);
    joinTracker.set(key, joins);

    if (joins.length >= 5) {
        // Raid detected - kick new member
        member.kick('Anti-raid: Mass join detected').catch(() => null);
        const settings = db.getSettings(member.guild.id);
        if (settings.logsChannel) {
            const ch = member.guild.channels.cache.get(settings.logsChannel);
            ch?.send({ embeds: [{
                color: 0xff0000,
                title: '🚨 RAID DETECTED',
                description: `${joins.length} joins in 10 seconds!\nKicking: **${member.user.tag}**`
            }] });
        }
    }
}

module.exports = {
    automod: handleAutoMod,
    antiRaid: handleAntiRaid,

    commands: [
    {
        name: 'antispam',
        description: 'Toggle anti-spam',
        ownerOnly: true,
        async execute(message, args, client, db) {
            const automod = db.get('automod');
            automod.antiSpam = args[0] === 'on';
            db.set('automod', automod);
            message.reply(`🛡️ Anti-spam: **${automod.antiSpam ? 'ON' : 'OFF'}**`);
        }
    },
    {
        name: 'antiraid',
        description: 'Toggle anti-raid',
        ownerOnly: true,
        async execute(message, args, client, db) {
            const automod = db.get('automod');
            automod.antiRaid = args[0] === 'on';
            db.set('automod', automod);
            message.reply(`🛡️ Anti-raid: **${automod.antiRaid ? 'ON' : 'OFF'}**`);
        }
    },
    {
        name: 'antilinks',
        description: 'Toggle anti-links',
        ownerOnly: true,
        async execute(message, args, client, db) {
            const automod = db.get('automod');
            automod.antiLinks = args[0] === 'on';
            db.set('automod', automod);
            message.reply(`🛡️ Anti-links: **${automod.antiLinks ? 'ON' : 'OFF'}**`);
        }
    },
    {
        name: 'badwords',
        description: 'Manage bad words filter',
        ownerOnly: true,
        async execute(message, args, client, db) {
            const automod = db.get('automod');
            const sub = args[0]?.toLowerCase();

            if (sub === 'add') {
                const word = args[1];
                if (!word) return message.reply('❌ Provide a word!');
                if (!automod.badwords.includes(word)) automod.badwords.push(word);
                db.set('automod', automod);
                message.reply(`✅ Added **${word}** to bad words filter!`);
            } else if (sub === 'remove') {
                const word = args[1];
                automod.badwords = automod.badwords.filter(w => w !== word);
                db.set('automod', automod);
                message.reply(`✅ Removed **${word}** from filter!`);
            } else if (sub === 'list') {
                message.reply({ embeds: [{
                    color: 0x9b59b6,
                    title: '🚫 Bad Words Filter',
                    description: automod.badwords.length > 0 ? automod.badwords.map(w => `\`${w}\``).join(', ') : 'No bad words set.'
                }]});
            } else {
                message.reply('❌ Usage: `.lbbadwords [add/remove/list] [word]`');
            }
        }
    },
    {
        name: 'backup',
        description: 'Backup server settings',
        ownerOnly: true,
        async execute(message, args, client, db) {
            const g = message.guild;
            const backup = {
                name: g.name,
                roles: g.roles.cache.map(r => ({ name: r.name, color: r.color, permissions: r.permissions.bitfield.toString() })),
                channels: g.channels.cache.map(c => ({ name: c.name, type: c.type })),
                timestamp: Date.now()
            };
            message.author.send({ embeds: [{
                color: 0x9b59b6,
                title: '💾 Server Backup',
                description: `\`\`\`json\n${JSON.stringify(backup, null, 2).slice(0, 3900)}\n\`\`\``
            }]}).catch(() => null);
            message.reply('✅ Server backup sent to your DMs!');
        }
    },
    ]
};
