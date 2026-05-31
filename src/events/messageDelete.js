module.exports = {
    name: 'messageDelete',
    execute(message, client) {
        if (message.author?.bot) return;
        if (!message.content) return;

        if (!client.snipes) client.snipes = new Map();
        client.snipes.set(message.channel.id, {
            content: message.content,
            author: message.author,
            time: new Date()
        });

        // Clear after 5 minutes
        setTimeout(() => {
            if (client.snipes.get(message.channel.id)?.author?.id === message.author?.id) {
                client.snipes.delete(message.channel.id);
            }
        }, 300000);
    }
};
