const { EmbedBuilder } = require('discord.js');

// ==============================
//        BLACKJACK
// ==============================
const deck = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const cardVal = c => c === 'A' ? 11 : ['J','Q','K'].includes(c) ? 10 : parseInt(c);
const drawCard = () => deck[Math.floor(Math.random() * deck.length)];
const handValue = hand => {
    let total = hand.reduce((s, c) => s + cardVal(c), 0);
    let aces = hand.filter(c => c === 'A').length;
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
};

// ==============================
//        TRIVIA
// ==============================
const triviaQuestions = [
    { q: 'What is the capital of France?', a: 'paris', choices: ['London', 'Paris', 'Berlin', 'Madrid'] },
    { q: 'What is 7 × 8?', a: '56', choices: ['54', '56', '58', '62'] },
    { q: 'What planet is closest to the Sun?', a: 'mercury', choices: ['Venus', 'Earth', 'Mercury', 'Mars'] },
    { q: 'How many sides does a hexagon have?', a: '6', choices: ['5', '6', '7', '8'] },
    { q: 'What is the largest ocean?', a: 'pacific', choices: ['Atlantic', 'Indian', 'Pacific', 'Arctic'] },
    { q: 'Who wrote Romeo and Juliet?', a: 'shakespeare', choices: ['Dickens', 'Shakespeare', 'Hemingway', 'Twain'] },
    { q: 'What gas do plants absorb?', a: 'co2', choices: ['Oxygen', 'CO2', 'Nitrogen', 'Hydrogen'] },
    { q: 'How many continents are there?', a: '7', choices: ['5', '6', '7', '8'] },
];

// ==============================
//        HANGMAN
// ==============================
const words = ['discord','javascript','programming','computer','keyboard','monitor','database','algorithm','variable','function'];
const hangmanStages = ['😃','😟','😰','😱','💀'];

module.exports = [
// ===== BLACKJACK =====
{
    name: 'blackjack',
    aliases: ['bj'],
    description: 'Play Blackjack',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        const bet = parseInt(args[0]);
        if (!bet || bet <= 0) return message.reply('❌ Provide a valid bet!');
        const eco = db.getEconomy(message.author.id);
        if (bet > eco.wallet) return message.reply('❌ Not enough coins!');

        let playerHand = [drawCard(), drawCard()];
        let dealerHand = [drawCard(), drawCard()];

        const showEmbed = (status = 'playing') => {
            const pVal = handValue(playerHand);
            const dVal = handValue(dealerHand);
            return {
                color: status === 'win' ? 0x2ecc71 : status === 'lose' ? 0xff0000 : status === 'tie' ? 0xffa500 : 0x9b59b6,
                title: '🃏 Blackjack',
                fields: [
                    { name: `Your Hand (${pVal})`, value: playerHand.join(' '), inline: true },
                    { name: `Dealer Hand (${status === 'playing' ? '?' : dVal})`, value: status === 'playing' ? `${dealerHand[0]} ?` : dealerHand.join(' '), inline: true },
                ],
                description: status === 'playing' ? 'Type **hit** or **stand**' :
                    status === 'win' ? `🎉 You win **${bet} coins**!` :
                    status === 'lose' ? `❌ You lose **${bet} coins**!` : `🤝 Tie! Bet returned.`
            };
        };

        const msg = await message.reply({ embeds: [showEmbed()] });

        const filter = m => m.author.id === message.author.id && ['hit', 'stand'].includes(m.content.toLowerCase());
        const collector = message.channel.createMessageCollector({ filter, time: 30000 });

        collector.on('collect', async m => {
            m.delete().catch(() => null);
            if (m.content.toLowerCase() === 'hit') {
                playerHand.push(drawCard());
                if (handValue(playerHand) > 21) {
                    eco.wallet -= bet;
                    db.setEconomy(message.author.id, eco);
                    msg.edit({ embeds: [showEmbed('lose')] });
                    collector.stop();
                } else {
                    msg.edit({ embeds: [showEmbed()] });
                }
            } else {
                // Dealer draws
                while (handValue(dealerHand) < 17) dealerHand.push(drawCard());
                const pVal = handValue(playerHand);
                const dVal = handValue(dealerHand);
                let status;
                if (dVal > 21 || pVal > dVal) status = 'win';
                else if (pVal === dVal) status = 'tie';
                else status = 'lose';

                if (status === 'win') eco.wallet += bet;
                else if (status === 'lose') eco.wallet -= bet;
                db.setEconomy(message.author.id, eco);
                msg.edit({ embeds: [showEmbed(status)] });
                collector.stop();
            }
        });

        collector.on('end', (_, reason) => {
            if (reason === 'time') msg.edit({ content: '⏰ Game timed out!', embeds: [] });
        });
    }
},

// ===== TRIVIA =====
{
    name: 'trivia',
    description: 'Answer a trivia question',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        const q = triviaQuestions[Math.floor(Math.random() * triviaQuestions.length)];
        const letters = ['🇦','🇧','🇨','🇩'];
        const choices = q.choices.map((c, i) => `${letters[i]} ${c}`).join('\n');

        const msg = await message.reply({ embeds: [{
            color: 0x3498db,
            title: '❓ Trivia',
            description: `**${q.q}**\n\n${choices}\n\nType the answer! (15s)`,
        }]});

        const filter = m => m.author.id === message.author.id;
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 15000 }).catch(() => null);

        if (!collected || collected.size === 0) {
            return msg.edit({ embeds: [{ color: 0xff0000, title: '⏰ Time\'s up!', description: `The answer was **${q.choices.find(c => c.toLowerCase() === q.a)}**` }] });
        }

        const answer = collected.first().content.toLowerCase();
        if (answer === q.a || q.choices.some(c => c.toLowerCase() === answer && c.toLowerCase() === q.a)) {
            const eco = db.getEconomy(message.author.id);
            eco.wallet += 50;
            db.setEconomy(message.author.id, eco);
            msg.edit({ embeds: [{ color: 0x2ecc71, title: '✅ Correct!', description: `You won **50 coins**! 🎉` }] });
        } else {
            msg.edit({ embeds: [{ color: 0xff0000, title: '❌ Wrong!', description: `The answer was **${q.choices.find(c => c.toLowerCase() === q.a)}**` }] });
        }
    }
},

// ===== HANGMAN =====
{
    name: 'hangman',
    description: 'Play Hangman',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        const word = words[Math.floor(Math.random() * words.length)];
        let guessed = [];
        let wrong = 0;
        const maxWrong = 5;

        const display = () => word.split('').map(c => guessed.includes(c) ? c : '_').join(' ');
        const msg = await message.reply({ embeds: [{
            color: 0x9b59b6,
            title: `${hangmanStages[wrong]} Hangman`,
            description: `\`${display()}\`\n\nWrong: ${wrong}/${maxWrong}\nGuessed: ${guessed.join(', ') || 'none'}\n\nType a letter!`
        }]});

        const filter = m => m.author.id === message.author.id && m.content.length === 1 && /[a-z]/i.test(m.content);
        const collector = message.channel.createMessageCollector({ filter, time: 60000 });

        collector.on('collect', async m => {
            m.delete().catch(() => null);
            const letter = m.content.toLowerCase();
            if (guessed.includes(letter)) return;
            guessed.push(letter);
            if (!word.includes(letter)) wrong++;

            const won = word.split('').every(c => guessed.includes(c));
            const lost = wrong >= maxWrong;

            if (won || lost) {
                collector.stop();
                return msg.edit({ embeds: [{
                    color: won ? 0x2ecc71 : 0xff0000,
                    title: won ? '🎉 You Won!' : '💀 Game Over!',
                    description: `The word was: **${word}**`
                }]});
            }

            msg.edit({ embeds: [{
                color: 0x9b59b6,
                title: `${hangmanStages[wrong]} Hangman`,
                description: `\`${display()}\`\n\nWrong: ${wrong}/${maxWrong}\nGuessed: ${guessed.join(', ')}\n\nType a letter!`
            }]});
        });
    }
},

// ===== DUEL =====
{
    name: 'duel',
    description: 'Duel someone for coins',
    wlOnly: true,
    cooldown: 15,
    async execute(message, args, client, db) {
        const target = message.mentions.members.first();
        const bet = parseInt(args[1]) || 0;
        if (!target) return message.reply('❌ Mention someone to duel!');
        if (target.id === message.author.id) return message.reply('❌ Can\'t duel yourself!');

        await message.channel.send(`⚔️ ${message.author} challenges ${target} to a duel${bet ? ` for **${bet} coins**` : ''}!\n\n${target}, type **accept** or **decline** in 15 seconds!`);

        const filter = m => m.author.id === target.id && ['accept', 'decline'].includes(m.content.toLowerCase());
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 15000 }).catch(() => null);

        if (!collected || collected.size === 0 || collected.first().content.toLowerCase() === 'decline') {
            return message.channel.send(`❌ ${target.user.username} declined the duel!`);
        }

        const attackerHP = Math.floor(Math.random() * 100) + 50;
        const defenderHP = Math.floor(Math.random() * 100) + 50;
        const win = attackerHP > defenderHP;

        if (bet > 0) {
            const attackerEco = db.getEconomy(message.author.id);
            const defenderEco = db.getEconomy(target.id);
            if (win) {
                attackerEco.wallet += bet;
                defenderEco.wallet -= bet;
            } else {
                attackerEco.wallet -= bet;
                defenderEco.wallet += bet;
            }
            db.setEconomy(message.author.id, attackerEco);
            db.setEconomy(target.id, defenderEco);
        }

        message.channel.send({ embeds: [{
            color: win ? 0x2ecc71 : 0xff0000,
            title: '⚔️ Duel Result!',
            description: `${message.author}: **${attackerHP} HP**\n${target}: **${defenderHP} HP**\n\n🏆 **${win ? message.author.username : target.user.username}** wins!${bet ? `\n💰 Won **${bet} coins**!` : ''}`
        }]});
    }
},

// ===== WORDLE =====
{
    name: 'wordle',
    description: 'Play Wordle',
    wlOnly: true,
    cooldown: 30,
    async execute(message, args, client, db) {
        const wordleWords = ['react','blade','flame','storm','light','cloud','night','brave','trick','grain'];
        const word = wordleWords[Math.floor(Math.random() * wordleWords.length)];
        let attempts = 0;
        const maxAttempts = 6;
        const history = [];

        const msg = await message.reply({ embeds: [{
            color: 0x9b59b6,
            title: '🟩 Wordle',
            description: `Guess a 5-letter word! You have **${maxAttempts}** attempts.\nType your guess!`
        }]});

        const filter = m => m.author.id === message.author.id && m.content.length === 5 && /^[a-zA-Z]+$/.test(m.content);
        const collector = message.channel.createMessageCollector({ filter, time: 120000 });

        collector.on('collect', async m => {
            m.delete().catch(() => null);
            const guess = m.content.toLowerCase();
            attempts++;

            const result = guess.split('').map((c, i) => {
                if (c === word[i]) return `🟩`;
                if (word.includes(c)) return `🟨`;
                return `⬛`;
            }).join('');

            history.push(`${result} \`${guess}\``);
            const won = guess === word;
            const lost = attempts >= maxAttempts;

            if (won || lost) {
                collector.stop();
                return msg.edit({ embeds: [{
                    color: won ? 0x2ecc71 : 0xff0000,
                    title: won ? '🎉 You got it!' : '💀 Game Over!',
                    description: `${history.join('\n')}\n\nThe word was: **${word}**`
                }]});
            }

            msg.edit({ embeds: [{
                color: 0x9b59b6,
                title: `🟩 Wordle (${attempts}/${maxAttempts})`,
                description: `${history.join('\n')}\n\nType your next guess!`
            }]});
        });
    }
},
];
