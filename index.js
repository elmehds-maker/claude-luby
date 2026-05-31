require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { DisTube } = require('distube');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const fs = require('fs');
const path = require('path');
const db = require('./src/database/db');

// ==============================
//        LUBY BOT - by Mehdi
// ==============================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.DirectMessages,
    ]
});

// Collections
client.commands = new Collection();
client.aliases  = new Collection();
client.cooldowns = new Collection();

// DisTube Setup
client.distube = new DisTube(client, {
    emitNewSongOnly: true,
    leaveOnEmpty: true,
    leaveOnFinish: false,
    leaveOnStop: false,
    plugins: [new YtDlpPlugin()]
});

// Load Handlers
const handlersPath = path.join(__dirname, 'src/handlers');
fs.readdirSync(handlersPath).forEach(file => {
    if (file.endsWith('.js')) {
        require(`${handlersPath}/${file}`)(client);
    }
});

// Load Events
const eventsPath = path.join(__dirname, 'src/events');
fs.readdirSync(eventsPath).forEach(file => {
    if (file.endsWith('.js')) {
        const event = require(`${eventsPath}/${file}`);
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args, client));
        } else {
            client.on(event.name, (...args) => event.execute(...args, client));
        }
    }
});

// DisTube Events
client.distube
    .on('playSong', (queue, song) => {
        queue.setVolume(80);
        queue.textChannel?.send({
            embeds: [{
                color: 0x9b59b6,
                title: '🎶 Now Playing',
                description: `**[${song.name}](${song.url})**`,
                fields: [
                    { name: '⏱️ Duration', value: song.formattedDuration, inline: true },
                    { name: '👤 Requested by', value: `${song.user}`, inline: true },
                ],
                thumbnail: { url: song.thumbnail }
            }]
        });
    })
    .on('addSong', (queue, song) => {
        queue.textChannel?.send(`✅ Added **${song.name}** to the queue!`);
    })
    .on('error', (channel, error) => {
        channel?.send(`❌ Music Error: ${error.message}`);
        console.error('DisTube Error:', error);
    })
    .on('finish', queue => {
        queue.textChannel?.send('✅ Queue finished!');
    })
    .on('disconnect', queue => {
        queue.textChannel?.send('👋 Disconnected from voice channel.');
    });

client.login(process.env.TOKEN);
