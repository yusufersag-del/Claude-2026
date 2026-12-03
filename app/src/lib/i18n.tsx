// Dil seçimi: cihaz diline göre otomatik veya kullanıcının seçtiği dil. Metinler strings.ts içinde.
import { getLocales } from 'expo-localization';
import { useSettings } from './settings';
import { DICTS, Lang } from './strings';

export type { Dict, Lang } from './strings';
export type LangSetting = 'auto' | Lang;

export function deviceLang(): Lang {
  try {
    const code = getLocales()[0]?.languageCode;
    return code === 'de' ? 'de' : 'tr';
  } catch {
    return 'tr';
  }
}

export const resolveLang = (s: LangSetting): Lang => (s === 'auto' ? deviceLang() : s);

export function useT() {
  const { settings } = useSettings();
  const lang = resolveLang(settings.lang);
  return { t: DICTS[lang], lang };
}
