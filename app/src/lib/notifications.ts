// Vakit bildirimleri: önümüzdeki günlerin vakitlerini telefonun kendi bildirim sistemine planlar.
// İnternet veya sunucu gerekmez. iOS aynı anda en fazla 64 planlı bildirime izin verdiği için
// en yakın ~60 bildirimi planlıyoruz; uygulama her açıldığında liste yenilenir ve ileri uzar.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Dict, Lang } from './i18n';
import { planNotifications } from './notificationPlan';
import type { Settings } from './settings';

export const notificationsSupported = Platform.OS === 'ios' || Platform.OS === 'android';

const CHANNEL_ID = 'prayer-times';

if (notificationsSupported) {
  // Uygulama açıkken gelen bildirim de gösterilsin ve ses çalsın.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureChannel(t: Dict) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: t.notif.channel,
    // eslint-disable-next-line import/namespace -- AndroidImportance is re-exported; the lint plugin misses enums
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
}

/** Bildirim izni ister. İzin varsa veya verilirse true döner. */
export async function ensurePermission(t: Dict): Promise<boolean> {
  if (!notificationsSupported) return false;
  await ensureChannel(t); // Android 13+: izin penceresi bir kanal oluşturulduktan sonra çıkar
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Tüm planlı bildirimleri silip yeniden planlar. Bildirimler kapalıysa sadece siler.
 * Dönen değer: planlanan son bildirimin zamanı (yoksa null).
 */
export async function reschedule(settings: Settings, t: Dict, lang: Lang): Promise<Date | null> {
  if (!notificationsSupported) return null;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.notif.enabled) return null;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return null;
  await ensureChannel(t);
  const plan = planNotifications(settings, t, lang);
  for (const item of plan) {
    await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: item.date, channelId: CHANNEL_ID },
    });
  }
  return plan.length ? plan[plan.length - 1].date : null;
}

export async function sendTest(t: Dict) {
  if (!notificationsSupported) return;
  await ensureChannel(t);
  await Notifications.scheduleNotificationAsync({
    content: { title: t.notif.testTitle, body: t.notif.testBody, sound: 'default' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL_ID },
  });
}

// Planlanan son bildirim zamanı; Ayarlar ekranında bilgi olarak gösterilir.
let lastScheduled: Date | null = null;
const listeners = new Set<(d: Date | null) => void>();
export const getLastScheduled = () => lastScheduled;
export function onScheduledChange(fn: (d: Date | null) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
export function setLastScheduled(d: Date | null) {
  lastScheduled = d;
  listeners.forEach((fn) => fn(d));
}
