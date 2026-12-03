// Namaz vakti hesaplamaları. Açık kaynaklı ve dünyada yaygın kullanılan "adhan" kütüphanesini kullanır.
import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PolarCircleResolution,
  PrayerTimes,
  Qibla,
} from 'adhan';
import type { Place } from './cities';

export type MethodKey =
  | 'Turkey'
  | 'MuslimWorldLeague'
  | 'NorthAmerica'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'Karachi'
  | 'MoonsightingCommittee'
  | 'Singapore'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'France'
  | 'Tehran';

export type HighLatKey = 'auto' | 'middleofthenight' | 'seventhofthenight' | 'twilightangle';
export type MadhabKey = 'shafi' | 'hanafi';

export const METHODS: { key: MethodKey; label: string; note: string }[] = [
  { key: 'Turkey', label: 'Diyanet İşleri Başkanlığı', note: 'Türkiye ve Avrupa’daki Türk camileri. Resmî takvimle 1–2 dk fark olabilir.' },
  { key: 'MuslimWorldLeague', label: 'Dünya İslam Birliği (MWL)', note: 'Avrupa, Uzak Doğu ve pek çok ülkede varsayılan.' },
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee', note: 'İngiltere ve yüksek enlemler için önerilir.' },
  { key: 'NorthAmerica', label: 'ISNA (Kuzey Amerika)', note: 'ABD ve Kanada.' },
  { key: 'France', label: 'Fransa (UOIF, 12°)', note: 'Fransa’daki birçok cami.' },
  { key: 'UmmAlQura', label: 'Ümmü’l-Kurâ (Mekke)', note: 'Suudi Arabistan.' },
  { key: 'Egyptian', label: 'Mısır Genel Araştırma Kurumu', note: 'Mısır, Afrika, Suriye, Lübnan.' },
  { key: 'Karachi', label: 'Karaçi İslami İlimler Üni.', note: 'Pakistan, Hindistan, Bangladeş, Afganistan.' },
  { key: 'Singapore', label: 'Singapur / Malezya (JAKIM)', note: 'Singapur, Malezya, Endonezya.' },
  { key: 'Dubai', label: 'Dubai (BAE)', note: 'Birleşik Arap Emirlikleri.' },
  { key: 'Qatar', label: 'Katar', note: 'Katar.' },
  { key: 'Kuwait', label: 'Kuveyt', note: 'Kuveyt.' },
  { key: 'Tehran', label: 'Tahran Jeofizik Enstitüsü', note: 'İran (Caferî).' },
];

export const HIGH_LAT_OPTIONS: { key: HighLatKey; label: string; note: string }[] = [
  { key: 'auto', label: 'Otomatik (önerilen)', note: 'Enleme göre en uygun kural seçilir.' },
  { key: 'middleofthenight', label: 'Gecenin yarısı', note: 'İmsak ve yatsı gecenin ortasını geçmez.' },
  { key: 'seventhofthenight', label: 'Gecenin yedide biri', note: 'Kuzey Avrupa’da sık kullanılır.' },
  { key: 'twilightangle', label: 'Açıya göre oran', note: 'Fecir açısına göre gece oranlanır.' },
];

// Bulunulan saat dilimine göre önerilen hesaplama yöntemi.
export function suggestMethod(tz: string): MethodKey {
  if (tz === 'Europe/Istanbul' || tz === 'Asia/Nicosia' || tz === 'Asia/Baku') return 'Turkey';
  if (tz === 'Europe/London') return 'MoonsightingCommittee';
  if (tz === 'Europe/Paris') return 'France';
  if (tz === 'Asia/Riyadh') return 'UmmAlQura';
  if (tz === 'Asia/Dubai') return 'Dubai';
  if (tz === 'Asia/Qatar') return 'Qatar';
  if (tz === 'Asia/Kuwait') return 'Kuwait';
  if (tz === 'Asia/Tehran') return 'Tehran';
  if (tz === 'Africa/Cairo') return 'Egyptian';
  if (['Asia/Karachi', 'Asia/Kolkata', 'Asia/Dhaka', 'Asia/Kabul'].includes(tz)) return 'Karachi';
  if (['Asia/Kuala_Lumpur', 'Asia/Singapore', 'Asia/Jakarta'].includes(tz)) return 'Singapore';
  if (tz.startsWith('America/')) return 'NorthAmerica';
  // Avrupa'daki Türk toplumunun çoğu Diyanet takvimini kullanır.
  if (tz.startsWith('Europe/')) return 'Turkey';
  return 'MuslimWorldLeague';
}

function buildParams(method: MethodKey): CalculationParameters {
  if (method === 'France') {
    const p = CalculationMethod.Other();
    p.fajrAngle = 12;
    p.ishaAngle = 12;
    return p;
  }
  return CalculationMethod[method]();
}

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const PRAYER_NAMES: Record<PrayerKey, string> = {
  fajr: 'İmsak',
  sunrise: 'Güneş',
  dhuhr: 'Öğle',
  asr: 'İkindi',
  maghrib: 'Akşam',
  isha: 'Yatsı',
};

export const PRAYER_ORDER: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export type CalcSettings = { method: MethodKey; madhab: MadhabKey; highLat: HighLatKey };

export type DayTimes = { key: PrayerKey; name: string; time: Date }[];

// --- Saat dilimi yardımcıları ---

// Bir anın, verilen saat dilimindeki yıl/ay/gün değerleri.
export function ymdIn(date: Date, tz: string): { y: number; m: number; d: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const y = get('year');
    const m = get('month');
    const d = get('day');
    if (y && m && d) return { y, m, d };
  } catch {}
  return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() };
}

export function formatTime(date: Date, tz: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

export function formatLongDate(date: Date, tz: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: tz,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

const HIJRI_MONTHS = [
  'Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir',
  'Recep', 'Şâban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce',
];

// Hicri tarih (Ümmü'l-Kurâ takvimi). Desteklenmeyen cihazlarda boş döner.
export function formatHijri(date: Date, tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      timeZone: tz,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(date);
    const day = parts.find((p) => p.type === 'day')?.value;
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const year = parts.find((p) => (p.type as string) === 'year' || (p.type as string) === 'relatedYear')?.value;
    if (!day || !month || !year) return '';
    return `${day} ${HIJRI_MONTHS[month - 1]} ${year.replace(/\D/g, '')}`;
  } catch {
    return '';
  }
}

// --- Vakit hesapları ---

export function computeDay(place: Place, s: CalcSettings, base: Date, dayOffset = 0): DayTimes {
  const { y, m, d } = ymdIn(base, place.tz);
  // adhan, tarihin yıl/ay/gün kısmını kullanır; şehrin yerel tarihini veriyoruz.
  const date = new Date(y, m - 1, d + dayOffset, 12);
  const coords = new Coordinates(place.lat, place.lng);
  const params = buildParams(s.method);
  params.madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = s.highLat === 'auto' ? HighLatitudeRule.recommended(coords) : s.highLat;
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum;
  const pt = new PrayerTimes(coords, date, params);
  return PRAYER_ORDER.map((key) => ({ key, name: PRAYER_NAMES[key], time: pt[key] }));
}

export function currentAndNext(place: Place, s: CalcSettings, now: Date) {
  const today = computeDay(place, s, now, 0);
  const next = today.find((p) => p.time.getTime() > now.getTime()) ?? computeDay(place, s, now, 1)[0];
  const passed = today.filter((p) => p.time.getTime() <= now.getTime());
  const current = passed.length ? passed[passed.length - 1] : computeDay(place, s, now, -1)[5];
  return { today, current, next };
}

export function qiblaDirection(place: Place): number {
  return Qibla(new Coordinates(place.lat, place.lng));
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':');
}
