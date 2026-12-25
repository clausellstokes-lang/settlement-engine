/**
 * data/people/tiePairPool.js: A KIND OF TIE'S LINES AS ONE DECLARED POOL, moved whole out of `generators/power/relationshipArchetypes.js`
 * (which hands it on), so that a page can ask which line of a kind stands without the forge behind it. A pure leaf, no import.
 */

/** @type {WeakMap<object, ReadonlyArray<Readonly<{ id: number, needs: string[], excludes: string[], crisis: string[], trust?: 'none' | 'full' }>>>} BAR2-PEOPLE (PP4): a row's trust */
const pairPoolCache = new WeakMap();
/**
 * An archetype's tie indices as one declared pool: index i declares what its desc row
 * (`desc.lines[i % n]`) and its tension row (`tension.lines[i % m]`) declare, together (pure;
 * cached per archetype; frozen, so `drawDeclared` caches whether it declares at all). No tie row
 * declares a crisis (CENSUS-4c's ledger), so the union is a plain union.
 * @param {any} archetype
 */
/**
 * BAR2-PEOPLE (PP4, the chair's ruling of 2026-11-15, vetoable by the owner): ONE HOME FOR A PAIR'S TRUST. A line that
 * states the pair's trust declares it (`trust: 'none'` "neither trusts the other at all"; `trust: 'full'` "trust
 * completely", "trusts <B>'s word over any written contract"); a pair's later tie of another kind is admitted only where
 * its line agrees with what the pair's first trust line stated (Weihu: Tian Ma and Xiao Gao "cooperate efficiently and
 * neither trusts the other at all" and "disagree often and trust completely"). Draw-free: the refused index resolves
 * like a held one. @param {ReadonlyArray<any>} lines @param {number} i @returns {'none' | 'full' | undefined}
 */
const trustOfRow = (lines, i) => {
  const row = lines.length ? lines[i % lines.length] : null;
  return row && typeof row === 'object' && (row.trust === 'none' || row.trust === 'full') ? row.trust : undefined;
};
export const tiePairPool = (archetype) => {
  let pool = pairPoolCache.get(archetype);
  if (!pool) {
    const descLines = archetype.desc?.lines ?? [];
    const tensionLines = archetype.tension?.lines ?? [];
    /** @param {ReadonlyArray<any>} lines @param {number} i @param {'needs'|'excludes'|'crisis'} f @returns {string[]} */
    const field = (lines, i, f) => {
      const row = lines.length ? lines[i % lines.length] : null;
      return row && typeof row === 'object' && Array.isArray(row[f]) ? row[f] : [];
    };
    pool = Object.freeze(Array.from({ length: archetype.tension.size }, (_, id) => Object.freeze({
      id,
      needs: [...field(descLines, id, 'needs'), ...field(tensionLines, id, 'needs')],
      excludes: [...field(descLines, id, 'excludes'), ...field(tensionLines, id, 'excludes')],
      crisis: [...field(descLines, id, 'crisis'), ...field(tensionLines, id, 'crisis')],
      trust: trustOfRow(descLines, id) ?? trustOfRow(tensionLines, id),
    })));
    pairPoolCache.set(archetype, pool);
  }
  return pool;
};
