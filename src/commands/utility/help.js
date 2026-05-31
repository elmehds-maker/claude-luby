const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const PAGES = [
    {
        title: '🛡️ Modération',
        color: 0xff6b6b,
        fields: [
            { name: '`.lbms7 [num]`', value: 'حذف رسايل', inline: true },
            { name: '`.lbkick [@user] [reason]`', value: 'Kick عضو', inline: true },
            { name: '`.lbban [@user] [reason]`', value: 'Ban عضو', inline: true },
            { name: '`.lbunban [id]`', value: 'Unban يوزر', inline: true },
            { name: '`.lbtimeout [@user] [min]`', value: 'Timeout عضو', inline: true },
            { name: '`.lbuntimeout [@user]`', value: 'حيي timeout', inline: true },
            { name: '`.lbwarn [@user] [reason]`', value: 'Warn عضو', inline: true },
            { name: '`.lbwarns [@user]`', value: 'شوف warnings', inline: true },
            { name: '`.lbclearwarns [@user]`', value: 'حيي warnings', inline: true },
            { name: '`.lblock`', value: 'قفل channel', inline: true },
            { name: '`.lbunlock`', value: 'فتح channel', inline: true },
            { name: '`.lbnuke`', value: 'Nuke channel', inline: true },
            { name: '`.lbslow [sec]`', value: 'Slowmode', inline: true },
            { name: '`.lbhide`', value: 'خبي channel', inline: true },
            { name: '`.lbunhide`', value: 'ظهر channel', inline: true },
            { name: '`.lbrole [@user] [@role]`', value: 'Add/Remove role', inline: true },
            { name: '`.lbnick [@user] [name]`', value: 'غير nickname', inline: true },
        ]
    },
    {
        title: '🔐 Security & Whitelist',
        color: 0xe74c3c,
        fields: [
            { name: '`.lbwl [id]`', value: 'زيد لـ whitelist (owner)', inline: true },
            { name: '`.lb9wd [id]`', value: 'حيي من whitelist (owner)', inline: true },
            { name: '`.lbwllist`', value: 'شوف whitelist', inline: true },
            { name: '`.lbantispam [on/off]`', value: 'Anti-spam', inline: true },
            { name: '`.lbantiraid [on/off]`', value: 'Anti-raid', inline: true },
            { name: '`.lbantilinks [on/off]`', value: 'Anti-links', inline: true },
            { name: '`.lbbadwords [add/remove/list] [word]`', value: 'فيلتر كلمات', inline: true },
            { name: '`.lbbackup`', value: 'باكأب السيرفر (DM)', inline: true },
            { name: '`.lbsetup`', value: '🔄 ريست + بناء سيرفر من باكأب', inline: true },
        ]
    },
    {
        title: '🎵 Musique',
        color: 0x9b59b6,
        fields: [
            { name: '`.lbplay [song]`', value: 'شغل أغنية', inline: true },
            { name: '`.lbstop`', value: 'وقف موزيك', inline: true },
            { name: '`.lbskip`', value: 'سكيب', inline: true },
            { name: '`.lbpause`', value: 'Pause', inline: true },
            { name: '`.lbresume`', value: 'Resume', inline: true },
            { name: '`.lbloop`', value: 'Loop on/off', inline: true },
            { name: '`.lbqueue`', value: 'شوف قايمة', inline: true },
            { name: '`.lbvolume [0-100]`', value: 'ولوم', inline: true },
            { name: '`.lbnowplaying`', value: 'الأغنية الحالية', inline: true },
            { name: '`.lbshuffle`', value: 'شافل', inline: true },
            { name: '`.lbjoin`', value: 'دخل voice', inline: true },
            { name: '`.lbleave`', value: 'خرج voice', inline: true },
        ]
    },
    {
        title: '💰 Économie',
        color: 0xf1c40f,
        fields: [
            { name: '`.lbbal [@user]`', value: 'شوف رصيد', inline: true },
            { name: '`.lbdaily`', value: 'يومي (100 🪙)', inline: true },
            { name: '`.lbweekly`', value: 'أسبوعي (500 🪙)', inline: true },
            { name: '`.lbwork`', value: 'خدم للفلوس', inline: true },
            { name: '`.lbdeposit [amount]`', value: 'دفع للبنك', inline: true },
            { name: '`.lbwithdraw [amount]`', value: 'سحب من البنك', inline: true },
            { name: '`.lbtransfer [@user] [amount]`', value: 'حول فلوس', inline: true },
            { name: '`.lbslots [bet]`', value: '🎰 Slots', inline: true },
            { name: '`.lbcoinflip [bet]`', value: '🪙 Coin flip', inline: true },
            { name: '`.lbrob [@user]`', value: '🦹 سرق شخص', inline: true },
            { name: '`.lbrichest`', value: '💎 أغنى الناس', inline: true },
        ]
    },
    {
        title: '📊 Leveling & XP',
        color: 0x2ecc71,
        fields: [
            { name: '`.lbrank [@user]`', value: 'شوف rank', inline: true },
            { name: '`.lbleaderboard`', value: 'XP leaderboard', inline: true },
            { name: '`.lbsetlevel [@user] [lvl]`', value: 'Set level (owner)', inline: true },
            { name: '`.lbsetxp [@user] [xp]`', value: 'Set XP (owner)', inline: true },
        ]
    },
    {
        title: '🎮 Jeux',
        color: 0x3498db,
        fields: [
            { name: '`.lbblackjack [bet]`', value: '🃏 Blackjack', inline: true },
            { name: '`.lbtrivia`', value: '❓ Trivia (+50 🪙)', inline: true },
            { name: '`.lbhangman`', value: '💀 Hangman', inline: true },
            { name: '`.lbwordle`', value: '🟩 Wordle', inline: true },
            { name: '`.lbduel [@user] [bet]`', value: '⚔️ Duel', inline: true },
            { name: '`.lbrps [rock/paper/scissors]`', value: '✂️ Rock Paper Scissors', inline: true },
            { name: '`.lb8ball [question]`', value: '🎱 Magic 8Ball', inline: true },
        ]
    },
    {
        title: '⚔️ RPG',
        color: 0xe67e22,
        fields: [
            { name: '`.lbrpgstart [class]`', value: 'ابدا RPG (warrior/mage/archer/rogue)', inline: true },
            { name: '`.lbrpgprofile [@user]`', value: 'بروفايل RPG', inline: true },
            { name: '`.lbfight`', value: '⚔️ حارب monster', inline: true },
            { name: '`.lbdungeon`', value: '🗝️ دخل dungeon', inline: true },
            { name: '`.lbinventory`', value: '🎒 Inventory', inline: true },
            { name: '`.lbheal`', value: '❤️ Heal HP (50 gold)', inline: true },
        ]
    },
    {
        title: '💌 Social',
        color: 0xff69b4,
        fields: [
            { name: '`.lbmarry [@user]`', value: '💍 تقدم للزواج', inline: true },
            { name: '`.lbdivorce`', value: '💔 طلاق', inline: true },
            { name: '`.lbpartner [@user]`', value: '💑 شوف شريك', inline: true },
            { name: '`.lbfamilytree`', value: '🌳 شجرة العيلة', inline: true },
            { name: '`.lbrep [@user]`', value: '⭐ أعطي reputation', inline: true },
            { name: '`.lbsocialprofile [@user]`', value: '👤 بروفايل كامل', inline: true },
            { name: '`.lbafk [reason]`', value: '😴 Set AFK', inline: true },
        ]
    },
    {
        title: '🎁 Giveaway',
        color: 0x1abc9c,
        fields: [
            { name: '`.lbgstart [time] [winners] [prize]`', value: 'ابدا giveaway\nمثال: `.lbgstart 1h 2 Nitro`', inline: false },
            { name: '`.lbgend [msgID]`', value: 'وقف giveaway', inline: true },
            { name: '`.lbgreroll [msgID]`', value: 'Reroll winner', inline: true },
            { name: '`.lbglist`', value: 'Active giveaways', inline: true },
        ]
    },
    {
        title: '🎫 Tickets',
        color: 0x95a5a6,
        fields: [
            { name: '`.lbticket`', value: 'افتح ticket', inline: true },
            { name: '`.lbclose`', value: 'أغلق ticket', inline: true },
            { name: '`.lbadduser [@user]`', value: 'زيد يوزر للticket', inline: true },
            { name: '`.lbremoveuser [@user]`', value: 'حيي يوزر', inline: true },
            { name: '`.lbticketsetup [#channel]`', value: 'Setup نظام tickets', inline: true },
        ]
    },
    {
        title: '🤖 AI - Claude',
        color: 0x8e44ad,
        fields: [
            { name: '`.lbai [question]`', value: 'اسأل Claude AI', inline: true },
            { name: '`.lbchat [message]`', value: 'شات مع AI', inline: true },
            { name: '`.lbroast [@user]`', value: '🔥 Roast بـ AI', inline: true },
            { name: '`.lbpoem [topic]`', value: '📜 شعر بـ AI', inline: true },
            { name: '`.lbsummarize [text]`', value: '📝 لخص نص', inline: true },
            { name: '`.lbtranslate [lang] [text]`', value: '🌍 ترجم', inline: true },
        ]
    },
    {
        title: '🎪 Fun & Utility',
        color: 0xf39c12,
        fields: [
            { name: '`.lbautoreact [id] [emoji]`', value: 'أوتو ريأكت', inline: true },
            { name: '`.lbdelreact [id] [emoji]`', value: 'حيي ريأكت', inline: true },
            { name: '`.lbclearreact [id]`', value: 'حيي كل ريأكت', inline: true },
            { name: '`.lbspam [text] [num]`', value: 'سبام', inline: true },
            { name: '`.lbspamdm [text]`', value: 'DM لكاع الناس', inline: true },
            { name: '`.lbsay [text]`', value: 'البوت يقول شي', inline: true },
            { name: '`.lbembed [text]`', value: 'Embed رسالة', inline: true },
            { name: '`.lbpoll [question]`', value: 'Poll', inline: true },
            { name: '`.lblove [@user]`', value: '💕 Love meter', inline: true },
            { name: '`.lbship [@u1] [@u2]`', value: 'Ship يوزرين', inline: true },
            { name: '`.lbiq [@user]`', value: '🧠 IQ test 😂', inline: true },
            { name: '`.lbbakhti`', value: '🔮 بختك اليوم', inline: true },
            { name: '`.lbrps [choice]`', value: 'Rock paper scissors', inline: true },
            { name: '`.lbreminder [min] [text]`', value: '⏰ Reminder', inline: true },
            { name: '`.lbping`', value: '🏓 Ping', inline: true },
            { name: '`.lbuptime`', value: '⏱️ Uptime', inline: true },
            { name: '`.lbuserinfo [@user]`', value: '👤 User info', inline: true },
            { name: '`.lbserverinfo`', value: '🌐 Server info', inline: true },
            { name: '`.lbavatar [@user]` / `a`', value: '🖼️ Avatar', inline: true },
            { name: '`.lbbanner [@user]` / `b`', value: '🖼️ Banner', inline: true },
            { name: '`.lbstats`', value: '📊 Bot stats', inline: true },
            { name: '`.lbsnipe`', value: '👻 Dernier msg supprimé', inline: true },
            { name: '`.lbfollow [id]`', value: 'Follow يوزر', inline: true },
            { name: '`.lbunfollow [id]`', value: 'Unfollow', inline: true },
            { name: '`.lbset welcome [#ch]`', value: 'Welcome channel', inline: true },
            { name: '`.lbset autorole [@role]`', value: 'Auto role', inline: true },
            { name: '`.lbset logs [#ch]`', value: 'Logs channel', inline: true },
        ]
    },
];

module.exports = {
    name: 'help',
    aliases: ['h', 'cmds', 'commands'],
    description: 'Shows all commands',
    wlOnly: true,
    async execute(message, args, client, db) {
        let page = 0;

        const buildEmbed = (p) => new EmbedBuilder()
            .setColor(PAGES[p].color)
            .setAuthor({ name: '🤖 LUBY BOT - Help Menu', iconURL: client.user.displayAvatarURL() })
            .setTitle(PAGES[p].title)
            .addFields(PAGES[p].fields)
            .setFooter({ text: `Page ${p + 1}/${PAGES.length} • Prefix: .lb • ${client.commands.size} commands total` })
            .setTimestamp();

        const buildRow = (p) => new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('first').setEmoji('⏮️').setStyle(ButtonStyle.Secondary).setDisabled(p === 0),
            new ButtonBuilder().setCustomId('prev').setEmoji('◀️').setStyle(ButtonStyle.Primary).setDisabled(p === 0),
            new ButtonBuilder().setCustomId('home').setEmoji('🏠').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('next').setEmoji('▶️').setStyle(ButtonStyle.Primary).setDisabled(p === PAGES.length - 1),
            new ButtonBuilder().setCustomId('last').setEmoji('⏭️').setStyle(ButtonStyle.Secondary).setDisabled(p === PAGES.length - 1),
        );

        const msg = await message.reply({ embeds: [buildEmbed(page)], components: [buildRow(page)] });

        const collector = msg.createMessageComponentCollector({ time: 120000 });

        collector.on('collect', async i => {
            if (i.user.id !== message.author.id) return i.reply({ content: '❌ مشيك هاد المينو!', ephemeral: true });

            if (i.customId === 'prev') page = Math.max(0, page - 1);
            else if (i.customId === 'next') page = Math.min(PAGES.length - 1, page + 1);
            else if (i.customId === 'first') page = 0;
            else if (i.customId === 'last') page = PAGES.length - 1;
            else if (i.customId === 'home') page = 0;

            await i.update({ embeds: [buildEmbed(page)], components: [buildRow(page)] });
        });

        collector.on('end', () => {
            msg.edit({ components: [] }).catch(() => null);
        });
    }
};
