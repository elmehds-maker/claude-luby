const { EmbedBuilder } = require('discord.js');

module.exports = [
{
    name: 'autoreact',
    description: 'Auto react to user',
    wlOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        const emoji = args[1];
        if (!id || !emoji) return message.reply('❌ Usage: `.lbautoreact [id/@user] [emoji]`');
        db.addReact(id, emoji);
        message.reply(`✅ Will react to <@${id}> with ${emoji}`);
    }
},
{
    name: 'delreact',
    description: 'Remove auto react emoji',
    wlOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        const emoji = args[1];
        if (!id || !emoji) return message.reply('❌ Usage: `.lbdelreact [id/@user] [emoji]`');
        db.removeReact(id, emoji);
        message.reply(`✅ Removed ${emoji} from <@${id}>`);
    }
},
{
    name: 'clearreact',
    description: 'Clear all auto reacts',
    wlOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        if (!id) return message.reply('❌ Provide a user ID!');
        db.clearReacts(id);
        message.reply(`✅ Cleared all reacts for <@${id}>`);
    }
},
{
    name: 'reactlist',
    description: 'Show auto reacts for user',
    wlOnly: true,
    async execute(message, args, client, db) {
        const id = message.mentions.users.first()?.id || args[0];
        if (!id) return message.reply('❌ Provide a user ID!');
        const reacts = db.getReacts(id);
        message.reply(reacts.length ? `Reacts for <@${id}>: ${reacts.join(' ')}` : `No reacts for <@${id}>`);
    }
},
{
    name: 'spam',
    description: 'Spam a message',
    wlOnly: true,
    async execute(message, args, client, db) {
        const count = Math.min(parseInt(args[args.length - 1]) || 5, 20);
        const txt = args.slice(0, -1).join(' ');
        if (!txt) return message.reply('❌ Usage: `.lbspam [text] [count]`');
        for (let i = 0; i < count; i++) {
            await message.channel.send(txt);
        }
    }
},
{
    name: 'spamdm',
    description: 'DM all members',
    ownerOnly: true,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide a message!');
        const members = await message.guild.members.fetch();
        let sent = 0;
        for (const [, member] of members) {
            if (!member.user.bot) {
                await member.send(args.join(' ')).catch(() => null);
                sent++;
            }
        }
        message.reply(`✅ Sent DM to **${sent}** members!`);
    }
},
{
    name: 'say',
    description: 'Bot says something',
    wlOnly: true,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide text!');
        await message.delete().catch(() => null);
        message.channel.send(args.join(' '));
    }
},
{
    name: 'embed',
    description: 'Send an embed',
    wlOnly: true,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide text!');
        await message.delete().catch(() => null);
        message.channel.send({ embeds: [{ color: 0x9b59b6, description: args.join(' ') }] });
    }
},
{
    name: 'poll',
    description: 'Create a poll',
    wlOnly: true,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide a question!');
        const poll = await message.channel.send({ embeds: [{
            color: 0x9b59b6,
            title: '📊 Poll',
            description: args.join(' '),
            footer: { text: `Poll by ${message.author.tag}` }
        }] });
        await poll.react('✅');
        await poll.react('❌');
        message.delete().catch(() => null);
    }
},
{
    name: '8ball',
    description: 'Ask the magic 8ball',
    wlOnly: true,
    async execute(message, args, client, db) {
        const answers = ['✅ Yes!', '❌ No!', '🤔 Maybe...', '💯 Definitely!', '🚫 Absolutely not!', '😂 lol no', '👑 Without a doubt!', '🤷 Ask again later'];
        if (!args.length) return message.reply('❌ Ask a question!');
        message.reply(`🎱 ${answers[Math.floor(Math.random() * answers.length)]}`);
    }
},
{
    name: 'love',
    description: 'Love meter',
    wlOnly: true,
    async execute(message, args, client, db) {
        const target = message.mentions.users.first();
        if (!target) return message.reply('❌ Mention someone!');
        const percent = Math.floor(Math.random() * 101);
        const bar = '❤️'.repeat(Math.floor(percent/10)) + '🖤'.repeat(10 - Math.floor(percent/10));
        message.reply({ embeds: [{
            color: 0xff69b4,
            title: '💕 Love Meter',
            description: `${message.author} ❤️ ${target}\n\n${bar}\n\n**${percent}%** love!`
        }] });
    }
},
{
    name: 'ship',
    description: 'Ship two users',
    wlOnly: true,
    async execute(message, args, client, db) {
        const u1 = message.mentions.users.first();
        const u2 = message.mentions.users.at(1);
        if (!u1 || !u2) return message.reply('❌ Mention 2 users!');
        const percent = Math.floor(Math.random() * 101);
        message.reply(`💘 **${u1.username}** + **${u2.username}** = **${percent}%** compatible!`);
    }
},
{
    name: 'iq',
    description: 'Check IQ 😂',
    wlOnly: true,
    async execute(message, args, client, db) {
        const target = message.mentions.users.first() || message.author;
        const iq = Math.floor(Math.random() * 200) + 1;
        message.reply(`🧠 ${target}'s IQ is **${iq}**! ${iq > 150 ? '🏆 Genius!' : iq > 100 ? '😊 Above average!' : iq > 50 ? '😐 Average...' : '💀 Uh oh...'}`);
    }
},
{
    name: 'bakhti',
    description: 'Horoscope/luck of the day',
    wlOnly: true,
    async execute(message, args, client, db) {
        const fortunes = [
            '🌟 Today is your lucky day! Everything will go perfectly!',
            '💰 Money is coming your way soon!',
            '❤️ Love is in the air for you today!',
            '⚠️ Be careful today... not everything is what it seems.',
            '😴 Stay home today, the universe says rest.',
            '🚀 Big things are coming! Keep working hard!',
            '🎲 Take a risk today, it will pay off!',
            '😂 Lol your luck is -100 today, just stay in bed.',
        ];
        message.reply({ embeds: [{
            color: 0x9b59b6,
            title: '🔮 Bakhtek El Youm',
            description: `${message.author}\n\n${fortunes[Math.floor(Math.random() * fortunes.length)]}`
        }] });
    }
},
{
    name: 'rps',
    description: 'Rock Paper Scissors',
    wlOnly: true,
    async execute(message, args, client, db) {
        const choices = ['rock', 'paper', 'scissors'];
        const emojis = { rock: '🪨', paper: '📄', scissors: '✂️' };
        const userChoice = args[0]?.toLowerCase();
        if (!choices.includes(userChoice)) return message.reply('❌ Choose: rock, paper, or scissors!');
        const botChoice = choices[Math.floor(Math.random() * 3)];
        let result;
        if (userChoice === botChoice) result = "It's a tie! 🤝";
        else if (
            (userChoice === 'rock' && botChoice === 'scissors') ||
            (userChoice === 'paper' && botChoice === 'rock') ||
            (userChoice === 'scissors' && botChoice === 'paper')
        ) result = 'You win! 🎉';
        else result = 'I win! 😈';
        message.reply(`${emojis[userChoice]} vs ${emojis[botChoice]} - **${result}**`);
    }
},
{
    name: 'reminder',
    description: 'Set a reminder',
    wlOnly: true,
    async execute(message, args, client, db) {
        if (args.length < 2) return message.reply('❌ Usage: `.lbreminder [minutes] [text]`');
        const mins = parseInt(args[0]);
        if (!mins || mins <= 0) return message.reply('❌ Provide valid minutes!');
        const text = args.slice(1).join(' ');
        message.reply(`✅ I'll remind you about "**${text}**" in **${mins} minutes**!`);
        setTimeout(() => {
            message.author.send(`⏰ Reminder: **${text}**`).catch(() => {
                message.channel.send(`⏰ ${message.author} Reminder: **${text}**`);
            });
        }, mins * 60 * 1000);
    }
},
];
