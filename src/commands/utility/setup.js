const { EmbedBuilder, PermissionsBitField, ChannelType } = require('discord.js');

// ============================================================
//   🏆 LUBY BOT - ULTIMATE SERVER TEMPLATE (English)
// ============================================================
const DEFAULT_TEMPLATE = {
    categories: [
        {
            name: '━━━━ 📋 INFORMATION ━━━━',
            channels: [
                { name: '📜・rules', type: 'text', topic: '📜 Server rules — Read before anything else!' },
                { name: '📣・announcements', type: 'text', topic: '📣 Important server announcements' },
                { name: '🗓️・updates', type: 'text', topic: '🗓️ Bot & server updates' },
                { name: '👋・welcome', type: 'text', topic: '👋 Welcome new members!' },
                { name: '🚪・goodbye', type: 'text', topic: '🚪 Farewell messages' },
                { name: '🎭・roles-info', type: 'text', topic: '🎭 Info about server roles' },
            ]
        },
        {
            name: '━━━━ 💬 GENERAL ━━━━',
            channels: [
                { name: '💬・general', type: 'text', topic: '💬 General chat — talk about anything!' },
                { name: '🌍・international', type: 'text', topic: '🌍 Chat in any language' },
                { name: '😂・memes', type: 'text', topic: '😂 Post your best memes here' },
                { name: '📸・media', type: 'text', topic: '📸 Share images, videos, and GIFs' },
                { name: '🔗・links', type: 'text', topic: '🔗 Useful links and resources' },
                { name: '💡・suggestions', type: 'text', topic: '💡 Suggest improvements for the server' },
            ]
        },
        {
            name: '━━━━ 🤖 BOT & GAMES ━━━━',
            channels: [
                { name: '🤖・bot-commands', type: 'text', topic: '🤖 Use .lbhelp to see all commands!' },
                { name: '🤖・ai-chat', type: 'text', topic: '🤖 Chat with Claude AI — .lbai [question]' },
                { name: '💰・economy', type: 'text', topic: '💰 Economy commands — .lbbal .lbdaily .lbwork' },
                { name: '🎮・games', type: 'text', topic: '🎮 Play games — .lbblackjack .lbtrivia .lbwordle' },
                { name: '⚔️・rpg', type: 'text', topic: '⚔️ RPG adventure — .lbrpgstart' },
                { name: '🏆・leaderboard', type: 'text', topic: '🏆 Check rankings — .lbleaderboard .lbrichest' },
                { name: '🎁・giveaways', type: 'text', topic: '🎁 Giveaway announcements' },
            ]
        },
        {
            name: '━━━━ 🎵 MUSIC ━━━━',
            channels: [
                { name: '🎵・music-commands', type: 'text', topic: '🎵 Music commands — .lbplay .lbskip .lbqueue' },
                { name: '🎧・Lounge', type: 'voice' },
                { name: '🎵・Music 1', type: 'voice' },
                { name: '🎵・Music 2', type: 'voice' },
                { name: '🔇・AFK', type: 'voice' },
            ]
        },
        {
            name: '━━━━ 🎫 SUPPORT ━━━━',
            channels: [
                { name: '❓・faq', type: 'text', topic: '❓ Frequently asked questions' },
                { name: '🎫・open-ticket', type: 'text', topic: '🎫 Type .lbticket to open a support ticket' },
            ]
        },
        {
            name: '━━━━ 📊 LOGS ━━━━',
            staffOnly: true,
            channels: [
                { name: '📊・mod-logs', type: 'text', topic: '📊 Moderation actions log', staffOnly: true },
                { name: '👤・member-logs', type: 'text', topic: '👤 Member join/leave log', staffOnly: true },
                { name: '💬・message-logs', type: 'text', topic: '💬 Deleted/edited messages log', staffOnly: true },
                { name: '🤖・bot-logs', type: 'text', topic: '🤖 Bot activity log', staffOnly: true },
            ]
        },
        {
            name: '━━━━ 👑 STAFF ━━━━',
            staffOnly: true,
            channels: [
                { name: '👑・staff-chat', type: 'text', topic: '👑 Staff only chat', staffOnly: true },
                { name: '📋・staff-commands', type: 'text', topic: '📋 Staff bot commands', staffOnly: true },
                { name: '🗳️・staff-votes', type: 'text', topic: '🗳️ Staff voting channel', staffOnly: true },
                { name: '🎙️・Staff Voice', type: 'voice', staffOnly: true },
            ]
        },
        {
            name: '━━━━ 🎙️ VOICE ━━━━',
            channels: [
                { name: '🎙️・General Voice', type: 'voice' },
                { name: '🎙️・Gaming Voice', type: 'voice' },
                { name: '📺・Streaming', type: 'voice' },
                { name: '📚・Study Room', type: 'voice' },
            ]
        },
    ],
    roles: [
        { name: '👑 Owner',     color: '#FFD700', hoist: true,  mentionable: false, permissions: ['Administrator'] },
        { name: '⚡ Admin',     color: '#FF4500', hoist: true,  mentionable: true,  permissions: ['ManageGuild','ManageChannels','ManageRoles','BanMembers','KickMembers','ManageMessages','ViewAuditLog'] },
        { name: '🛡️ Moderator', color: '#00CED1', hoist: true,  mentionable: true,  permissions: ['ManageMessages','KickMembers','MuteMembers','ManageNicknames','ViewAuditLog'] },
        { name: '🎉 VIP',       color: '#9B59B6', hoist: true,  mentionable: true,  permissions: [] },
        { name: '⭐ Member',    color: '#2ECC71', hoist: false, mentionable: false, permissions: [] },
        { name: '🔇 Muted',     color: '#808080', hoist: false, mentionable: false, permissions: [] },
        { name: '🤖 Bot',       color: '#3498DB', hoist: true,  mentionable: false, permissions: [] },
    ]
};

// ============================================================
//   WELCOME MESSAGES (sent to welcome channel after setup)
// ============================================================
const WELCOME_EMBED = {
    color: 0x9b59b6,
    title: '👋 Welcome to the Server!',
    description: [
        '> This server is powered by **Luby Bot** 🤖',
        '',
        '**📋 Getting Started:**',
        '• Read the rules in <#RULES_PLACEHOLDER>',
        '• Use `.lbhelp` to see all bot commands',
        '• Use `.lbdaily` to claim free coins every day!',
        '• Chat to gain XP and level up 📈',
        '',
        '**🤖 Bot Commands:**',
        '• `.lbhelp` — All commands',
        '• `.lbai [question]` — Ask Claude AI',
        '• `.lbplay [song]` — Play music',
        '• `.lbblackjack` — Play blackjack',
        '',
        '**Have fun! 🎉**',
    ].join('\n'),
    footer: { text: 'Luby Bot • Made by Mehdi 💜' },
    timestamp: new Date().toISOString(),
};

const RULES_EMBED = {
    color: 0xff6b6b,
    title: '📜 Server Rules',
    description: [
        '> Follow these rules to keep the server enjoyable for everyone.',
        '',
        '**1️⃣ Be Respectful**',
        '> Treat everyone with respect. No harassment, hate speech, or discrimination.',
        '',
        '**2️⃣ No Spam**',
        '> No spamming messages, emojis, or mentions.',
        '',
        '**3️⃣ No NSFW Content**',
        '> Keep all content appropriate for everyone.',
        '',
        '**4️⃣ No Self-Promotion**',
        '> No advertising other servers or social media without permission.',
        '',
        '**5️⃣ Use Correct Channels**',
        '> Post content in the appropriate channels.',
        '',
        '**6️⃣ Listen to Staff**',
        '> Follow instructions from moderators and admins.',
        '',
        '**7️⃣ No Cheating**',
        '> No exploiting bot commands or economy.',
        '',
        '**❌ Punishment:**',
        '> Warn → Mute → Kick → Ban',
        '',
        '*Breaking rules may result in permanent ban.*',
    ].join('\n'),
    footer: { text: 'Last updated by Luby Bot' },
    timestamp: new Date().toISOString(),
};

// ============================================================
//   COMMANDS
// ============================================================
module.exports = [
{
    name: 'backup',
    description: 'Backup the entire server',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const g = message.guild;
        const loadingMsg = await message.reply('💾 Creating server backup...');
        await g.members.fetch().catch(() => null);

        const backup = {
            name: g.name,
            icon: g.iconURL({ dynamic: true }),
            timestamp: Date.now(),
            roles: g.roles.cache
                .filter(r => r.id !== g.id && !r.managed)
                .sort((a, b) => a.position - b.position)
                .map(r => ({
                    name: r.name,
                    color: r.hexColor,
                    hoist: r.hoist,
                    mentionable: r.mentionable,
                    permissionBitfield: r.permissions.bitfield.toString(),
                    position: r.position,
                })),
            categories: [],
        };

        const categories = g.channels.cache
            .filter(c => c.type === ChannelType.GuildCategory)
            .sort((a, b) => a.position - b.position);

        for (const [, cat] of categories) {
            const children = g.channels.cache
                .filter(c => c.parentId === cat.id)
                .sort((a, b) => a.position - b.position)
                .map(c => ({
                    name: c.name,
                    type: c.type === ChannelType.GuildVoice ? 'voice' : 'text',
                    topic: c.topic || null,
                    nsfw: c.nsfw || false,
                    rateLimitPerUser: c.rateLimitPerUser || 0,
                }));
            backup.categories.push({ name: cat.name, channels: children });
        }

        const backups = db.get('backups') || {};
        backups[g.id] = backup;
        db.set('backups', backups);

        // Send to DM
        try {
            const json = JSON.stringify(backup, null, 2);
            await message.author.send(`📦 **Backup — ${g.name}** (${new Date().toLocaleString()})`);
            for (let i = 0; i < json.length; i += 1900) {
                await message.author.send(`\`\`\`json\n${json.slice(i, i + 1900)}\n\`\`\``);
            }
        } catch { /* DMs closed */ }

        loadingMsg.edit({ content: null, embeds: [{
            color: 0x2ecc71,
            title: '✅ Backup Created!',
            fields: [
                { name: '🏷️ Server', value: g.name, inline: true },
                { name: '👥 Roles', value: `${backup.roles.length}`, inline: true },
                { name: '📁 Categories', value: `${backup.categories.length}`, inline: true },
                { name: '💬 Channels', value: `${backup.categories.reduce((s, c) => s + c.channels.length, 0)}`, inline: true },
                { name: '📅 Date', value: new Date().toLocaleString(), inline: true },
            ],
            footer: { text: 'Use .lbsetup restore to restore anytime' }
        }]});
    }
},

{
    name: 'setup',
    description: 'Reset and rebuild server from template or backup',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const g = message.guild;
        const sub = args[0]?.toLowerCase();

        // ── info ──
        if (sub === 'info') {
            const backup = (db.get('backups') || {})[g.id];
            if (!backup) return message.reply('❌ No backup found! Run `.lbbackup` first.');
            return message.reply({ embeds: [{
                color: 0x9b59b6,
                title: '📦 Last Backup Info',
                fields: [
                    { name: '🏷️ Name', value: backup.name, inline: true },
                    { name: '👥 Roles', value: `${backup.roles.length}`, inline: true },
                    { name: '📁 Categories', value: `${backup.categories.length}`, inline: true },
                    { name: '📅 Date', value: new Date(backup.timestamp).toLocaleString(), inline: false },
                ],
                footer: { text: 'Use .lbsetup restore to restore • .lbsetup template for default template' }
            }]});
        }

        // ── help ──
        if (!sub || (sub !== 'restore' && sub !== 'template')) {
            return message.reply({ embeds: [{
                color: 0x9b59b6,
                title: '⚙️ Setup Commands',
                fields: [
                    { name: '`.lbsetup template`', value: '🏗️ Build server from Luby default template', inline: false },
                    { name: '`.lbsetup restore`', value: '🔄 Restore server from last backup', inline: false },
                    { name: '`.lbsetup info`', value: '📋 Show last backup info', inline: false },
                    { name: '`.lbbackup`', value: '💾 Create a new backup of current server', inline: false },
                ],
                footer: { text: '⚠️ setup will DELETE all current channels and roles!' }
            }]});
        }

        const useBackup = sub === 'restore';
        const savedBackup = (db.get('backups') || {})[g.id];
        if (useBackup && !savedBackup) return message.reply('❌ No backup found! Run `.lbbackup` first.');
        const template = useBackup ? savedBackup : DEFAULT_TEMPLATE;

        // ── CONFIRMATION ──
        const confirmMsg = await message.reply({ embeds: [{
            color: 0xff0000,
            title: '⚠️ WARNING — Are you sure?',
            description: [
                `This will **DELETE ALL** channels and roles in **${g.name}**!`,
                '',
                useBackup
                    ? '🔄 Then **RESTORE** from your last backup.'
                    : '🏗️ Then **BUILD** from the Luby default template.',
                '',
                '**Type `confirm` to continue or `cancel` to abort.**',
                '*(You have 30 seconds)*',
                '',
                '⚠️ **THIS CANNOT BE UNDONE!**',
            ].join('\n'),
        }]});

        const filter = m => m.author.id === message.author.id && ['confirm', 'cancel'].includes(m.content.toLowerCase());
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 30000 }).catch(() => null);

        if (!collected || collected.size === 0 || collected.first().content.toLowerCase() === 'cancel') {
            return confirmMsg.edit({ embeds: [{ color: 0x808080, description: '❌ Setup cancelled.' }] });
        }
        collected.first().delete().catch(() => null);

        // ── STATUS MSG ──
        const statusMsg = await message.channel.send({ embeds: [{
            color: 0xffa500,
            title: '⚙️ Setting up server...',
            description: '🔄 Starting...',
            footer: { text: 'Please wait — this may take a few minutes' }
        }]});

        const update = async (text, step, total = 5) => {
            const bar = '█'.repeat(step) + '░'.repeat(total - step);
            await statusMsg.edit({ embeds: [{
                color: 0xffa500,
                title: '⚙️ Setting up server...',
                description: `\`[${bar}]\` ${step}/${total}\n\n${text}`,
                footer: { text: 'Please wait — this may take a few minutes' }
            }]}).catch(() => null);
        };

        try {
            // ── STEP 1: Delete channels ──
            await update('🗑️ Deleting all channels...', 1);
            const channels = [...g.channels.cache.values()].filter(c => c.id !== statusMsg.channel.id);
            for (const ch of channels) {
                await ch.delete('Luby Setup - Reset').catch(() => null);
                await sleep(350);
            }

            // ── STEP 2: Delete roles ──
            await update('🗑️ Deleting all roles...', 2);
            const roles = [...g.roles.cache.values()]
                .filter(r => r.id !== g.id && !r.managed && r.position < g.members.me.roles.highest.position)
                .sort((a, b) => a.position - b.position);
            for (const role of roles) {
                await role.delete('Luby Setup - Reset').catch(() => null);
                await sleep(350);
            }

            // ── STEP 3: Create roles ──
            await update('✨ Creating roles...', 3);
            const createdRoles = {};
            for (const roleData of template.roles) {
                try {
                    const newRole = await g.roles.create({
                        name: roleData.name,
                        color: roleData.color || '#99AAB5',
                        hoist: roleData.hoist || false,
                        mentionable: roleData.mentionable || false,
                        permissions: buildPermissions(roleData.permissions || roleData.permissionBitfield),
                        reason: 'Luby Setup - Create role',
                    });
                    createdRoles[roleData.name] = newRole;
                    await sleep(400);
                } catch (e) { console.error('Role error:', e.message); }
            }

            // ── STEP 4: Create categories + channels ──
            await update('📁 Creating categories and channels...', 4);

            const staffRoleKey = Object.keys(createdRoles).find(n => n.includes('Admin') || n.includes('Moderator'));
            const staffRole = staffRoleKey ? createdRoles[staffRoleKey] : null;
            const modRole = Object.keys(createdRoles).find(n => n.includes('Moderator'));
            const modRoleObj = modRole ? createdRoles[modRole] : null;

            let welcomeChannel = null, logsChannel = null, ticketChannel = null, rulesChannel = null;

            for (const catData of template.categories) {
                try {
                    // Category permissions
                    const catPerms = [];
                    if (catData.staffOnly) {
                        catPerms.push({ id: g.roles.everyone.id, deny: [PermissionsBitField.Flags.ViewChannel] });
                        if (staffRole) catPerms.push({ id: staffRole.id, allow: [PermissionsBitField.Flags.ViewChannel] });
                        if (modRoleObj) catPerms.push({ id: modRoleObj.id, allow: [PermissionsBitField.Flags.ViewChannel] });
                    }

                    const category = await g.channels.create({
                        name: catData.name,
                        type: ChannelType.GuildCategory,
                        permissionOverwrites: catPerms,
                        reason: 'Luby Setup',
                    });
                    await sleep(400);

                    for (const chData of (catData.channels || [])) {
                        try {
                            const isVoice = chData.type === 'voice';
                            const chPerms = [];
                            if (chData.staffOnly) {
                                chPerms.push({ id: g.roles.everyone.id, deny: [PermissionsBitField.Flags.ViewChannel] });
                                if (staffRole) chPerms.push({ id: staffRole.id, allow: [PermissionsBitField.Flags.ViewChannel] });
                                if (modRoleObj) chPerms.push({ id: modRoleObj.id, allow: [PermissionsBitField.Flags.ViewChannel] });
                            }

                            const ch = await g.channels.create({
                                name: chData.name,
                                type: isVoice ? ChannelType.GuildVoice : ChannelType.GuildText,
                                topic: chData.topic || null,
                                nsfw: chData.nsfw || false,
                                rateLimitPerUser: chData.rateLimitPerUser || 0,
                                parent: category.id,
                                permissionOverwrites: chPerms.length ? chPerms : undefined,
                                reason: 'Luby Setup',
                            });

                            if (ch.name.includes('welcome')) welcomeChannel = ch;
                            if (ch.name.includes('mod-log') || ch.name.includes('bot-log')) logsChannel = ch;
                            if (ch.name.includes('ticket')) ticketChannel = ch;
                            if (ch.name.includes('rules')) rulesChannel = ch;

                            await sleep(400);
                        } catch (e) { console.error('Channel error:', e.message); }
                    }
                } catch (e) { console.error('Category error:', e.message); }
            }

            // ── STEP 5: Settings + Welcome messages ──
            await update('💾 Saving settings and sending welcome messages...', 5);

            // Save settings
            const settings = db.getSettings(g.id);
            if (welcomeChannel) settings.welcomeChannel = welcomeChannel.id;
            if (logsChannel) settings.logsChannel = logsChannel.id;
            if (ticketChannel) settings.ticketChannel = ticketChannel.id;
            const memberRole = createdRoles['⭐ Member'];
            if (memberRole) settings.autoRole = memberRole.id;
            db.setSettings(g.id, settings);

            // Assign owner role
            const ownerRole = createdRoles['👑 Owner'];
            if (ownerRole) {
                const owner = await g.fetchOwner().catch(() => null);
                if (owner) await owner.roles.add(ownerRole).catch(() => null);
            }

            // Send rules embed
            if (rulesChannel) {
                await rulesChannel.send({ embeds: [RULES_EMBED] }).catch(() => null);
            }

            // Send welcome embed
            if (welcomeChannel) {
                await welcomeChannel.send({ embeds: [WELCOME_EMBED] }).catch(() => null);
                await welcomeChannel.send({ embeds: [{
                    color: 0x9b59b6,
                    title: '🤖 Luby Bot is Ready!',
                    description: [
                        '**All systems online! 🟢**',
                        '',
                        '> 🎵 Music — `.lbplay [song]`',
                        '> 💰 Economy — `.lbdaily` `.lbwork` `.lbbal`',
                        '> 🤖 AI — `.lbai [question]`',
                        '> 🎮 Games — `.lbblackjack` `.lbtrivia`',
                        '> ⚔️ RPG — `.lbrpgstart`',
                        '> 📋 Help — `.lbhelp`',
                        '',
                        '**Made with 💜 by Mehdi**',
                    ].join('\n'),
                    thumbnail: { url: client.user.displayAvatarURL() },
                    footer: { text: 'Prefix: .lb • Type .lbhelp for all commands' },
                    timestamp: new Date().toISOString(),
                }]}).catch(() => null);
            }

            // ── DONE ──
            const totalChannels = template.categories.reduce((s, c) => s + (c.channels?.length || 0), 0);
            await statusMsg.edit({ embeds: [{
                color: 0x2ecc71,
                title: '✅ Server Setup Complete!',
                description: '**Your server has been fully rebuilt! 🎉**',
                fields: [
                    { name: '🏷️ Server', value: g.name, inline: true },
                    { name: '👥 Roles', value: `${Object.keys(createdRoles).length}`, inline: true },
                    { name: '📁 Categories', value: `${template.categories.length}`, inline: true },
                    { name: '💬 Channels', value: `${totalChannels}`, inline: true },
                    { name: '👋 Welcome', value: welcomeChannel ? `${welcomeChannel}` : 'Not set', inline: true },
                    { name: '📊 Logs', value: logsChannel ? `${logsChannel}` : 'Not set', inline: true },
                    { name: '⭐ Auto Role', value: memberRole ? `${memberRole}` : 'Not set', inline: true },
                    { name: '🎫 Tickets', value: ticketChannel ? `${ticketChannel}` : 'Not set', inline: true },
                ],
                footer: { text: 'Type .lbhelp to see all commands • Made by Mehdi 💜' },
                timestamp: new Date().toISOString(),
            }]});

        } catch (err) {
            console.error('Setup error:', err);
            statusMsg.edit({ embeds: [{
                color: 0xff0000,
                title: '❌ Setup Failed',
                description: `\`${err.message}\`\n\nMake sure I have **Administrator** permissions!`,
            }]}).catch(() => null);
        }
    }
},
];

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function buildPermissions(perms) {
    if (!perms) return [];
    if (typeof perms === 'string' && !isNaN(perms)) return [BigInt(perms)];
    if (Array.isArray(perms)) {
        const map = {
            Administrator: PermissionsBitField.Flags.Administrator,
            ManageGuild: PermissionsBitField.Flags.ManageGuild,
            ManageChannels: PermissionsBitField.Flags.ManageChannels,
            ManageRoles: PermissionsBitField.Flags.ManageRoles,
            BanMembers: PermissionsBitField.Flags.BanMembers,
            KickMembers: PermissionsBitField.Flags.KickMembers,
            ManageMessages: PermissionsBitField.Flags.ManageMessages,
            MuteMembers: PermissionsBitField.Flags.MuteMembers,
            ManageNicknames: PermissionsBitField.Flags.ManageNicknames,
            ViewAuditLog: PermissionsBitField.Flags.ViewAuditLog,
        };
        return perms.map(p => map[p]).filter(Boolean);
    }
    return [];
}
