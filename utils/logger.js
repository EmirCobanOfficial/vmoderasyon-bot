const { EmbedBuilder } = require('discord.js');
const db = require('../database');

module.exports = async (client, guild, action, description, color = 'Blue') => {
    const settings = db.prepare('SELECT logChannelId FROM settings WHERE guildId = ?').get(guild.id);
    if (!settings || !settings.logChannelId) return; // Log kanalı ayarlanmamışsa çık

    const logChannel = guild.channels.cache.get(settings.logChannelId);
    if (!logChannel) return;

    const embed = new EmbedBuilder()
        .setTitle(`Log: ${action}`)
        .setDescription(description)
        .setColor(color)
        .setTimestamp();

    try {
        await logChannel.send({ embeds: [embed] });
    } catch (error) {
        console.error('Log kanalına mesaj gönderilemedi:', error);
    }
};
