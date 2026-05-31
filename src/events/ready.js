module.exports = {
    name: 'ready',
    once: true,
    execute(client) {
        console.log(`\n✅ LUBY BOT is Online!`);
        console.log(`📋 Logged in as: ${client.user.tag}`);
        console.log(`🌐 Serving ${client.guilds.cache.size} servers\n`);

        const statuses = [
            { name: '.lbhelp | Luby Bot 🤖', type: 3 },
            { name: `${client.guilds.cache.size} servers 🌐`, type: 3 },
            { name: 'Mehdi\'s Bot 👑', type: 3 },
        ];

        let i = 0;
        client.user.setPresence({ status: 'dnd' });
        client.user.setActivity(statuses[0].name, { type: statuses[0].type });

        setInterval(() => {
            i = (i + 1) % statuses.length;
            client.user.setActivity(statuses[i].name, { type: statuses[i].type });
        }, 10000);
    }
};
