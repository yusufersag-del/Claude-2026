// Halalyst API — ortak ürün veri bankası.
// GET  /v1/products/:code  → en çok onaylanan içindekiler bilgisi
// POST /v1/products/:code  → kullanıcının girdiği içindekiler bilgisini kaydeder / onaylar
// GET  /v1/symbols/:code?client=…  → kullanıcıların bildirdiği paket sembolleri (helal, koşer, vegan)
// PUT  /v1/symbols/:code   → bu cihazın bildirdiği sembolleri günceller
interface Env {
  DB: D1Database;
  AI: Ai;
  OCR_MODEL: string;
}

const MAX_PER_DAY = 40; // bir cihazın günde gönderebileceği en fazla ürün
const OCR_PER_CLIENT_DAY = 25; // bir cihazın günde okutabileceği en fazla fotoğraf
const OCR_TOTAL_DAY = 400; // tüm kullanıcılar için günlük üst sınır (ücretsiz kotada kalmak için)
const OCR_PROMPT =
  'This photo shows a food package. Transcribe ONLY the ingredient list (Zutaten / İçindekiler / Ingredients) exactly as printed, ' +
  'in its original language, including E-numbers and percentages. Do not translate, explain or add anything. ' +
  'If there is no readable ingredient list, answer exactly: NONE';
const BARCODE_PER_CLIENT_DAY = 60; // fotoğraftan barkod okuma (cihazda okunamayanlar için)
const BARCODE_PROMPT =
  'This photo shows one or more retail product barcodes (EAN-13, EAN-8 or UPC-A). The photo may be rotated, sideways or upside down, ' +
  'and the package may be curved. For each barcode, read the human-readable digits printed under/beside the bars, in order from the ' +
  'start of the barcode to its end. Include the small single digits printed outside the bars at the start and at the end ' +
  '(UPC-A is printed like "0 12345 67890 5" = 12 digits; EAN-13 like "4 006381 333931" = 13 digits). ' +
  'Answer with only the digits of each barcode, one barcode per line, no spaces or other text. ' +
  'If no barcode digits are readable, answer exactly: NONE';

const SYMBOL_PROMPT =
  'Look at this food package photo and list ONLY certification symbols or label claims that are clearly visible. ' +
  'Allowed answers (use these exact keys): halal, kosher, kosher_dairy, kosher_meat, kosher_passover, kosher_plain_k, vegan, vegetarian, ' +
  'no_alcohol, no_gelatin, no_pork, and halal certifiers as cert:ifanca, cert:isna, cert:hma, cert:hfsaa, cert:hmc, cert:hfa, ' +
  'cert:halal_control, cert:ehz, cert:hqc, cert:halal_correct, cert:avs, cert:gimdes, cert:tse, cert:jakim, cert:mui. ' +
  'Kosher symbols: U in a circle (OU), COR, MK, K in a circle (OK), K in a star (Star-K), Kof-K, cRc in a triangle, KLBD; ' +
  'a D/DE next to it = kosher_dairy, M or Meat = kosher_meat, P = kosher_passover; a lone letter K without any shape = kosher_plain_k. ' +
  'Do not guess from the product type or ingredients; only report symbols or words you can actually see printed. ' +
  'Answer with the keys separated by commas, or exactly NONE.';
const SYMBOL_KEYS = new Set([
  'halal', 'kosher', 'kosher_dairy', 'kosher_meat', 'kosher_passover', 'kosher_plain_k', 'vegan', 'vegetarian',
  'no_alcohol', 'no_gelatin', 'no_pork',
  ...['ifanca', 'isna', 'hma', 'hfsaa', 'hmc', 'hfa', 'halal_control', 'ehz', 'hqc', 'halal_correct', 'avs', 'gimdes', 'tse', 'jakim', 'mui'].map((c) => `cert:${c}`),
]);

const BARCODE_MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct'];

async function vision(env: Env, model: string, prompt: string, image: string, maxTokens: number) {
  const out = (await env.AI.run(model as keyof AiModels, {
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } },
        ],
      },
    ],
    max_tokens: maxTokens,
    temperature: 0,
  } as never)) as { response?: unknown };
  const r = out.response;
  return (typeof r === 'string' ? r : r == null ? '' : JSON.stringify(r)).trim();
}

/** Okunan rakam dizilerinden, tek rakam eksik/fazla/yanlış varsayımıyla geçerli barkod adayları. */
function repairs(seqs: string[]) {
  const out = new Set<string>();
  for (const q of seqs) {
    if (q.length < 7 || q.length > 14) continue;
    const variants = new Set<string>();
    for (let i = 0; i <= q.length; i++) for (let d = 0; d <= 9; d++) variants.add(q.slice(0, i) + d + q.slice(i)); // eksik rakam
    for (let i = 0; i < q.length; i++) {
      variants.add(q.slice(0, i) + q.slice(i + 1)); // fazla rakam
      for (let d = 0; d <= 9; d++) variants.add(q.slice(0, i) + d + q.slice(i + 1)); // yanlış rakam
    }
    for (const v of variants) if (validGtin(v)) out.add(v);
  }
  return [...out];
}

/** Adaylardan veri bankamızda veya Open Food Facts'te gerçekten bulunan ilkini döner. */
async function firstExisting(env: Env, candidates: string[]) {
  if (!candidates.length || candidates.length > 60) return null;
  const marks = candidates.map(() => '?').join(',');
  const own = await env.DB.prepare(`SELECT code FROM entries WHERE code IN (${marks}) LIMIT 1`)
    .bind(...candidates)
    .first<{ code: string }>();
  if (own) return own.code;
  const found = await Promise.all(
    candidates.slice(0, 30).map(async (c) => {
      try {
        const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=code`, {
          headers: { 'User-Agent': 'Halalyst/0.1 (barcode check)' },
        });
        if (!r.ok) return null;
        const j = (await r.json()) as { status?: number };
        return j.status === 1 ? c : null;
      } catch {
        return null;
      }
    }),
  );
  const hits = found.filter((c): c is string => !!c);
  return hits.length === 1 ? hits[0] : null; // birden fazla aday varsa tahmin etmeyiz
}

/** 13 haneli ve 0 ile başlayan EAN, aynı ürünün 12 haneli UPC halidir. */
const normCode = (c: string) => (c.length === 13 && c.startsWith('0') ? c.slice(1) : c);

/** GTIN kontrol hanesi doğru mu (EAN-8, UPC-A, EAN-13, GTIN-14). */
function validGtin(code: string) {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false;
  const d = code.split('').map(Number);
  const check = d.pop()!;
  const sum = d.reverse().reduce((a, n, i) => a + n * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max) : '';

/** Aynı metnin küçük yazım farklarıyla tekrar sayılması için: küçük harf, noktalama ve boşluk farkları yok sayılır. */
async function textHash(text: string) {
  const norm = text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}%]+/gu, ' ').trim();
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(norm));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const CERTIFIERS = ['halal_control', 'ehz', 'hqc', 'halal_correct', 'hmc', 'hfa', 'gimdes', 'tse', 'hma', 'isna', 'ifanca', 'hfsaa', 'jakim', 'mui', 'other'];
const SYMBOLS = [
  'halal', 'kosher', 'kosher_dairy', 'vegan', 'vegetarian', 'no_alcohol', 'no_gelatin', 'no_pork',
  ...CERTIFIERS.map((c) => `cert:${c}`),
];

async function getSymbols(env: Env, code: string, client: string) {
  const { results } = await env.DB.prepare('SELECT symbol, COUNT(*) AS n, SUM(client = ?) AS mine FROM symbols WHERE code = ? GROUP BY symbol')
    .bind(client, code)
    .all<{ symbol: string; n: number; mine: number }>();
  const counts: Record<string, number> = {};
  const mine: string[] = [];
  for (const r of results) {
    counts[r.symbol] = r.n;
    if (r.mine) mine.push(r.symbol);
  }
  return json({ counts, mine });
}

/** Bu cihazın bu ürün için bildirdiği sembolleri verilen listeyle değiştirir. */
async function putSymbols(env: Env, code: string, req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const client = clean(body.client, 64);
  if (!/^[a-z0-9-]{16,64}$/.test(client)) return json({ error: 'bad_client' }, 400);
  const list = Array.isArray(body.symbols) ? [...new Set(body.symbols.filter((x): x is string => typeof x === 'string' && SYMBOLS.includes(x)))] : [];
  const now = Date.now();
  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM symbols WHERE client = ? AND created_at > ?')
    .bind(client, now - 86_400_000)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_PER_DAY * 3) return json({ error: 'rate_limited' }, 429);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM symbols WHERE code = ? AND client = ?').bind(code, client),
    ...list.map((sym) => env.DB.prepare('INSERT INTO symbols (code, client, symbol, created_at) VALUES (?, ?, ?, ?)').bind(code, client, sym, now)),
  ]);
  return getSymbols(env, code, client);
}

async function getProduct(env: Env, code: string) {
  const row = await env.DB.prepare(
    `SELECT code, name, brand, ingredients, confirmations, updated_at FROM entries
     WHERE code = ? ORDER BY confirmations DESC, updated_at DESC LIMIT 1`,
  )
    .bind(code)
    .first<{ code: string; name: string; brand: string; ingredients: string; confirmations: number; updated_at: number }>();
  if (!row) return json({ error: 'not_found' }, 404);
  return json({
    code: row.code,
    name: row.name,
    brand: row.brand,
    ingredientsText: row.ingredients,
    confirmations: row.confirmations,
    updatedAt: row.updated_at,
  });
}

async function postProduct(env: Env, code: string, req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const ingredients = clean(body.ingredientsText, 3000);
  const name = clean(body.name, 120);
  const brand = clean(body.brand, 80);
  const client = clean(body.client, 64);
  if (ingredients.length < 10) return json({ error: 'too_short' }, 400);
  if (!/^[a-z0-9-]{16,64}$/.test(client)) return json({ error: 'bad_client' }, 400);

  const now = Date.now();
  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM submissions WHERE client = ? AND created_at > ?')
    .bind(client, now - 86_400_000)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_PER_DAY) return json({ error: 'rate_limited' }, 429);

  const hash = await textHash(ingredients);
  const prev = await env.DB.prepare('SELECT text_hash FROM submissions WHERE code = ? AND client = ?')
    .bind(code, client)
    .first<{ text_hash: string }>();
  if (prev) return json({ status: 'already' });

  await env.DB.batch([
    env.DB.prepare('INSERT INTO submissions (code, client, text_hash, created_at) VALUES (?, ?, ?, ?)').bind(code, client, hash, now),
    env.DB.prepare(
      `INSERT INTO entries (code, name, brand, ingredients, text_hash, confirmations, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT (code, text_hash) DO UPDATE SET
         confirmations = confirmations + 1,
         name = CASE WHEN entries.name = '' THEN excluded.name ELSE entries.name END,
         brand = CASE WHEN entries.brand = '' THEN excluded.brand ELSE entries.brand END,
         updated_at = excluded.updated_at`,
    ).bind(code, name, brand, ingredients, hash, now, now),
  ]);
  return json({ status: 'saved' }, 201);
}

/** Fotoğraftaki içindekiler yazısını okur. Fotoğraf saklanmaz. */
async function ocr(env: Env, req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const image = typeof body.image === 'string' ? body.image.replace(/^data:image\/\w+;base64,/, '') : '';
  const client = clean(body.client, 64);
  if (!/^[a-z0-9-]{16,64}$/.test(client)) return json({ error: 'bad_client' }, 400);
  if (image.length < 1000 || image.length > 2_000_000 || !/^[A-Za-z0-9+/=]+$/.test(image)) return json({ error: 'bad_image' }, 400);
  const barcode = body.mode === 'barcode' || body.mode === 'symbols';
  const key = barcode ? `b:${client}` : client;
  const perClient = barcode ? BARCODE_PER_CLIENT_DAY : OCR_PER_CLIENT_DAY;

  const day = new Date().toISOString().slice(0, 10);
  const usage = await env.DB.prepare(
    `SELECT COALESCE(SUM(n), 0) AS total, COALESCE(SUM(CASE WHEN client = ? THEN n END), 0) AS mine FROM ocr_usage WHERE day = ?`,
  )
    .bind(key, day)
    .first<{ total: number; mine: number }>();
  if ((usage?.mine ?? 0) >= perClient || (usage?.total ?? 0) >= OCR_TOTAL_DAY) return json({ error: 'rate_limited' }, 429);
  await env.DB.prepare(
    'INSERT INTO ocr_usage (day, client, n) VALUES (?, ?, 1) ON CONFLICT (day, client) DO UPDATE SET n = n + 1',
  )
    .bind(day, key)
    .run();

  try {
    if (body.mode === 'symbols') {
      // İki model ayrı ayrı bakar; ikisinin bulduğu her şey önerilir (kullanıcı uygulamada onaylar).
      const reads = await Promise.allSettled(BARCODE_MODELS.map((m) => vision(env, m, SYMBOL_PROMPT, image, 120)));
      if (reads.every((r) => r.status === 'rejected')) throw (reads[0] as PromiseRejectedResult).reason;
      const found = new Set<string>();
      for (const r of reads) {
        if (r.status !== 'fulfilled') continue;
        const t = r.value.toLowerCase();
        const tokens = t.split(/[\s,;]+/).map((y) => y.replace(/[^a-z_:ⓤ]/g, ''));
        for (const x of tokens) if (SYMBOL_KEYS.has(x)) found.add(x);
        if (tokens.some((x) => x === 'u' || x === 'ou' || x === 'ⓤ')) found.add('kosher');
        // Modeller bazen anahtar yerine tarif yazıyor.
        if (/u in a circle|\(ou\)|\bou\b|ⓤ|\bcor\b|star-k|kof-k|klbd|\bcrc\b|\bmk\b|k in a circle|k in a star/.test(t)) found.add('kosher');
      }
      if (found.has('kosher_plain_k') && found.has('kosher')) found.delete('kosher_plain_k');
      const both = [...found];
      const debug = client.startsWith('claude-test') ? { raw: reads.map((r) => (r.status === 'fulfilled' ? r.value : 'ERR')) } : {};
      return json({ symbols: both, ...debug });
    }
    if (!barcode) {
      const text = await vision(env, env.OCR_MODEL, OCR_PROMPT, image, 900);
      if (!text || /^NONE\.?$/i.test(text)) return json({ error: 'no_text' }, 422);
      return json({ text: text.slice(0, 3000) });
    }
    // Barkod: iki model birlikte okur; biri yanılırsa diğeri tutabilir.
    const reads = await Promise.allSettled(BARCODE_MODELS.map((m) => vision(env, m, BARCODE_PROMPT, image, 120)));
    const seqs = reads.flatMap((r) => (r.status === 'fulfilled' ? (r.value.match(/\d[\d ]{5,20}\d/g) ?? []).map((c) => c.replace(/ /g, '')) : []));
    if (reads.every((r) => r.status === 'rejected')) throw (reads[0] as PromiseRejectedResult).reason;
    const perModel = reads.map((r) =>
      r.status === 'fulfilled' ? new Set((r.value.match(/\d[\d ]{5,20}\d/g) ?? []).map((c) => c.replace(/ /g, '')).filter(validGtin).map(normCode)) : new Set<string>(),
    );
    // 1) İki model aynı geçerli numarayı okuduysa kesin kabul.
    const agreed = [...perModel[0]].filter((c) => perModel.slice(1).every((m) => m.has(c)));
    if (agreed.length) return json({ codes: [...new Set(agreed.map(normCode))] });
    // 2) Geçerli adaylardan veri bankasında gerçekten bulunan.
    const exact = [...new Set(seqs.filter(validGtin))];
    const padded = [...new Set(seqs.filter((q) => q.length === 11 || q.length === 12).map((q) => '0' + q).filter(validGtin))];
    const direct = await firstExisting(env, [...exact, ...padded.filter((c) => !exact.includes(c))]);
    if (direct) return json({ codes: [normCode(direct)] });
    // 3) Bir rakam eksik veya yanlış okunduysa olası düzeltmeler: sadece gerçekten var olan ürün kabul edilir.
    const repaired = await firstExisting(env, repairs(seqs));
    if (repaired) return json({ codes: [normCode(repaired)] });
    // 4) Doğrulanamayan geçerli numara: kullanıcı fotoğrafla karşılaştırsın.
    if (exact.length) return json({ codes: [normCode(exact[0])], unverified: true });
    return json({ error: 'no_text', raw: seqs.join(' ').slice(0, 80) }, 422);
  } catch (e) {
    console.error('ocr failed', e);
    return json({ error: 'ocr_failed' }, 502);
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, service: 'halalyst-api' });
    if (url.pathname === '/v1/ocr' && req.method === 'POST') return ocr(env, req);
    const sm = url.pathname.match(/^\/v1\/symbols\/(\d{8,14})$/);
    if (sm && req.method === 'GET') return getSymbols(env, sm[1], clean(url.searchParams.get('client'), 64));
    if (sm && req.method === 'PUT') return putSymbols(env, sm[1], req);
    const m = url.pathname.match(/^\/v1\/products\/(\d{8,14})$/);
    if (!m) return json({ error: 'not_found' }, 404);
    if (req.method === 'GET') return getProduct(env, m[1]);
    if (req.method === 'POST') return postProduct(env, m[1], req);
    return json({ error: 'method_not_allowed' }, 405);
  },
};
