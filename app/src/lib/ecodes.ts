// Katkı maddeleri (E-kodları) için ön sürüm veritabanı (Türkçe + Almanca).
// ÖNEMLİ: Bu liste bilgilendirme amaçlıdır; yayından önce ilahiyat danışma kurulunun onayından geçmelidir.
export type Status = 'helal' | 'supheli' | 'haram';

type Text = { name: string; source: string; why: string };
export type ECode = { code: string; status: Status; tr: Text; de: Text };

export const ECODES: ECode[] = [
  {
    code: 'E100', status: 'helal',
    tr: { name: 'Kurkumin', source: 'Bitkisel (zerdeçal)', why: 'Bitkisel kaynaklı renklendirici.' },
    de: { name: 'Kurkumin', source: 'Pflanzlich (Kurkuma)', why: 'Pflanzlicher Farbstoff.' },
  },
  {
    code: 'E120', status: 'haram',
    tr: { name: 'Karmin (Koşnil)', source: 'Hayvansal (böcek)', why: 'Koşnil böceğinden elde edilir. Çoğunluk görüşüne göre kullanılmaz; Mâlikî mezhebinde farklı görüş vardır.' },
    de: { name: 'Karmin (Cochenille)', source: 'Tierisch (Insekt)', why: 'Wird aus Cochenilleläusen gewonnen. Nach Mehrheitsmeinung nicht erlaubt; in der malikitischen Rechtsschule gibt es eine abweichende Ansicht.' },
  },
  {
    code: 'E153', status: 'helal',
    tr: { name: 'Bitkisel karbon', source: 'Bitkisel', why: 'Bitki kömüründen elde edilir.' },
    de: { name: 'Pflanzenkohle', source: 'Pflanzlich', why: 'Wird aus Pflanzenkohle gewonnen.' },
  },
  {
    code: 'E160a', status: 'helal',
    tr: { name: 'Beta-karoten', source: 'Bitkisel / sentetik', why: 'Genellikle sorunsuzdur; nadiren jelatinli taşıyıcıyla kullanılabilir.' },
    de: { name: 'Beta-Carotin', source: 'Pflanzlich / synthetisch', why: 'In der Regel unbedenklich; selten mit gelatinehaltigem Trägerstoff.' },
  },
  {
    code: 'E200', status: 'helal',
    tr: { name: 'Sorbik asit', source: 'Sentetik', why: 'Sentetik koruyucu.' },
    de: { name: 'Sorbinsäure', source: 'Synthetisch', why: 'Synthetisches Konservierungsmittel.' },
  },
  {
    code: 'E270', status: 'helal',
    tr: { name: 'Laktik asit', source: 'Fermantasyon', why: 'Genellikle bitkisel şekerlerin fermantasyonuyla üretilir.' },
    de: { name: 'Milchsäure', source: 'Fermentation', why: 'Meist durch Fermentation pflanzlicher Zucker hergestellt.' },
  },
  {
    code: 'E300', status: 'helal',
    tr: { name: 'Askorbik asit (C vitamini)', source: 'Sentetik / bitkisel', why: 'Sorunsuz antioksidan.' },
    de: { name: 'Ascorbinsäure (Vitamin C)', source: 'Synthetisch / pflanzlich', why: 'Unbedenkliches Antioxidationsmittel.' },
  },
  {
    code: 'E322', status: 'helal',
    tr: { name: 'Lesitin', source: 'Genelde soya / ayçiçeği', why: 'Çoğunlukla bitkisel; yumurta kaynaklı olması da sorun değildir.' },
    de: { name: 'Lecithin', source: 'Meist Soja / Sonnenblume', why: 'Überwiegend pflanzlich; auch aus Ei unbedenklich.' },
  },
  {
    code: 'E330', status: 'helal',
    tr: { name: 'Sitrik asit', source: 'Fermantasyon', why: 'Sorunsuz asitlik düzenleyici.' },
    de: { name: 'Citronensäure', source: 'Fermentation', why: 'Unbedenklicher Säureregulator.' },
  },
  {
    code: 'E422', status: 'supheli',
    tr: { name: 'Gliserol', source: 'Bitkisel veya hayvansal', why: 'Hayvansal yağdan da üretilebilir; kaynağı üreticiden teyit edilmelidir.' },
    de: { name: 'Glycerin', source: 'Pflanzlich oder tierisch', why: 'Kann auch aus tierischem Fett stammen; Herkunft beim Hersteller erfragen.' },
  },
  {
    code: 'E441', status: 'haram',
    tr: { name: 'Jelatin', source: 'Hayvansal (çoğunlukla domuz)', why: 'Avrupa’da çoğunlukla domuz kaynaklıdır. Yalnızca helal sertifikalı sığır/balık jelatini kabul edilir.' },
    de: { name: 'Gelatine', source: 'Tierisch (meist Schwein)', why: 'In Europa meist vom Schwein. Nur halal-zertifizierte Rinder- oder Fischgelatine ist akzeptabel.' },
  },
  {
    code: 'E470a', status: 'supheli',
    tr: { name: 'Yağ asidi tuzları', source: 'Bitkisel veya hayvansal', why: 'Yağ asitlerinin kaynağı belirsiz olabilir.' },
    de: { name: 'Salze von Speisefettsäuren', source: 'Pflanzlich oder tierisch', why: 'Herkunft der Fettsäuren kann unklar sein.' },
  },
  {
    code: 'E471', status: 'supheli',
    tr: { name: 'Mono- ve digliseritler', source: 'Bitkisel veya hayvansal', why: 'Ekmek, dondurma, margarinde çok yaygın. Hayvansal yağdan da üretilebilir; “bitkisel” ibaresi veya sertifika aranmalı.' },
    de: { name: 'Mono- und Diglyceride', source: 'Pflanzlich oder tierisch', why: 'Sehr verbreitet in Brot, Eis, Margarine. Kann aus tierischem Fett stammen; auf „pflanzlich“ oder ein Zertifikat achten.' },
  },
  {
    code: 'E472e', status: 'supheli',
    tr: { name: 'DATEM', source: 'Bitkisel veya hayvansal', why: 'Yağ asidi esterleri; kaynağı teyit edilmeli.' },
    de: { name: 'DATEM', source: 'Pflanzlich oder tierisch', why: 'Fettsäureester; Herkunft sollte geprüft werden.' },
  },
  {
    code: 'E481', status: 'supheli',
    tr: { name: 'Sodyum stearoil laktilat', source: 'Bitkisel veya hayvansal', why: 'Stearik asidin kaynağı hayvansal olabilir.' },
    de: { name: 'Natriumstearoyl-2-lactylat', source: 'Pflanzlich oder tierisch', why: 'Die Stearinsäure kann tierischen Ursprungs sein.' },
  },
  {
    code: 'E542', status: 'supheli',
    tr: { name: 'Kemik fosfatı', source: 'Hayvansal (kemik)', why: 'Hayvan kemiğinden elde edilir; hayvanın türü ve kesimi bilinmelidir.' },
    de: { name: 'Knochenphosphat', source: 'Tierisch (Knochen)', why: 'Aus Tierknochen; Tierart und Schlachtung müssen bekannt sein.' },
  },
  {
    code: 'E631', status: 'supheli',
    tr: { name: 'Disodyum inosinat', source: 'Et/balık veya fermantasyon', why: 'Et veya balıktan da üretilebilir; günümüzde çoğunlukla fermantasyonla elde edilir.' },
    de: { name: 'Dinatriuminosinat', source: 'Fleisch/Fisch oder Fermentation', why: 'Kann aus Fleisch oder Fisch stammen; heute meist durch Fermentation hergestellt.' },
  },
  {
    code: 'E635', status: 'supheli',
    tr: { name: 'Disodyum ribonükleotitler', source: 'Et/balık veya fermantasyon', why: 'E627 ve E631 karışımı; kaynağı teyit edilmeli.' },
    de: { name: 'Dinatrium-5′-ribonukleotid', source: 'Fleisch/Fisch oder Fermentation', why: 'Mischung aus E627 und E631; Herkunft prüfen.' },
  },
  {
    code: 'E901', status: 'helal',
    tr: { name: 'Balmumu', source: 'Arı', why: 'Arı ürünüdür, helaldir.' },
    de: { name: 'Bienenwachs', source: 'Biene', why: 'Bienenprodukt, halal.' },
  },
  {
    code: 'E904', status: 'supheli',
    tr: { name: 'Şellak', source: 'Böcek salgısı', why: 'Lak böceğinin salgısıdır; âlimler arasında görüş ayrılığı vardır.' },
    de: { name: 'Schellack', source: 'Insektensekret', why: 'Sekret der Lackschildlaus; unter Gelehrten umstritten.' },
  },
  {
    code: 'E920', status: 'supheli',
    tr: { name: 'L-sistein', source: 'Tüy, kıl veya fermantasyon', why: 'Kanatlı tüyü veya kıldan elde edilebilir; fermantasyon kaynaklı olanı sorunsuzdur.' },
    de: { name: 'L-Cystein', source: 'Federn, Haare oder Fermentation', why: 'Kann aus Federn oder Haaren gewonnen werden; aus Fermentation unbedenklich.' },
  },
  {
    code: 'E1105', status: 'helal',
    tr: { name: 'Lizozim', source: 'Yumurta', why: 'Yumurta akından elde edilir.' },
    de: { name: 'Lysozym', source: 'Ei', why: 'Wird aus Eiklar gewonnen.' },
  },
  {
    code: 'E1510', status: 'supheli',
    tr: { name: 'Etanol (alkol)', source: 'Fermantasyon', why: 'Aroma çözücüsü olarak eser miktarda bulunabilir; hükmü mezhebe ve miktara göre değişir.' },
    de: { name: 'Ethanol (Alkohol)', source: 'Fermentation', why: 'Kann in Spuren als Aroma-Lösungsmittel vorkommen; Bewertung je nach Rechtsschule und Menge.' },
  },
];
