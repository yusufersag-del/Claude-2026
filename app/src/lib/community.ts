// Halalyst ortak veri bankası: Open Food Facts'te bulunmayan ürünlerin içindekiler bilgisini
// kullanıcılar birlikte oluşturur. Kişisel bilgi gönderilmez; sadece barkod, ürün adı,
// içindekiler metni ve rastgele bir uygulama kimliği.
import AsyncStorage from '@react-native-async-storage/async-storage';

const API = 'https://api.gethalalyst.com/v1/products/';
const CLIENT_KEY = 'client.v1';

export type CommunityProduct = {
  code: string;
  name: string;
  brand: string;
  ingredientsText: string;
  confirmations: number;
};

let clientId: string | null = null;
export async function getClientId() {
  if (clientId) return clientId;
  clientId = await AsyncStorage.getItem(CLIENT_KEY);
  if (!clientId) {
    const hex = () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0');
    clientId = `${hex()}${hex()}-${hex()}${hex()}`;
    await AsyncStorage.setItem(CLIENT_KEY, clientId);
  }
  return clientId;
}

/** Veri bankasında bu barkod için bilgi varsa döner; yoksa veya bağlantı yoksa null. */
export async function fetchCommunity(code: string): Promise<CommunityProduct | null> {
  try {
    const res = await fetch(API + code);
    if (!res.ok) return null;
    const p = (await res.json()) as CommunityProduct;
    return p.ingredientsText ? p : null;
  } catch {
    return null;
  }
}

/** Kullanıcının girdiği içindekiler bilgisini paylaşır. Hata olursa sessizce geçer. */
export async function shareCommunity(code: string, data: { name: string; brand: string; ingredientsText: string }) {
  try {
    const client = await getClientId();
    const res = await fetch(API + code, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...data, client }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export type SymbolKey = 'halal' | 'kosher' | 'kosher_dairy' | 'vegan' | 'vegetarian' | 'no_alcohol' | 'no_gelatin' | 'no_pork';
/** Helal sertifika kurumu: 'cert:gimdes' gibi. */
export type CertKey = `cert:${string}`;
export type SymbolInfo = { counts: Partial<Record<SymbolKey | CertKey, number>>; mine: (SymbolKey | CertKey)[] };
const SYMBOLS_API = 'https://api.gethalalyst.com/v1/symbols/';

/** Kullanıcıların bu ürün için bildirdiği paket sembolleri. Bağlantı yoksa null. */
export async function fetchSymbols(code: string): Promise<SymbolInfo | null> {
  try {
    const res = await fetch(`${SYMBOLS_API}${code}?client=${await getClientId()}`);
    return res.ok ? ((await res.json()) as SymbolInfo) : null;
  } catch {
    return null;
  }
}

/** Bu cihazın bildirdiği sembolleri kaydeder; güncel sayıları döner. */
export async function saveSymbols(code: string, symbols: (SymbolKey | CertKey)[]): Promise<SymbolInfo | null> {
  try {
    const res = await fetch(SYMBOLS_API + code, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client: await getClientId(), symbols }),
    });
    return res.ok ? ((await res.json()) as SymbolInfo) : null;
  } catch {
    return null;
  }
}

/**
 * Sonucu etkileyen semboller: kullanıcının kendi işaretledikleri veya en az iki kişinin bildirdikleri.
 * Tek kişinin bildirimi herkesin sonucunu değiştirmesin diye.
 * Döner: 'halal_cert' (tanınmış kurum logosu), 'vegan', 'kosher', 'vegetarian'.
 */
export function effectiveSymbols(info: SymbolInfo | null): string[] {
  if (!info) return [];
  const mine = new Set<string>(info.mine);
  const ok = (k: string) => mine.has(k) || ((info.counts as Record<string, number | undefined>)[k] ?? 0) >= 2;
  const out: string[] = [];
  if (Object.keys(info.counts).some((k) => k.startsWith('cert:') && k !== 'cert:other' && ok(k))) out.push('halal_cert');
  for (const k of ['vegan', 'kosher', 'vegetarian']) if (ok(k)) out.push(k);
  return out;
}
