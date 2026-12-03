// Hangi bildirimin ne zaman gönderileceğini hesaplar. Saf fonksiyon: telefon API'si kullanmaz, test edilebilir.
import { placeName } from './cities';
import type { Dict, Lang } from './i18n';
import { computeDay, formatTime } from './prayer';
import type { Settings } from './settings';

export const MAX_SCHEDULED = 60; // iOS aynı anda en fazla 64 planlı bildirime izin verir
const DAYS_AHEAD = 8;

export type Planned = { date: Date; title: string; body: string };

/** Planlanacak bildirimlerin listesini hesaplar (saf fonksiyon, test edilebilir). */
export function planNotifications(settings: Settings, t: Dict, lang: Lang, now = new Date()): Planned[] {
  const { place, notif } = settings;
  const city = placeName(place, lang);
  const items: Planned[] = [];
  for (let day = 0; day < DAYS_AHEAD; day++) {
    for (const p of computeDay(place, settings, now, day)) {
      if (!notif.prayers[p.key]) continue;
      const time = formatTime(p.time, place.tz, t.locale);
      const name = t.prayers[p.key];
      if (p.key === 'sunrise') {
        items.push({ date: p.time, title: t.notif.sunriseTitle, body: t.notif.sunriseBody(time) });
        continue;
      }
      items.push({ date: p.time, title: t.notif.atTitle(name), body: t.notif.atBody(city, time) });
      if (notif.beforeMin > 0) {
        items.push({
          date: new Date(p.time.getTime() - notif.beforeMin * 60_000),
          title: t.notif.beforeTitle(name, notif.beforeMin),
          body: t.notif.beforeBody(city, time),
        });
      }
    }
  }
  const upcoming = items
    .filter((i) => i.date.getTime() > now.getTime() + 10_000)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, MAX_SCHEDULED - 1);
  // Son bildirimden sonra "uygulamayı açın" hatırlatması: kullanıcı uzun süre açmazsa bildirimler sessizce bitmesin.
  const last = upcoming[upcoming.length - 1];
  if (last) {
    upcoming.push({ date: new Date(last.date.getTime() + 30 * 60_000), title: t.notif.refillTitle, body: t.notif.refillBody });
  }
  return upcoming;
}
