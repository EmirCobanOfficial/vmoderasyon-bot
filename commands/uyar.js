const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../database');
const sendLog = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('uyar')
        .setDescription('Belirtilen kullanıcıya uyarı verir.')
        .addUserOption(option => option.setName('kullanici').setDescription('Uyarılacak kullanıcı').setRequired(true))
        .addStringOption(option => option.setName('sebep').setDescription('Uyarı sebebi').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('kullanici');
        const reason = interaction.options.getString('sebep');
        const guildId = interaction.guild.id;
        const moderatorId = interaction.user.id;

        // İnternet gecikmesini (3 saniye sınırı) önlemek için beklemeye alıyoruz
        await interaction.deferReply();

        try {
            db.prepare('INSERT INTO warnings (guildId, userId, reason, moderatorId) VALUES (?, ?, ?, ?)').run(guildId, target.id, reason, moderatorId);
            
            await interaction.editReply({ content: `✅ ${target} başarıyla uyarıldı. Sebep: **${reason}**` });
            
            // Kullanıcıya DM olarak bildirim at (Kapalıysa hata vermesin diye try-catch kullanıyoruz)
            try {
                await target.send(`**${interaction.guild.name}** sunucusunda bir uyarı aldınız.\nSebep: **${reason}**`);
            } catch (e) {}

            await sendLog(interaction.client, interaction.guild, 'Kullanıcı Uyarıldı', `${target} kullanıcısı ${interaction.user} tarafından uyarıldı.\nSebep: ${reason}`, 'Yellow');
        } catch (error) {
            console.error('Uyarı eklenirken hata:', error);
            try {
                await interaction.editReply({ content: 'Uyarı eklenirken veritabanında bir hata oluştu veya internet gecikti.' });
            } catch (e) {}
        }
    }
};