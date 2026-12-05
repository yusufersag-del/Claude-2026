// Son sorgulanan ürünler (telefonda saklanır, en fazla 30 kayıt).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import type { Verdict } from './halalEngine';

export type ScanItem = { code: string; name: string; brand: string; verdict: Verdict; certified?: boolean; at: number };

const KEY = 'scans.v1';
const MAX = 30;
let cache: ScanItem[] | null = null;
const listeners = new Set<(items: ScanItem[]) => void>();

async function load(): Promise<ScanItem[]> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as ScanItem[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function emit(items: ScanItem[]) {
  cache = items;
  listeners.forEach((fn) => fn(items));
  AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
}

export async function addScan(item: ScanItem) {
  const items = await load();
  emit([item, ...items.filter((i) => i.code !== item.code)].slice(0, MAX));
}

export async function clearScans() {
  emit([]);
}

export function useScanHistory() {
  const [items, setItems] = useState<ScanItem[]>(cache ?? []);
  useEffect(() => {
    listeners.add(setItems);
    load().then(setItems);
    return () => void listeners.delete(setItems);
  }, []);
  return items;
}
