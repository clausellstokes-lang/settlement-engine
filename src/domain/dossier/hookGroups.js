/**
 * domain/dossier/hookGroups.js: SEVERAL HOOKS OF ONE SOURCE STAND UNDER ITS NAME, SAID ONCE (the owner, 2026-11-01, ODQ
 * §934.103; rubric R6). Within one page's group, every hook of a source, in the collector's order of first appearance. The
 * Plot Hooks tab and the printed chapter both read it (row 1559); it stands here so that the print, which may not reach
 * into the page's own files, calls the same function. Pure.
 */

/**
 * @template {{ source?: unknown }} H
 * @param {ReadonlyArray<H>} hooks
 * @returns {Array<{ source: string, hooks: H[] }>}
 */
export function groupHooksBySource(hooks) {
  /** @type {Array<{ source: string, hooks: H[] }>} */
  const groups = [];
  /** @type {Map<string, { source: string, hooks: H[] }>} */
  const bySource = new Map();
  for (const hook of hooks) {
    const key = String(hook?.source ?? '');
    let g = bySource.get(key);
    if (!g) { g = { source: key, hooks: [] }; bySource.set(key, g); groups.push(g); }
    g.hooks.push(hook);
  }
  return groups;
}
