/**
 * forge-sample/hooks.mjs: the site's own modules, loaded in plain Node.
 *
 * Importing this file installs one loader hook, for this process alone:
 *   - an import without an ending finds its .js, .jsx or index.js, as the site's build does;
 *   - a page's file (.jsx) is compiled; a style or a picture is an empty module;
 *   - import.meta.env reads as a production build with no server configured, so nothing can be sent anywhere;
 *   - the usage queue is answered by collector.mjs: an event the site would send is kept in memory;
 *   - the lists a page keeps to itself (PRIVATE) are handed out as well, so that they are read and never copied.
 * No file of the site is changed.
 */
import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

globalThis.__SITE_ENV__ = { DEV: false, PROD: true, MODE: 'production', BASE_URL: '/' };

/** Lists a page does not export: the file's ending, and the names in it. */
const PRIVATE = {
  '/src/components/ConfigurationPanel.jsx': ['ROUTE_CHOICES', 'TERRAIN_CHOICES', 'TRADITION_CHOICES', 'THEME_CHOICES', 'AGE_CHOICES', 'THREAT_CHOICES', 'BOUNDARY_CHOICES', 'DEFAULT_CONTENT_BOUNDARIES'],
};
const COLLECTOR = new URL('./collector.mjs', import.meta.url).href;
const ENDINGS = ['.js', '.jsx', '/index.js', '/index.jsx'];
const EMPTY = /\.(css|svg|png|webp|jpg|jpeg|avif|woff2?|html)(\?.*)?$/;
const RESERVED = new Set('default class new delete in if for return function var let const import export enum package do else while switch case this null true false void typeof with yield static interface private public protected implements super try catch finally throw extends break continue debugger instanceof await'.split(' '));

/** @param {string} text @returns {string} */
function jsonModule(text) {
  const value = JSON.parse(text);
  const names = value && typeof value === 'object' && !Array.isArray(value)
    ? Object.keys(value).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && !RESERVED.has(k)) : [];
  return `const o=${text};export default o;${names.map((k) => `export const ${k}=o[${JSON.stringify(k)}];`).join('')}`;
}

registerHooks({
  resolve(spec, ctx, next) {
    if (/(^|\/)analyticsQueue(\.js)?$/.test(spec) && ctx.parentURL?.includes('/src/')) return { url: COLLECTOR, shortCircuit: true };
    if (EMPTY.test(spec) && ctx.parentURL?.includes('/src/')) return { url: new URL(spec, ctx.parentURL).href, shortCircuit: true, format: 'module' };
    try { return next(spec, ctx); } catch (fault) {
      if (/^\.\.?\//.test(spec) && ctx.parentURL) {
        for (const ending of ENDINGS) {
          const url = new URL(spec + ending, ctx.parentURL);
          if (existsSync(fileURLToPath(url))) return next(url.href, ctx);
        }
      }
      throw fault;
    }
  },
  load(url, ctx, next) {
    if (!url.startsWith('file:')) return next(url, ctx);
    if (EMPTY.test(url)) return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify('')};` };
    if (url.endsWith('.json')) return { format: 'module', shortCircuit: true, source: jsonModule(readFileSync(fileURLToPath(url), 'utf8')) };
    if (!url.includes('/src/') || !/\.jsx?$/.test(url)) return next(url, ctx);
    let source = readFileSync(fileURLToPath(url), 'utf8');
    if (url.endsWith('.jsx')) source = transformSync(source, { loader: 'jsx', jsx: 'automatic', format: 'esm', target: 'node22' }).code;
    else if (!source.includes('import.meta.env')) return next(url, ctx);
    const own = Object.entries(PRIVATE).find(([ending]) => url.endsWith(ending));
    if (own) source += `\nexport { ${own[1].join(', ')} };\n`;
    return { format: 'module', shortCircuit: true, source: source.replaceAll('import.meta.env', 'globalThis.__SITE_ENV__') };
  },
});
