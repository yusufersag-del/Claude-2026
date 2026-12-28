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

// Ayarlar ekranında gösterilen sıra. Yazılar i18n.tsx içinde.
export const METHOD_KEYS: MethodKey[] = [
  'Turkey', 'MuslimWorldLeague', 'MoonsightingCommittee', 'NorthAmerica', 'France', 'UmmAlQura',
  'Egyptian', 'Karachi', 'Singapore', 'Dubai', 'Qatar', 'Kuwait', 'Tehran',
];

export const HIGH_LAT_KEYS: HighLatKey[] = ['auto', 'middleofthenight', 'seventhofthenight', 'twilightangle'];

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

export const PRAYER_ORDER: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

// offsets: kullanıcının her vakte elle eklediği dakika (+ ileri, - geri).
export type Offsets = Partial<Record<PrayerKey, number>>;
export type CalcSettings = { method: MethodKey; madhab: MadhabKey; highLat: HighLatKey; offsets?: Offsets };

export type DayTimes = { key: PrayerKey; time: Date }[];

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

export function formatTime(date: Date, tz: string, locale = 'tr-TR'): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

export function formatLongDate(date: Date, tz: string, locale = 'tr-TR'): string {
  try {
    return new Intl.DateTimeFormat(locale, {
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

// Hicri tarih (Ümmü'l-Kurâ takvimi). Desteklenmeyen cihazlarda boş döner.
export function formatHijri(date: Date, tz: string, months: string[]): string {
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
    return `${day} ${months[month - 1]} ${year.replace(/\D/g, '')}`;
  } catch {
    return '';
  }
}

// --- Vakit hesapları ---

// Diyanet'in yurt dışı için yayınladığı takvimlerle karşılaştırılarak bulundu (26 Avrupa ve 3 Türkiye şehrinin 2027 yıllık
// tabloları): sabah 18°; yatsı Türkiye enlemlerinde 17°, daha kuzeyde 16°. Yazın, alacakaranlık çok uzun sürdüğünde sabah ve yatsı gecenin belli bir oranıyla
// sınırlanır; oran enleme göre biraz değişir. Ortalama fark 1-2 dakika.
const MINUTE = 60_000;
function diyanetNightPart(lat: number): number {
  const a = Math.abs(lat);
  if (a <= 46) return 0.252;
  if (a >= 48.6) return 0.213;
  return 0.252 + ((a - 46) / 2.6) * (0.213 - 0.252);
}

function diyanetTimes(coords: Coordinates, date: Date, madhab: (typeof Madhab)[keyof typeof Madhab]): Record<PrayerKey, Date> {
  const ishaAngle = Math.abs(coords.latitude) < 41.5 ? 17 : 16;
  const params = CalculationMethod.Turkey();
  params.fajrAngle = 18;
  params.ishaAngle = ishaAngle;
  params.madhab = madhab;
  params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum;
  const pt = new PrayerTimes(coords, date, params);
  const out: Record<PrayerKey, Date> = {
    fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha,
  };
  // Düzeltmesiz (temkinsiz) gün doğumu ve batımı.
  const rawParams = CalculationMethod.Other();
  rawParams.fajrAngle = 18;
  rawParams.ishaAngle = ishaAngle;
  rawParams.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  rawParams.polarCircleResolution = PolarCircleResolution.AqrabYaum;
  const raw = new PrayerTimes(coords, date, rawParams);
  const rise = raw.sunrise.getTime();
  const set = raw.maghrib.getTime();
  if (!Number.isFinite(rise) || !Number.isFinite(set) || set <= rise) return out;
  const night = 24 * 60 * MINUTE - (set - rise);
  const part = diyanetNightPart(coords.latitude);
  const fajrLimit = rise - part * night;
  const ishaLimit = set + part * 0.9 * night;
  if (!Number.isFinite(out.fajr.getTime()) || out.fajr.getTime() < fajrLimit) out.fajr = new Date(Math.round(fajrLimit / MINUTE) * MINUTE);
  if (!Number.isFinite(out.isha.getTime()) || out.isha.getTime() > ishaLimit) out.isha = new Date(Math.round(ishaLimit / MINUTE) * MINUTE);
  return out;
}

export function computeDay(place: Place, s: CalcSettings, base: Date, dayOffset = 0): DayTimes {
  const { y, m, d } = ymdIn(base, place.tz);
  // adhan, tarihin yıl/ay/gün kısmını kullanır; şehrin yerel tarihini veriyoruz.
  const date = new Date(y, m - 1, d + dayOffset, 12);
  const coords = new Coordinates(place.lat, place.lng);
  const madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  let times: Record<PrayerKey, Date>;
  if (s.method === 'Turkey') {
    // Diyanet kendi yüksek enlem kuralını kullanır; kullanıcının yüksek enlem ayarı burada geçerli değildir.
    times = diyanetTimes(coords, date, madhab);
  } else {
    const params = buildParams(s.method);
    params.madhab = madhab;
    params.highLatitudeRule = s.highLat === 'auto' ? HighLatitudeRule.recommended(coords) : s.highLat;
    params.polarCircleResolution = PolarCircleResolution.AqrabYaum;
    const pt = new PrayerTimes(coords, date, params);
    times = { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha };
  }
  return PRAYER_ORDER.map((key) => {
    const off = s.offsets?.[key] ?? 0;
    return { key, time: off ? new Date(times[key].getTime() + off * MINUTE) : times[key] };
  });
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
