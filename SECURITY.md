# Güvenlik Politikası

V-Moderasyon Bot projesinin güvenliğini ciddiye alıyoruz. Bu belge, güvenlik
açıklarının nasıl bildirileceğini ve nasıl ele alındığını açıklar.

## Desteklenen Sürümler

Güvenlik güncellemeleri yalnızca en güncel sürüm serisi için sağlanır.

| Sürüm | Destekleniyor mu? |
| ----- | ----------------- |
| 1.0.x | ✅ Evet           |
| < 1.0 | ❌ Hayır          |

## Bir Güvenlik Açığını Bildirme

Lütfen güvenlik açıklarını **herkese açık GitHub issue'ları üzerinden
BİLDİRMEYİN.** Açığın sorumlu bir şekilde ve gizli olarak ele alınabilmesi için
aşağıdaki kanalları kullanın:

1. **GitHub Özel Güvenlik Danışmanlığı (tercih edilen):**
   Reponun [Security → Report a vulnerability](https://github.com/EmirCobanOfficial/vmoderasyon-bot/security/advisories/new)
   sayfasından özel bir danışmanlık (private advisory) oluşturun. Böylece rapor
   yalnızca proje bakımcılarına iletilir.
2. **E-posta:** Yukarıdaki yöntem kullanılamıyorsa, ayrıntıları
   **emircobanoffical@gmail.com** adresine gönderebilirsiniz.

### Raporunuzda lütfen şunları belirtin

- Açığın türü ve etkilenen bileşen (örn. web paneli, slash komutu, oturum
  yönetimi).
- Açığı yeniden üretmek için adım adım talimatlar veya bir kavram kanıtı (PoC).
- Olası etki ve saldırgan senaryosu.
- Varsa önerilen düzeltme veya azaltma yöntemi.

## Yanıt Süreci

- **Onay:** Raporunuzu aldıktan sonra makul bir süre içinde (hedef: 72 saat)
  ulaşıldığını onaylamaya çalışırız.
- **Değerlendirme:** Açığı doğrular, etkisini ve önem derecesini belirleriz.
- **Düzeltme:** Doğrulanan açıklar için bir düzeltme hazırlar ve yayınlarız.
- **Açıklama:** Düzeltme yayınlandıktan sonra, katkınızı (isterseniz) belirterek
  açığı kamuya açıklarız. Kullanıcıları korumak için sorumlu (koordineli)
  açıklama ilkesini benimseriz.

Lütfen düzeltme yayınlanana kadar açığı kamuya açıklamaktan kaçının.

## Kapsam

Bu politika şu bileşenleri kapsar:

- Discord botunun kaynak kodu ve slash komutları.
- Discord OAuth2 tabanlı web yönetim paneli ve oturum yönetimi.
- Yerel SQLite veritabanı erişim katmanı.

**Kapsam dışı:** Üçüncü taraf bağımlılıklarındaki açıklar için doğrudan ilgili
projeye (örn. `discord.js`, `express`) rapor verilmelidir; ancak bu projeyi
etkilediğini düşünüyorsanız bize de bildirebilirsiniz.

## Dağıtım Yapanlar İçin Güvenlik Notları

Bu botu kendi sunucunuzda çalıştırıyorsanız:

- **Gizli bilgileri koruyun:** `BOT_TOKEN`, `CLIENT_SECRET` ve
  `SESSION_SECRET` gibi değerleri `.env` dosyasında tutun. Bu dosya `.gitignore`
  ile sürüm kontrolünün dışında bırakılmıştır; **asla depoya eklemeyin.**
- **Panel erişimini sınırlayın:** Web paneline yalnızca `ADMIN_ID` sahibinin
  erişebildiğinden emin olun.
- **Bağımlılıkları güncel tutun:** Düzenli olarak `npm audit` çalıştırın ve
  yayınlanan güvenlik yamalarını uygulayın.
- **HTTPS kullanın:** Paneli internete açıyorsanız, oturum çerezlerinin güvenliği
  için ters proxy (örn. Nginx/Caddy) arkasında HTTPS ile sunun.

## Teşekkür

Güvenliği sorumlu bir şekilde bildiren araştırmacılara teşekkür ederiz.
Katkılarınız, projeyi tüm kullanıcılar için daha güvenli hâle getirir.
