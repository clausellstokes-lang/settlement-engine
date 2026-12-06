// A node load hook (measure tool, not product): `import.meta.env` under src/ reads as `({})`, so plain node can import
// src/lib/gallery.js. Use: node --import ./docs/chair/2026-12-05/sixteenth/server-veil/measure/env-register.mjs <script>
export async function load(url, context, next) {
  const r = await next(url, context);
  if (url.includes('/src/') && /\.(m?js|jsx)$/.test(url) && r.source) {
    const src = String(r.source);
    if (src.includes('import.meta.env')) return { ...r, source: src.replaceAll('import.meta.env', '({})') };
  }
  return r;
}
