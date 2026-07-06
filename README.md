<div align="center">

# 🤖 V-Moderasyon Bot

**Gelişmiş loglama, uyarı sistemi ve Discord OAuth2 destekli web paneline sahip modern bir Discord moderasyon botu.**

[![Version](https://img.shields.io/github/package-json/v/EmirCobanOfficial/vmoderasyon-bot?color=informational)](https://github.com/EmirCobanOfficial/vmoderasyon-bot)
[![License: MIT](https://img.shields.io/github/license/EmirCobanOfficial/vmoderasyon-bot?color=yellow)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org)
[![npm audit](https://img.shields.io/badge/npm_audit-0_vulnerabilities-brightgreen?logo=npm)](#-güvenlik)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#-katkıda-bulunma)
[![Last Commit](https://img.shields.io/github/last-commit/EmirCobanOfficial/vmoderasyon-bot)](https://github.com/EmirCobanOfficial/vmoderasyon-bot/commits)

</div>

---

## 📑 İçindekiler

- [Özellikler](#-özellikler)
- [Teknolojiler](#-teknolojiler)
- [Slash Komutları](#-slash-komutları)
- [Kurulum](#-kurulum)
- [Yapılandırma (.env)](#-yapılandırma-env)
- [Web Paneli](#-web-paneli)
- [Güvenlik](#-güvenlik)
- [Katkıda Bulunma](#-katkıda-bulunma)
- [Lisans](#-lisans)
- [Etiketler](#-etiketler-topics)

---

## ✨ Özellikler

| Kategori | Açıklama |
|---|---|
| 🌐 **Web Paneli** | Discord OAuth2 ile güvenli giriş; sunucuları ve istatistikleri web üzerinden yönetin. Panele yalnızca `ADMIN_ID` sahibi erişebilir. |
| ⚠️ **Uyarı (Warn) Sistemi** | Kullanıcılara uyarı verin; geçmişi hem Discord içinden hem de panelden görüntüleyin/silin. |
| 🔇 **Oto-Mute Sistemi** | Seçtiğiniz kanallarda (örn. yalnızca görsel kanalı) metin yazanları otomatik algılayıp susturun. Panelden kontrol edilebilir. |
| 🔨 **Güçlü Slash Komutları** | Süreli susturma, tam yasaklama + mesaj temizleme, uyarı yönetimi ve daha fazlası. |
| 🗒️ **Moderasyon Logları** | Tüm moderasyon işlemlerini belirlediğiniz log kanalına gönderin. |
| 💾 **SQLite Veritabanı** | Kurulum gerektirmeyen, hızlı ve güvenilir yerel veritabanı altyapısı. |

---

## 🧰 Teknolojiler

- **[Node.js](https://nodejs.org)** (≥ 18) — çalışma zamanı
- **[discord.js v14](https://discord.js.org)** — Discord API istemcisi
- **[Express 5](https://expressjs.com)** + **[express-session](https://github.com/expressjs/session)** — web paneli
- **[EJS](https://ejs.co)** — sunucu tarafı şablonlama (çıktı otomatik kaçışlı)
- **[better-sqlite3](https://github.com/WiseLibs/better-sqlite3)** — gömülü veritabanı (parametreli sorgular)

---

## 🔨 Slash Komutları

| Komut | Gerekli Yetki | Açıklama |
|---|---|---|
| `/uyar` | Üyeleri Denetle | Kullanıcıya uyarı verir. |
| `/uyar-bilgi` | Üyeleri Denetle | Kullanıcının uyarı geçmişini gösterir. |
| `/mute` | Üyeleri Denetle | Süreli susturma uygular (örn. `10m`, `1h`, `1d`). |
| `/tam-yasakla` | Üyeleri Yasakla | Kullanıcıyı yasaklar ve son 7 günlük mesajlarını temizler. |
| `/oto-mute` | Kanalları Yönet | Bir kanal için oto-mute sistemini açar/kapatır. |
| `/mesaj-gonder` | Mesajları Yönet | Bot aracılığıyla belirtilen kanala mesaj gönderir. |
| `/log-ayarla` | Yönetici | Moderasyon loglarının gönderileceği kanalı ayarlar. |

> Komutlar Discord'un `setDefaultMemberPermissions` özelliği ile sunucu tarafında yetki bazlı olarak kısıtlanır.

---

## 🚀 Kurulum

```bash
# 1) Depoyu klonlayın
git clone https://github.com/EmirCobanOfficial/vmoderasyon-bot.git
cd vmoderasyon-bot

# 2) Bağımlılıkları yükleyin
npm install

# 3) .env dosyasını oluşturun (aşağıdaki tabloya bakın)

# 4) Botu başlatın
node index.js
```

---

## ⚙️ Yapılandırma (.env)

Proje kök dizininde bir `.env` dosyası oluşturun:

```env
BOT_TOKEN=sizin_bot_tokeniniz
CLIENT_ID=sizin_client_id_niz
CLIENT_SECRET=sizin_client_secret_anahtariniz
REDIRECT_URI=http://localhost:3000/callback
ADMIN_ID=sizin_discord_id_niz

# Web paneli oturum güvenliği
SESSION_SECRET=uzun_rastgele_bir_deger
# COOKIE_SECURE=true      # yalnızca HTTPS üzerinden yayınlıyorsanız
# PORT=3000               # web paneli portu (varsayılan 3000)
```

| Değişken | Zorunlu | Açıklama |
|---|:---:|---|
| `BOT_TOKEN` | ✅ | Discord bot token'ı. |
| `CLIENT_ID` | ✅ | Uygulama (application) client ID. |
| `CLIENT_SECRET` | ✅ | OAuth2 client secret (web paneli girişi için). |
| `REDIRECT_URI` | ✅ | OAuth2 geri dönüş adresi (örn. `http://localhost:3000/callback`). |
| `ADMIN_ID` | ✅ | Panele erişebilecek **tek** kişinin Discord kullanıcı ID'si. |
| `SESSION_SECRET` | ✅ | Oturum çerezlerini imzalayan gizli anahtar. Rastgele üretin (aşağıya bakın). |
| `COOKIE_SECURE` | ➖ | HTTPS kullanıyorsanız `true` yapın (çerez yalnızca güvenli bağlantıda gönderilir). |
| `PORT` | ➖ | Web panelinin çalışacağı port (varsayılan `3000`). |

Güçlü bir `SESSION_SECRET` üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Not:** `SESSION_SECRET` ayarlanmazsa bot her başlatmada rastgele bir anahtar üretir ve mevcut oturumlar geçersiz olur (uyarı loglanır).

---

## 🖥️ Web Paneli

- **Giriş:** Discord OAuth2 (`identify`, `guilds`).
- **Erişim:** Yalnızca `.env` içindeki `ADMIN_ID` sahibi giriş yapabilir.
- **Yönetim:** Oto-mute kanalları, uyarı kayıtları ve sunucu istatistikleri.
- Varsayılan adres: `http://localhost:3000`

---

## 🛡️ Güvenlik

Bu proje güvenlik açısından sıkılaştırılmıştır:

- **OAuth2 `state` doğrulaması** — giriş CSRF'ine ve yetkilendirme kodu enjeksiyonuna karşı.
- **Oturum sertleştirmesi** — `httpOnly` + `sameSite=lax` çerezler, gizli anahtar `.env`'den okunur (kaynak koda gömülü sabit sır yoktur), girişte oturum yenileme (session fixation koruması).
- **Parametreli SQL sorguları** (SQL enjeksiyonuna karşı) ve **otomatik kaçışlı EJS çıktısı** (XSS'e karşı).
- **Bağımlılık denetimi** — `npm audit` **0 açık** rapor eder.

Bir güvenlik açığı bulursanız lütfen herkese açık bir issue açmak yerine doğrudan iletişime geçin.

---

## 🤝 Katkıda Bulunma

Katkılar memnuniyetle karşılanır!

1. Bu depoyu **fork**'layın.
2. Yeni bir dal oluşturun: `git checkout -b ozellik/harika-ozellik`
3. Değişikliklerinizi işleyin: `git commit -m "feat: harika özellik eklendi"`
4. Dalınızı gönderin: `git push origin ozellik/harika-ozellik`
5. Bir **Pull Request** açın.

---

## 📜 Lisans

Bu proje **[MIT Lisansı](LICENSE)** ile lisanslanmıştır. Dilediğiniz gibi kullanabilir, değiştirebilir ve geliştirebilirsiniz.

---

## 🏷️ Etiketler (Topics)

Depo görünürlüğünü artırmak için GitHub deposu ayarlarından şu konu (topic) etiketlerini ekleyebilirsiniz:

`discord` · `discord-bot` · `discordjs` · `moderation` · `moderation-bot` · `nodejs` · `express` · `sqlite` · `oauth2` · `web-dashboard` · `slash-commands`

---

<div align="center">

*Emir tarafından ❤️ ile geliştirildi.*

</div>
