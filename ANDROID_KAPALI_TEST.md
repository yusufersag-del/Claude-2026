# Halalyst — Android Kapalı Test Rehberi

Google, yeni şahıs hesaplarında uygulamanın herkese açılmasından önce **en az 12 kişinin, 14 gün boyunca kesintisiz** kapalı teste katılmasını istiyor.
Bu belge Play Console'da sırayla yapacaklarınızı ve formlara vereceğiniz cevapları içerir.

> Şifre, kart bilgisi veya test kullanıcılarının e-posta adreslerini sohbete yazmanıza gerek yok. Hepsi doğrudan Play Console'a girilir.

---

## Hazır olanlar (benden)
| | Durum |
|---|---|
| Android uygulama paketi (.aab) | Hazır (sürüm 1.0.0, versionCode 3): https://expo.dev/artifacts/eas/CrDP7L4VdLxm4W-y6yzoBvfgtDqnAUqsAn8VrO9EP5Y.aab — bağlantı yaklaşık 30 gün geçerli; süresi dolarsa Expo hesabından tekrar indirilir |
| Paket adı | `com.halalyst.app` (sonradan **değiştirilemez**) |
| İmza anahtarı | Expo sunucusunda güvenle saklanıyor |
| Gizlilik politikası | https://gethalalyst.com/privacy.html |
| Mağaza metinleri (DE/TR/EN) | `MAGAZA_METINLERI.md` |
| Simge, öne çıkan görsel | `magaza/` klasörü |
| Ekran görüntüleri (DE/TR/EN, yeni tasarım) | `magaza/ekran-goruntuleri/google/de`, `/tr`, `/en` |

---

## Adım 1 — Google Play geliştirici hesabı (sizden · 25 $ tek sefer)
Henüz açmadıysanız: halalyst.app@gmail.com ile **play.google.com/console** → **Kişisel hesap** → 25 $ ödeme → kimlik doğrulama.
Onay birkaç gün sürebilir. Google ayrıca bir Android telefona erişiminizi doğrulayabilir (bir yakınınızın telefonu da olur).

## Adım 2 — Uygulamayı oluşturun
**Tüm uygulamalar → Uygulama oluştur**
- Uygulama adı: **Halalyst**
- Varsayılan dil: **Deutsch (Deutschland) – de-DE** (ilk pazar Almanya)
- Uygulama mı oyun mu: **Uygulama**
- Ücretsiz mi ücretli mi: **Ücretsiz** (Premium sonradan uygulama içi satın almayla eklenebilir; ücretsiz uygulama sonradan ücretliye çevrilemez, sorun değil)
- Beyanları işaretleyin → **Uygulama oluştur**

## Adım 3 — "Uygulamanızı ayarlayın" formları (Kontrol paneli)
Aşağıdaki cevapları kullanın.

### Gizlilik politikası
`https://gethalalyst.com/privacy.html`

### Uygulama erişimi
**Tüm işlevler özel erişim gerektirmeden kullanılabilir** (giriş/hesap yok).

### Reklamlar
**Hayır, uygulamamda reklam yok.**

### İçerik derecelendirmesi (IARC anketi)
- E-posta: halalyst.app@gmail.com
- Kategori: **Referans, Haberler veya Eğitim** (uymazsa "Diğer / Yardımcı Program")
- Şiddet, cinsellik, küfür, kumar, uyuşturucu: hepsine **Hayır**
- Kullanıcılar birbirleriyle etkileşime giriyor veya içerik paylaşıyor mu? **Evet** — kullanıcılar bir ürünün içindekiler bilgisini paylaşabiliyor (sadece ürün bilgisi; mesajlaşma yok)
- Konum paylaşılıyor mu? **Hayır** (konum cihazda kalıyor)
- Dijital ürün satın alma: şimdilik **Hayır** (Premium eklenince güncellenir)
- Alkol: Uygulama alkolü **tanıtmıyor**; sadece içindekilerde alkol olup olmadığını bildiriyor → alkol sorusuna **Hayır** (yalnızca bilgilendirme)

Beklenen sonuç: **Herkes / PEGI 3**.

### Hedef kitle ve içerik
- Hedef yaş grubu: **18 ve üzeri** (çocuklara yönelik kurallardan muaf olmak için; uygulamayı herkes indirebilir)
- Uygulama çocukların ilgisini çekebilir mi? **Hayır**

### Haber uygulaması: **Hayır**
### COVID-19 takip: **Hayır**
### Devlet uygulaması: **Hayır**
### Finans özellikleri: **Yok**
### Sağlık uygulaması: **Hayır** (beslenme/sağlık uygulaması değil)

### Veri güvenliği (Data safety)
**Uygulamanız kullanıcı verisi topluyor veya paylaşıyor mu?** → **Evet**
**Aktarılan tüm veriler şifreleniyor mu?** → **Evet** (HTTPS)
**Kullanıcılar verilerinin silinmesini isteyebilir mi?** → **Evet** — halalyst.app@gmail.com
(Hesap oluşturma: **Uygulamada hesap yok**)

Toplanan veri türleri:

| Veri türü (Google'daki adı) | Toplanıyor | Paylaşılıyor | Geçici işleniyor | Zorunlu mu | Amaç |
|---|---|---|---|---|---|
| **Fotoğraflar ve videolar → Fotoğraflar** | Evet | Hayır | **Evet** (okunup silinir) | İsteğe bağlı | Uygulama işlevselliği |
| **Uygulama etkinliği → Kullanıcı tarafından oluşturulan diğer içerikler** (ürün adı, içindekiler metni, sembol işaretleri) | Evet | Hayır | Hayır | İsteğe bağlı | Uygulama işlevselliği |
| **Cihaz veya diğer kimlikler** (rastgele uygulama kimliği) | Evet | Hayır | Hayır | İsteğe bağlı | Uygulama işlevselliği, dolandırıcılık önleme |

**Toplanmayanlar:** Konum (namaz vakti hesabı cihazda yapılır), kişisel bilgiler, e-posta, finans, sağlık, kişiler, mesajlar, uygulama kullanım istatistikleri.

> "Paylaşma" Google'da üçüncü bir şirkete veri vermek demektir. Ürün bilgisinin başka kullanıcılara gösterilmesi bu anlamda paylaşım sayılmaz. Bulut hizmeti sağlayıcıları (Cloudflare, Expo) da "hizmet sağlayıcı" olduğu için paylaşım sayılmaz.

### Uygulama kategorisi ve iletişim
- Kategori: **Yemek ve İçecek**
- E-posta: halalyst.app@gmail.com
- Web sitesi: https://gethalalyst.com

### Mağaza girişi (Ana mağaza girişi)
`MAGAZA_METINLERI.md` içindeki **Almanca** metinleri kopyalayın:
- Uygulama adı (30), kısa açıklama (80), tam açıklama (4000)
- Uygulama simgesi 512×512: `magaza/ikon-512.png`
- Öne çıkan görsel 1024×500: `magaza/ekran-goruntuleri/google/de/one-cikan-gorsel.png`
- Telefon ekran görüntüleri: `magaza/ekran-goruntuleri/google/de` (Türkçe için `/tr`, İngilizce için `/en`)
- Öne çıkan görsel her dilde aynı klasörde: `one-cikan-gorsel.png`

Ardından **Çeviri ekle** → Türkçe ve İngilizce için aynı alanları doldurun.

## Adım 4 — Kapalı test kanalını açın
**Test edin ve yayınlayın → Test → Kapalı test → Kanal oluştur** (veya hazır "Alpha" kanalını kullanın)

1. **Test kullanıcıları** sekmesi → **E-posta listesi oluştur** → adı: "Halalyst Testçiler" → testçilerin Gmail adreslerini ekleyin (virgülle).
   - Önerim: **15-20 kişi**. 12'nin altına düşerse 14 günlük süre yeniden başlar.
   - **Geri bildirim URL'si / e-posta**: halalyst.app@gmail.com
2. **Ülkeler/bölgeler**: Almanya, Türkiye, Kanada, Avusturya, İsviçre, ABD (testçilerin bulunduğu her ülke ekli olmalı).
3. **Yeni sürüm oluştur**:
   - Play Uygulama İmzalama sorulursa → **Google tarafından yönetilen anahtar** (önerilen) → devam.
   - Benim vereceğim **.aab** dosyasını yükleyin.
   - Sürüm adı otomatik gelir (1.0.0). Sürüm notu:
     - de-DE: `Erste Testversion. Feedback gerne an halalyst.app@gmail.com`
     - tr-TR: `İlk test sürümü. Görüşlerinizi halalyst.app@gmail.com adresine yazın.`
     - en-US: `First test version. Please send feedback to halalyst.app@gmail.com`
4. **Sürümü incelemeye gönder.** Google'ın ilk incelemesi genelde 1-7 gün sürer.

## Adım 5 — Testçileri davet edin
İnceleme bitince **Test kullanıcıları** sekmesinde bir **"Web'den katılın"** bağlantısı çıkar. Bu bağlantıyı testçilere gönderin.

Testçinin yapacakları:
1. Listeye eklediğiniz Gmail hesabıyla telefonda oturum açmış olmak.
2. Bağlantıyı açıp **Test kullanıcısı ol**'a basmak.
3. Aynı sayfadaki Google Play bağlantısından uygulamayı **yüklemek**.
4. 14 gün boyunca yüklü tutmak ve ara sıra açmak (günde bir namaz vaktine bakmak yeterli).

### Hazır davet mesajı (WhatsApp)
> Selamün aleyküm! Hazırladığım **Halalyst** uygulamasını (namaz vakitleri, kıble, zikirmatik ve helal gıda kontrolü) Google Play'de yayınlamadan önce test ediyorum. Google, en az 12 kişinin 14 gün test etmesini istiyor. Yardımcı olursan çok sevinirim 🙏
> 1) Bu bağlantıyı telefonundan aç: [BAĞLANTI]
> 2) "Test kullanıcısı ol"a bas, sonra Google Play'den yükle.
> 3) 14 gün silme, ara sıra aç. Hata veya önerin olursa bana yaz.
> Gmail adresini daha önce listeye ekledim; farklı bir Gmail kullanıyorsan bana söyle.

## Adım 6 — 14 gün sonra: üretime erişim başvurusu
Kontrol panelinde **"Üretim erişimi için başvur"** aktifleşir. Google birkaç soru sorar:
- Testçileri nasıl buldunuz? → Aile, arkadaşlar ve cami cemaati
- Testçiler uygulamayı nasıl kullandı? → Namaz vakitleri, kıble, zikirmatik, barkod ve içindekiler fotoğrafıyla helal kontrolü
- Geri bildirimlere göre ne değiştirdiniz? → (Test sırasında yaptığımız düzeltmeleri birlikte yazacağız)
- Uygulama üretime hazır mı, neden? → birlikte yazarız

Onaydan sonra uygulama herkese açık yayınlanabilir.

---

## Test sırasında güncellemeler
- Küçük düzeltmeleri **EAS Update** ile göndereceğim. Testçilerin telefonuna kendiliğinden gelir, Google incelemesi gerekmez.
- Yeni izin veya yerel kütüphane gerektiren değişikliklerde yeni bir .aab yüklemek gerekir. Bunu ayrıca söyleyeceğim.
