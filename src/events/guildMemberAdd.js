const { EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const security = require('../commands/moderation/security');

module.exports = {
    name: 'guildMemberAdd',
    async execute(member, client) {
        await security.antiRaid(member, db);
        const settings = db.getSettings(member.guild.id);

        if (settings.welcomeChannel) {
            const channel = member.guild.channels.cache.get(settings.welcomeChannel);
            if (channel) {
                channel.send({ embeds: [{
                    color: 0x9b59b6,
                    title: '👋 Welcome!',
                    description: `Welcome to **${member.guild.name}**, ${member}! 🎉\nYou are member **#${member.guild.memberCount}**`,
                    thumbnail: { url: member.user.displayAvatarURL({ dynamic: true }) },
                    timestamp: new Date()
                }]}).catch(() => null);
            }
        }

        if (settings.autoRole) {
            const role = member.guild.roles.cache.get(settings.autoRole);
            if (role) member.roles.add(role).catch(() => null);
        }
    }
};
