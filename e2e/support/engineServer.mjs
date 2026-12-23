/**
 * e2e/support/engineServer.mjs: the REAL engine-generate handler behind a port. The site is released with the forge on the
 * server (the owner's word, 2026-12-23), so every browser test runs as the site is released: each dev server is the client that
 * holds no forge, and this process answers it with the function's own code (engineFunction.js).
 *
 * The dev servers pass `/functions/v1/engine-generate` on to it (vite.config.js, E2E_ENGINE_SERVER). Every caller counts as
 * one account here, because the mock sign-in of the browser tests has no token that a server could read.
 */
import { createServer } from 'node:http';
import { adminDouble, loadEngineFunction } from './engineFunction.js';

const PORT = Number(process.env.E2E_ENGINE_PORT || 5180);
const ORDINARY_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const OWN = new Set(['host', 'connection', 'content-length', 'transfer-encoding', 'keep-alive', 'expect']);

const { handleEngineGenerate } = await loadEngineFunction();
/** @type {Record<string, number>} */
const counts = {};

createServer(async (q, a) => {
  if (q.url === '/ready') { a.end('ready'); return; }
  const chunks = [];
  for await (const c of q) chunks.push(c);
  const body = Buffer.concat(chunks).toString('utf8');
  const headers = new Headers();
  for (const [k, v] of Object.entries(q.headers)) if (typeof v === 'string' && !OWN.has(k)) headers.set(k, v);
  headers.set('user-agent', ORDINARY_UA);
  headers.set('authorization', 'Bearer e2e');
  let op = 'generate';
  try { op = JSON.parse(body || '{}').op || 'generate'; } catch { op = 'not JSON'; }
  const from = performance.now();
  try {
    const res = await handleEngineGenerate(
      new Request(`http://localhost:${PORT}${q.url}`, { method: q.method, headers, ...(body && q.method === 'POST' ? { body } : {}) }),
      { adminClient: adminDouble({ users: { e2e: 'user-e2e' } }) },
    );
    const text = await res.text();
    const key = `${q.method} ${op} ${res.status}`;
    counts[key] = (counts[key] || 0) + 1;
    if (q.method === 'POST' && (res.status !== 200 || op !== 'generate' || counts[key] % 25 === 1)) {
      console.error(`[engine] ${key} ${Math.round(performance.now() - from)} ms, number ${counts[key]}${res.status === 200 ? '' : `: ${text.slice(0, 200)}`}`);
    }
    a.writeHead(res.status, Object.fromEntries(res.headers.entries()));
    a.end(text);
  } catch (error) {
    console.error(`[engine] ${op} threw: ${error instanceof Error ? error.stack : String(error)}`);
    a.writeHead(500, { 'content-type': 'application/json' });
    a.end('{"error":"the engine server of the browser tests threw"}');
  }
}).listen(PORT, () => console.error(`[engine] ready on ${PORT}`));
