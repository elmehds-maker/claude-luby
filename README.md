# 🤖 LUBY BOT v2.0 - Ultimate Discord Bot

## 📦 تثبيت

```bash
# 1. نزل المشروع
git clone https://github.com/yourusername/luby-bot.git
cd luby-bot

# 2. ثبت الباكيجز
npm install

# 3. عدل ملف .env
# حط التوكن ديالك و API Key ديال Claude

# 4. شغل البوت
npm start
```

## 🔑 الإعداد

### `.env` خاصك تعبيه:
- `TOKEN` = التوكن من [Discord Developer Portal](https://discord.com/developers)
- `ANTHROPIC_API_KEY` = من [console.anthropic.com](https://console.anthropic.com)

## 📁 الهيكل

```
luby-bot/
├── index.js                    # الأساس
├── .env                        # التوكنات (لا تشاركه!)
├── package.json
└── src/
    ├── commands/
    │   ├── moderation/         # mod.js + security.js
    │   ├── music/              # music.js
    │   ├── economy/            # economy.js
    │   ├── games/              # games.js
    │   ├── fun/                # fun.js
    │   ├── utility/            # utility.js + help.js
    │   ├── ai/                 # ai.js (Claude!)
    │   ├── leveling/           # leveling.js
    │   ├── giveaway/           # giveaway.js
    │   ├── tickets/            # tickets.js
    │   ├── roleplay/           # rpg.js
    │   └── social/             # social.js
    ├── events/
    │   ├── messageCreate.js
    │   ├── messageDelete.js
    │   ├── guildMemberAdd.js
    │   └── ready.js
    ├── handlers/
    │   └── commandHandler.js
    └── database/
        └── db.js
```

## 🛡️ نظام الـ Whitelist
- بس الأوونر (أنت) تقدر تزيد ناس: `.lbwl [id]`
- إيلا ما كنتيش فـ الـ WL ما تخدم ليك حتى حاجة

## 🎵 الموزيك
- خاصك تثبت yt-dlp: `pip install yt-dlp`

## 🤖 الـ AI
- محتاج Anthropic API Key
- مجاني في البداية مع Free Credits

## 📋 كل الأوامر: `.lbhelp`

**Made with 💜 by Mehdi**
