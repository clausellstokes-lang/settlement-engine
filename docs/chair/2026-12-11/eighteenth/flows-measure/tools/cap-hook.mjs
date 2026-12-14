/**
 * cap-hook.mjs (FLOWS MEASURE 1, B5; a reader's tool). A node module hook that, AT LOAD AND IN MEMORY ONLY, adds a counter
 * before the two cuts of src/generators/computeActiveChains.js (`list.slice(0, 12)` of the exports, `importList.slice(0, 10)`
 * of the imports), so a birth reports each list's length before its cut. No file on disk changes. Used by b5-caps.mjs:
 *   node --import ./docs/chair/2026-12-11/eighteenth/flows-measure/tools/cap-hook-register.mjs docs/chair/2026-12-11/eighteenth/flows-measure/tools/b5-caps.mjs <out.json>
 */
export async function load(url, context, nextLoad) {
  const r = await nextLoad(url, context);
  if (!url.endsWith('/src/generators/computeActiveChains.js')) return r;
  let src = String(r.source);
  const e = 'return list.slice(0, 12);', i = 'return importList.slice(0, 10);';
  if (!src.includes(e) || !src.includes(i)) throw new Error('cap-hook: a cut was not found where it was read');
  src = src.replace(e, 'globalThis.__capE?.(list.length); ' + e).replace(i, 'globalThis.__capI?.(importList.length); ' + i);
  return { ...r, source: src, shortCircuit: true };
}
