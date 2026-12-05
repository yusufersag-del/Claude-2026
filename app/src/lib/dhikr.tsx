// Zikirmatik verileri ve kayıtları.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteDhikrPhoto } from './dhikrPhoto';
import { createContext, ReactNode, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type Dhikr = {
  id: string;
  arabic: string;
  reading: string; // Türkçe okunuşu
  readingDe?: string; // Almanca arayüzde gösterilen okunuş
  meaning: string;
  meaningDe?: string;
  meaningEn?: string;
  target: number;
  custom?: boolean;
  photo?: string; // zikir metninin fotoğrafı (dosya adı, sadece cihazda)
};

export const PRESETS: Dhikr[] = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللّٰهِ', reading: 'Sübhânallah', readingDe: 'Subhānallāh', meaning: 'Allah her türlü eksiklikten uzaktır.', meaningDe: 'Gepriesen sei Allah, frei von jedem Makel.', meaningEn: 'Glory be to Allah, free of every imperfection.', target: 33 },
  { id: 'elhamdulillah', arabic: 'اَلْحَمْدُ لِلّٰهِ', reading: 'Elhamdülillah', readingDe: 'Alhamdulillāh', meaning: 'Hamd Allah’a mahsustur.', meaningDe: 'Alles Lob gebührt Allah.', meaningEn: 'All praise is due to Allah.', target: 33 },
  { id: 'allahuekber', arabic: 'اَللّٰهُ اَكْبَرُ', reading: 'Allâhu Ekber', readingDe: 'Allāhu akbar', meaning: 'Allah en büyüktür.', meaningDe: 'Allah ist der Größte.', meaningEn: 'Allah is the Greatest.', target: 33 },
  { id: 'tevhid', arabic: 'لَا اِلٰهَ اِلَّا اللّٰهُ', reading: 'Lâ ilâhe illallah', readingDe: 'Lā ilāha illallāh', meaning: 'Allah’tan başka ilah yoktur.', meaningDe: 'Es gibt keinen Gott außer Allah.', meaningEn: 'There is no god but Allah.', target: 100 },
  { id: 'estagfirullah', arabic: 'اَسْتَغْفِرُ اللّٰهَ', reading: 'Estağfirullah', readingDe: 'Astaghfirullāh', meaning: 'Allah’tan bağışlanma dilerim.', meaningDe: 'Ich bitte Allah um Vergebung.', meaningEn: 'I seek forgiveness from Allah.', target: 100 },
  { id: 'salavat', arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ', reading: 'Allâhümme salli alâ Muhammed', readingDe: 'Allāhumma salli ʿalā Muhammad', meaning: 'Allah’ım, Muhammed’e salât eyle.', meaningDe: 'O Allah, segne Muhammad.', meaningEn: 'O Allah, send blessings upon Muhammad.', target: 100 },
  { id: 'hasbunallah', arabic: 'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيلُ', reading: 'Hasbünallâhu ve ni‘mel vekîl', readingDe: 'Hasbunallāhu wa niʿmal-wakīl', meaning: 'Allah bize yeter, O ne güzel vekildir.', meaningDe: 'Allah genügt uns, und Er ist der beste Sachwalter.', target: 100 },
  { id: 'lahavle', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ اِلَّا بِاللّٰهِ', reading: 'Lâ havle ve lâ kuvvete illâ billâh', readingDe: 'Lā hawla wa lā quwwata illā billāh', meaning: 'Güç ve kuvvet ancak Allah’tandır.', meaningDe: 'Es gibt keine Macht und Kraft außer bei Allah.', target: 100 },
];

// Namaz sonrası tesbihat sırası.
export const TESBIHAT = ['subhanallah', 'elhamdulillah', 'allahuekber'];

type Stored = {
  counts: Record<string, number>;
  custom: Dhikr[];
  activeId: string;
  allTime: number;
  today: { date: string; count: number };
  haptics: boolean;
  tesbihat: boolean;
};

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const INITIAL: Stored = {
  counts: {},
  custom: [],
  activeId: 'subhanallah',
  allTime: 0,
  today: { date: todayStr(), count: 0 },
  haptics: true,
  tesbihat: false,
};

const KEY = 'dhikr.v1';

type Ctx = {
  state: Stored;
  all: Dhikr[];
  active: Dhikr;
  count: number;
  /** Bir sayı ekler. Dönen değer: 'tick' | 'target' (hedefe ulaşıldı) */
  increment: () => 'tick' | 'target';
  undo: () => void;
  reset: () => void;
  select: (id: string) => void;
  addCustom: (reading: string, target: number, photo?: string) => void;
  removeCustom: (id: string) => void;
  setOption: (patch: Partial<Pick<Stored, 'haptics' | 'tesbihat'>>) => void;
};

const DhikrContext = createContext<Ctx | null>(null);

export function DhikrProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>(INITIAL);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...INITIAL, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => (loaded.current = true));
  }, []);

  // Değişiklikleri kısa bir gecikmeyle kaydet (her dokunuşta diske yazmamak için).
  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [state]);

  const all = [...PRESETS, ...state.custom];
  const active = all.find((d) => d.id === state.activeId) ?? PRESETS[0];
  const count = state.counts[active.id] ?? 0;

  // Çok hızlı dokunuşlarda doğru saymak için en güncel durumu bir ref'te de tutuyoruz.
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  const increment = (): 'tick' | 'target' => {
    const s = stateRef.current;
    const list = [...PRESETS, ...s.custom];
    const cur = list.find((d) => d.id === s.activeId) ?? PRESETS[0];
    const nextCount = (s.counts[cur.id] ?? 0) + 1;
    const reached = nextCount % cur.target === 0;
    const t = todayStr();
    const counts = { ...s.counts, [cur.id]: nextCount };
    let activeId = cur.id;
    // Tesbihat modunda hedefe ulaşınca sıradaki zikre geç.
    if (reached && s.tesbihat) {
      const i = TESBIHAT.indexOf(cur.id);
      if (i >= 0 && i < TESBIHAT.length - 1) {
        activeId = TESBIHAT[i + 1];
        counts[activeId] = 0;
      }
    }
    const next: Stored = {
      ...s,
      counts,
      activeId,
      allTime: s.allTime + 1,
      today: { date: t, count: s.today.date === t ? s.today.count + 1 : 1 },
    };
    stateRef.current = next;
    setState(next);
    return reached ? 'target' : 'tick';
  };

  const undo = () =>
    setState((s) => {
      const c = s.counts[active.id] ?? 0;
      if (c <= 0) return s;
      return {
        ...s,
        counts: { ...s.counts, [active.id]: c - 1 },
        allTime: Math.max(0, s.allTime - 1),
        today: { ...s.today, count: Math.max(0, s.today.count - 1) },
      };
    });

  const reset = () =>
    setState((s) => {
      const counts = { ...s.counts, [active.id]: 0 };
      if (s.tesbihat) TESBIHAT.forEach((id) => (counts[id] = 0));
      return { ...s, counts, activeId: s.tesbihat ? TESBIHAT[0] : s.activeId };
    });

  const select = (id: string) => setState((s) => ({ ...s, activeId: id }));

  const addCustom = (reading: string, target: number, photo?: string) =>
    setState((s) => {
      const id = `custom-${Date.now()}`;
      const d: Dhikr = { id, arabic: '', reading, meaning: '', target, custom: true, photo };
      return { ...s, custom: [...s.custom, d], activeId: id, tesbihat: false };
    });

  const removeCustom = (id: string) => {
    deleteDhikrPhoto(state.custom.find((d) => d.id === id)?.photo);
    setState((s) => ({
      ...s,
      custom: s.custom.filter((d) => d.id !== id),
      activeId: s.activeId === id ? PRESETS[0].id : s.activeId,
    }));
  };

  const setOption = (patch: Partial<Pick<Stored, 'haptics' | 'tesbihat'>>) =>
    setState((s) => {
      const next = { ...s, ...patch };
      if (patch.tesbihat) {
        next.activeId = TESBIHAT[0];
        TESBIHAT.forEach((id) => (next.counts = { ...next.counts, [id]: 0 }));
      }
      return next;
    });

  return (
    <DhikrContext.Provider
      value={{ state, all, active, count, increment, undo, reset, select, addCustom, removeCustom, setOption }}
    >
      {children}
    </DhikrContext.Provider>
  );
}

export function useDhikr() {
  const ctx = useContext(DhikrContext);
  if (!ctx) throw new Error('useDhikr, DhikrProvider içinde kullanılmalı');
  return ctx;
}
