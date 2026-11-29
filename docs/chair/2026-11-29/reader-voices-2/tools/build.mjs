// READER VOICES 2 scratch: bundles an entry with esbuild against exported source trees (never writes into a tree).
// node build.mjs <entry> <outfile>
// In the entry: `TREE:<sha>/src/...` resolves to /home/user/rv2/trees/<sha>/src/..., `WT:<name>/...` to /home/user/wt/<name>/...
// The store, supabase, the AI layer and analytics are mocked in every tree (the record's rmeasure build's mocks).
import { createRequire } from 'node:module';
import { resolve, dirname, join } from 'node:path';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ENTRY = resolve(process.argv[2]);
const OUT = resolve(process.argv[3]);
const HERE = dirname(fileURLToPath(import.meta.url));
const MAIN = '/home/user/settlement-engine';
// REAL paths: esbuild follows symlinks for relative imports, so a symlinked root would load every module twice
const TREES = realpathSync('/home/user/rv2/trees');
const WTS = realpathSync('/home/user/wt');
const require = createRequire(join(MAIN, 'package.json'));
const esbuild = require('esbuild');
const MOCK_OF = [
  [/\/src\/store\/index\.js$/, 'store'],
  [/\/src\/lib\/supabase\.js$/, 'supabase'],
  [/\/src\/generators\/aiLayer\.js$/, 'aiLayer'],
  [/\/src\/lib\/analytics\.js$/, 'analytics'],
];
const MOCK_SRC = {
  state: 'export const mocks = { store: {} };',
  store: `import { mocks } from 'mock:state';
const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
export { useStore }; export default useStore;`,
  supabase: 'export const supabase = {}; export const isConfigured = false;',
  aiLayer: 'export const runTemplateNarrative = () => undefined;',
  analytics: `export const track = () => {}; export const Funnel = { track: () => {} };
export const EVENTS = new Proxy({}, { get: (_t, k) => String(k) });`,
};
const plugin = {
  name: 'rv2',
  setup(b) {
    b.onResolve({ filter: /^TREE:/ }, (a) => ({ path: join(TREES, a.path.slice(5)) }));
    b.onResolve({ filter: /^WT:/ }, (a) => ({ path: join(WTS, a.path.slice(3)) }));
    b.onResolve({ filter: /^mock:/ }, (a) => ({ path: a.path.slice(5), namespace: 'mock' }));
    b.onResolve({ filter: /^\./ }, (a) => {
      if (!a.resolveDir) return undefined;
      const abs = resolve(a.resolveDir, a.path);
      for (const c of [abs, `${abs}.js`, join(abs, 'index.js')]) for (const [re, name] of MOCK_OF) if (re.test(c)) return { path: name, namespace: 'mock' };
      return undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'mock' }, (a) => ({ contents: MOCK_SRC[a.path], loader: 'js', resolveDir: HERE }));
  },
};
const env = { DEV: false, PROD: true, MODE: 'test', SSR: false, BASE_URL: '/' };
await esbuild.build({
  entryPoints: [ENTRY],
  bundle: true, platform: 'node', format: 'esm', target: 'node20', outfile: OUT,
  jsx: 'automatic', loader: { '.js': 'jsx', '.mjs': 'jsx', '.json': 'json', '.svg': 'text', '.css': 'empty', '.png': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
  nodePaths: [join(MAIN, 'node_modules')],
  external: ['jsdom', 'canvas'],
  define: { 'import.meta.env': JSON.stringify(env), 'process.env.NODE_ENV': '"test"' },
  plugins: [plugin], logLevel: 'warning', sourcemap: false,
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
console.log('built', OUT);
