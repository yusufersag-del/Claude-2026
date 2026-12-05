// Halalyst API — ortak ürün veri bankası.
// GET  /v1/products/:code  → en çok onaylanan içindekiler bilgisi
// POST /v1/products/:code  → kullanıcının girdiği içindekiler bilgisini kaydeder / onaylar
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
  'This photo shows one or more product barcodes (EAN-13, EAN-8, UPC). Read the digits printed under each barcode. ' +
  'Answer with only the digits of each barcode, one barcode per line, no spaces or other text. ' +
  'If no barcode digits are readable, answer exactly: NONE';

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
  'access-control-allow-methods': 'GET, POST, OPTIONS',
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
  const barcode = body.mode === 'barcode';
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
    const out = (await env.AI.run(env.OCR_MODEL as keyof AiModels, {
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: barcode ? BARCODE_PROMPT : OCR_PROMPT },
            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } },
          ],
        },
      ],
      max_tokens: barcode ? 120 : 900,
      temperature: 0,
    } as never)) as { response?: string };
    const text = (out.response ?? '').trim();
    if (barcode) {
      const codes = [...new Set((text.match(/\d[\d ]{6,20}\d/g) ?? []).map((c) => c.replace(/ /g, '')))].filter(validGtin);
      if (!codes.length) return json({ error: 'no_text' }, 422);
      return json({ codes });
    }
    if (!text || /^NONE\.?$/i.test(text)) return json({ error: 'no_text' }, 422);
    return json({ text: text.slice(0, 3000) });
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
    const m = url.pathname.match(/^\/v1\/products\/(\d{8,14})$/);
    if (!m) return json({ error: 'not_found' }, 404);
    if (req.method === 'GET') return getProduct(env, m[1]);
    if (req.method === 'POST') return postProduct(env, m[1], req);
    return json({ error: 'method_not_allowed' }, 405);
  },
};
