// Konum izni verilmediğinde seçilebilecek şehirler.
// lat/lng: enlem/boylam, tz: saat dilimi (IANA adı).
export type Place = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  tz: string;
};

export const CITIES: Place[] = [
  // Türkiye
  { name: 'İstanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul' },
  { name: 'Ankara', country: 'Türkiye', lat: 39.9334, lng: 32.8597, tz: 'Europe/Istanbul' },
  { name: 'İzmir', country: 'Türkiye', lat: 38.4237, lng: 27.1428, tz: 'Europe/Istanbul' },
  { name: 'Bursa', country: 'Türkiye', lat: 40.1885, lng: 29.061, tz: 'Europe/Istanbul' },
  { name: 'Antalya', country: 'Türkiye', lat: 36.8969, lng: 30.7133, tz: 'Europe/Istanbul' },
  { name: 'Konya', country: 'Türkiye', lat: 37.8746, lng: 32.4932, tz: 'Europe/Istanbul' },
  { name: 'Adana', country: 'Türkiye', lat: 37.0, lng: 35.3213, tz: 'Europe/Istanbul' },
  { name: 'Gaziantep', country: 'Türkiye', lat: 37.0662, lng: 37.3833, tz: 'Europe/Istanbul' },
  { name: 'Kayseri', country: 'Türkiye', lat: 38.7312, lng: 35.4787, tz: 'Europe/Istanbul' },
  { name: 'Trabzon', country: 'Türkiye', lat: 41.0027, lng: 39.7168, tz: 'Europe/Istanbul' },
  { name: 'Erzurum', country: 'Türkiye', lat: 39.9055, lng: 41.2658, tz: 'Europe/Istanbul' },
  { name: 'Diyarbakır', country: 'Türkiye', lat: 37.9144, lng: 40.2306, tz: 'Europe/Istanbul' },
  { name: 'Samsun', country: 'Türkiye', lat: 41.2867, lng: 36.33, tz: 'Europe/Istanbul' },
  // Almanya
  { name: 'Berlin', country: 'Almanya', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' },
  { name: 'Köln', country: 'Almanya', lat: 50.9375, lng: 6.9603, tz: 'Europe/Berlin' },
  { name: 'Hamburg', country: 'Almanya', lat: 53.5511, lng: 9.9937, tz: 'Europe/Berlin' },
  { name: 'Münih', country: 'Almanya', lat: 48.1351, lng: 11.582, tz: 'Europe/Berlin' },
  { name: 'Frankfurt', country: 'Almanya', lat: 50.1109, lng: 8.6821, tz: 'Europe/Berlin' },
  { name: 'Stuttgart', country: 'Almanya', lat: 48.7758, lng: 9.1829, tz: 'Europe/Berlin' },
  { name: 'Düsseldorf', country: 'Almanya', lat: 51.2277, lng: 6.7735, tz: 'Europe/Berlin' },
  { name: 'Duisburg', country: 'Almanya', lat: 51.4344, lng: 6.7623, tz: 'Europe/Berlin' },
  { name: 'Dortmund', country: 'Almanya', lat: 51.5136, lng: 7.4653, tz: 'Europe/Berlin' },
  // Avrupa
  { name: 'Amsterdam', country: 'Hollanda', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam' },
  { name: 'Rotterdam', country: 'Hollanda', lat: 51.9244, lng: 4.4777, tz: 'Europe/Amsterdam' },
  { name: 'Lahey', country: 'Hollanda', lat: 52.0705, lng: 4.3007, tz: 'Europe/Amsterdam' },
  { name: 'Brüksel', country: 'Belçika', lat: 50.8503, lng: 4.3517, tz: 'Europe/Brussels' },
  { name: 'Anvers', country: 'Belçika', lat: 51.2194, lng: 4.4025, tz: 'Europe/Brussels' },
  { name: 'Paris', country: 'Fransa', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
  { name: 'Lyon', country: 'Fransa', lat: 45.764, lng: 4.8357, tz: 'Europe/Paris' },
  { name: 'Strazburg', country: 'Fransa', lat: 48.5734, lng: 7.7521, tz: 'Europe/Paris' },
  { name: 'Viyana', country: 'Avusturya', lat: 48.2082, lng: 16.3738, tz: 'Europe/Vienna' },
  { name: 'Zürih', country: 'İsviçre', lat: 47.3769, lng: 8.5417, tz: 'Europe/Zurich' },
  { name: 'Basel', country: 'İsviçre', lat: 47.5596, lng: 7.5886, tz: 'Europe/Zurich' },
  { name: 'Londra', country: 'Birleşik Krallık', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
  { name: 'Birmingham', country: 'Birleşik Krallık', lat: 52.4862, lng: -1.8904, tz: 'Europe/London' },
  { name: 'Manchester', country: 'Birleşik Krallık', lat: 53.4808, lng: -2.2426, tz: 'Europe/London' },
  { name: 'Stockholm', country: 'İsveç', lat: 59.3293, lng: 18.0686, tz: 'Europe/Stockholm' },
  { name: 'Oslo', country: 'Norveç', lat: 59.9139, lng: 10.7522, tz: 'Europe/Oslo' },
  { name: 'Kopenhag', country: 'Danimarka', lat: 55.6761, lng: 12.5683, tz: 'Europe/Copenhagen' },
  { name: 'Helsinki', country: 'Finlandiya', lat: 60.1699, lng: 24.9384, tz: 'Europe/Helsinki' },
  { name: 'Milano', country: 'İtalya', lat: 45.4642, lng: 9.19, tz: 'Europe/Rome' },
  { name: 'Roma', country: 'İtalya', lat: 41.9028, lng: 12.4964, tz: 'Europe/Rome' },
  { name: 'Madrid', country: 'İspanya', lat: 40.4168, lng: -3.7038, tz: 'Europe/Madrid' },
  { name: 'Saraybosna', country: 'Bosna-Hersek', lat: 43.8563, lng: 18.4131, tz: 'Europe/Sarajevo' },
  { name: 'Üsküp', country: 'Kuzey Makedonya', lat: 41.9981, lng: 21.4254, tz: 'Europe/Skopje' },
  { name: 'Lefkoşa', country: 'KKTC', lat: 35.1856, lng: 33.3823, tz: 'Asia/Nicosia' },
  { name: 'Bakü', country: 'Azerbaycan', lat: 40.4093, lng: 49.8671, tz: 'Asia/Baku' },
  // Orta Doğu, Asya, Afrika
  { name: 'Mekke', country: 'Suudi Arabistan', lat: 21.3891, lng: 39.8579, tz: 'Asia/Riyadh' },
  { name: 'Medine', country: 'Suudi Arabistan', lat: 24.5247, lng: 39.5692, tz: 'Asia/Riyadh' },
  { name: 'Dubai', country: 'BAE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' },
  { name: 'Doha', country: 'Katar', lat: 25.2854, lng: 51.531, tz: 'Asia/Qatar' },
  { name: 'Kahire', country: 'Mısır', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' },
  { name: 'Kudüs', country: 'Filistin', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' },
  { name: 'Kuala Lumpur', country: 'Malezya', lat: 3.139, lng: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { name: 'Cakarta', country: 'Endonezya', lat: -6.2088, lng: 106.8456, tz: 'Asia/Jakarta' },
  { name: 'Karaçi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, tz: 'Asia/Karachi' },
  // Amerika, Avustralya
  { name: 'New York', country: 'ABD', lat: 40.7128, lng: -74.006, tz: 'America/New_York' },
  { name: 'Chicago', country: 'ABD', lat: 41.8781, lng: -87.6298, tz: 'America/Chicago' },
  { name: 'Los Angeles', country: 'ABD', lat: 34.0522, lng: -118.2437, tz: 'America/Los_Angeles' },
  { name: 'Toronto', country: 'Kanada', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' },
  { name: 'Sidney', country: 'Avustralya', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney' },
  { name: 'Melbourne', country: 'Avustralya', lat: -37.8136, lng: 144.9631, tz: 'Australia/Melbourne' },
];

// Arama yaparken Türkçe karakterleri sadeleştir (ı→i, ş→s ...).
export function normalize(s: string) {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
