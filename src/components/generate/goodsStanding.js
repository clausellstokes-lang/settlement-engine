/**
 * goodsStanding.js: WHAT THE FORGE WILL DO WITH A GOOD, asked of the choices as they are kept (second pass, rows 312 and 323;
 * the chair's word on 2026-12-22). A choice is kept under the size it was made at (`town_good_Glassware`), and the forge
 * (`generators/computeActiveChains.js :: deriveExportsFromChains`, `generators/economy/forcedExports.js`) reads every one of
 * them at any size: a good forced at one size is exported, and where none forces it one excluded at any size is not. The list,
 * its counts, "Your choices" and the count beside "Clear all" read that answer here. Pure.
 * @enforced-by tests/components/formSaysWhatForgeDoes.test.jsx
 */

/** @typedef {{ allow?: boolean, force?: boolean, forceExclude?: boolean }} Choice */

const FORCED = Object.freeze({ allow: true, force: true, forceExclude: false });
const EXCLUDED = Object.freeze({ allow: false, force: false, forceExclude: true });

/** Each bag of choices read once: a good's name to its keys and what they come to. @type {WeakMap<object, Map<string, { keys: string[], choice: Choice | null }>>} */
const READ = new WeakMap();

/**
 * Every good somebody chose, by its name: the keys that hold a choice, and the choice the forge follows (null: allowed).
 * @param {Record<string, Choice> | null | undefined} toggles
 */
export function goodsChosen(toggles) {
  if (!toggles) return new Map();
  let byName = READ.get(toggles);
  if (!byName) {
    byName = new Map();
    for (const [key, choice] of Object.entries(toggles)) {
      const name = key.match(/_good_(.+)$/)?.[1];
      if (!name) continue;
      const row = byName.get(name) || { keys: [], choice: null };
      row.keys.push(key);
      if (choice?.force) row.choice = FORCED;
      else if (choice?.allow === false && !row.choice?.force) row.choice = EXCLUDED;
      byName.set(name, row);
    }
    READ.set(toggles, byName);
  }
  return byName;
}

/** @param {Record<string, Choice> | null | undefined} toggles @returns {{ forced: number, excluded: number }} */
export function goodsCounts(toggles) {
  const choices = [...goodsChosen(toggles).values()].map((row) => row.choice);
  return { forced: choices.filter((c) => c?.force).length, excluded: choices.filter((c) => c?.forceExclude).length };
}

/** The choices less every one made for these goods, but the keys kept. @param {Record<string, Choice>} toggles @param {Iterable<string>} names @param {ReadonlyArray<string>} [kept] */
export function withoutGoods(toggles, names, kept = []) {
  const chosen = goodsChosen(toggles);
  const gone = new Set([...names].flatMap((name) => chosen.get(name)?.keys || []).filter((key) => !kept.includes(key)));
  return gone.size ? Object.fromEntries(Object.entries(toggles).filter(([key]) => !gone.has(key))) : toggles;
}
