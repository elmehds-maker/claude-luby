const { EmbedBuilder } = require('discord.js');

const DAILY_AMOUNT = 100;
const WEEKLY_AMOUNT = 500;
const WORK_MIN = 50;
const WORK_MAX = 150;
const DAILY_COOLDOWN = 86400000;
const WEEKLY_COOLDOWN = 604800000;
const WORK_COOLDOWN = 3600000;

const workMsgs = [
    'you worked as a programmer 💻',
    'you sold memes online 🤣',
    'you worked at McDonald\'s 🍔',
    'you delivered pizza 🍕',
    'you streamed on Twitch 🎮',
    'you did freelance design 🎨',
    'you worked as a DJ 🎵',
];

module.exports = [
{
    name: 'bal',
    aliases: ['balance', 'money'],
    description: 'Check balance',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || message.author;
        const eco = db.getEconomy(user.id);
        message.reply({ embeds: [{
            color: 0x2ecc71,
            title: `💰 ${user.username}'s Balance`,
            fields: [
                { name: '👛 Wallet', value: `**${eco.wallet}** coins`, inline: true },
                { name: '🏦 Bank', value: `**${eco.bank}** coins`, inline: true },
                { name: '💎 Total', value: `**${eco.wallet + eco.bank}** coins`, inline: true },
            ]
        }] });
    }
},
{
    name: 'daily',
    description: 'Claim daily coins',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        const eco = db.getEconomy(message.author.id);
        const now = Date.now();
        if (now - eco.lastDaily < DAILY_COOLDOWN) {
            const left = Math.ceil((DAILY_COOLDOWN - (now - eco.lastDaily)) / 3600000);
            return message.reply(`⏳ Come back in **${left}h** for your daily!`);
        }
        eco.wallet += DAILY_AMOUNT;
        eco.lastDaily = now;
        db.setEconomy(message.author.id, eco);
        message.reply(`✅ You claimed your daily **${DAILY_AMOUNT} coins**! 💰`);
    }
},
{
    name: 'weekly',
    description: 'Claim weekly coins',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        const eco = db.getEconomy(message.author.id);
        const now = Date.now();
        if (now - eco.lastWeekly < WEEKLY_COOLDOWN) {
            const left = Math.ceil((WEEKLY_COOLDOWN - (now - eco.lastWeekly)) / 86400000);
            return message.reply(`⏳ Come back in **${left} days** for your weekly!`);
        }
        eco.wallet += WEEKLY_AMOUNT;
        eco.lastWeekly = now;
        db.setEconomy(message.author.id, eco);
        message.reply(`✅ You claimed your weekly **${WEEKLY_AMOUNT} coins**! 💰`);
    }
},
{
    name: 'work',
    description: 'Work for coins',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        const eco = db.getEconomy(message.author.id);
        const now = Date.now();
        if (now - eco.lastWork < WORK_COOLDOWN) {
            const left = Math.ceil((WORK_COOLDOWN - (now - eco.lastWork)) / 60000);
            return message.reply(`⏳ You're tired! Come back in **${left} minutes**!`);
        }
        const earned = Math.floor(Math.random() * (WORK_MAX - WORK_MIN + 1)) + WORK_MIN;
        eco.wallet += earned;
        eco.lastWork = now;
        db.setEconomy(message.author.id, eco);
        const msg = workMsgs[Math.floor(Math.random() * workMsgs.length)];
        message.reply(`💼 ${msg} and earned **${earned} coins**!`);
    }
},
{
    name: 'deposit',
    aliases: ['dep'],
    description: 'Deposit coins to bank',
    wlOnly: true,
    async execute(message, args, client, db) {
        const eco = db.getEconomy(message.author.id);
        const amount = args[0] === 'all' ? eco.wallet : parseInt(args[0]);
        if (!amount || amount <= 0) return message.reply('❌ Invalid amount!');
        if (amount > eco.wallet) return message.reply('❌ Not enough coins in wallet!');
        eco.wallet -= amount;
        eco.bank += amount;
        db.setEconomy(message.author.id, eco);
        message.reply(`✅ Deposited **${amount} coins** to bank!`);
    }
},
{
    name: 'withdraw',
    aliases: ['with'],
    description: 'Withdraw from bank',
    wlOnly: true,
    async execute(message, args, client, db) {
        const eco = db.getEconomy(message.author.id);
        const amount = args[0] === 'all' ? eco.bank : parseInt(args[0]);
        if (!amount || amount <= 0) return message.reply('❌ Invalid amount!');
        if (amount > eco.bank) return message.reply('❌ Not enough coins in bank!');
        eco.bank -= amount;
        eco.wallet += amount;
        db.setEconomy(message.author.id, eco);
        message.reply(`✅ Withdrew **${amount} coins** from bank!`);
    }
},
{
    name: 'transfer',
    aliases: ['give', 'pay'],
    description: 'Transfer coins',
    wlOnly: true,
    async execute(message, args, client, db) {
        const target = message.mentions.users.first();
        const amount = parseInt(args[1]);
        if (!target || !amount || amount <= 0) return message.reply('❌ Usage: `.lbtransfer [@user] [amount]`');
        const eco = db.getEconomy(message.author.id);
        if (amount > eco.wallet) return message.reply('❌ Not enough coins!');
        const targetEco = db.getEconomy(target.id);
        eco.wallet -= amount;
        targetEco.wallet += amount;
        db.setEconomy(message.author.id, eco);
        db.setEconomy(target.id, targetEco);
        message.reply(`✅ Transferred **${amount} coins** to ${target}!`);
    }
},
{
    name: 'slots',
    description: 'Slot machine',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        const bet = parseInt(args[0]);
        if (!bet || bet <= 0) return message.reply('❌ Provide a valid bet!');
        const eco = db.getEconomy(message.author.id);
        if (bet > eco.wallet) return message.reply('❌ Not enough coins!');
        const symbols = ['🍎', '🍊', '🍋', '🍇', '🍓', '💎', '7️⃣'];
        const s = () => symbols[Math.floor(Math.random() * symbols.length)];
        const [a, b, c] = [s(), s(), s()];
        let win = 0;
        if (a === b && b === c) win = a === '💎' ? bet * 10 : a === '7️⃣' ? bet * 7 : bet * 3;
        else if (a === b || b === c || a === c) win = Math.floor(bet * 1.5);
        eco.wallet += win - bet;
        db.setEconomy(message.author.id, eco);
        message.reply({ embeds: [{
            color: win > 0 ? 0x2ecc71 : 0xff0000,
            title: '🎰 Slot Machine',
            description: `[ ${a} | ${b} | ${c} ]\n\n${win > 0 ? `🎉 You won **${win} coins**!` : `❌ You lost **${bet} coins**!`}`
        }] });
    }
},
{
    name: 'coinflip',
    aliases: ['cf'],
    description: 'Coin flip gamble',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        const bet = parseInt(args[0]);
        if (!bet || bet <= 0) return message.reply('❌ Provide a valid bet!');
        const eco = db.getEconomy(message.author.id);
        if (bet > eco.wallet) return message.reply('❌ Not enough coins!');
        const win = Math.random() < 0.5;
        eco.wallet += win ? bet : -bet;
        db.setEconomy(message.author.id, eco);
        message.reply(`${win ? '🟡 HEADS! You won' : '⚫ TAILS! You lost'} **${bet} coins**!`);
    }
},
{
    name: 'rob',
    description: 'Rob someone',
    wlOnly: true,
    cooldown: 30,
    async execute(message, args, client, db) {
        const target = message.mentions.members.first();
        if (!target) return message.reply('❌ Mention someone to rob!');
        if (target.id === message.author.id) return message.reply('❌ You can\'t rob yourself!');
        const eco = db.getEconomy(message.author.id);
        const targetEco = db.getEconomy(target.id);
        if (targetEco.wallet < 50) return message.reply('❌ Target is too broke to rob! 😂');
        const success = Math.random() < 0.5;
        if (success) {
            const stolen = Math.floor(targetEco.wallet * (Math.random() * 0.3 + 0.1));
            eco.wallet += stolen;
            targetEco.wallet -= stolen;
            db.setEconomy(message.author.id, eco);
            db.setEconomy(target.id, targetEco);
            message.reply(`🦹 You robbed **${stolen} coins** from ${target}!`);
        } else {
            const fine = Math.floor(eco.wallet * 0.1);
            eco.wallet -= fine;
            db.setEconomy(message.author.id, eco);
            message.reply(`👮 You got caught! You paid a **${fine} coin** fine!`);
        }
    }
},
{
    name: 'richest',
    aliases: ['economytop', 'ectop'],
    description: 'Economy leaderboard',
    wlOnly: true,
    async execute(message, args, client, db) {
        const economy = db.get('economy');
        const sorted = Object.entries(economy)
            .map(([id, eco]) => ({ id, total: (eco.wallet || 0) + (eco.bank || 0) }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 10);
        const desc = sorted.map((e, i) => `**${i+1}.** <@${e.id}> - **${e.total} coins**`).join('\n');
        message.reply({ embeds: [{ color: 0xffd700, title: '💰 Richest Members', description: desc || 'No data' }] });
    }
},
];
