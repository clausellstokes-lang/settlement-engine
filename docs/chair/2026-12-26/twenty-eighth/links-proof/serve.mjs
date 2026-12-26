/**
 * A small server that answers as Vercel does for this site: a file of dist first (a folder by its index.html), then the rewrites of
 * vercel.json in their order, with the two functions of api/ run in the web form and a made-up database behind them.
 * Its reading of `has`, of a named part and of the visitor's query is hand-made; what Vercel's own package makes of the file is in STATE-links.md.
 *   node docs/chair/2026-12-26/twenty-eighth/links-proof/serve.mjs [port]
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.argv[2] || 4188);
const HERE = `http://localhost:${PORT}`;
process.env.VITE_SUPABASE_URL = `${HERE}/made-up-database`;
process.env.VITE_SUPABASE_ANON_KEY = 'made-up';
const functions = {
  '/api/gallery-meta': (await import('../../../../../api/gallery-meta.js')).default,
  '/api/meta-shell': (await import('../../../../../api/meta-shell.js')).default,
};
const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const ROWS = {
  withpicture: { name: 'Oakmere', tier: 'town', population: 640, maker_name: 'SaltwickSam', gallery_image_url: 'https://pictures.test/oakmere.jpg' },
  nopicture: { name: 'Duskhollow', tier: 'village', population: 310, maker_name: 'MarrowQuill', gallery_image_url: null },
};
const PRIVATE = { privatelink: { name: 'Hidden Wick', tier: 'thorp', unlisted: true, author_name: 'QuietQuill', dossier: { population: 41 } } };
function database(rpc, body) {
  if (rpc === 'get_gallery_dossier') return ROWS[body.dossier_slug] ? [ROWS[body.dossier_slug]] : [];
  if (rpc === 'get_unlisted_dossier') return PRIVATE[body.p_slug] ? [PRIVATE[body.p_slug]] : [];
  return [];
}

function fileFor(path) {
  const at = join('dist', normalize(decodeURIComponent(path)));
  if (!at.startsWith('dist')) return null;
  if (existsSync(at) && statSync(at).isFile()) return at;
  const index = join(at, 'index.html');
  return existsSync(index) ? index : null;
}

function rewritten(url) {
  for (const { source, has = [], destination } of rewrites) {
    if (!has.every((h) => h.type === 'query' && url.searchParams.getAll(h.key).includes(h.value))) continue;
    const names = [];
    const parts = source.replace(/:(\w+)(\((?:[^()]|\([^()]*\))*\))?/g, (_, name, own) => { names.push(name); return own ? `(${own.slice(1, -1)})` : '([^/]+?)'; });
    const met = url.pathname.match(new RegExp(`^${parts}$`));
    if (!met) continue;
    const to = new URL(names.reduce((d, name, i) => d.replace(`:${name}`, encodeURIComponent(met[i + 1])), destination), HERE);
    for (const [k, v] of url.searchParams) to.searchParams.append(k, v);
    return to;
  }
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url, HERE);
  if (url.pathname.startsWith('/made-up-database/rest/v1/rpc/')) {
    let said = ''; for await (const c of req) said += c;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(database(url.pathname.split('/').pop(), JSON.parse(said || '{}'))));
    return;
  }
  const send = (file) => { res.setHeader('content-type', TYPES[extname(file)] || 'application/octet-stream'); res.setHeader('x-served', file); res.end(readFileSync(file)); };
  const file = fileFor(url.pathname);
  if (file) { send(file); return; }
  const to = rewritten(url);
  const run = to && functions[to.pathname];
  if (run) {
    const answer = await run.fetch(new Request(to, { headers: { accept: 'text/html' } }));
    answer.headers.forEach((v, k) => res.setHeader(k, v));
    res.setHeader('x-served', to.pathname + to.search);
    res.statusCode = answer.status;
    res.end(await answer.text());
    return;
  }
  if (to) { send(join('dist', to.pathname)); return; }
  res.statusCode = 404; res.end('not found');
}).listen(PORT, () => console.log(`serving dist on ${HERE}`));
