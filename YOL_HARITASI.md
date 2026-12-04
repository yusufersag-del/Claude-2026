# Halalyst — Sıfırdan Mağazaya Yol Haritası

> **Marka adı: Halalyst** ("helal" + "analist"). Avrupa, ABD, Kanada, İngiltere ve Türkiye mağazalarında bu isimde uygulama yok; TMview marka taramasında kayıt bulunamadı (Aralık 2026).
> Mağazada her dilde ayrı alt başlık: 🇹🇷 "Halalyst: Helal Pusula", 🇩🇪 "Halalyst: Halal-Kompass", 🇺🇸🇨🇦🇬🇧 "Halalyst: Halal Scanner", 🇫🇷 "Halalyst: Scanner Halal".
> Not: "Halal Compass" adı ABD/Kanada/İngiltere'de başka uygulamalarca kullanıldığı için marka olarak seçilmedi.

Bu belge, hiç kod bilmeyen biri için uygulamanın **nerede olduğunu**, **sizin ne yapmanız gerektiğini** ve **sırada ne olduğunu** anlatır. Kodu ben (Claude) yazıyorum; sizin görevleriniz hesap açmak, test etmek, karar vermek ve pazarlamayı yürütmek.

---

## 1. Şu an elimizde ne var? (Aşama 1 ve 2a tamamlandı)

| Ekran | Ne yapıyor |
|---|---|
| **Vakitler** | Seçilen şehir için 6 vakit, sıradaki vakte geri sayım, Hicri tarih, kıble açısı, önceki/sonraki gün |
| **Zikirmatik** | 8 hazır zikir (Arapça + okunuş + anlam), kendi zikrinizi ekleme, titreşim, namaz sonrası tesbihat modu, günlük ve toplam sayaç |
| **Helal** | Barkod tarama (kamera), barkod numarasıyla sorgu, içindekiler yazısını yapıştırıp analiz, son sorgulananlar, E-kodu rehberi. Ürün bilgisi Open Food Facts'ten gelir; karar telefonda verilir (🟢 helal / 🟡 şüpheli / 🔴 haram + "Neden?"). |
| **Kıble pusulası** | Telefonun pusulasıyla dönen kadran, Kâbe işareti, kıbleye dönünce titreşim, Kâbe'ye uzaklık |
| **Ayarlar** | 13 hesaplama yöntemi (Diyanet, MWL, ISNA, Ümmü'l-Kurâ, Moonsighting, JAKIM...), ikindi (asr-ı evvel / asr-ı sânî), yüksek enlem kuralı |
| **Konum** | GPS ile otomatik veya 100'e yakın şehirden seçim (Almanya'dan 44 şehir) |
| **Bildirimler** | Her vakit için bildirim, vakit başına aç/kapa, 10/15/30/45 dk önceden hatırlatma, deneme bildirimi |
| **Dil** | Türkçe ve Almanca. Telefon diline göre otomatik seçilir, Ayarlar'dan değiştirilebilir. |

Önemli özellikler:
- Vakitler **internet olmadan**, telefonun içinde hesaplanır.
- Konuma göre doğru yöntemi **kendisi önerir** (Türkiye ve Avrupa'da Diyanet, İngiltere'de Moonsighting, Fransa'da UOIF...).
- Kuzey Avrupa'da yazın imsak ve yatsı hesabında yaşanan sorun için yüksek enlem kuralları var.
- Kontrol: İstanbul vakitleri Diyanet takvimiyle 1-2 dakika farkla uyuşuyor.

Kod `app/` klasöründe. Teknoloji: **React Native + Expo**. Tek bir kod hem iPhone hem Android uygulaması üretir.

---

## 2. Sizin yapmanız gerekenler (sırasıyla)

### Adım 1 — Uygulamayı kendi telefonunuzda görmek (ücretsiz)
1. Telefonunuza **Expo Go** uygulamasını indirin (App Store / Google Play).
2. https://expo.dev adresinden ücretsiz bir **Expo hesabı** açın.
3. Bana "telefonda görmek istiyorum" deyin. İki yol var:
   - **Bilgisayar ile:** Bilgisayarınıza Node.js kurulur, `app` klasöründe `npx expo start` çalıştırılır ve ekrandaki QR kodu telefonla okutulur. Bunu adım adım birlikte yaparız.
   - **Bulut ile:** Expo hesabınıza bağlanıp bir test sürümü yayınlarım, siz sadece linke tıklarsınız.

### Adım 2 — Mağaza hesapları (mağazaya çıkmadan 2-4 hafta önce)
| Hesap | Ücret | Not |
|---|---|---|
| **Apple Developer Program** | 99 $/yıl | developer.apple.com. Şirket adına açarsanız **D-U-N-S numarası** gerekir (ücretsiz ama 1-2 hafta sürebilir). Şahıs adına açmak daha hızlı. |
| **Google Play Console** | 25 $ (tek sefer) | play.google.com/console. **Yeni şahıs hesaplarında yayından önce 12 test kullanıcısıyla 14 gün kapalı test zorunlu.** Bunu erken başlatmak lazım. |
| **Expo (EAS)** | Başlangıçta ücretsiz | Uygulamayı bulutta derleyip mağazalara gönderir. Mac bilgisayara gerek kalmaz. |

### Adım 3 — Karar vermeniz gerekenler
- [x] Kalıcı uygulama adı: **Halalyst**
- [ ] Logo ve renkler (hazırlatmak için yaklaşık 50-300 $ ya da birlikte tasarlarız)
- [x] İlk hedef ülke ve dil: **Almanya + Türkçe/Almanca**
- [ ] Helal hükümlerini onaylayacak **1-2 ilahiyatçı danışman**
- [ ] Gizlilik politikası için bir web sayfası (ben hazırlarım, siz yayınlarsınız)

---

## 3. Yol haritası

| Aşama | İçerik | Tahmini süre |
|---|---|---|
| ✅ **1. Temel** | Vakitler, zikirmatik, ayarlar, E-kodu ön sürümü | Tamamlandı |
| ✅ **2a. Bildirimler + Almanca** | Vakit bildirimleri, önceden hatırlatma, Türkçe/Almanca arayüz | Tamamlandı |
| **2b. Kıble ve widget** | Pusulalı kıble göstergesi, ana ekran widget'ı, ezan sesi seçenekleri | 2 hafta |
| **3. Helal çekirdeği** | Barkod tarama (Open Food Facts + kendi veritabanımız), 🟢🟡🔴 sonuç ekranı, "Neden?" açıklaması, mezhep ayarı | 4-6 hafta |
| **4. Akıllı analiz** | İçindekiler fotoğrafı → yazı tanıma (OCR) → otomatik analiz, kullanıcıların eksik ürün bildirmesi | 3-4 hafta |
| **5. Mağazaya çıkış (MVP)** | Simge, ekran görüntüleri, mağaza metinleri, gizlilik politikası, kapalı test, yayın | 2-3 hafta |
| **6. Premium** | Abonelik (RevenueCat), çevrimdışı ürün veritabanı, aile paylaşımı | 2-3 hafta |
| **7. Büyüme** | Helal restoran haritası, sertifika kurumlarıyla entegrasyon, saat uygulamaları, yeni diller | Sürekli |

**Gerçekçi hedef:** Birlikte düzenli çalışırsak **3-4 ay içinde** mağazalarda ilk sürüm.

---

## 4. Pazarlama planı (yayından önce başlar)

### Yayından 2 ay önce — "bekleme listesi"
- Basit bir tanıtım sayfası açılır ("Helal mi değil mi? 2 saniyede öğren") ve e-posta toplanır.
- Instagram ve TikTok hesabı açılır. Haftada 3 kısa video: *"Bu ürün helal mi?"* serisi (marketten ürün alıp E-kodlarını açıklamak). Bu tür içerikler çok paylaşılır.
- Almanya, Hollanda ve Belçika'daki **cami derneklerine** ve **Türk öğrenci gruplarına** ulaşılır.

### Yayın haftası
- Bekleme listesine e-posta gönderilir, ilk kullanıcılardan **mağaza yorumu** istenir (ilk 50 yorum çok önemli).
- 5-10 küçük ve orta ölçekli Müslüman içerik üreticisiyle iş birliği yapılır (ücret yerine ömür boyu Premium teklif edilebilir).
- **Mağaza optimizasyonu (ASO):** Başlıkta ve alt başlıkta "helal", "namaz vakitleri", "zikirmatik", "E-kodu" gibi aranan kelimeler kullanılır. Her dil için ayrı mağaza metni hazırlanır.

### Sürekli
- **Ramazan** en büyük fırsat: Bu dönemde indirmeler birkaç katına çıkabilir. Ramazan'dan 1 ay önce yayında olmak hedeflenmeli.
- Cuma günleri hatırlatma bildirimi ve paylaşılabilir "günün zikri" kartı.
- "Verini satmıyoruz, reklamsız" mesajı öne çıkarılır.
- Bir helal ürün eklendiğinde kullanıcıya teşekkür edilir; topluluk duygusu oluşturulur.

### Takip edilecek rakamlar
- Günlük aktif kullanıcı, 7. ve 30. günde geri gelen kullanıcı oranı
- Tarama sayısı, Premium'a geçiş oranı (hedef %2-4)
- Mağaza puanı (hedef 4.6 ve üzeri)

---

### Bildirimler hakkında bilinmesi gerekenler
- Bildirimler telefonun içinde planlanır; sunucu veya internet gerekmez.
- iPhone aynı anda en fazla 64 planlı bildirime izin verir. Bu yüzden önümüzdeki yaklaşık 6-8 günü planlıyoruz. **Uygulama her açıldığında liste otomatik uzar.** Kullanıcı uygulamayı uzun süre açmazsa son bildirim "uygulamayı bir kez açın" hatırlatması olur.
- Android'de bazı marka telefonlar (Xiaomi, Huawei, Samsung'un pil tasarrufu modu) bildirimleri birkaç dakika geciktirebilir. Ezan sesi ve tam zamanlı bildirim için ileride ayrı bir çözüm (sunucudan push bildirimi) değerlendirilebilir.
- Telefonda deneme: Ayarlar > Bildirimler > "Deneme bildirimi gönder".

## 5. Teknik notlar (meraklısına)

```
app/
  src/app/(tabs)/index.tsx    ← Vakitler ekranı
  src/app/(tabs)/zikir.tsx    ← Zikirmatik
  src/app/(tabs)/helal.tsx    ← Helal (E-kodu)
  src/app/(tabs)/ayarlar.tsx  ← Ayarlar
  src/app/konum.tsx           ← Konum seçimi
  src/lib/prayer.ts           ← Vakit hesapları (adhan kütüphanesi)
  src/lib/dhikr.tsx           ← Zikir verileri ve kayıt
  src/lib/ecodes.ts           ← E-kodu veritabanı
  src/lib/cities.ts           ← Şehir listesi
  src/lib/theme.ts            ← Renkler
  src/lib/strings.ts          ← Tüm Türkçe ve Almanca metinler
  src/lib/notifications.ts    ← Bildirim izni ve planlama
  src/lib/notificationPlan.ts ← Hangi bildirim ne zaman (hesap)
```

Komutlar (`app` klasöründe):
- `npm install`: gerekli paketleri kurar
- `npx expo start`: geliştirme sunucusunu açar (telefonda Expo Go ile QR okutulur)
- `npx tsc --noEmit`: kod kontrolü
- `npx expo export --platform web`: web sürümünü üretir
