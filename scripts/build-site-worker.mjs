// site/ klasöründeki dosyaları tek bir Cloudflare Worker dosyasına paketler (dist-site/worker.js).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };
const files = {};
for (const name of readdirSync('site')) {
  const type = TYPES[extname(name)];
  if (!type) continue;
  files['/' + name] = { type, body: readFileSync(join('site', name)).toString('base64') };
}

const code = `const FILES = ${JSON.stringify(files)};
const bin = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
export default {
  fetch(req) {
    const url = new URL(req.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    let path = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!FILES[path] && FILES[path + '.html']) path += '.html';
    const f = FILES[path];
    if (!f) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    return new Response(bin(f.body), { headers: { 'content-type': f.type, 'cache-control': 'public, max-age=3600' } });
  },
};
`;
mkdirSync('dist-site', { recursive: true });
writeFileSync('dist-site/worker.js', code);
console.log('Paketlendi:', Object.keys(files).join(', '));
