const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../database.json');
const BACKUP_PATH = path.join(__dirname, '../../database.backup.json');

const defaultData = {
    wl: ["1392915722073542759"],
    reacts: {},
    follow: {},
    economy: {},
    levels: {},
    warns: {},
    giveaways: {},
    tickets: {},
    settings: {},
    relationships: {},
    achievements: {},
    rpg: {},
    reminders: [],
    backups: {},
    automod: {
        enabled: false,
        badwords: [],
        antiSpam: false,
        antiRaid: false,
        antiLinks: false,
        maxMentions: 5,
        maxEmojis: 10,
    }
};

let data = { ...defaultData };

// Load database
function load() {
    try {
        if (fs.existsSync(DB_PATH)) {
            const raw = fs.readFileSync(DB_PATH, 'utf8');
            data = { ...defaultData, ...JSON.parse(raw) };
        } else {
            save();
        }
    } catch (err) {
        console.error('❌ DB Load Error:', err);
        if (fs.existsSync(BACKUP_PATH)) {
            console.log('🔄 Restoring from backup...');
            data = JSON.parse(fs.readFileSync(BACKUP_PATH, 'utf8'));
        }
    }
}

// Save database
function save() {
    try {
        // Backup before saving
        if (fs.existsSync(DB_PATH)) {
            fs.copyFileSync(DB_PATH, BACKUP_PATH);
        }
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
        console.error('❌ DB Save Error:', err);
    }
}

// Auto-save every 30 seconds
setInterval(save, 30000);

load();

module.exports = {
    get: (key) => data[key],
    set: (key, value) => { data[key] = value; save(); },
    getData: () => data,
    save,
    load,

    // Economy helpers
    getEconomy: (userId) => {
        if (!data.economy[userId]) {
            data.economy[userId] = { wallet: 0, bank: 0, lastDaily: 0, lastWeekly: 0, lastWork: 0 };
        }
        return data.economy[userId];
    },
    setEconomy: (userId, econData) => {
        data.economy[userId] = econData;
        save();
    },

    // Level helpers
    getLevel: (userId) => {
        if (!data.levels[userId]) {
            data.levels[userId] = { xp: 0, level: 0, messages: 0 };
        }
        return data.levels[userId];
    },
    setLevel: (userId, levelData) => {
        data.levels[userId] = levelData;
        save();
    },

    // Warn helpers
    getWarns: (userId) => data.warns[userId] || [],
    addWarn: (userId, reason, modId) => {
        if (!data.warns[userId]) data.warns[userId] = [];
        data.warns[userId].push({ reason, modId, date: Date.now() });
        save();
    },
    clearWarns: (userId) => { data.warns[userId] = []; save(); },

    // WL helpers
    isWL: (userId) => data.wl.includes(userId),
    addWL: (userId) => { if (!data.wl.includes(userId)) { data.wl.push(userId); save(); } },
    removeWL: (userId) => { data.wl = data.wl.filter(id => id !== userId); save(); },

    // React helpers
    getReacts: (userId) => data.reacts[userId] || [],
    addReact: (userId, emoji) => {
        if (!data.reacts[userId]) data.reacts[userId] = [];
        if (!data.reacts[userId].includes(emoji)) { data.reacts[userId].push(emoji); save(); }
    },
    removeReact: (userId, emoji) => {
        if (data.reacts[userId]) { data.reacts[userId] = data.reacts[userId].filter(e => e !== emoji); save(); }
    },
    clearReacts: (userId) => { delete data.reacts[userId]; save(); },

    // Settings helpers
    getSettings: (guildId) => data.settings[guildId] || {},
    setSettings: (guildId, settings) => { data.settings[guildId] = settings; save(); },

    // RPG helpers
    getRPG: (userId) => {
        if (!data.rpg[userId]) {
            data.rpg[userId] = {
                class: null, hp: 100, maxHp: 100,
                attack: 10, defense: 5, gold: 0,
                inventory: [], equipped: null,
                dungeonLevel: 1
            };
        }
        return data.rpg[userId];
    },
    setRPG: (userId, rpgData) => { data.rpg[userId] = rpgData; save(); },

    // Relationship helpers
    getRelationship: (userId) => data.relationships[userId] || null,
    setRelationship: (userId, relData) => { data.relationships[userId] = relData; save(); },

    // Achievements
    getAchievements: (userId) => data.achievements[userId] || [],
    addAchievement: (userId, achievement) => {
        if (!data.achievements[userId]) data.achievements[userId] = [];
        if (!data.achievements[userId].includes(achievement)) {
            data.achievements[userId].push(achievement);
            save();
        }
    },
};
