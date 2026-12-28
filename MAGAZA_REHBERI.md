# Halalyst — Mağazaya Çıkış Rehberi (adım adım)

Bu belge, uygulamayı App Store ve Google Play'e çıkarmak için **sizin** yapacağınız işleri sırasıyla anlatır.
Her adımın sonunda bana haber verin; sonraki adımı birlikte yaparız. Kod, tasarım ve metinler bende.

> Şifrelerinizi, kodlarınızı veya kart bilgilerinizi **hiçbir zaman** sohbete yazmayın. Gerektiğinde size güvenli bir yol gösteririm.

---

## Adım 1 — Marka e-postası (bugün · 15 dk · ücretsiz)
1. gmail.com'da yeni hesap açın: örneğin **halalyst.app@gmail.com**.
2. Ayarlardan **iki adımlı doğrulamayı** açın (telefonunuza kod gelsin).
3. Bundan sonraki bütün hesapları (sosyal medya, Apple, Google, alan adı) bu adresle açın.

**Neden:** Uygulama büyüdüğünde işi başkasıyla paylaşmak veya şirkete devretmek kolay olur; kişisel e-postanız karışmaz.

## Adım 2 — Sosyal medya adları (bugün · 20 dk · ücretsiz)
Şimdilik sadece **adı ayırıyoruz**; paylaşım yapmanız gerekmiyor.
- Instagram: **@halalyst**
- TikTok: **@halalyst**
- YouTube: **@halalyst**

Doluysa sırasıyla **@halalyst.app** veya **@gethalalyst** deneyin; hepsinde aynı adı kullanmaya çalışın.
Profil resmi olarak `tasarim/` klasöründeki logoyu kullanın (size ayrıca gönderdim).

## Adım 3 — Alan adı / web adresi (bugün · 10 dk · yılda ~10-15 €)
Önerim: **gethalalyst.com**. `.com` her ülkede güven verir ve ikamet şartı yoktur.
(halalyst.com başkasına ait; `.eu` için AB'de ikamet gerekir; `.de` bazı firmalarda ek şart ister.)

1. Namecheap, IONOS veya Porkbun gibi bir firmaya girin, **gethalalyst.com** yazın.
2. Satın alırken **"WHOIS Privacy / gizlilik koruması"** açık olsun (genelde ücretsiz).
3. Otomatik yenilemeyi açın.

**Neden:** Apple ve Google, yayından önce bir **gizlilik politikası adresi** ister. Sayfayı ben hazırlayıp bu adrese ücretsiz olarak yayınlayacağım.

## Adım 4 — Karar: şahıs mı, şirket mi?
Apple ve Google hesaplarını açmadan önce bu kararı vermeniz gerekiyor:

| | **Şahıs hesabı** | **Şirket hesabı** |
|---|---|---|
| Mağazada satıcı adı | Kendi adınız soyadınız | Şirketin adı (ör. "Halalyst UG") |
| Gerekenler | Kimlik, kredi kartı | Kurulmuş şirket + **D-U-N-S numarası** (ücretsiz, 1-2 hafta) + şirket web sitesi |
| Hız | 1-3 gün | 2-4 hafta |
| Google'ın 12 testçi / 14 gün kuralı | **Zorunlu** | Zorunlu değil |
| Sonradan değişiklik | Apple'da şirkete geçiş mümkün; Google'da uygulama yeni hesaba taşınabilir | — |

**Önerim:** Hızlı başlamak için **şahıs hesabı**. Gelir oluşunca şirket kurulur ve hesaplar taşınır.
Vergi konusunda yaşadığınız ülkedeki bir muhasebeciye kısaca danışmanız iyi olur (abonelik geliri vergiye tabidir).

## Adım 5 — Apple Developer Program (1-3 gün · 99 $/yıl)
1. iPhone'unuzda **Ayarlar → Apple Kimliği → Giriş ve Güvenlik**: **İki faktörlü kimlik doğrulama** açık olmalı.
   - İsterseniz marka e-postasıyla ayrı bir Apple Kimliği açabilirsiniz; ama o zaman iPhone'a o kimlikle giriş yapmanız gerekebilir. Basit yol: kendi Apple Kimliğiniz.
2. App Store'dan **Apple Developer** uygulamasını indirin → **Enroll Now / Şimdi Kaydol**.
3. Kimlik bilgilerinizi girin (pasaport veya kimlik kartı fotoğrafı isteyebilir), **99 $** ödeyin.
4. Onay e-postası 1-2 gün içinde gelir.
5. Onaydan sonra **App Store Connect → Agreements, Tax, and Banking**:
   - **Paid Apps** sözleşmesini kabul edin,
   - Banka hesabınızı (IBAN) ve vergi formunu doldurun (ABD dışında yaşayanlar için **W-8BEN** formu; birlikte doldururuz).
   - Bu olmadan Premium abonelik satılamaz.

## Adım 6 — Google Play Console (2-7 gün · tek sefer 25 $)
1. Marka e-postasıyla **play.google.com/console** adresine girin → **Kişisel hesap**.
2. **25 $** ödeyin, kimlik doğrulamasını yapın.
3. Google, gerçek bir **Android telefona** erişiminiz olduğunu da doğrulayabilir (Play Console uygulaması üzerinden). Sizde Android yoksa bir yakınınızın telefonuyla birkaç dakikada yapılabilir.
4. **Ödeme profili**: banka hesabınızı ekleyin (abonelik geliri için).

## Adım 7 — 12 Android test kullanıcısı (şimdiden başlayın)
Google, yeni şahıs hesaplarında yayından önce **en az 12 kişinin 14 gün boyunca** uygulamayı test etmesini istiyor.
- Android telefonu olan aile, arkadaş, cami cemaati, öğrenci grubu...
- Her birinin **Gmail adresini** toplayın (bir listede tutun; sohbete yazmanıza gerek yok, zamanı gelince nereye gireceğinizi göstereceğim).
- 14 gün boyunca uygulamayı ara sıra açmaları yeterli.
- **İpucu:** 15-20 kişi toplayın; bazıları unutur.

Bu 14 günlük bekleme, yapay zekâ ile fotoğraf analizini geliştirmek için ideal zaman.

---

## Benim yapacaklarım (siz yukarıdaki adımlarla ilerlerken)
- [x] Logo (Yön C2) → uygulama simgesi, Android simgesi, açılış ekranı
- [x] Gizlilik politikası (Türkçe, Almanca, İngilizce) ve web sayfası → https://gethalalyst.com/privacy.html (yayında)
- [x] Mağaza metinleri ve anahtar kelimeler (TR, DE, EN) → `MAGAZA_METINLERI.md`
- [ ] Mağaza ekran görüntüleri (her dilde)
- [x] Android sürümü (EAS Build) — ayrıntılar `ANDROID_KAPALI_TEST.md`
- [ ] iOS sürümü ve App Store gönderimi
- [ ] Premium abonelik altyapısı
- [ ] Yapay zekâ ile fotoğraf analizi (bekleme haftalarında)

## Toplam maliyet (ilk yıl)
| Kalem | Tutar |
|---|---|
| Apple Developer | 99 $/yıl |
| Google Play | 25 $ (tek sefer) |
| Alan adı | ~10-15 €/yıl |
| E-posta, sosyal medya, Expo, logo | 0 |
| **Toplam** | **~140 $** |
