// Halalyst API — ortak ürün veri bankası.
// GET  /v1/products/:code  → en çok onaylanan içindekiler bilgisi
// POST /v1/products/:code  → kullanıcının girdiği içindekiler bilgisini kaydeder / onaylar
interface Env {
  DB: D1Database;
}

const MAX_PER_DAY = 40; // bir cihazın günde gönderebileceği en fazla ürün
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

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, service: 'halalyst-api' });
    const m = url.pathname.match(/^\/v1\/products\/(\d{8,14})$/);
    if (!m) return json({ error: 'not_found' }, 404);
    if (req.method === 'GET') return getProduct(env, m[1]);
    if (req.method === 'POST') return postProduct(env, m[1], req);
    return json({ error: 'method_not_allowed' }, 405);
  },
};
