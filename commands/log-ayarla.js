const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('log-ayarla')
        .setDescription('Botun moderasyon loglarını göndereceği kanalı ayarlar.')
        .addChannelOption(option => 
            option.setName('kanal')
                .setDescription('Log mesajlarının gönderileceği kanal')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator), // Sadece yöneticiler kullanabilir

    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');
        const guildId = interaction.guild.id;

        try {
            // Eğer sunucu daha önce kaydedilmemişse ekler, kaydedilmişse (ON CONFLICT) günceller.
            db.prepare(`
                INSERT INTO settings (guildId, logChannelId) 
                VALUES (?, ?) 
                ON CONFLICT(guildId) DO UPDATE SET logChannelId = excluded.logChannelId
            `).run(guildId, channel.id);

            await interaction.reply({ content: `✅ Log kanalı başarıyla ${channel} olarak ayarlandı!`, flags: MessageFlags.Ephemeral });
        } catch (error) {
            console.error('Log kanalı ayarlanırken hata:', error);
            await interaction.reply({ content: 'Log kanalı ayarlanırken veritabanında bir hata oluştu.', flags: MessageFlags.Ephemeral });
        }
    }
};