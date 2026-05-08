const Database = require('better-sqlite3');
const path = require('path');

// Proje ana dizininde data.db adında bir dosya oluşturur
const db = new Database(path.join(__dirname, 'data.db'));

// Tabloları oluştur
db.exec(`
    CREATE TABLE IF NOT EXISTS automute (
        guildId TEXT,
        channelId TEXT,
        PRIMARY KEY (guildId, channelId)
    );
    CREATE TABLE IF NOT EXISTS settings (
        guildId TEXT PRIMARY KEY,
        logChannelId TEXT
    );
    CREATE TABLE IF NOT EXISTS warnings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        guildId TEXT,
        userId TEXT,
        reason TEXT,
        moderatorId TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

module.exports = db;
