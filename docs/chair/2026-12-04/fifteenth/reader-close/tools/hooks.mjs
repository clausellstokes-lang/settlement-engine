// Node module hooks: the client's Supabase singleton is answered by the reader's PGlite mock;
// `import.meta.env` (Vite's) reads an empty object in plain Node.
const MOCK = new URL('./mocksb.mjs', import.meta.url).href;
export async function resolve(specifier, context, next) {
  if (/(^|\/)supabase\.js$/.test(specifier) && context.parentURL && /\/src\/lib\//.test(context.parentURL)) return { url: MOCK, shortCircuit: true };
  return next(specifier, context);
}
export async function load(url, context, next) {
  const r = await next(url, context);
  if (url.startsWith('file://') && /\/src\//.test(url) && r.source && (r.format === 'module' || r.format === undefined)) {
    const src = typeof r.source === 'string' ? r.source : Buffer.from(r.source).toString('utf8');
    if (src.includes('import.meta.env')) return { ...r, source: src.replaceAll('import.meta.env', '(globalThis.__VITE_ENV__ || {})'), shortCircuit: true };
  }
  return r;
}
