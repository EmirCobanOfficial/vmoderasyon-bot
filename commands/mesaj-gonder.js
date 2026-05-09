const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mesaj-gonder')
        .setDescription('Bot belirtilen kanala mesaj gönderir.')
        .addChannelOption(option => option.setName('kanal').setDescription('Mesajın gönderileceği kanal').setRequired(true))
        .addStringOption(option => option.setName('mesaj').setDescription('Gönderilecek mesaj').setRequired(true))
        .addBooleanOption(option => option.setName('embed').setDescription('Mesaj Embed olarak mı gönderilsin?').setRequired(false))
        .addBooleanOption(option => option.setName('anonim').setDescription('Sizin gönderdiğiniz gizlensin mi?').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');
        const text = interaction.options.getString('mesaj');
        const isEmbed = interaction.options.getBoolean('embed') ?? false;
        const isAnon = interaction.options.getBoolean('anonim') ?? false;

        try {
            // Mesaj gönderme işlemi uzayabileceği için önce Discord'a 'bekle' diyoruz
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            if (isEmbed) {
                const embed = new EmbedBuilder()
                    .setDescription(text)
                    .setColor('Blurple');
                
                if (!isAnon) {
                    embed.setFooter({ text: `${interaction.user.tag} tarafından gönderildi`, iconURL: interaction.user.displayAvatarURL() });
                }
                await channel.send({ embeds: [embed] });
            } else {
                let content = text;
                if (!isAnon) content += `\n\n*- ${interaction.user.tag}*`;
                await channel.send({ content });
            }

            await interaction.editReply({ content: `Mesaj ${channel} kanalına başarıyla gönderildi!` });
        } catch (error) {
            try {
                if (interaction.deferred || interaction.replied) {
                    await interaction.editReply({ content: 'Mesaj gönderilirken bir hata oluştu. Kanal yetkilerimi veya internet bağlantısını kontrol edin.' });
                } else {
                    await interaction.reply({ content: 'Mesaj gönderilirken bir hata oluştu. Kanal yetkilerimi veya internet bağlantısını kontrol edin.', flags: MessageFlags.Ephemeral });
                }
            } catch (e) {
                // Zaman aşımından dolayı (3 saniye sınırı) hata mesajı da gidemezse botu çökmekten kurtar
            }
        }
    }
};
