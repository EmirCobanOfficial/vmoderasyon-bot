const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const app = express();
const db = require('../database');
const port = process.env.PORT || 3000;

// İleride arayüz eklemek isterseniz EJS veya Pug kullanabilirsiniz
app.set('view engine', 'ejs');

// Oturum imzalama anahtarı .env'den okunur. Ayarlanmamışsa her süreç için
// rastgele bir anahtar üretilir; kaynak koduna gömülü sabit bir sır ASLA kullanılmaz.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) {
    console.warn('[WEB] UYARI: SESSION_SECRET .env dosyasında ayarlı değil; geçici rastgele bir anahtar üretildi. Yeniden başlatınca oturumlar geçersiz olur. Üretim için .env dosyasına SESSION_SECRET ekleyin.');
}

module.exports = (client) => {
    // Reverse proxy (Nginx/Cloudflare) arkasında secure cookie'nin doğru çalışması için
    app.set('trust proxy', 1);

    // Form (POST) verilerini okuyabilmek için gerekli middleware
    app.use(express.urlencoded({ extended: true }));

    // Oturum (session) ayarları — sabit sır kaldırıldı, cookie sertleştirildi.
    app.use(session({
        secret: SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,                               // JS erişemez (XSS'te cookie sızmaz)
            sameSite: 'lax',                              // CSRF azaltma; OAuth redirect'i ile uyumlu
            secure: process.env.COOKIE_SECURE === 'true', // HTTPS kullanıyorsanız .env'de true yapın
            maxAge: 7 * 24 * 60 * 60 * 1000               // 7 gün
        }
    }));

    app.get('/', (req, res) => {
        // Artık res.send yerine views klasöründeki index.ejs dosyasını render ediyoruz
        res.render('index', {
            user: req.session.user || null,
            userGuilds: Array.isArray(req.session.userGuilds) ? req.session.userGuilds.filter(guild => client.guilds.cache.has(guild.id)) : [],
            botStats: {
                guilds: client.guilds.cache.size,
                ping: client.ws.ping
            },
            clientId: process.env.CLIENT_ID
        });
    });

    app.get('/server/:id', (req, res) => {
        if (!req.session.user) return res.redirect('/');

        const guildId = req.params.id;
        const guild = client.guilds.cache.get(guildId);

        if (!guild) return res.send('Bot bu sunucuda bulunmuyor. <a href="/">Geri dön</a>');

        const userGuild = (Array.isArray(req.session.userGuilds) ? req.session.userGuilds : []).find(g => g.id === guildId);
        if (!userGuild) return res.send('Bu sunucuya erişim yetkiniz yok. <a href="/">Geri dön</a>');

        const automuteSettings = db.prepare('SELECT * FROM automute WHERE guildId = ?').all(guildId);
        const serverSettings = db.prepare('SELECT * FROM settings WHERE guildId = ?').get(guildId);
        
        const searchUserId = req.query.userId;
        let warnings;
        
        if (searchUserId) {
            warnings = db.prepare('SELECT * FROM warnings WHERE guildId = ? AND userId = ? ORDER BY timestamp DESC LIMIT 50').all(guildId, searchUserId);
        } else {
            // Arama yoksa en son 20 uyarıyı çek
            warnings = db.prepare('SELECT * FROM warnings WHERE guildId = ? ORDER BY timestamp DESC LIMIT 20').all(guildId);
        }

        // Seçim menüsünde (dropdown) göstermek için sadece Metin Kanallarını (type 0) alıyoruz
        const textChannels = guild.channels.cache.filter(c => c.type === 0);

        res.render('server', {
            user: req.session.user,
            guild: guild,
            automute: automuteSettings,
            settings: serverSettings,
            warnings: warnings,
            searchUserId: searchUserId,
            textChannels: textChannels
        });
    });

    // Oto-Mute kanallarını Ekleme/Silme işlemleri (POST route)
    app.post('/server/:id/automute', (req, res) => {
        if (!req.session.user) return res.redirect('/');
        
        const guildId = req.params.id;
        const channelId = req.body.channelId;
        const action = req.body.action; // "add" veya "remove"

        const userGuild = Array.isArray(req.session.userGuilds) ? req.session.userGuilds.find(g => g.id === guildId) : null;
        if (!userGuild) return res.redirect('/');

        if (action === 'add' && channelId) {
            try { db.prepare('INSERT INTO automute (guildId, channelId) VALUES (?, ?)').run(guildId, channelId); } catch (e) {} // Zaten varsa yoksay
        } else if (action === 'remove' && channelId) {
            db.prepare('DELETE FROM automute WHERE guildId = ? AND channelId = ?').run(guildId, channelId);
        }

        res.redirect(`/server/${guildId}`);
    });

    // Uyarı Silme İşlemi (POST route)
    app.post('/server/:id/warnings/delete', (req, res) => {
        if (!req.session.user) return res.redirect('/');
        
        const guildId = req.params.id;
        const warningId = req.body.warningId;

        const userGuild = Array.isArray(req.session.userGuilds) ? req.session.userGuilds.find(g => g.id === guildId) : null;
        if (!userGuild) return res.redirect('/');

        if (warningId) {
            db.prepare('DELETE FROM warnings WHERE id = ? AND guildId = ?').run(warningId, guildId);
        }

        res.redirect(`/server/${guildId}`);
    });

    app.get('/login', (req, res) => {
        const redirectUri = encodeURIComponent(process.env.REDIRECT_URI);
        const clientId = process.env.CLIENT_ID;
        // CSRF / kod enjeksiyonu koruması: rastgele state üret, oturumda sakla
        const state = crypto.randomBytes(16).toString('hex');
        req.session.oauthState = state;
        const oauthUrl = `https://discord.com/api/v10/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=identify%20guilds&prompt=consent&state=${state}`;
        res.redirect(oauthUrl);
    });

    app.get('/callback', async (req, res) => {
        const code = req.query.code;
        if (!code) return res.redirect('/');

        // OAuth state doğrulaması (CSRF / yetkilendirme kodu enjeksiyonu koruması)
        const expectedState = req.session.oauthState;
        delete req.session.oauthState;
        if (!expectedState || req.query.state !== expectedState) {
            return res.status(403).send('Geçersiz veya süresi dolmuş giriş isteği (state uyuşmuyor). <a href="/">Geri dön</a>');
        }

        try {
            const params = new URLSearchParams({
                client_id: process.env.CLIENT_ID,
                client_secret: process.env.CLIENT_SECRET,
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: process.env.REDIRECT_URI
            });

            const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
                method: 'POST',
                body: params.toString(),
                headers: { 
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'application/json'
                }
            });

            const tokenText = await tokenResponse.text();
            let tokenData;
            try {
                tokenData = JSON.parse(tokenText);
            } catch (err) {
                console.error('API HTML Döndürdü (Detay):', tokenText.substring(0, 500));
                return res.send('Discord API JSON yerine HTML döndürdü. Terminali kontrol edin. <a href="/">Geri dön</a>');
            }

            if (!tokenData.access_token) {
                console.error('Token Alınamadı:', tokenData);
                return res.send('Giriş başarısız (Token alınamadı). <a href="/">Geri dön</a>');
            }

            // Cloudflare engelini aşmak için Tarayıcı (Browser) Kimliği kullanıyoruz
            const apiHeaders = {
                'Authorization': `Bearer ${tokenData.access_token}`,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json'
            };

            const userResponse = await fetch('https://discord.com/api/v10/users/@me', {
                headers: apiHeaders
            });
            const userText = await userResponse.text();
            let userData;
            try {
                userData = JSON.parse(userText);
            } catch (err) {
                console.error('Kullanıcı API HTML Döndürdü:', userText.substring(0, 200));
                return res.send('Kullanıcı bilgileri alınamadı (Discord erişim engeli olabilir). <a href="/">Geri dön</a>');
            }

            // Kullanıcının bulunduğu sunucuları çekiyoruz
            const guildsResponse = await fetch('https://discord.com/api/v10/users/@me/guilds', {
                headers: apiHeaders
            });
            const guildsText = await guildsResponse.text();
            let userGuilds;
            try {
                userGuilds = JSON.parse(guildsText);
                if (!Array.isArray(userGuilds)) {
                    console.error('Discord API Sunucu Listesi Hatası (Yetki eksik olabilir):', userGuilds);
                    userGuilds = [];
                }
            } catch (err) {
                console.error('Sunucu API HTML Döndürdü:', guildsText.substring(0, 200));
                return res.send('Sunucu bilgileri alınamadı (Discord erişim engeli olabilir). <a href="/">Geri dön</a>');
            }

            // Sadece .env dosyasında belirttiğiniz ADMIN_ID girebilir
            if (userData.id !== process.env.ADMIN_ID) {
                return res.send('Bu panele sadece bot sahibi erişebilir. <a href="/">Geri dön</a>');
            }

            // Oturum sabitleme (session fixation) saldırılarına karşı: girişte oturumu yenile
            await new Promise((resolve, reject) =>
                req.session.regenerate(err => (err ? reject(err) : resolve()))
            );
            req.session.user = userData;
            req.session.userGuilds = userGuilds;
            await new Promise((resolve, reject) =>
                req.session.save(err => (err ? reject(err) : resolve()))
            );
            res.redirect('/');
        } catch (error) {
            console.error('OAuth2 Hatası:', error);
            res.send('Bir hata oluştu. <a href="/">Geri dön</a>');
        }
    });

    app.get('/logout', (req, res) => {
        req.session.destroy();
        res.redirect('/');
    });

    // İleride web webhook'ları veya api uç noktaları eklemek için:
    app.get('/api/stats', (req, res) => {
        res.json({
            guilds: client.guilds.cache.size,
            users: client.users.cache.size,
            ping: client.ws.ping
        });
    });

    app.listen(port, () => {
        console.log(`[WEB] Web panel http://localhost:${port} adresinde çalışıyor.`);
    });
};
