const { EmbedBuilder } = require('discord.js');

const classes = {
    warrior: { emoji: '⚔️', attack: 15, defense: 10, maxHp: 150 },
    mage: { emoji: '🧙', attack: 25, defense: 5, maxHp: 100 },
    archer: { emoji: '🏹', attack: 20, defense: 7, maxHp: 120 },
    rogue: { emoji: '🗡️', attack: 22, defense: 6, maxHp: 110 },
};

const monsters = [
    { name: 'Goblin', emoji: '👺', hp: 50, attack: 8, reward: 30 },
    { name: 'Orc', emoji: '👹', hp: 80, attack: 12, reward: 50 },
    { name: 'Dragon', emoji: '🐉', hp: 200, attack: 25, reward: 150 },
    { name: 'Skeleton', emoji: '💀', hp: 60, attack: 10, reward: 40 },
    { name: 'Demon', emoji: '😈', hp: 120, attack: 18, reward: 80 },
];

const items = [
    { name: 'Health Potion', emoji: '🧪', price: 50, effect: 'heal', value: 50 },
    { name: 'Iron Sword', emoji: '⚔️', price: 100, effect: 'attack', value: 5 },
    { name: 'Shield', emoji: '🛡️', price: 80, effect: 'defense', value: 5 },
    { name: 'Magic Staff', emoji: '🪄', price: 150, effect: 'attack', value: 10 },
];

module.exports = [
{
    name: 'rpgstart',
    aliases: ['rpg'],
    description: 'Start your RPG journey',
    wlOnly: true,
    async execute(message, args, client, db) {
        const existingData = db.getRPG(message.author.id);
        if (existingData.class) return message.reply(`❌ You already started as a **${existingData.class}**! Use \`.lbprofile\` to see your stats.`);

        const className = args[0]?.toLowerCase();
        if (!className || !classes[className]) {
            return message.reply({ embeds: [{
                color: 0x9b59b6,
                title: '⚔️ Choose Your Class',
                description: Object.entries(classes).map(([name, c]) =>
                    `${c.emoji} **${name.charAt(0).toUpperCase() + name.slice(1)}**\n⚔️ ATK: ${c.attack} | 🛡️ DEF: ${c.defense} | ❤️ HP: ${c.maxHp}`
                ).join('\n\n') + '\n\nUse: `.lbrpgstart [class]`'
            }]});
        }

        const cls = classes[className];
        const rpgData = {
            class: className,
            hp: cls.maxHp,
            maxHp: cls.maxHp,
            attack: cls.attack,
            defense: cls.defense,
            gold: 100,
            inventory: [],
            equipped: null,
            dungeonLevel: 1,
            kills: 0,
            level: 1,
            xp: 0
        };
        db.setRPG(message.author.id, rpgData);

        message.reply({ embeds: [{
            color: 0x9b59b6,
            title: `${cls.emoji} Welcome, ${className.charAt(0).toUpperCase() + className.slice(1)}!`,
            description: `Your adventure begins!\n\n❤️ HP: ${cls.maxHp}\n⚔️ ATK: ${cls.attack}\n🛡️ DEF: ${cls.defense}\n💰 Gold: 100\n\nUse \`.lbfight\` to battle monsters!`
        }]});
    }
},
{
    name: 'rpgprofile',
    aliases: ['rprofile'],
    description: 'Show RPG profile',
    wlOnly: true,
    async execute(message, args, client, db) {
        const user = message.mentions.users.first() || message.author;
        const data = db.getRPG(user.id);
        if (!data.class) return message.reply('❌ This user hasn\'t started RPG yet! Use `.lbrpgstart`');

        const cls = classes[data.class];
        const hpBar = '❤️'.repeat(Math.floor((data.hp / data.maxHp) * 10)) + '🖤'.repeat(10 - Math.floor((data.hp / data.maxHp) * 10));

        message.reply({ embeds: [new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle(`${cls.emoji} ${user.username}'s RPG Profile`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: '🎭 Class', value: data.class.charAt(0).toUpperCase() + data.class.slice(1), inline: true },
                { name: '⭐ Level', value: `${data.level}`, inline: true },
                { name: '💰 Gold', value: `${data.gold}`, inline: true },
                { name: `❤️ HP (${data.hp}/${data.maxHp})`, value: hpBar },
                { name: '⚔️ Attack', value: `${data.attack}`, inline: true },
                { name: '🛡️ Defense', value: `${data.defense}`, inline: true },
                { name: '💀 Kills', value: `${data.kills || 0}`, inline: true },
                { name: '🗡️ Equipped', value: data.equipped || 'Nothing', inline: true },
                { name: '🎒 Inventory', value: data.inventory.length > 0 ? data.inventory.join(', ') : 'Empty', inline: true },
            )
        ]});
    }
},
{
    name: 'fight',
    description: 'Fight a random monster',
    wlOnly: true,
    cooldown: 15,
    async execute(message, args, client, db) {
        const data = db.getRPG(message.author.id);
        if (!data.class) return message.reply('❌ Start RPG first with `.lbrpgstart`!');
        if (data.hp <= 0) return message.reply('❌ You\'re dead! Use `.lbheal` to recover!');

        const monster = monsters[Math.floor(Math.random() * monsters.length)];
        let monsterHp = monster.hp;
        let playerHp = data.hp;
        const log = [];

        while (monsterHp > 0 && playerHp > 0) {
            const playerDmg = Math.max(1, data.attack - Math.floor(Math.random() * 5));
            const monsterDmg = Math.max(1, monster.attack - data.defense + Math.floor(Math.random() * 5));
            monsterHp -= playerDmg;
            if (monsterHp > 0) playerHp -= monsterDmg;
            log.push(`⚔️ You hit **${playerDmg}** | ${monster.emoji} hits **${monsterHp > 0 ? monsterDmg : 0}**`);
            if (log.length >= 5) break;
        }

        const won = monsterHp <= 0;
        data.hp = Math.max(0, playerHp);

        if (won) {
            data.gold += monster.reward;
            data.kills = (data.kills || 0) + 1;
            data.xp = (data.xp || 0) + monster.reward;
            if (data.xp >= data.level * 100) {
                data.xp -= data.level * 100;
                data.level++;
                data.attack += 2;
                data.defense += 1;
                data.maxHp += 20;
                log.push(`\n🎉 **LEVEL UP! You are now level ${data.level}!**`);
            }
        }

        db.setRPG(message.author.id, data);

        message.reply({ embeds: [new EmbedBuilder()
            .setColor(won ? 0x2ecc71 : 0xff0000)
            .setTitle(`${won ? '🏆 Victory!' : '💀 Defeated!'} vs ${monster.emoji} ${monster.name}`)
            .setDescription(log.slice(-5).join('\n'))
            .addFields(
                { name: '❤️ Your HP', value: `${data.hp}/${data.maxHp}`, inline: true },
                { name: won ? '💰 Reward' : '😢 Result', value: won ? `+${monster.reward} gold!` : 'Lost some HP', inline: true }
            )
        ]});
    }
},
{
    name: 'heal',
    description: 'Heal your HP',
    wlOnly: true,
    cooldown: 30,
    async execute(message, args, client, db) {
        const data = db.getRPG(message.author.id);
        if (!data.class) return message.reply('❌ Start RPG first!');

        const cost = 50;
        if (data.gold < cost) return message.reply(`❌ Need **${cost} gold** to heal! You have **${data.gold}**`);
        if (data.hp >= data.maxHp) return message.reply('❌ You\'re already at full HP!');

        const healed = Math.min(50, data.maxHp - data.hp);
        data.hp += healed;
        data.gold -= cost;
        db.setRPG(message.author.id, data);

        message.reply(`❤️ Healed **${healed} HP**! HP: **${data.hp}/${data.maxHp}** | Cost: **${cost} gold**`);
    }
},
{
    name: 'inventory',
    aliases: ['inv'],
    description: 'Show RPG inventory',
    wlOnly: true,
    async execute(message, args, client, db) {
        const data = db.getRPG(message.author.id);
        if (!data.class) return message.reply('❌ Start RPG first!');

        message.reply({ embeds: [{
            color: 0x9b59b6,
            title: '🎒 Inventory',
            description: data.inventory.length > 0 ? data.inventory.join('\n') : 'Your inventory is empty!\nVisit the shop with `.lbshop`',
            fields: [{ name: '💰 Gold', value: `${data.gold}`, inline: true }]
        }]});
    }
},
{
    name: 'dungeon',
    description: 'Enter the dungeon',
    wlOnly: true,
    cooldown: 60,
    async execute(message, args, client, db) {
        const data = db.getRPG(message.author.id);
        if (!data.class) return message.reply('❌ Start RPG first!');
        if (data.hp < 50) return message.reply('❌ You need at least 50 HP to enter the dungeon!');

        const level = data.dungeonLevel || 1;
        const boss = {
            name: `Dungeon Boss Lv.${level}`,
            hp: 100 * level,
            attack: 10 * level,
            reward: 100 * level
        };

        const won = data.attack * 5 > boss.hp * 0.6;
        const hpLost = won ? Math.floor(boss.attack * 2) : data.hp;

        data.hp = Math.max(0, data.hp - hpLost);
        if (won) {
            data.gold += boss.reward;
            data.dungeonLevel = level + 1;
            data.kills = (data.kills || 0) + 1;
        }
        db.setRPG(message.author.id, data);

        message.reply({ embeds: [{
            color: won ? 0x9b59b6 : 0xff0000,
            title: `⚔️ Dungeon Level ${level} - ${won ? 'CLEARED! 🏆' : 'FAILED 💀'}`,
            description: `Boss: **${boss.name}** 👹\n\n${won
                ? `🎉 You defeated the boss!\n💰 Reward: **+${boss.reward} gold**\n🗺️ Next: **Dungeon Level ${level + 1}**`
                : `💀 The boss was too strong!\n❤️ HP Lost: **${hpLost}**\nTrain more and come back!`
            }`
        }]});
    }
},
];
