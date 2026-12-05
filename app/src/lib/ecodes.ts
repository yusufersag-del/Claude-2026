// Katkı maddeleri (E-kodları) için ön sürüm veritabanı (Türkçe + Almanca).
// ÖNEMLİ: Bu liste bilgilendirme amaçlıdır; yayından önce ilahiyat danışma kurulunun onayından geçmelidir.
export type Status = 'helal' | 'supheli' | 'haram';

type Text = { name: string; source: string; why: string };
export type ECode = { code: string; status: Status; tr: Text; de: Text; en: Text };

export const ECODES: ECode[] = [
  {
    code: 'E100', status: 'helal',
    tr: { name: 'Kurkumin', source: 'Bitkisel (zerdeçal)', why: 'Bitkisel kaynaklı renklendirici.' },
    de: { name: 'Kurkumin', source: 'Pflanzlich (Kurkuma)', why: 'Pflanzlicher Farbstoff.' },
    en: { name: 'Curcumin', source: 'Plant (turmeric)', why: 'Plant-based color.' },
  },
  {
    code: 'E120', status: 'haram',
    tr: { name: 'Karmin (Koşnil)', source: 'Hayvansal (böcek)', why: 'Koşnil böceğinden elde edilir. Çoğunluk görüşüne göre kullanılmaz; Mâlikî mezhebinde farklı görüş vardır.' },
    de: { name: 'Karmin (Cochenille)', source: 'Tierisch (Insekt)', why: 'Wird aus Cochenilleläusen gewonnen. Nach Mehrheitsmeinung nicht erlaubt; in der malikitischen Rechtsschule gibt es eine abweichende Ansicht.' },
    en: { name: 'Carmine (cochineal)', source: 'Animal (insect)', why: 'Made from cochineal insects. Not permitted according to the majority view; the Maliki school holds a different view.' },
  },
  {
    code: 'E153', status: 'helal',
    tr: { name: 'Bitkisel karbon', source: 'Bitkisel', why: 'Bitki kömüründen elde edilir.' },
    de: { name: 'Pflanzenkohle', source: 'Pflanzlich', why: 'Wird aus Pflanzenkohle gewonnen.' },
    en: { name: 'Vegetable carbon', source: 'Plant', why: 'Made from plant charcoal.' },
  },
  {
    code: 'E160a', status: 'helal',
    tr: { name: 'Beta-karoten', source: 'Bitkisel / sentetik', why: 'Genellikle sorunsuzdur; nadiren jelatinli taşıyıcıyla kullanılabilir.' },
    de: { name: 'Beta-Carotin', source: 'Pflanzlich / synthetisch', why: 'In der Regel unbedenklich; selten mit gelatinehaltigem Trägerstoff.' },
    en: { name: 'Beta-carotene', source: 'Plant / synthetic', why: 'Usually unproblematic; rarely used with a gelatin-based carrier.' },
  },
  {
    code: 'E200', status: 'helal',
    tr: { name: 'Sorbik asit', source: 'Sentetik', why: 'Sentetik koruyucu.' },
    de: { name: 'Sorbinsäure', source: 'Synthetisch', why: 'Synthetisches Konservierungsmittel.' },
    en: { name: 'Sorbic acid', source: 'Synthetic', why: 'Synthetic preservative.' },
  },
  {
    code: 'E270', status: 'helal',
    tr: { name: 'Laktik asit', source: 'Fermantasyon', why: 'Genellikle bitkisel şekerlerin fermantasyonuyla üretilir.' },
    de: { name: 'Milchsäure', source: 'Fermentation', why: 'Meist durch Fermentation pflanzlicher Zucker hergestellt.' },
    en: { name: 'Lactic acid', source: 'Fermentation', why: 'Usually made by fermenting plant sugars.' },
  },
  {
    code: 'E300', status: 'helal',
    tr: { name: 'Askorbik asit (C vitamini)', source: 'Sentetik / bitkisel', why: 'Sorunsuz antioksidan.' },
    de: { name: 'Ascorbinsäure (Vitamin C)', source: 'Synthetisch / pflanzlich', why: 'Unbedenkliches Antioxidationsmittel.' },
    en: { name: 'Ascorbic acid (vitamin C)', source: 'Synthetic / plant', why: 'Unproblematic antioxidant.' },
  },
  {
    code: 'E322', status: 'helal',
    tr: { name: 'Lesitin', source: 'Genelde soya / ayçiçeği', why: 'Çoğunlukla bitkisel; yumurta kaynaklı olması da sorun değildir.' },
    de: { name: 'Lecithin', source: 'Meist Soja / Sonnenblume', why: 'Überwiegend pflanzlich; auch aus Ei unbedenklich.' },
    en: { name: 'Lecithin', source: 'Mostly soy / sunflower', why: 'Mostly plant-based; egg-derived lecithin is also fine.' },
  },
  {
    code: 'E330', status: 'helal',
    tr: { name: 'Sitrik asit', source: 'Fermantasyon', why: 'Sorunsuz asitlik düzenleyici.' },
    de: { name: 'Citronensäure', source: 'Fermentation', why: 'Unbedenklicher Säureregulator.' },
    en: { name: 'Citric acid', source: 'Fermentation', why: 'Unproblematic acidity regulator.' },
  },
  {
    code: 'E422', status: 'supheli',
    tr: { name: 'Gliserol', source: 'Bitkisel veya hayvansal', why: 'Hayvansal yağdan da üretilebilir; kaynağı üreticiden teyit edilmelidir.' },
    de: { name: 'Glycerin', source: 'Pflanzlich oder tierisch', why: 'Kann auch aus tierischem Fett stammen; Herkunft beim Hersteller erfragen.' },
    en: { name: 'Glycerol', source: 'Plant or animal', why: 'Can also be made from animal fat; confirm the source with the manufacturer.' },
  },
  {
    code: 'E441', status: 'haram',
    tr: { name: 'Jelatin', source: 'Hayvansal (çoğunlukla domuz)', why: 'Avrupa’da çoğunlukla domuz kaynaklıdır. Yalnızca helal sertifikalı sığır/balık jelatini kabul edilir.' },
    de: { name: 'Gelatine', source: 'Tierisch (meist Schwein)', why: 'In Europa meist vom Schwein. Nur halal-zertifizierte Rinder- oder Fischgelatine ist akzeptabel.' },
    en: { name: 'Gelatin', source: 'Animal (mostly pork)', why: 'In Europe and North America mostly from pork. Only halal-certified beef or fish gelatin is acceptable.' },
  },
  {
    code: 'E470a', status: 'supheli',
    tr: { name: 'Yağ asidi tuzları', source: 'Bitkisel veya hayvansal', why: 'Yağ asitlerinin kaynağı belirsiz olabilir.' },
    de: { name: 'Salze von Speisefettsäuren', source: 'Pflanzlich oder tierisch', why: 'Herkunft der Fettsäuren kann unklar sein.' },
    en: { name: 'Salts of fatty acids', source: 'Plant or animal', why: 'The source of the fatty acids may be unclear.' },
  },
  {
    code: 'E471', status: 'supheli',
    tr: { name: 'Mono- ve digliseritler', source: 'Bitkisel veya hayvansal', why: 'Ekmek, dondurma, margarinde çok yaygın. Hayvansal yağdan da üretilebilir; “bitkisel” ibaresi veya sertifika aranmalı.' },
    de: { name: 'Mono- und Diglyceride', source: 'Pflanzlich oder tierisch', why: 'Sehr verbreitet in Brot, Eis, Margarine. Kann aus tierischem Fett stammen; auf „pflanzlich“ oder ein Zertifikat achten.' },
    en: { name: 'Mono- and diglycerides', source: 'Plant or animal', why: 'Very common in bread, ice cream and margarine. Can come from animal fat; look for "vegetable" or a certificate.' },
  },
  {
    code: 'E472e', status: 'supheli',
    tr: { name: 'DATEM', source: 'Bitkisel veya hayvansal', why: 'Yağ asidi esterleri; kaynağı teyit edilmeli.' },
    de: { name: 'DATEM', source: 'Pflanzlich oder tierisch', why: 'Fettsäureester; Herkunft sollte geprüft werden.' },
    en: { name: 'DATEM', source: 'Plant or animal', why: 'Fatty acid esters; the source should be confirmed.' },
  },
  {
    code: 'E481', status: 'supheli',
    tr: { name: 'Sodyum stearoil laktilat', source: 'Bitkisel veya hayvansal', why: 'Stearik asidin kaynağı hayvansal olabilir.' },
    de: { name: 'Natriumstearoyl-2-lactylat', source: 'Pflanzlich oder tierisch', why: 'Die Stearinsäure kann tierischen Ursprungs sein.' },
    en: { name: 'Sodium stearoyl lactylate', source: 'Plant or animal', why: 'The stearic acid may be of animal origin.' },
  },
  {
    code: 'E542', status: 'supheli',
    tr: { name: 'Kemik fosfatı', source: 'Hayvansal (kemik)', why: 'Hayvan kemiğinden elde edilir; hayvanın türü ve kesimi bilinmelidir.' },
    de: { name: 'Knochenphosphat', source: 'Tierisch (Knochen)', why: 'Aus Tierknochen; Tierart und Schlachtung müssen bekannt sein.' },
    en: { name: 'Bone phosphate', source: 'Animal (bone)', why: 'Made from animal bones; the animal and its slaughter must be known.' },
  },
  {
    code: 'E631', status: 'supheli',
    tr: { name: 'Disodyum inosinat', source: 'Et/balık veya fermantasyon', why: 'Et veya balıktan da üretilebilir; günümüzde çoğunlukla fermantasyonla elde edilir.' },
    de: { name: 'Dinatriuminosinat', source: 'Fleisch/Fisch oder Fermentation', why: 'Kann aus Fleisch oder Fisch stammen; heute meist durch Fermentation hergestellt.' },
    en: { name: 'Disodium inosinate', source: 'Meat/fish or fermentation', why: 'Can come from meat or fish; today mostly made by fermentation.' },
  },
  {
    code: 'E635', status: 'supheli',
    tr: { name: 'Disodyum ribonükleotitler', source: 'Et/balık veya fermantasyon', why: 'E627 ve E631 karışımı; kaynağı teyit edilmeli.' },
    de: { name: 'Dinatrium-5′-ribonukleotid', source: 'Fleisch/Fisch oder Fermentation', why: 'Mischung aus E627 und E631; Herkunft prüfen.' },
    en: { name: 'Disodium 5′-ribonucleotides', source: 'Meat/fish or fermentation', why: 'A mix of E627 and E631; check the source.' },
  },
  {
    code: 'E901', status: 'helal',
    tr: { name: 'Balmumu', source: 'Arı', why: 'Arı ürünüdür, helaldir.' },
    de: { name: 'Bienenwachs', source: 'Biene', why: 'Bienenprodukt, halal.' },
    en: { name: 'Beeswax', source: 'Bee', why: 'A bee product, halal.' },
  },
  {
    code: 'E904', status: 'supheli',
    tr: { name: 'Şellak', source: 'Böcek salgısı', why: 'Lak böceğinin salgısıdır; âlimler arasında görüş ayrılığı vardır.' },
    de: { name: 'Schellack', source: 'Insektensekret', why: 'Sekret der Lackschildlaus; unter Gelehrten umstritten.' },
    en: { name: 'Shellac', source: 'Insect secretion', why: 'Secretion of the lac insect; scholars differ.' },
  },
  {
    code: 'E920', status: 'supheli',
    tr: { name: 'L-sistein', source: 'Tüy, kıl veya fermantasyon', why: 'Kanatlı tüyü veya kıldan elde edilebilir; fermantasyon kaynaklı olanı sorunsuzdur.' },
    de: { name: 'L-Cystein', source: 'Federn, Haare oder Fermentation', why: 'Kann aus Federn oder Haaren gewonnen werden; aus Fermentation unbedenklich.' },
    en: { name: 'L-cysteine', source: 'Feathers, hair or fermentation', why: 'Can be made from feathers or hair; unproblematic if made by fermentation.' },
  },
  {
    code: 'E1105', status: 'helal',
    tr: { name: 'Lizozim', source: 'Yumurta', why: 'Yumurta akından elde edilir.' },
    de: { name: 'Lysozym', source: 'Ei', why: 'Wird aus Eiklar gewonnen.' },
    en: { name: 'Lysozyme', source: 'Egg', why: 'Made from egg white.' },
  },
  {
    code: 'E1510', status: 'supheli',
    tr: { name: 'Etanol (alkol)', source: 'Fermantasyon', why: 'Aroma çözücüsü olarak eser miktarda bulunabilir; hükmü mezhebe ve miktara göre değişir.' },
    de: { name: 'Ethanol (Alkohol)', source: 'Fermentation', why: 'Kann in Spuren als Aroma-Lösungsmittel vorkommen; Bewertung je nach Rechtsschule und Menge.' },
    en: { name: 'Ethanol (alcohol)', source: 'Fermentation', why: 'May occur in traces as a solvent for flavorings; the ruling depends on the school and the amount.' },
  },
];
