// Katkı maddeleri (E-kodları) için ön sürüm veritabanı.
// ÖNEMLİ: Bu liste bilgilendirme amaçlıdır; yayından önce ilahiyat danışma kurulunun onayından geçmelidir.
export type Status = 'helal' | 'supheli' | 'haram';

export type ECode = {
  code: string;
  name: string;
  status: Status;
  source: string; // kaynağı (bitkisel/hayvansal/sentetik...)
  why: string; // kısa gerekçe
};

export const ECODES: ECode[] = [
  { code: 'E100', name: 'Kurkumin', status: 'helal', source: 'Bitkisel (zerdeçal)', why: 'Bitkisel kaynaklı renklendirici.' },
  { code: 'E120', name: 'Karmin (Koşnil)', status: 'haram', source: 'Hayvansal (böcek)', why: 'Koşnil böceğinden elde edilir. Çoğunluk görüşüne göre kullanılmaz; Mâlikî mezhebinde farklı görüş vardır.' },
  { code: 'E153', name: 'Bitkisel karbon', status: 'helal', source: 'Bitkisel', why: 'Bitki kömüründen elde edilir.' },
  { code: 'E160a', name: 'Beta-karoten', status: 'helal', source: 'Bitkisel / sentetik', why: 'Genellikle sorunsuzdur; nadiren jelatinli taşıyıcıyla kullanılabilir.' },
  { code: 'E200', name: 'Sorbik asit', status: 'helal', source: 'Sentetik', why: 'Sentetik koruyucu.' },
  { code: 'E270', name: 'Laktik asit', status: 'helal', source: 'Fermantasyon', why: 'Genellikle bitkisel şekerlerin fermantasyonuyla üretilir.' },
  { code: 'E300', name: 'Askorbik asit (C vitamini)', status: 'helal', source: 'Sentetik / bitkisel', why: 'Sorunsuz antioksidan.' },
  { code: 'E322', name: 'Lesitin', status: 'helal', source: 'Genelde soya / ayçiçeği', why: 'Çoğunlukla bitkisel; yumurta kaynaklı olması da sorun değildir.' },
  { code: 'E330', name: 'Sitrik asit', status: 'helal', source: 'Fermantasyon', why: 'Sorunsuz asitlik düzenleyici.' },
  { code: 'E422', name: 'Gliserol', status: 'supheli', source: 'Bitkisel veya hayvansal', why: 'Hayvansal yağdan da üretilebilir; kaynağı üreticiden teyit edilmelidir.' },
  { code: 'E441', name: 'Jelatin', status: 'haram', source: 'Hayvansal (çoğunlukla domuz)', why: 'Avrupa’da çoğunlukla domuz kaynaklıdır. Yalnızca helal sertifikalı sığır/balık jelatini kabul edilir.' },
  { code: 'E470a', name: 'Yağ asidi tuzları', status: 'supheli', source: 'Bitkisel veya hayvansal', why: 'Yağ asitlerinin kaynağı belirsiz olabilir.' },
  { code: 'E471', name: 'Mono- ve digliseritler', status: 'supheli', source: 'Bitkisel veya hayvansal', why: 'Ekmek, dondurma, margarinde çok yaygın. Hayvansal yağdan da üretilebilir; “bitkisel” ibaresi veya sertifika aranmalı.' },
  { code: 'E472e', name: 'DATEM', status: 'supheli', source: 'Bitkisel veya hayvansal', why: 'Yağ asidi esterleri; kaynağı teyit edilmeli.' },
  { code: 'E481', name: 'Sodyum stearoil laktilat', status: 'supheli', source: 'Bitkisel veya hayvansal', why: 'Stearik asidin kaynağı hayvansal olabilir.' },
  { code: 'E542', name: 'Kemik fosfatı', status: 'supheli', source: 'Hayvansal (kemik)', why: 'Hayvan kemiğinden elde edilir; hayvanın türü ve kesimi bilinmelidir.' },
  { code: 'E631', name: 'Disodyum inosinat', status: 'supheli', source: 'Et/balık veya fermantasyon', why: 'Et veya balıktan da üretilebilir; günümüzde çoğunlukla fermantasyonla elde edilir.' },
  { code: 'E635', name: 'Disodyum ribonükleotitler', status: 'supheli', source: 'Et/balık veya fermantasyon', why: 'E627 ve E631 karışımı; kaynağı teyit edilmeli.' },
  { code: 'E901', name: 'Balmumu', status: 'helal', source: 'Arı', why: 'Arı ürünüdür, helaldir.' },
  { code: 'E904', name: 'Şellak', status: 'supheli', source: 'Böcek salgısı', why: 'Lak böceğinin salgısıdır; âlimler arasında görüş ayrılığı vardır.' },
  { code: 'E920', name: 'L-sistein', status: 'supheli', source: 'Tüy, kıl veya fermantasyon', why: 'Kanatlı tüyü veya kıldan elde edilebilir; fermantasyon kaynaklı olanı sorunsuzdur.' },
  { code: 'E1105', name: 'Lizozim', status: 'helal', source: 'Yumurta', why: 'Yumurta akından elde edilir.' },
  { code: 'E1510', name: 'Etanol (alkol)', status: 'supheli', source: 'Fermantasyon', why: 'Aroma çözücüsü olarak eser miktarda bulunabilir; hükmü mezhebe ve miktara göre değişir.' },
];

export const STATUS_LABEL: Record<Status, string> = {
  helal: 'HELAL',
  supheli: 'ŞÜPHELİ',
  haram: 'HARAM',
};
