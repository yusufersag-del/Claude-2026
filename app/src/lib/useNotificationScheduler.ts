// Ayarlar değiştiğinde veya uygulama ön plana geldiğinde bildirimleri yeniden planlar.
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useT } from './i18n';
import { notificationsSupported, reschedule, setLastScheduled } from './notifications';
import { useSettings } from './settings';

export function useNotificationScheduler() {
  const { settings, ready } = useSettings();
  const { t, lang } = useT();
  const latest = useRef({ settings, t, lang });
  useEffect(() => {
    latest.current = { settings, t, lang };
  });

  // Bildirim sonucunu etkileyen ayarlar değişince (kısa gecikmeyle) yeniden planla.
  const key = JSON.stringify([
    settings.place, settings.method, settings.madhab, settings.highLat, settings.offsets, settings.notif, lang,
  ]);

  useEffect(() => {
    if (!ready || !notificationsSupported) return;
    const timer = setTimeout(() => {
      const { settings: s, t: d, lang: l } = latest.current;
      reschedule(s, d, l).then(setLastScheduled).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [ready, key]);

  // Uygulama her ön plana geldiğinde listeyi ileri uzat.
  useEffect(() => {
    if (!notificationsSupported) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      const { settings: s, t: d, lang: l } = latest.current;
      reschedule(s, d, l).then(setLastScheduled).catch(() => {});
    });
    return () => sub.remove();
  }, []);
}
