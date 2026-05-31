const { EmbedBuilder } = require('discord.js');

async function askClaude(prompt, systemPrompt = 'You are Luby, a helpful Discord bot assistant. Be concise and friendly.') {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1000,
            system: systemPrompt,
            messages: [{ role: 'user', content: prompt }]
        })
    });
    const data = await response.json();
    return data.content?.[0]?.text || '❌ No response from AI.';
}

module.exports = [
{
    name: 'ai',
    aliases: ['ask', 'claude'],
    description: 'Ask Claude AI',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide a question!');
        const thinking = await message.reply('🤔 Thinking...');
        try {
            const answer = await askClaude(args.join(' '));
            thinking.edit({ content: null, embeds: [{
                color: 0x9b59b6,
                title: '🤖 Claude AI',
                description: answer.slice(0, 4000),
                footer: { text: `Asked by ${message.author.tag}` }
            }] });
        } catch (err) {
            thinking.edit(`❌ AI Error: ${err.message}`);
        }
    }
},
{
    name: 'chat',
    description: 'Chat with AI',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Say something!');
        const thinking = await message.reply('💬 ...');
        try {
            const answer = await askClaude(args.join(' '), 'You are Luby, a fun and friendly Discord bot. Chat casually, use emojis, and keep responses short and fun!');
            thinking.edit(answer.slice(0, 2000));
        } catch (err) {
            thinking.edit(`❌ Error: ${err.message}`);
        }
    }
},
{
    name: 'roast',
    description: 'Roast someone with AI 😂',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        const target = message.mentions.users.first()?.username || args[0] || message.author.username;
        const thinking = await message.reply('🔥 Preparing roast...');
        try {
            const roast = await askClaude(
                `Roast the Discord user "${target}" in a funny, creative way. Be savage but not genuinely mean. Keep it under 100 words.`,
                'You are a savage roast comedian. Be funny and creative.'
            );
            thinking.edit({ content: null, embeds: [{
                color: 0xff4500,
                title: `🔥 Roasting ${target}...`,
                description: roast
            }] });
        } catch (err) {
            thinking.edit(`❌ Error: ${err.message}`);
        }
    }
},
{
    name: 'poem',
    description: 'Generate a poem',
    wlOnly: true,
    cooldown: 10,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide a topic!');
        const thinking = await message.reply('✍️ Writing poem...');
        try {
            const poem = await askClaude(
                `Write a short, creative poem about: ${args.join(' ')}. Max 8 lines.`,
                'You are a creative poet.'
            );
            thinking.edit({ content: null, embeds: [{
                color: 0xe91e63,
                title: `📜 Poem: ${args.join(' ')}`,
                description: poem
            }] });
        } catch (err) {
            thinking.edit(`❌ Error: ${err.message}`);
        }
    }
},
{
    name: 'summarize',
    description: 'Summarize text',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        if (!args.length) return message.reply('❌ Provide text to summarize!');
        const thinking = await message.reply('📝 Summarizing...');
        try {
            const summary = await askClaude(`Summarize this in 3-5 bullet points:\n${args.join(' ')}`, 'You are a helpful summarizer. Be concise.');
            thinking.edit({ content: null, embeds: [{
                color: 0x3498db,
                title: '📝 Summary',
                description: summary
            }] });
        } catch (err) {
            thinking.edit(`❌ Error: ${err.message}`);
        }
    }
},
{
    name: 'translate',
    description: 'Translate text',
    wlOnly: true,
    cooldown: 5,
    async execute(message, args, client, db) {
        if (args.length < 2) return message.reply('❌ Usage: `.lbtranslate [language] [text]`');
        const lang = args[0];
        const text = args.slice(1).join(' ');
        const thinking = await message.reply('🌍 Translating...');
        try {
            const translated = await askClaude(`Translate to ${lang}: "${text}". Reply ONLY with the translation, nothing else.`);
            thinking.edit({ content: null, embeds: [{
                color: 0x27ae60,
                title: `🌍 Translation to ${lang}`,
                fields: [
                    { name: 'Original', value: text },
                    { name: 'Translation', value: translated }
                ]
            }] });
        } catch (err) {
            thinking.edit(`❌ Error: ${err.message}`);
        }
    }
},
];
