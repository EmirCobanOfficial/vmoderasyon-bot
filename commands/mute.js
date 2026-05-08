const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const ms = require('ms');
const sendLog = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Belirtilen kullanıcıya süreli susturma atar.')
        .addUserOption(option => option.setName('kullanici').setDescription('Susturulacak kullanıcı').setRequired(true))
        .addStringOption(option => option.setName('sure').setDescription('Süre (örn: 30m, 1h, 1d)').setRequired(true))
        .addStringOption(option => option.setName('sebep').setDescription('Susturma sebebi').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const target = interaction.options.getMember('kullanici');
        const durationStr = interaction.options.getString('sure');
        const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';
        
        const durationMs = ms(durationStr);

        if (!durationMs) {
            return interaction.reply({ content: 'Geçersiz süre formatı! (Örnekler: 10m, 1h, 1d)', ephemeral: true });
        }

        if (!target.moderatable) {
            return interaction.reply({ content: 'Bu kullanıcıyı susturmaya yetkim yok!', ephemeral: true });
        }

        try {
            await target.timeout(durationMs, reason);
            await interaction.reply({ content: `${target} başarıyla ${durationStr} boyunca susturuldu. Sebep: ${reason}` });
            await sendLog(interaction.client, interaction.guild, 'Kullanıcı Susturuldu', `${target} kullanıcısı ${interaction.user} tarafından **${durationStr}** süreyle susturuldu.\nSebep: ${reason}`, 'Orange');
        } catch (error) {
            await interaction.reply({ content: 'Bir hata oluştu.', ephemeral: true });
            console.error(error);
        }
    }
};
