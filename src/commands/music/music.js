module.exports = [
{
    name: 'play',
    aliases: ['p'],
    description: 'Play music',
    wlOnly: true,
    async execute(message, args, client, db) {
        const vc = message.member.voice.channel;
        if (!vc) return message.reply('❌ Join a voice channel first!');
        if (!args.length) return message.reply('❌ Provide a song name or URL!');
        try {
            await client.distube.play(vc, args.join(' '), {
                message,
                textChannel: message.channel,
                member: message.member
            });
        } catch (err) {
            message.reply(`❌ Error: ${err.message}`);
        }
    }
},
{
    name: 'stop',
    description: 'Stop music',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            await client.distube.stop(message);
            message.reply('🛑 Music stopped!');
        } catch {
            message.reply('❌ No music playing!');
        }
    }
},
{
    name: 'skip',
    aliases: ['s'],
    description: 'Skip song',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            await client.distube.skip(message);
            message.reply('⏭️ Skipped!');
        } catch {
            message.reply('❌ No next song in queue!');
        }
    }
},
{
    name: 'pause',
    description: 'Pause music',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            client.distube.pause(message);
            message.reply('⏸️ Paused!');
        } catch {
            message.reply('❌ Nothing playing!');
        }
    }
},
{
    name: 'resume',
    description: 'Resume music',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            client.distube.resume(message);
            message.reply('▶️ Resumed!');
        } catch {
            message.reply('❌ Nothing paused!');
        }
    }
},
{
    name: 'loop',
    description: 'Toggle loop',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            const mode = client.distube.setRepeatMode(message);
            const modes = ['Off', 'Song 🔂', 'Queue 🔁'];
            message.reply(`🔄 Loop: **${modes[mode]}**`);
        } catch {
            message.reply('❌ Nothing playing!');
        }
    }
},
{
    name: 'queue',
    aliases: ['q'],
    description: 'Show queue',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            const queue = client.distube.getQueue(message);
            if (!queue) return message.reply('❌ No queue!');
            const songs = queue.songs.slice(0, 10).map((s, i) =>
                `${i === 0 ? '▶️' : `${i}.`} **${s.name}** - ${s.formattedDuration}`
            ).join('\n');
            message.reply({ embeds: [{ color: 0x9b59b6, title: '🎵 Queue', description: songs }] });
        } catch {
            message.reply('❌ No queue!');
        }
    }
},
{
    name: 'volume',
    aliases: ['vol'],
    description: 'Set volume',
    wlOnly: true,
    async execute(message, args, client, db) {
        const vol = parseInt(args[0]);
        if (isNaN(vol) || vol < 0 || vol > 100) return message.reply('❌ Volume must be 0-100!');
        try {
            client.distube.setVolume(message, vol);
            message.reply(`🔊 Volume: **${vol}%**`);
        } catch {
            message.reply('❌ Nothing playing!');
        }
    }
},
{
    name: 'nowplaying',
    aliases: ['np'],
    description: 'Current song',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            const queue = client.distube.getQueue(message);
            if (!queue) return message.reply('❌ Nothing playing!');
            const song = queue.songs[0];
            message.reply({ embeds: [{
                color: 0x9b59b6,
                title: '🎵 Now Playing',
                description: `**[${song.name}](${song.url})**`,
                fields: [
                    { name: 'Duration', value: song.formattedDuration, inline: true },
                    { name: 'Volume', value: `${queue.volume}%`, inline: true },
                ],
                thumbnail: { url: song.thumbnail }
            }] });
        } catch {
            message.reply('❌ Nothing playing!');
        }
    }
},
{
    name: 'shuffle',
    description: 'Shuffle queue',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            await client.distube.shuffle(message);
            message.reply('🔀 Queue shuffled!');
        } catch {
            message.reply('❌ No queue!');
        }
    }
},
{
    name: 'join',
    description: 'Join voice channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        const vc = message.member.voice.channel;
        if (!vc) return message.reply('❌ Join a voice channel first!');
        await client.distube.voices.join(vc);
        message.reply('ana jiiit >_<');
    }
},
{
    name: 'leave',
    description: 'Leave voice channel',
    wlOnly: true,
    async execute(message, args, client, db) {
        try {
            client.distube.voices.leave(message.guild);
            message.reply('ana mchiiiit ):');
        } catch {
            message.reply('❌ Not in a voice channel!');
        }
    }
},
];
