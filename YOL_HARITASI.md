# Helal Pusula — Sıfırdan Mağazaya Yol Haritası

> "Helal Pusula" geçici bir çalışma adıdır; mağazaya çıkmadan önce birlikte kalıcı bir isim seçeceğiz.

Bu belge, hiç kod bilmeyen biri için uygulamanın **nerede olduğunu**, **sizin ne yapmanız gerektiğini** ve **sırada ne olduğunu** anlatır. Kodu ben (Claude) yazıyorum; sizin görevleriniz hesap açmak, test etmek, karar vermek ve pazarlamayı yürütmek.

---

## 1. Şu an elimizde ne var? (Aşama 1 — tamamlandı)

| Ekran | Ne yapıyor |
|---|---|
| **Vakitler** | Seçilen şehir için 6 vakit, sıradaki vakte geri sayım, Hicri tarih, kıble açısı, önceki/sonraki gün |
| **Zikirmatik** | 8 hazır zikir (Arapça + okunuş + anlam), kendi zikrinizi ekleme, titreşim, namaz sonrası tesbihat modu, günlük ve toplam sayaç |
| **Helal** | E-kodu sorgulama (ön sürüm, 23 katkı maddesi). Barkod tarama sonraki aşamada. |
| **Ayarlar** | 13 hesaplama yöntemi (Diyanet, MWL, ISNA, Ümmü'l-Kurâ, Moonsighting, JAKIM...), ikindi (asr-ı evvel / asr-ı sânî), yüksek enlem kuralı |
| **Konum** | GPS ile otomatik veya 60+ şehir listesinden seçim |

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
- [ ] Kalıcı uygulama adı (mağazada başka bir uygulamada kullanılmamış olmalı)
- [ ] Logo ve renkler (hazırlatmak için yaklaşık 50-300 $ ya da birlikte tasarlarız)
- [ ] İlk hedef ülke ve dil (öneri: **Almanya + Türkçe/Almanca**)
- [ ] Helal hükümlerini onaylayacak **1-2 ilahiyatçı danışman**
- [ ] Gizlilik politikası için bir web sayfası (ben hazırlarım, siz yayınlarsınız)

---

## 3. Yol haritası

| Aşama | İçerik | Tahmini süre |
|---|---|---|
| ✅ **1. Temel** | Vakitler, zikirmatik, ayarlar, E-kodu ön sürümü | Tamamlandı |
| **2. Bildirimler ve kıble** | Ezan / vakit bildirimleri, pusulalı kıble göstergesi, ana ekran widget'ı | 2-3 hafta |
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
```

Komutlar (`app` klasöründe):
- `npm install`: gerekli paketleri kurar
- `npx expo start`: geliştirme sunucusunu açar (telefonda Expo Go ile QR okutulur)
- `npx tsc --noEmit`: kod kontrolü
- `npx expo export --platform web`: web sürümünü üretir
