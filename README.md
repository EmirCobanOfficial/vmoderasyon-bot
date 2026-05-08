# 🤖 V-Moderasyon Bot

![Discord.js](https://img.shields.io/badge/Discord.js-v14-blue?logo=discord&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Ready-green?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-Web_Panel-lightgrey?logo=express)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

V-Moderasyon, Discord sunucunuzu yönetmenizi kolaylaştıran, gelişmiş loglama, uyarı sistemi ve **Discord OAuth2 destekli web paneline** sahip modern bir moderasyon botudur.

## ✨ Özellikler

- **🌐 Gelişmiş Web Paneli:** Discord hesabınızla güvenli bir şekilde giriş yapıp, bulunduğunuz sunucuları ve istatistikleri web üzerinden yönetin.
- **⚠️ Uyarı (Warn) Sistemi:** Kullanıcılara uyarı verin. Hem Discord içinden hem de web panel üzerinden bu uyarıları görüntüleyin veya silin.
- **🔇 Oto-Mute Sistemi:** Belirlediğiniz kanallarda (örneğin sadece fotoğraf kanalı) metin yazanları otomatik algılayıp susturun. (Panelden kontrol edilebilir).
- **🔨 Güçlü Slash Komutları:**
  - `/uyar` & `/uyar-bilgi` - Uyarı atma ve geçmiş görüntüleme.
  - `/mute` - Gelişmiş süreli susturma (örn: `10m`, `1h`).
  - `/tam-yasakla` - Kullanıcıyı yasaklar ve son 7 günlük tüm mesajlarını sunucudan temizler.
  - `/log-ayarla` - Botun logları göndereceği kanalı veritabanına kaydeder.
- **💾 SQLite Veritabanı:** Kurulum gerektirmeyen, hızlı ve güvenilir yerel veritabanı altyapısı.

## 🚀 Kurulum

Botu kendi bilgisayarınızda veya sunucunuzda çalıştırmak için aşağıdaki adımları izleyin:

1. Depoyu bilgisayarınıza klonlayın:
   ```bash
   git clone https://github.com/EmirCobanOfficial/vmoderasyon-bot.git
   ```
2. Proje klasörüne girin ve gerekli paketleri yükleyin:
   ```bash
   cd vmoderasyon
   npm install
   ```
3. `.env` dosyanızı oluşturun ve içerisine token bilgilerinizi girin:
   ```env
   BOT_TOKEN=sizin_bot_tokeniniz
   CLIENT_ID=sizin_client_id_niz
   CLIENT_SECRET=sizin_client_secret_anaktariniz
   REDIRECT_URI=http://localhost:3000/callback
   ADMIN_ID=sizin_discord_id_niz
   ```
4. Botu başlatın:
   ```bash
   node index.js
   ```

## 🛡️ Lisans

Bu proje MIT Lisansı ile lisanslanmıştır. Dilediğiniz gibi kullanabilir, değiştirebilir ve geliştirebilirsiniz.

---

*Emir tarafından ❤️ ile geliştirildi.*