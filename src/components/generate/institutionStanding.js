/**
 * institutionStanding.js: WHAT THE FORGE WILL DO WITH AN INSTITUTION, asked of the choices as they are kept (second pass,
 * row 323). A choice is kept under the size it was made at (`town::Government::Town hall`), or under `all` where the size
 * was left to chance. The forge (`generators/steps/assembleInstitutions.js`) reads the choice made at the size it forges,
 * then the one under `all`; where neither excludes the institution, one forced at any other size is placed too, and an
 * exclusion made at another size is not read. The list, its counts, "Your choices"
 * and the count beside "Clear all" read the same answer here, so none of them says what the forge will not do. Pure.
 * @enforced-by tests/components/formSaysWhatForgeDoes.test.jsx
 */

/** @typedef {{ allow?: boolean, require?: boolean, forceExclude?: boolean }} Choice */
/** @typedef {{ size: string, category: string, name: string }} ChoiceKey */

/** @param {string} key @returns {ChoiceKey | null} */
function partsOf(key) {
  const parts = key.split('::');
  return parts.length < 3 ? null : { size: parts[0], category: parts[1], name: parts.slice(2).join('::') };
}

/** Each bag of choices read once: the keys that force, by the institution's name. @type {WeakMap<object, Map<string, ChoiceKey[]>>} */
const FORCES = new WeakMap();

/** @param {Record<string, Choice>} toggles @returns {Map<string, ChoiceKey[]>} */
function forcesOf(toggles) {
  let byName = FORCES.get(toggles);
  if (!byName) {
    byName = new Map();
    for (const [key, choice] of Object.entries(toggles)) {
      const parts = choice?.require ? partsOf(key) : null;
      if (parts) byName.set(parts.name, [...(byName.get(parts.name) || []), parts]);
    }
    FORCES.set(toggles, byName);
  }
  return byName;
}

/**
 * The choice that stands for one institution at a size, or undefined where nobody made one.
 * @param {Record<string, Choice>} toggles @param {string} size @param {string} category @param {string} name
 * @returns {Choice | undefined}
 */
export function standingChoice(toggles, size, category, name) {
  const own = toggles[`${size}::${category}::${name}`] || toggles[`all::${category}::${name}`];
  if (own?.forceExclude || own?.require) return own;
  return forcesOf(toggles).has(name) ? { allow: true, require: true, forceExclude: false } : own;
}

/**
 * How many institutions are forced and excluded at a size.
 * @param {Record<string, Choice> | null | undefined} toggles @param {string} size
 * @returns {{ forced: number, excluded: number }}
 */
export function standingCounts(toggles, size) {
  const bag = toggles || {};
  const forced = new Set();
  const excluded = new Set();
  for (const key of Object.keys(bag)) {
    const parts = partsOf(key);
    const stands = parts && standingChoice(bag, size, parts.category, parts.name);
    if (stands?.require) forced.add(parts.name);
    else if (stands?.forceExclude) excluded.add(parts.name);
  }
  return { forced: forced.size, excluded: excluded.size };
}

/**
 * The keys that force an institution under another size than this one: a press that takes a force back takes these too.
 * @param {Record<string, Choice>} toggles @param {string} size @param {string} name @returns {ChoiceKey[]}
 */
export function forcesElsewhere(toggles, size, name) {
  return (forcesOf(toggles).get(name) || []).filter((parts) => parts.size !== size);
}
