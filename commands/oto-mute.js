const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../database');
const sendLog = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('oto-mute')
        .setDescription('Belirtilen kanalda sadece görsel gönderimine izin verir, metin yazanları 30dk susturur.')
        .addChannelOption(option => 
            option.setName('kanal')
                .setDescription('Oto-mute sisteminin uygulanacağı kanal')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels), // Sadece yetkililer
        
    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');
        const guildId = interaction.guild.id;

        const check = db.prepare('SELECT * FROM automute WHERE guildId = ? AND channelId = ?').get(guildId, channel.id);

        if (check) {
            db.prepare('DELETE FROM automute WHERE guildId = ? AND channelId = ?').run(guildId, channel.id);
            await interaction.reply({ content: `${channel} kanalı için oto-mute sistemi **kapatıldı**!`, flags: MessageFlags.Ephemeral });
            await sendLog(interaction.client, interaction.guild, 'Oto-Mute Kapatıldı', `${interaction.user} tarafından ${channel} kanalı için kapatıldı.`, 'Red');
        } else {
            db.prepare('INSERT INTO automute (guildId, channelId) VALUES (?, ?)').run(guildId, channel.id);
            await interaction.reply({ content: `${channel} kanalı için oto-mute sistemi **aktif edildi**!`, flags: MessageFlags.Ephemeral });
            await sendLog(interaction.client, interaction.guild, 'Oto-Mute Aktif Edildi', `${interaction.user} tarafından ${channel} kanalı için aktif edildi.`, 'Green');
        }
    }
};
