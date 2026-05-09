const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('uyar-bilgi')
        .setDescription('Belirtilen kullanıcının geçmiş uyarılarını gösterir.')
        .addUserOption(option => option.setName('kullanici').setDescription('Uyarı geçmişi gösterilecek kullanıcı').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('kullanici');
        const guildId = interaction.guild.id;

        // İnternet gecikmesini önlemek için
        await interaction.deferReply();

        // En güncel 10 uyarıyı çekiyoruz
        const warnings = db.prepare('SELECT * FROM warnings WHERE guildId = ? AND userId = ? ORDER BY timestamp DESC LIMIT 10').all(guildId, target.id);

        if (warnings.length === 0) {
            return interaction.editReply({ content: `✅ ${target} kullanıcısının bu sunucuda hiçbir uyarı geçmişi bulunmuyor.` });
        }

        const embed = new EmbedBuilder()
            .setTitle(`${target.tag} - Uyarı Geçmişi`)
            .setColor('Yellow')
            .setThumbnail(target.displayAvatarURL());

        warnings.forEach((warn, index) => {
            embed.addFields({
                name: `${index + 1}. Uyarı (ID: ${warn.id})`,
                value: `**Sebep:** ${warn.reason}\n**Yetkili:** <@${warn.moderatorId}>\n**Tarih:** ${warn.timestamp}`
            });
        });

        try {
            await interaction.editReply({ embeds: [embed] });
        } catch (e) {
            // Olası bir ek hatada çökmesini engelle
        }
    }
};