// Open Food Facts: 3 milyondan fazla ürünün açık (ücretsiz) veritabanı. Almanya'da kapsamı çok iyidir.
// Barkoddan ürün adını, içindekileri, katkı maddelerini ve etiketleri (helal, vegan...) çeker.
import type { Lang } from './strings';

export type Product = {
  code: string;
  name: string;
  brand: string;
  image?: string;
  ingredientsText: string;
  additives: string[];
  labels: string[];
};

const FIELDS = [
  'code',
  'product_name',
  'product_name_de',
  'product_name_tr',
  'product_name_en',
  'brands',
  'image_front_small_url',
  'ingredients_text',
  'ingredients_text_de',
  'ingredients_text_tr',
  'ingredients_text_en',
  'additives_tags',
  'labels_tags',
  'ingredients_analysis_tags',
].join(',');

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

function pick(p: Raw, base: string, lang: Lang) {
  const order = lang === 'en' ? ['en', 'fr', 'de', 'tr'] : [lang, lang === 'tr' ? 'de' : 'tr', 'en', 'fr'];
  for (const l of order) {
    const v = str(p[`${base}_${l}`]);
    if (v) return v;
  }
  return str(p[base]);
}

export class NotFoundError extends Error {}

/** Barkodu sadeleştirir; geçerli bir barkod değilse null döner. */
export function cleanBarcode(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 14 ? digits : null;
}

export async function fetchProduct(code: string, lang: Lang): Promise<Product> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Halalyst/0.1 (mobile app)' } });
  if (res.status === 404) throw new NotFoundError(code);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { status?: number; product?: Raw };
  const p = json.product;
  if (!p || json.status === 0) throw new NotFoundError(code);
  // Her iki dildeki içindekiler metni birleştirilir: biri eksikse diğeri yakalar.
  const texts = new Set([pick(p, 'ingredients_text', lang), str(p.ingredients_text)].filter(Boolean));
  return {
    code,
    name: pick(p, 'product_name', lang),
    brand: str(p.brands).split(',')[0]?.trim() ?? '',
    image: str(p.image_front_small_url) || undefined,
    ingredientsText: [...texts].join('\n'),
    additives: arr(p.additives_tags),
    labels: [...arr(p.labels_tags), ...arr(p.ingredients_analysis_tags)],
  };
}
