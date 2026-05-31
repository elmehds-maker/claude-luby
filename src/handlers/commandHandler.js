const fs = require('fs');
const path = require('path');

module.exports = (client) => {
    const commandsPath = path.join(__dirname, '../commands');
    const categories = fs.readdirSync(commandsPath);

    let loaded = 0;
    for (const category of categories) {
        const categoryPath = path.join(commandsPath, category);
        if (!fs.statSync(categoryPath).isDirectory()) continue;

        const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));
        for (const file of files) {
            try {
                const exported = require(`${categoryPath}/${file}`);

                // Support array, { commands: [] }, or single command
                let commands = [];
                if (Array.isArray(exported)) commands = exported;
                else if (exported.commands) commands = exported.commands;
                else if (exported.name) commands = [exported];

                for (const command of commands) {
                    if (!command.name) continue;
                    client.commands.set(command.name, command);
                    if (command.aliases) {
                        command.aliases.forEach(alias => client.aliases.set(alias, command.name));
                    }
                    loaded++;
                }
            } catch (err) {
                console.error(`❌ Failed to load ${file}:`, err.message);
            }
        }
    }
    console.log(`✅ Loaded ${loaded} commands`);
};
