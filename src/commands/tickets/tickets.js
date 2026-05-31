const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports = [
{
    name: 'ticketsetup',
    description: 'Setup ticket system',
    ownerOnly: true,
    async execute(message, args, client, db) {
        const channel = message.mentions.channels.first() || message.channel;
        const embed = new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle('🎫 Support Tickets')
            .setDescription('Click the button or type `.lbticket` to open a support ticket!\n\nOur team will assist you as soon as possible. 💜');

        await channel.send({ embeds: [embed] });

        const settings = db.getSettings(message.guild.id);
        settings.ticketChannel = channel.id;
        db.setSettings(message.guild.id, settings);

        message.reply(`✅ Ticket system setup in ${channel}!`);
    }
},
{
    name: 'ticket',
    description: 'Create a support ticket',
    wlOnly: true,
    async execute(message, args, client, db) {
        const tickets = db.get('tickets');
        const existing = Object.values(tickets).find(t =>
            t.userId === message.author.id &&
            t.guildId === message.guild.id &&
            t.open
        );

        if (existing) {
            const ch = message.guild.channels.cache.get(existing.channelId);
            return message.reply(`❌ You already have an open ticket! ${ch || 'Channel deleted - admin please close it.'}`);
        }

        // Find or create ticket category
        let category = message.guild.channels.cache.find(c => c.name === '🎫 Tickets' && c.type === 4);
        if (!category) {
            category = await message.guild.channels.create({
                name: '🎫 Tickets',
                type: 4,
            }).catch(() => null);
        }

        const ticketNum = Object.keys(tickets).length + 1;
        const ticketChannel = await message.guild.channels.create({
            name: `ticket-${String(ticketNum).padStart(4, '0')}-${message.author.username}`,
            parent: category?.id,
            permissionOverwrites: [
                { id: message.guild.roles.everyone, deny: [PermissionsBitField.Flags.ViewChannel] },
                { id: message.author.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] },
                { id: client.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] },
            ]
        });

        const ticketId = `ticket-${ticketNum}`;
        tickets[ticketId] = {
            userId: message.author.id,
            channelId: ticketChannel.id,
            guildId: message.guild.id,
            open: true,
            createdAt: Date.now()
        };
        db.set('tickets', tickets);

        await ticketChannel.send({ embeds: [new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle(`🎫 Ticket #${ticketNum}`)
            .setDescription(`Welcome ${message.author}! Support will be with you shortly.\n\nDescribe your issue and we'll help you ASAP.\n\nType \`.lbclose\` to close this ticket.`)
            .setFooter({ text: `Ticket ID: ${ticketId}` })
        ]});

        message.reply(`✅ Ticket created! ${ticketChannel}`);
    }
},
{
    name: 'close',
    description: 'Close a ticket',
    wlOnly: true,
    async execute(message, args, client, db) {
        const tickets = db.get('tickets');
        const ticket = Object.entries(tickets).find(([,t]) => t.channelId === message.channel.id);

        if (!ticket) return message.reply('❌ This is not a ticket channel!');

        const [ticketId, ticketData] = ticket;

        // Save transcript
        const messages = await message.channel.messages.fetch({ limit: 100 });
        const transcript = messages.reverse().map(m =>
            `[${new Date(m.createdTimestamp).toLocaleString()}] ${m.author.tag}: ${m.content}`
        ).join('\n');

        // Notify user
        const user = await client.users.fetch(ticketData.userId).catch(() => null);
        if (user) {
            user.send({ embeds: [{
                color: 0x808080,
                title: '🎫 Ticket Closed',
                description: `Your ticket in **${message.guild.name}** has been closed.\n\nThank you for contacting support!`,
            }]}).catch(() => null);
        }

        tickets[ticketId].open = false;
        tickets[ticketId].closedAt = Date.now();
        tickets[ticketId].closedBy = message.author.id;
        db.set('tickets', tickets);

        await message.channel.send('🔒 Ticket closing in 5 seconds...');
        setTimeout(() => message.channel.delete().catch(() => null), 5000);
    }
},
{
    name: 'adduser',
    description: 'Add user to ticket',
    wlOnly: true,
    async execute(message, args, client, db) {
        const target = message.mentions.members.first();
        if (!target) return message.reply('❌ Mention a user!');
        await message.channel.permissionOverwrites.edit(target, {
            ViewChannel: true,
            SendMessages: true
        });
        message.reply(`✅ Added ${target} to the ticket!`);
    }
},
{
    name: 'removeuser',
    description: 'Remove user from ticket',
    wlOnly: true,
    async execute(message, args, client, db) {
        const target = message.mentions.members.first();
        if (!target) return message.reply('❌ Mention a user!');
        await message.channel.permissionOverwrites.delete(target);
        message.reply(`✅ Removed ${target} from the ticket!`);
    }
},
];
