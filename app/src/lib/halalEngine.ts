// Helal analiz motoru: içindekiler metni + katkı maddeleri + etiketlerden hızlı karar verir.
// Tamamen telefonda çalışır (internet gerekmez). Almanca, Türkçe, İngilizce, Fransızca ve
// Felemenkçe içindekiler listelerini tanır.
// ÖNEMLİ: Kurallar bilgilendirme amaçlıdır; yayından önce ilahiyat danışma kurulunun onayından geçmelidir.
import { normalize } from './cities';
import { ECODES, Status } from './ecodes';

export type Verdict = Status | 'unknown';
type Kind = 'pork' | 'alcohol' | 'animal' | 'meat' | 'insect' | 'other';
type L10n = { tr: string; de: string; en: string };

export type Finding = {
  id: string;
  status: Status;
  kind: Kind;
  /** Metinde bulunan kelime veya E-kodu (kullanıcıya gösterilir). */
  match: string;
  reason: L10n;
};

export type Analysis = {
  verdict: Verdict;
  certified: boolean;
  vegan: boolean;
  vegetarian: boolean;
  findings: Finding[];
  /** Sertifika, sembol veya vegan etiketi yüzünden dikkate alınmayan bulgular. */
  cleared: Finding[];
  /** Kullanıcıların onayladığı, tanınmış bir kurumun helal logosu var (veri bankası sertifikası değil). */
  halalLogo: boolean;
  /**
   * Alkol / alkolleşme riski (sonucu değiştirmez, ayrıca vurgulanır): aroma vericilerde etikette yazmayan
   * taşıyıcı alkol veya mayalanmayla doğal olarak oluşan alkol olabilir.
   */
  alcoholRisk: { kind: 'flavor' | 'ferment'; match: string }[];
  /** Şüpheleri gideren sembol (sonuç ekranında açıklama için). */
  clearedBy?: 'certified' | 'halalLogo' | 'vegan' | 'kosher' | 'vegetarian';
  hasIngredients: boolean;
};

type Rule = {
  id: string;
  status: Status;
  kind: Kind;
  /** Kelimenin herhangi bir yerinde geçerse eşleşir (Almanca birleşik kelimeler için). */
  sub?: string[];
  /** Sadece tam kelime olarak geçerse eşleşir (yanlış alarmı önlemek için). */
  word?: string[];
  /** Bu ifadeler önce metinden silinir (ör. "Weinsäure" şarap değildir). */
  except?: string[];
  reason: L10n;
};

const RULES: Rule[] = [
  {
    id: 'pork',
    status: 'haram',
    kind: 'pork',
    sub: ['schwein', 'domuz', 'varken', 'porc', 'pork', 'maiale', 'cerdo', 'schmalz', 'schinken', 'speck'],
    word: ['ham', 'bacon', 'lard', 'jambon', 'pancetta', 'prosciutto', 'salami'],
    except: [
      'butterschmalz', 'gansefett', 'ganseschmalz', 'putenschinken', 'puten-schinken', 'hahnchenschinken',
      'geflugelschinken', 'rinderschinken', 'truthahnschinken', 'putenspeck', 'rinderspeck', 'geflugelspeck',
      'rindersalami', 'putensalami', 'geflugelsalami', 'hamburger',
    ],
    reason: { tr: 'Domuz ürünü içeriyor.', de: 'Enthält Schweinefleisch bzw. Schweineerzeugnisse.', en: 'Contains pork or pork products.' },
  },
  {
    id: 'alcohol',
    status: 'haram',
    kind: 'alcohol',
    sub: ['rotwein', 'weisswein', 'weinbrand', 'kirschwasser', 'likor', 'liqueur', 'portwein', 'branntwein'],
    word: [
      'alkohol', 'alcohol', 'alcool', 'ethanol', 'ethylalkohol', 'wein', 'wine', 'vin', 'wijn', 'bier', 'beer',
      'biere', 'rum', 'brandy', 'whisky', 'whiskey', 'cognac', 'sherry', 'sekt', 'champagner', 'champagne',
      'sarap', 'bira', 'alkol', 'grappa', 'marsala', 'mirin', 'sake', 'vodka', 'wodka', 'gin', 'amaretto',
    ],
    except: [
      'weinsaure', 'weinstein', 'weinessig', 'rotweinessig', 'weissweinessig', 'wine vinegar', 'vinaigre de vin',
      'wijnazijn', 'alkoholfrei', 'alcohol free', 'alcohol-free', 'sans alcool', 'ohne alkohol', 'alkolsuz',
      'zuckeralkohol', 'sugar alcohol', 'rumpsteak', 'bierhefe', 'uzum sirkesi', 'sarap sirkesi',
    ],
    reason: { tr: 'Alkollü içki veya alkol içeriyor.', de: 'Enthält Alkohol bzw. alkoholische Getränke.', en: 'Contains alcohol or alcoholic beverages.' },
  },
  {
    id: 'carmine',
    status: 'haram',
    kind: 'insect',
    sub: ['karmin', 'carmin', 'cochenille', 'cochineal', 'kosnil', 'echtes karmin'],
    reason: {
      tr: 'Karmin (koşnil böceğinden boya). Çoğunluk görüşüne göre kullanılmaz.',
      de: 'Karmin (Farbstoff aus Cochenilleläusen). Nach Mehrheitsmeinung nicht erlaubt.',
      en: 'Carmine (dye made from cochineal insects). Not permitted according to the majority view.',
    },
  },
  {
    id: 'blood',
    status: 'haram',
    kind: 'animal',
    sub: ['schweineblut', 'rinderblut', 'blutplasma', 'blood plasma'],
    word: ['blut', 'blood'],
    except: ['blutorange', 'blood orange'],
    reason: { tr: 'Kan veya kan ürünü içeriyor.', de: 'Enthält Blut oder Blutbestandteile.', en: 'Contains blood or blood products.' },
  },
  {
    id: 'gelatin',
    status: 'supheli',
    kind: 'animal',
    sub: ['gelatin', 'jelatin'],
    except: ['fischgelatine', 'fisch-gelatine', 'fish gelatin', 'fish gelatine', 'balik jelatini', 'gelatine de poisson', 'visgelatine'],
    reason: {
      tr: 'Jelatin: Kaynağı belirtilmemiş. Avrupa\'da çoğunlukla domuzdan elde edilir; helal sertifikası yoksa kaçının.',
      de: 'Gelatine: Herkunft nicht angegeben. In Europa meist vom Schwein; ohne Halal-Zertifikat meiden.',
      en: 'Gelatin: source not stated. In Europe and North America it is mostly from pork; avoid without a halal certificate.',
    },
  },
  {
    id: 'meat',
    status: 'supheli',
    kind: 'meat',
    sub: [
      'rindfleisch', 'rinder', 'rinds', 'kalbfleisch', 'kalbs', 'lammfleisch', 'hahnchen', 'huhnchen', 'huhnerfleisch',
      'putenfleisch', 'puten', 'truthahn', 'geflugel', 'entenfleisch', 'hammel', 'fleisch', 'chicken', 'beef', 'veal',
      'mutton', 'poulet', 'boeuf', 'viande', 'tavuk', 'sigir', 'kuzu', 'hindi', 'vlees', 'kalkoen', 'meat',
    ],
    word: ['rind', 'kalb', 'lamm', 'pute', 'huhn', 'ente', 'gans', 'lamb', 'turkey', 'duck', 'dinde', 'canard', 'agneau', 'veau', 'dana', 'kip', 'rund', 'lam'],
    except: [
      'fruchtfleisch', 'kokosfleisch', 'fleischtomate', 'chickpea', 'hindistan', 'huhnerei', 'huhnereier', 'chicken egg',
      'tavuk yumurta', 'vegetarisch', 'fleischfrei', 'meat free', 'meat-free', 'ohne fleisch',
    ],
    reason: {
      tr: 'Et veya et ürünü var; kesim şekli (helal kesim) bilinmiyor.',
      de: 'Enthält Fleisch; die Schlachtung (halal) ist nicht nachgewiesen.',
      en: 'Contains meat; halal slaughter is not confirmed.',
    },
  },
  {
    id: 'animalFat',
    status: 'supheli',
    kind: 'animal',
    sub: ['tierisches fett', 'tierische fette', 'animal fat', 'talg', 'tallow', 'hayvansal yag', 'graisse animale', 'dierlijk vet', 'suet', 'rindertalg'],
    reason: { tr: 'Hayvansal yağ: hangi hayvandan olduğu belirtilmemiş.', de: 'Tierisches Fett: Tierart nicht angegeben.', en: 'Animal fat: the animal is not stated.' },
  },
  {
    id: 'rennet',
    status: 'supheli',
    kind: 'animal',
    sub: ['tierisches lab', 'kalberlab', 'animal rennet', 'peynir mayasi', 'presure animale', 'dierlijk stremsel'],
    word: ['lab', 'rennet', 'presure', 'stremsel', 'pepsin'],
    except: [
      'mikrobielles lab', 'mikrobiellem lab', 'mikrobielle lab', 'mikrobielles labaustauschmittel', 'labaustauschstoff',
      'microbial rennet', 'vegetarian rennet', 'vegetarisches lab', 'pflanzliches lab', 'mikrobiyal maya', 'bitkisel maya',
    ],
    reason: {
      tr: 'Peynir mayası (şirden): hayvansal olabilir; mikrobiyal maya yazmıyorsa şüphelidir.',
      de: 'Lab: kann tierisch sein; nur mikrobielles Lab ist unbedenklich.',
      en: 'Rennet: may be animal-derived; only microbial rennet is unproblematic.',
    },
  },
  {
    id: 'emulsifier',
    status: 'supheli',
    kind: 'animal',
    sub: [
      'mono- und diglyceride', 'mono und diglyceride', 'mono- and diglycerides', 'mono and diglycerides',
      'monoglyceride', 'diglyceride', 'mono ve digliserit', 'mono- et diglycerides', 'mono- en diglyceriden',
    ],
    reason: {
      tr: 'Mono- ve digliseritler (E471): bitkisel veya hayvansal yağdan üretilebilir.',
      de: 'Mono- und Diglyceride (E471): können aus pflanzlichem oder tierischem Fett stammen.',
      en: 'Mono- and diglycerides (E471): can come from plant or animal fat.',
    },
  },
  {
    id: 'glycerin',
    status: 'supheli',
    kind: 'animal',
    sub: ['glycerin', 'glycerol', 'gliserin'],
    except: ['glycerinester von', 'polyglycerin'],
    reason: { tr: 'Gliserin (E422): hayvansal kaynaklı olabilir.', de: 'Glycerin (E422): kann tierischen Ursprungs sein.', en: 'Glycerin (E422): may be of animal origin.' },
  },
  {
    id: 'cysteine',
    status: 'supheli',
    kind: 'animal',
    sub: ['cystein', 'cysteine', 'sistein'],
    reason: {
      tr: 'L-sistein (E920): tüy veya kıldan üretilebilir.',
      de: 'L-Cystein (E920): kann aus Federn oder Haaren gewonnen werden.',
      en: 'L-cysteine (E920): can be made from feathers or hair.',
    },
  },
  {
    id: 'collagen',
    status: 'supheli',
    kind: 'animal',
    sub: ['kollagen', 'collagen', 'kolajen'],
    reason: { tr: 'Kolajen: hayvansal kaynaklı, kesim bilinmiyor.', de: 'Kollagen: tierischen Ursprungs, Schlachtung unbekannt.', en: 'Collagen: of animal origin, slaughter unknown.' },
  },
];

// ECODES listesinde olmayan ama sık görülen, kaynağı hayvansal olabilecek katkı maddeleri.
const EXTRA_DOUBTFUL = [
  'e430', 'e431', 'e432', 'e433', 'e434', 'e435', 'e436', 'e470b', 'e472a', 'e472b', 'e472c', 'e472d', 'e472f',
  'e473', 'e474', 'e475', 'e476', 'e477', 'e478', 'e479b', 'e482', 'e483', 'e491', 'e492', 'e493', 'e494', 'e495',
  'e570', 'e572', 'e627', 'e640', 'e921', 'e1518',
];

// Katkı maddeleri E-kodu yerine adıyla da yazılır ("Polysorbate 80" = E433). Ad bulunursa kod gibi değerlendirilir.
// Sıra önemli: özel adlar genel adlardan önce gelir. Yazılar normalize edilmiş haldedir (küçük harf, aksansız).
const NAME_CODES: [string[], string][] = [
  [['polysorbate 20', 'polysorbat 20', 'polisorbat 20'], 'e432'],
  [['polysorbate 80', 'polysorbat 80', 'polisorbat 80'], 'e433'],
  [['polysorbate 40', 'polysorbat 40', 'polisorbat 40'], 'e434'],
  [['polysorbate 60', 'polysorbat 60', 'polisorbat 60'], 'e435'],
  [['polysorbate 65', 'polysorbat 65', 'polisorbat 65'], 'e436'],
  [['polysorbate', 'polysorbat', 'polisorbat'], 'e433'],
  [['sorbitan tristearat', 'sorbitantristearat'], 'e492'],
  [['sorbitan monostearat', 'sorbitanmonostearat', 'sorbitan monostearate', 'sorbitan stearat'], 'e491'],
  [['polyglycerol polyricinoleate', 'polyglycerin-polyricinoleat', 'polyglycerinpolyricinoleat', 'polyricinoleat', 'polyricinoleate', 'pgpr', 'poligliserol poliricinoleat'], 'e476'],
  [['polyglycerol ester', 'polyglycerinester', 'polyglycerin-ester', 'esters de polyglycerol', 'poligliserol ester'], 'e475'],
  [['sucrose ester', 'zuckerester', 'saccharoseester', 'sucroester', 'sakaroz ester'], 'e473'],
  [['sucroglycerid', 'zuckerglycerid'], 'e474'],
  [['propylene glycol ester', 'propylenglycolester', 'propylenglykolester'], 'e477'],
  [['calcium stearoyl', 'calciumstearoyl', 'kalsiyum stearoil'], 'e482'],
  [['stearoyl lactylat', 'stearoyl-2-lactylat', 'stearoyl-lactylat', 'stearoyl lactylate', 'natriumstearoyl', 'sodyum stearoil'], 'e481'],
  [['datem', 'diacetylweinsaureester', 'diacetyl tartaric acid ester', 'mono- and diacetyl tartaric'], 'e472e'],
  [['citronensaureester', 'citric acid esters of mono', 'sitrik asit esterleri'], 'e472c'],
  [['milchsaureester', 'lactic acid esters of mono', 'laktik asit esterleri'], 'e472b'],
  [['essigsaureester', 'acetic acid esters of mono', 'asetik asit esterleri'], 'e472a'],
  [['magnesium stearate', 'magnesiumstearat', 'magnezyum stearat'], 'e470b'],
  [['calcium stearate', 'calciumstearat', 'kalsiyum stearat', 'salts of fatty acids', 'salze von speisefettsauren', 'yag asidi tuzlari'], 'e470a'],
  [['stearic acid', 'stearinsaure', 'stearik asit', 'acide stearique'], 'e570'],
  [['disodium inosinate', 'dinatriuminosinat', 'disodyum inosinat', 'inosinate disodique'], 'e631'],
  [['disodium guanylate', 'dinatriumguanylat', 'disodyum guanilat', 'guanylate disodique'], 'e627'],
  [['ribonucleotide', 'ribonukleotid', 'ribonukleotit'], 'e635'],
  [['shellac', 'schellack', 'sellak', 'gomme laque'], 'e904'],
  [['bone phosphate', 'knochenphosphat', 'kemik fosfati'], 'e542'],
  [['l-cystin', 'l-cystine'], 'e921'],
  [['glycine', 'glycin', 'glisin'], 'e640'],
];

// Alkol riski taşıyan ifadeler (normalize edilmiş). Kesin alkol değil; kullanıcıya ayrıca vurgulanır.
const ALCOHOL_RISK: { kind: 'flavor' | 'ferment'; sub: string[] }[] = [
  {
    kind: 'flavor',
    sub: ['aroma', 'flavour', 'flavor', 'arome', 'seasoning', 'assaisonnement', 'extrakt', 'extract', 'extrait', 'cesni verici'],
  },
  {
    kind: 'ferment',
    sub: [
      'fermentiert', 'vergoren', 'fermented', 'fermente', 'kombucha', 'kefir', 'sojasosse', 'sojasauce', 'soy sauce',
      'soya sauce', 'sauce soja', 'soya sosu', 'malzextrakt', 'malt extract', 'malt ozu', 'boza', 'kwass', 'kvass',
    ],
  },
];

const ALCOHOL_CODES = new Set(['e1510']);
const INSECT_CODES = new Set(['e120', 'e904']);

// Yağ asidi kaynaklı olmayan şüpheli kodlar için özel açıklamalar.
const SPECIAL_REASONS: Record<string, L10n> = {
  e627: {
    tr: 'E627 Disodyum guanilat (çeşni artırıcı): et veya balıktan da üretilebilir; çoğunlukla mayalanmayla üretilir.',
    de: 'E627 Dinatriumguanylat (Geschmacksverstärker): kann aus Fleisch oder Fisch stammen, meist aber durch Fermentation.',
    en: 'E627 Disodium guanylate (flavor enhancer): can come from meat or fish, but is mostly made by fermentation.',
  },
  e640: {
    tr: 'E640 Glisin: jelatinden elde edilebilir.',
    de: 'E640 Glycin: kann aus Gelatine gewonnen werden.',
    en: 'E640 Glycine: can be made from gelatin.',
  },
  e921: {
    tr: 'E921 L-sistin: tüy veya kıldan üretilebilir.',
    de: 'E921 L-Cystin: kann aus Federn oder Haaren gewonnen werden.',
    en: 'E921 L-cystine: can be made from feathers or hair.',
  },
};

const ECODE_MAP = new Map(ECODES.map((e) => [e.code.toLowerCase(), e]));

function codeFinding(code: string): Finding | null {
  const key = code.toLowerCase();
  const known = ECODE_MAP.get(key);
  const label = code.toUpperCase().replace(/^E/, 'E');
  const kind: Kind = ALCOHOL_CODES.has(key) ? 'alcohol' : INSECT_CODES.has(key) ? 'insect' : 'animal';
  if (known) {
    if (known.status === 'helal') return null;
    return {
      id: `code:${key}`,
      status: known.status,
      kind,
      match: known.code,
      reason: { tr: `${known.code} ${known.tr.name}: ${known.tr.why}`, de: `${known.code} ${known.de.name}: ${known.de.why}`, en: `${known.code} ${known.en.name}: ${known.en.why}` },
    };
  }
  const special = SPECIAL_REASONS[key];
  if (special) {
    return { id: `code:${key}`, status: 'supheli', kind, match: label, reason: special };
  }
  if (EXTRA_DOUBTFUL.includes(key)) {
    return {
      id: `code:${key}`,
      status: 'supheli',
      kind,
      match: label,
      reason: {
        tr: `${label}: yağ asitlerinden üretilir; hayvansal kaynaklı olabilir.`,
        de: `${label}: wird aus Fettsäuren hergestellt; kann tierischen Ursprungs sein.`,
        en: `${label}: made from fatty acids; may be of animal origin.`,
      },
    };
  }
  return null;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function matchRule(text: string, rule: Rule): string | null {
  let t = text;
  for (const ex of rule.except ?? []) t = t.split(ex).join(' ');
  for (const s of rule.sub ?? []) if (t.includes(s)) return s;
  for (const w of rule.word ?? []) {
    if (new RegExp(`(^|[^a-z0-9])${escape(w)}([^a-z0-9]|$)`).test(t)) return w;
  }
  return null;
}

/** İçindekiler metnindeki E-kodlarını bulur: "E 471", "E471", "e-120" gibi. */
export function extractECodes(text: string): string[] {
  const out = new Set<string>();
  const re = /(^|[^a-z0-9])e\s?-?(\d{3,4}[a-i]?)(?![0-9])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(normalize(text)))) out.add(`e${m[2]}`);
  return [...out];
}

export type AnalyzeInput = {
  ingredientsText?: string;
  /** Open Food Facts biçiminde: "en:e471" veya düz "E471". */
  additives?: string[];
  /** Open Food Facts biçiminde etiketler: "en:halal", "en:vegan"... */
  labels?: string[];
  /**
   * Pakette olduğu onaylanmış semboller: 'halal_cert' (tanınmış kurumun helal logosu), 'vegan',
   * 'kosher' (pareve koşer), 'vegetarian'. Diğer semboller sonucu değiştirmez.
   */
  symbols?: string[];
  /** Katı alkol hassasiyeti: aroma ve fermente maddeler de şüpheli sayılır (sadece helal sertifikası/logosu giderir). */
  strictAlcohol?: boolean;
};

// Vejetaryen sembolü sadece jelatin ve hayvansal yağ kaynaklı şüpheleri giderir (peynir mayası vb. kalır).
const VEGETARIAN_CLEARS = new Set([
  'gelatin', 'collagen', 'animalFat', 'emulsifier', 'glycerin', 'meat',
  ...['e422', 'e470a', 'e471', 'e472e', 'e481', ...EXTRA_DOUBTFUL.filter((c) => /^e4/.test(c)), 'e570'].map((c) => `code:${c}`),
]);

export function analyze(input: AnalyzeInput): Analysis {
  const text = normalize(input.ingredientsText ?? '').replace(/\s+/g, ' ');
  const labels = (input.labels ?? []).map((l) => normalize(l));
  const certified = labels.some((l) => l.includes('halal'));
  const sym = new Set(input.symbols ?? []);
  const halalLogo = !certified && sym.has('halal_cert');
  const vegan = labels.some((l) => /(^|:)vegan$/.test(l)) || sym.has('vegan');
  const kosher = sym.has('kosher');
  const vegetarian = vegan || labels.some((l) => /(^|:)vegetarian$/.test(l)) || sym.has('vegetarian');

  const all: Finding[] = [];
  for (const rule of RULES) {
    const m = text ? matchRule(text, rule) : null;
    if (m) all.push({ id: rule.id, status: rule.status, kind: rule.kind, match: m, reason: rule.reason });
  }
  const codes = new Set<string>([
    ...extractECodes(input.ingredientsText ?? ''),
    ...(input.additives ?? []).map((a) => a.replace(/^[a-z]{2}:/i, '').toLowerCase().replace(/\s|-/g, '')),
  ]);
  const named = new Map<string, string>();
  for (const [names, code] of NAME_CODES) {
    if (named.has(code)) continue;
    const hit = text ? names.find((n) => text.includes(n)) : undefined;
    if (hit && ![...named.values()].some((v) => v.includes(hit))) {
      named.set(code, hit);
      codes.add(code);
    }
  }
  for (const c of codes) {
    if (!/^e\d{3,4}[a-i]?$/.test(c)) continue;
    if (c === 'e428' || c === 'e441') {
      // Jelatinin katkı maddesi kodu: isim olarak geçmiş gibi değerlendir.
      const g = RULES.find((r) => r.id === 'gelatin')!;
      if (!all.some((x) => x.id === 'gelatin')) all.push({ id: 'gelatin', status: g.status, kind: g.kind, match: c.toUpperCase(), reason: g.reason });
      continue;
    }
    const f = codeFinding(c);
    if (f && named.has(c)) f.match = `${named.get(c)} (${c.toUpperCase()})`;
    if (f && !all.some((x) => x.id === f.id)) all.push(f);
  }
  // Aynı maddenin hem adı hem kodu geçerse tek bulgu kalsın.
  const dupes: Record<string, string> = { emulsifier: 'code:e471', glycerin: 'code:e422', cysteine: 'code:e920', carmine: 'code:e120', gelatin: 'code:e441' };
  const hasPork = all.some((x) => x.id === 'pork');
  const findings0 = all.filter(
    (f) =>
      !(hasPork && f.id === 'meat') &&
      !Object.entries(dupes).some(([name, code]) => f.id === code && all.some((x) => x.id === name)),
  );

  // Vegan/vejetaryen etiketi hayvansal şüpheleri, helal sertifikası tüm şüpheleri giderir.
  // Alkol / alkolleşme riski: içindekilerde alkol açıkça yoksa aroma ve fermente maddelere bakılır.
  const alcoholRisk: Analysis['alcoholRisk'] = [];
  if (text && !findings0.some((f) => f.kind === 'alcohol')) {
    for (const r of ALCOHOL_RISK) {
      const hit = r.sub.find((w) => text.includes(w));
      if (hit) alcoholRisk.push({ kind: r.kind, match: hit });
    }
  }
  if (input.strictAlcohol) {
    for (const r of alcoholRisk) {
      findings0.push({
        id: `alcoholRisk:${r.kind}`,
        status: 'supheli',
        kind: 'alcohol',
        match: r.match,
        reason:
          r.kind === 'flavor'
            ? { tr: 'Aroma verici: taşıyıcı olarak etikette yazmayan alkol içerebilir (katı alkol ayarı).', de: 'Aroma: kann nicht angegebenen Alkohol als Trägerstoff enthalten (strenge Alkohol-Einstellung).', en: 'Flavoring: may contain undeclared alcohol as a carrier (strict alcohol setting).' }
            : { tr: 'Fermente madde: mayalanmayla doğal olarak alkol oluşabilir (katı alkol ayarı).', de: 'Fermentiert: bei der Gärung kann Alkohol entstehen (strenge Alkohol-Einstellung).', en: 'Fermented: alcohol can form during fermentation (strict alcohol setting).' },
      });
    }
  }

  const cleared: Finding[] = [];
  const findings: Finding[] = [];
  let clearedBy: Analysis['clearedBy'];
  for (const f of findings0) {
    let by: Analysis['clearedBy'];
    if (f.status === 'supheli') {
      const animalSide = f.kind === 'animal' || f.kind === 'meat' || f.kind === 'insect';
      if (certified) by = 'certified';
      else if (halalLogo) by = 'halalLogo';
      else if (vegan && animalSide) by = 'vegan';
      else if (kosher && animalSide) by = 'kosher';
      else if (vegetarian && VEGETARIAN_CLEARS.has(f.id)) by = 'vegetarian';
    }
    if (by) {
      cleared.push(f);
      clearedBy ??= by;
    } else findings.push(f);
  }
  const order: Record<Status, number> = { haram: 0, supheli: 1, helal: 2 };
  findings.sort((a, b) => order[a.status] - order[b.status]);

  const hasIngredients = text.length > 2 || codes.size > 0;
  let verdict: Verdict;
  if (findings.some((f) => f.status === 'haram')) verdict = 'haram';
  else if (certified || halalLogo) verdict = 'helal';
  else if (!hasIngredients) verdict = 'unknown';
  else if (findings.some((f) => f.status === 'supheli')) verdict = 'supheli';
  else verdict = 'helal';

  // Helal sertifikalı veya kurum logolu üründe kurum bunu denetler; ayrı uyarıya gerek yok.
  if (certified || halalLogo) alcoholRisk.length = 0;

  return { verdict, certified, vegan, vegetarian, findings, cleared, hasIngredients, halalLogo, clearedBy, alcoholRisk };
}
