// Kullanıcı ayarları: konum, hesaplama yöntemi, mezhep, dil, bildirimler. Telefonda kalıcı olarak saklanır.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import type { Place } from './cities';
import { CITIES } from './cities';
import type { LangSetting } from './i18n';
import { CalcSettings, PrayerKey, suggestMethod } from './prayer';

export type NotifSettings = {
  enabled: boolean;
  prayers: Record<PrayerKey, boolean>;
  beforeMin: number; // vakitten kaç dakika önce hatırlatılsın (0 = kapalı)
};

export type Settings = CalcSettings & {
  place: Place;
  placeFromGps: boolean;
  methodChosenByUser: boolean;
  lang: LangSetting;
  notif: NotifSettings;
  notifPromptDone: boolean; // ana ekrandaki "bildirimleri aç" kartı gösterildi mi
  strictAlcohol: boolean; // katı alkol hassasiyeti: aroma ve fermente maddeler şüpheli sayılır
};

const deviceTz = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Berlin';
  } catch {
    return 'Europe/Berlin';
  }
})();

// İlk açılışta cihazın saat dilimine uyan ilk şehir; yoksa Berlin (ilk hedef pazar Almanya).
const defaultPlace = CITIES.find((c) => c.tz === deviceTz) ?? CITIES.find((c) => c.name === 'Berlin')!;

const DEFAULT_NOTIF: NotifSettings = {
  enabled: false,
  prayers: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
  beforeMin: 0,
};

const DEFAULTS: Settings = {
  place: defaultPlace,
  placeFromGps: false,
  method: suggestMethod(defaultPlace.tz),
  methodChosenByUser: false,
  madhab: 'shafi',
  highLat: 'auto',
  offsets: {},
  lang: 'auto',
  notif: DEFAULT_NOTIF,
  notifPromptDone: false,
  strictAlcohol: false,
};

const KEY = 'settings.v1';

// Eski bir sürümden kalan kayıtlarda eksik alanları varsayılanlarla tamamla.
function merge(saved: Partial<Settings>): Settings {
  return {
    ...DEFAULTS,
    ...saved,
    notif: {
      ...DEFAULT_NOTIF,
      ...saved.notif,
      prayers: { ...DEFAULT_NOTIF.prayers, ...saved.notif?.prayers },
    },
  };
}

type Ctx = { settings: Settings; ready: boolean; update: (patch: Partial<Settings>) => void };
const SettingsContext = createContext<Ctx>({ settings: DEFAULTS, ready: false, update: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setSettings(merge(JSON.parse(raw)));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = (patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      // Konum değiştiğinde, kullanıcı elle seçmediyse yöntemi de bölgeye göre öner.
      if (patch.place && !next.methodChosenByUser) next.method = suggestMethod(patch.place.tz);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  return <SettingsContext.Provider value={{ settings, ready, update }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
export { deviceTz };
