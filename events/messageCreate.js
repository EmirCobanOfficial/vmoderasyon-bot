const db = require('../database');

module.exports = {
    name: 'messageCreate',
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;

        const isAutoMute = db.prepare('SELECT * FROM automute WHERE guildId = ? AND channelId = ?').get(message.guild.id, message.channel.id);
        
        if (isAutoMute) {
            // Eğer mesajda hiç eklenti (fotoğraf/dosya) yoksa
            if (message.attachments.size === 0) {
                try {
                    // Kullanıcıyı susturmaya yetkimiz var mı kontrol edelim
                    if (message.member && message.member.moderatable) {
                        await message.member.timeout(30 * 60 * 1000, 'Oto-Mute: Bu kanalda sadece görsel paylaşılabilir.');
                    }
                    // Mesajı sil
                    await message.delete();
                    
                    // İsteğe bağlı olarak kullanıcıya DM atılabilir
                    await message.author.send(`**${message.guild.name}** sunucusunda sadece görsel paylaşılan bir kanala metin yazdığınız için 30 dakika susturuldunuz.`);
                } catch (error) {
                    console.error('Oto-mute işlemi başarısız:', error);
                }
            }
        }
    }
};
