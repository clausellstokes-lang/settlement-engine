// hooks.mjs plus: .jsx transformed by the repository's own esbuild (automatic runtime); .css and image
// imports read as empty modules. For the owner-side prose composer, which imports tab components.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/home/user/settlement-engine/package.json');
const esbuild = require('esbuild');
const MOCK = new URL('./mocksb.mjs', import.meta.url).href;
const ENV = (s) => s.replaceAll('import.meta.env', '(globalThis.__VITE_ENV__ || {})');
export async function resolve(specifier, context, next) {
  if (/(^|\/)supabase\.js$/.test(specifier) && context.parentURL && /\/src\/lib\//.test(context.parentURL)) return { url: MOCK, shortCircuit: true };
  return next(specifier, context);
}
export async function load(url, context, next) {
  if (url.startsWith('file://') && /\.(css|svg|png|jpg|jpeg|webp|gif)(\?.*)?$/.test(url)) return { format: 'module', source: 'export default "";', shortCircuit: true };
  if (url.startsWith('file://') && /\.jsx$/.test(url)) {
    const file = fileURLToPath(url);
    const out = esbuild.transformSync(readFileSync(file, 'utf8'), { loader: 'jsx', jsx: 'automatic', format: 'esm', sourcefile: file });
    return { format: 'module', source: ENV(out.code), shortCircuit: true };
  }
  const r = await next(url, context);
  if (url.startsWith('file://') && /\/src\//.test(url) && r.source && (r.format === 'module' || r.format === undefined)) {
    const src = typeof r.source === 'string' ? r.source : Buffer.from(r.source).toString('utf8');
    if (src.includes('import.meta.env')) return { ...r, source: ENV(src), shortCircuit: true };
  }
  return r;
}
