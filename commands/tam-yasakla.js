const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const sendLog = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('tam-yasakla')
        .setDescription('Kullanıcıyı yasaklar ve son 7 gündeki tüm mesajlarını toplu siler.')
        .addUserOption(option => option.setName('kullanici').setDescription('Yasaklanacak kullanıcı').setRequired(true))
        .addStringOption(option => option.setName('sebep').setDescription('Yasaklama sebebi').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('kullanici');
        const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';

        // İnternet gecikmesini önlemek için
        await interaction.deferReply();

        try {
            // deleteMessageSeconds: Saniye cinsinden mesajların silineceği geçmiş (Max 7 gün = 604800)
            await interaction.guild.members.ban(target, { deleteMessageSeconds: 604800, reason });
            await interaction.editReply({ content: `${target.tag} sunucudan yasaklandı ve tüm mesajları temizlendi.` });
            await sendLog(interaction.client, interaction.guild, 'Tam Yasaklama', `${target.tag} kullanıcısı ${interaction.user} tarafından kalıcı yasaklandı ve mesajları silindi.\nSebep: ${reason}`, 'DarkRed');
        } catch (error) {
            try {
                await interaction.editReply({ content: 'Bu kullanıcıyı yasaklayamıyorum! Yetkilerimi veya internet bağlantısını kontrol edin.' });
            } catch (e) {}
        }
    }
};
