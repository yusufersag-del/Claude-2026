// Konum izni verilmediğinde seçilebilecek şehirler.
// lat/lng: enlem/boylam, tz: saat dilimi (IANA adı).
export type Place = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  tz: string;
  de?: string; // Almanca adı farklıysa
};

export const CITIES: Place[] = [
  // Türkiye
  { name: 'İstanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul', de: 'Istanbul' },
  { name: 'Ankara', country: 'Türkiye', lat: 39.9334, lng: 32.8597, tz: 'Europe/Istanbul' },
  { name: 'İzmir', country: 'Türkiye', lat: 38.4237, lng: 27.1428, tz: 'Europe/Istanbul', de: 'Izmir' },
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
  { name: 'Hamburg', country: 'Almanya', lat: 53.5511, lng: 9.9937, tz: 'Europe/Berlin' },
  { name: 'Münih', country: 'Almanya', lat: 48.1351, lng: 11.582, tz: 'Europe/Berlin', de: 'München' },
  { name: 'Köln', country: 'Almanya', lat: 50.9375, lng: 6.9603, tz: 'Europe/Berlin' },
  { name: 'Frankfurt', country: 'Almanya', lat: 50.1109, lng: 8.6821, tz: 'Europe/Berlin', de: 'Frankfurt am Main' },
  { name: 'Stuttgart', country: 'Almanya', lat: 48.7758, lng: 9.1829, tz: 'Europe/Berlin' },
  { name: 'Düsseldorf', country: 'Almanya', lat: 51.2277, lng: 6.7735, tz: 'Europe/Berlin' },
  { name: 'Dortmund', country: 'Almanya', lat: 51.5136, lng: 7.4653, tz: 'Europe/Berlin' },
  { name: 'Essen', country: 'Almanya', lat: 51.4556, lng: 7.0116, tz: 'Europe/Berlin' },
  { name: 'Duisburg', country: 'Almanya', lat: 51.4344, lng: 6.7623, tz: 'Europe/Berlin' },
  { name: 'Bochum', country: 'Almanya', lat: 51.4818, lng: 7.2162, tz: 'Europe/Berlin' },
  { name: 'Gelsenkirchen', country: 'Almanya', lat: 51.5177, lng: 7.0857, tz: 'Europe/Berlin' },
  { name: 'Wuppertal', country: 'Almanya', lat: 51.2562, lng: 7.1508, tz: 'Europe/Berlin' },
  { name: 'Bielefeld', country: 'Almanya', lat: 52.0302, lng: 8.5325, tz: 'Europe/Berlin' },
  { name: 'Bonn', country: 'Almanya', lat: 50.7374, lng: 7.0982, tz: 'Europe/Berlin' },
  { name: 'Münster', country: 'Almanya', lat: 51.9607, lng: 7.6261, tz: 'Europe/Berlin' },
  { name: 'Mannheim', country: 'Almanya', lat: 49.4875, lng: 8.466, tz: 'Europe/Berlin' },
  { name: 'Karlsruhe', country: 'Almanya', lat: 49.0069, lng: 8.4037, tz: 'Europe/Berlin' },
  { name: 'Hannover', country: 'Almanya', lat: 52.3759, lng: 9.732, tz: 'Europe/Berlin' },
  { name: 'Bremen', country: 'Almanya', lat: 53.0793, lng: 8.8017, tz: 'Europe/Berlin' },
  { name: 'Nürnberg', country: 'Almanya', lat: 49.4521, lng: 11.0767, tz: 'Europe/Berlin' },
  { name: 'Augsburg', country: 'Almanya', lat: 48.3705, lng: 10.8978, tz: 'Europe/Berlin' },
  { name: 'Leipzig', country: 'Almanya', lat: 51.3397, lng: 12.3731, tz: 'Europe/Berlin' },
  { name: 'Dresden', country: 'Almanya', lat: 51.0504, lng: 13.7373, tz: 'Europe/Berlin' },
  { name: 'Wiesbaden', country: 'Almanya', lat: 50.0782, lng: 8.2398, tz: 'Europe/Berlin' },
  { name: 'Mainz', country: 'Almanya', lat: 49.9929, lng: 8.2473, tz: 'Europe/Berlin' },
  { name: 'Offenbach', country: 'Almanya', lat: 50.0956, lng: 8.7761, tz: 'Europe/Berlin', de: 'Offenbach am Main' },
  { name: 'Darmstadt', country: 'Almanya', lat: 49.8728, lng: 8.6512, tz: 'Europe/Berlin' },
  { name: 'Aachen', country: 'Almanya', lat: 50.7753, lng: 6.0839, tz: 'Europe/Berlin' },
  { name: 'Mönchengladbach', country: 'Almanya', lat: 51.1805, lng: 6.4428, tz: 'Europe/Berlin' },
  { name: 'Krefeld', country: 'Almanya', lat: 51.3388, lng: 6.5853, tz: 'Europe/Berlin' },
  { name: 'Hagen', country: 'Almanya', lat: 51.3671, lng: 7.4633, tz: 'Europe/Berlin' },
  { name: 'Hamm', country: 'Almanya', lat: 51.6739, lng: 7.815, tz: 'Europe/Berlin' },
  { name: 'Herne', country: 'Almanya', lat: 51.5369, lng: 7.2009, tz: 'Europe/Berlin' },
  { name: 'Recklinghausen', country: 'Almanya', lat: 51.6141, lng: 7.1979, tz: 'Europe/Berlin' },
  { name: 'Kiel', country: 'Almanya', lat: 54.3233, lng: 10.1228, tz: 'Europe/Berlin' },
  { name: 'Heilbronn', country: 'Almanya', lat: 49.1427, lng: 9.2109, tz: 'Europe/Berlin' },
  { name: 'Pforzheim', country: 'Almanya', lat: 48.8922, lng: 8.6946, tz: 'Europe/Berlin' },
  { name: 'Ulm', country: 'Almanya', lat: 48.4011, lng: 9.9876, tz: 'Europe/Berlin' },
  { name: 'Freiburg', country: 'Almanya', lat: 47.999, lng: 7.8421, tz: 'Europe/Berlin', de: 'Freiburg im Breisgau' },
  { name: 'Ludwigshafen', country: 'Almanya', lat: 49.4774, lng: 8.4452, tz: 'Europe/Berlin', de: 'Ludwigshafen am Rhein' },
  { name: 'Kassel', country: 'Almanya', lat: 51.3127, lng: 9.4797, tz: 'Europe/Berlin' },
  { name: 'Göppingen', country: 'Almanya', lat: 48.7032, lng: 9.6524, tz: 'Europe/Berlin' },
  { name: 'Reutlingen', country: 'Almanya', lat: 48.4914, lng: 9.2043, tz: 'Europe/Berlin' },
  // Avrupa
  { name: 'Amsterdam', country: 'Hollanda', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam' },
  { name: 'Rotterdam', country: 'Hollanda', lat: 51.9244, lng: 4.4777, tz: 'Europe/Amsterdam' },
  { name: 'Lahey', country: 'Hollanda', lat: 52.0705, lng: 4.3007, tz: 'Europe/Amsterdam', de: 'Den Haag' },
  { name: 'Brüksel', country: 'Belçika', lat: 50.8503, lng: 4.3517, tz: 'Europe/Brussels', de: 'Brüssel' },
  { name: 'Anvers', country: 'Belçika', lat: 51.2194, lng: 4.4025, tz: 'Europe/Brussels', de: 'Antwerpen' },
  { name: 'Paris', country: 'Fransa', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
  { name: 'Lyon', country: 'Fransa', lat: 45.764, lng: 4.8357, tz: 'Europe/Paris' },
  { name: 'Strazburg', country: 'Fransa', lat: 48.5734, lng: 7.7521, tz: 'Europe/Paris', de: 'Straßburg' },
  { name: 'Viyana', country: 'Avusturya', lat: 48.2082, lng: 16.3738, tz: 'Europe/Vienna', de: 'Wien' },
  { name: 'Zürih', country: 'İsviçre', lat: 47.3769, lng: 8.5417, tz: 'Europe/Zurich', de: 'Zürich' },
  { name: 'Basel', country: 'İsviçre', lat: 47.5596, lng: 7.5886, tz: 'Europe/Zurich' },
  { name: 'Londra', country: 'Birleşik Krallık', lat: 51.5074, lng: -0.1278, tz: 'Europe/London', de: 'London' },
  { name: 'Birmingham', country: 'Birleşik Krallık', lat: 52.4862, lng: -1.8904, tz: 'Europe/London' },
  { name: 'Manchester', country: 'Birleşik Krallık', lat: 53.4808, lng: -2.2426, tz: 'Europe/London' },
  { name: 'Stockholm', country: 'İsveç', lat: 59.3293, lng: 18.0686, tz: 'Europe/Stockholm' },
  { name: 'Oslo', country: 'Norveç', lat: 59.9139, lng: 10.7522, tz: 'Europe/Oslo' },
  { name: 'Kopenhag', country: 'Danimarka', lat: 55.6761, lng: 12.5683, tz: 'Europe/Copenhagen', de: 'Kopenhagen' },
  { name: 'Helsinki', country: 'Finlandiya', lat: 60.1699, lng: 24.9384, tz: 'Europe/Helsinki' },
  { name: 'Milano', country: 'İtalya', lat: 45.4642, lng: 9.19, tz: 'Europe/Rome', de: 'Mailand' },
  { name: 'Roma', country: 'İtalya', lat: 41.9028, lng: 12.4964, tz: 'Europe/Rome', de: 'Rom' },
  { name: 'Madrid', country: 'İspanya', lat: 40.4168, lng: -3.7038, tz: 'Europe/Madrid' },
  { name: 'Saraybosna', country: 'Bosna-Hersek', lat: 43.8563, lng: 18.4131, tz: 'Europe/Sarajevo', de: 'Sarajevo' },
  { name: 'Üsküp', country: 'Kuzey Makedonya', lat: 41.9981, lng: 21.4254, tz: 'Europe/Skopje', de: 'Skopje' },
  { name: 'Lefkoşa', country: 'KKTC', lat: 35.1856, lng: 33.3823, tz: 'Asia/Nicosia', de: 'Nikosia' },
  { name: 'Bakü', country: 'Azerbaycan', lat: 40.4093, lng: 49.8671, tz: 'Asia/Baku', de: 'Baku' },
  // Orta Doğu, Asya, Afrika
  { name: 'Mekke', country: 'Suudi Arabistan', lat: 21.3891, lng: 39.8579, tz: 'Asia/Riyadh', de: 'Mekka' },
  { name: 'Medine', country: 'Suudi Arabistan', lat: 24.5247, lng: 39.5692, tz: 'Asia/Riyadh', de: 'Medina' },
  { name: 'Dubai', country: 'BAE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' },
  { name: 'Doha', country: 'Katar', lat: 25.2854, lng: 51.531, tz: 'Asia/Qatar' },
  { name: 'Kahire', country: 'Mısır', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo', de: 'Kairo' },
  { name: 'Kudüs', country: 'Filistin', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem', de: 'Jerusalem' },
  { name: 'Kuala Lumpur', country: 'Malezya', lat: 3.139, lng: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { name: 'Cakarta', country: 'Endonezya', lat: -6.2088, lng: 106.8456, tz: 'Asia/Jakarta', de: 'Jakarta' },
  { name: 'Karaçi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, tz: 'Asia/Karachi', de: 'Karatschi' },
  // Amerika, Avustralya
  { name: 'New York', country: 'ABD', lat: 40.7128, lng: -74.006, tz: 'America/New_York' },
  { name: 'Chicago', country: 'ABD', lat: 41.8781, lng: -87.6298, tz: 'America/Chicago' },
  { name: 'Los Angeles', country: 'ABD', lat: 34.0522, lng: -118.2437, tz: 'America/Los_Angeles' },
  { name: 'Toronto', country: 'Kanada', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' },
  { name: 'Mississauga', country: 'Kanada', lat: 43.589, lng: -79.6441, tz: 'America/Toronto' },
  { name: 'Ottawa', country: 'Kanada', lat: 45.4215, lng: -75.6972, tz: 'America/Toronto' },
  { name: 'Montreal', country: 'Kanada', lat: 45.5019, lng: -73.5674, tz: 'America/Toronto', de: 'Montreal' },
  { name: 'Calgary', country: 'Kanada', lat: 51.0447, lng: -114.0719, tz: 'America/Edmonton' },
  { name: 'Edmonton', country: 'Kanada', lat: 53.5461, lng: -113.4938, tz: 'America/Edmonton' },
  { name: 'Vancouver', country: 'Kanada', lat: 49.2827, lng: -123.1207, tz: 'America/Vancouver' },
  { name: 'Winnipeg', country: 'Kanada', lat: 49.8954, lng: -97.1385, tz: 'America/Winnipeg' },
  { name: 'Houston', country: 'ABD', lat: 29.7604, lng: -95.3698, tz: 'America/Chicago' },
  { name: 'Dallas', country: 'ABD', lat: 32.7767, lng: -96.797, tz: 'America/Chicago' },
  { name: 'Dearborn', country: 'ABD', lat: 42.3223, lng: -83.1763, tz: 'America/Detroit' },
  { name: 'Washington', country: 'ABD', lat: 38.9072, lng: -77.0369, tz: 'America/New_York' },
  { name: 'Philadelphia', country: 'ABD', lat: 39.9526, lng: -75.1652, tz: 'America/New_York' },
  { name: 'Atlanta', country: 'ABD', lat: 33.749, lng: -84.388, tz: 'America/New_York' },
  { name: 'Minneapolis', country: 'ABD', lat: 44.9778, lng: -93.265, tz: 'America/Chicago' },
  { name: 'San Francisco', country: 'ABD', lat: 37.7749, lng: -122.4194, tz: 'America/Los_Angeles' },
  { name: 'Sidney', country: 'Avustralya', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney', de: 'Sydney' },
  { name: 'Melbourne', country: 'Avustralya', lat: -37.8136, lng: 144.9631, tz: 'Australia/Melbourne' },
];

const COUNTRY_DE: Record<string, string> = {
  Türkiye: 'Türkei', Almanya: 'Deutschland', Hollanda: 'Niederlande', Belçika: 'Belgien', Fransa: 'Frankreich',
  Avusturya: 'Österreich', İsviçre: 'Schweiz', 'Birleşik Krallık': 'Vereinigtes Königreich', İsveç: 'Schweden',
  Norveç: 'Norwegen', Danimarka: 'Dänemark', Finlandiya: 'Finnland', İtalya: 'Italien', İspanya: 'Spanien',
  'Bosna-Hersek': 'Bosnien-Herzegowina', 'Kuzey Makedonya': 'Nordmazedonien', KKTC: 'Nordzypern', Azerbaycan: 'Aserbaidschan',
  'Suudi Arabistan': 'Saudi-Arabien', BAE: 'VAE', Katar: 'Katar', Mısır: 'Ägypten', Filistin: 'Palästina',
  Malezya: 'Malaysia', Endonezya: 'Indonesien', Pakistan: 'Pakistan', ABD: 'USA', Kanada: 'Kanada', Avustralya: 'Australien',
};

const COUNTRY_EN: Record<string, string> = {
  Türkiye: 'Türkiye', Almanya: 'Germany', Hollanda: 'Netherlands', Belçika: 'Belgium', Fransa: 'France',
  Avusturya: 'Austria', İsviçre: 'Switzerland', 'Birleşik Krallık': 'United Kingdom', İsveç: 'Sweden',
  Norveç: 'Norway', Danimarka: 'Denmark', Finlandiya: 'Finland', İtalya: 'Italy', İspanya: 'Spain',
  'Bosna-Hersek': 'Bosnia and Herzegovina', 'Kuzey Makedonya': 'North Macedonia', KKTC: 'Northern Cyprus', Azerbaycan: 'Azerbaijan',
  'Suudi Arabistan': 'Saudi Arabia', BAE: 'UAE', Katar: 'Qatar', Mısır: 'Egypt', Filistin: 'Palestine',
  Malezya: 'Malaysia', Endonezya: 'Indonesia', Pakistan: 'Pakistan', ABD: 'USA', Kanada: 'Canada', Avustralya: 'Australia',
};

// İngilizce adı Türkçe adından farklı olan şehirler (Almanca adı İngilizceyle aynı olanlar için `de` kullanılır).
const CITY_EN: Record<string, string> = {
  İstanbul: 'Istanbul', İzmir: 'Izmir', Diyarbakır: 'Diyarbakir', Münih: 'Munich', Köln: 'Cologne', Frankfurt: 'Frankfurt',
  Nürnberg: 'Nuremberg', Düsseldorf: 'Düsseldorf', Lahey: 'The Hague', Brüksel: 'Brussels', Anvers: 'Antwerp',
  Strazburg: 'Strasbourg', Viyana: 'Vienna', Zürih: 'Zurich', Londra: 'London', Kopenhag: 'Copenhagen', Milano: 'Milan',
  Roma: 'Rome', Saraybosna: 'Sarajevo', Üsküp: 'Skopje', Lefkoşa: 'Nicosia', Bakü: 'Baku', Mekke: 'Mecca', Medine: 'Medina',
  Kahire: 'Cairo', Kudüs: 'Jerusalem', Cakarta: 'Jakarta', Karaçi: 'Karachi', Sidney: 'Sydney', Freiburg: 'Freiburg',
  Offenbach: 'Offenbach', Ludwigshafen: 'Ludwigshafen', Montreal: 'Montreal',
};

export const placeName = (p: Place, lang: 'tr' | 'de' | 'en') =>
  lang === 'de' ? p.de ?? p.name : lang === 'en' ? CITY_EN[p.name] ?? p.name : p.name;
export const placeCountry = (p: Place, lang: 'tr' | 'de' | 'en') =>
  lang === 'de' ? COUNTRY_DE[p.country] ?? p.country : lang === 'en' ? COUNTRY_EN[p.country] ?? p.country : p.country;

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
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
