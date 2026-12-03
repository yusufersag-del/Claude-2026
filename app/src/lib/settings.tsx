// Kullanıcı ayarları: konum, hesaplama yöntemi, mezhep. Telefonda kalıcı olarak saklanır.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import type { Place } from './cities';
import { CITIES } from './cities';
import { CalcSettings, suggestMethod } from './prayer';

export type Settings = CalcSettings & {
  place: Place;
  placeFromGps: boolean;
  methodChosenByUser: boolean;
};

const deviceTz = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul';
  } catch {
    return 'Europe/Istanbul';
  }
})();

// İlk açılışta cihazın saat dilimine uyan ilk şehir; yoksa İstanbul.
const defaultPlace = CITIES.find((c) => c.tz === deviceTz) ?? CITIES[0];

const DEFAULTS: Settings = {
  place: defaultPlace,
  placeFromGps: false,
  method: suggestMethod(defaultPlace.tz),
  methodChosenByUser: false,
  madhab: 'shafi',
  highLat: 'auto',
};

const KEY = 'settings.v1';

type Ctx = { settings: Settings; ready: boolean; update: (patch: Partial<Settings>) => void };
const SettingsContext = createContext<Ctx>({ settings: DEFAULTS, ready: false, update: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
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
