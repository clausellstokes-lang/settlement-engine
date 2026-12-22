/**
 * generators/people/africanName.js: THE AFRICAN-INSPIRED PEOPLES' NAMES (CULTURES WIRE 1; N-145 point 8). Moved beside the maker
 * (`nameMaker.js`, which hands it its keyed hash and its rule of a taken name) so the maker stays inside its ceiling. No draw.
 * @enforced-by tests/generators/people/culturesAfrican.test.js
 */
/** @typedef {import('../../data/people/nameFormRows.js').NameFormRow} NameFormRow */
/** @typedef {import('./nameMaker.js').NameInput} NameInput */
/**
 * @typedef {{ at: (label: string) => number, pickAt: <T>(list: ReadonlyArray<T>, at: number) => T,
 *   taken: (name: string, takenNames?: ReadonlySet<string>, takenGivens?: ReadonlySet<string>) => boolean,
 *   fallback: (input: NameInput) => string }} AfricanTools
 */

/** THE OFFICES A PEOPLE'S TITLE STANDS BEFORE, by the face's stored title (CULTURES WIRE 1; TITLES.tsv of the research). */
const AFRICAN_OFFICE_TITLES = Object.freeze({
  sovereign: Object.freeze(['the lord', 'the monarch']),
  headman: Object.freeze(['the headman', 'the mayor']),
  council: Object.freeze(['the first councillor']),
  appointed: Object.freeze(['the governor', 'the royal governor']),
  military: Object.freeze(['the garrison commander', 'the commander', 'the war-leader']),
});
const AT_LEAST_TOWN = Object.freeze(['town', 'city', 'metropolis']);

/**
 * THE PEOPLE'S TITLE BEFORE A NAME (CULTURES WIRE 1; the rows' rule of naming: a title before the name prints only where the
 * people's list holds it): the ruler's (a sovereign house at the sizes the title is held, or a face titled the lord or the
 * monarch), else the office's by the face's title. Null where the people holds no word for the office.
 * @param {Record<string, any>} p the people's pools @param {NameInput} input @param {string} standing @param {string} tier
 * @returns {{ word: string, office: string } | null}
 */
function africanTitleOf(p, input, standing, tier) {
  const title = String(input.title || '');
  const sizes = p.sovereignSizes || AT_LEAST_TOWN;
  const plainForHer = p.sovereignMenOnly && input.gender === 'female'; // a woman sovereign prints the plain word (the highland)
  const sovereign = plainForHer ? null : typeof p.titles.sovereign === 'string' ? p.titles.sovereign : p.titles.sovereign?.[tier];
  if (sovereign && ((standing === 'sovereign' && sizes.includes(tier)) || AFRICAN_OFFICE_TITLES.sovereign.includes(title))) {
    return { word: sovereign, office: 'sovereign' };
  }
  for (const office of ['headman', 'council', 'appointed', 'military']) {
    if (p.titles[office] && AFRICAN_OFFICE_TITLES[office].includes(title)) return { word: p.titles[office], office };
  }
  return null;
}

/**
 * THE AFRICAN-INSPIRED PEOPLES' NAME (CULTURES WIRE 1; N-145 point 8, OWNER-CULTURES.md). A people of CLASSES (the Hausa, the
 * highland people): ONE NAME, and the father's where a second part is needed, "son of" or "daughter of", the father's name of the
 * bearer's own class (DATED or NOT DATED; the chair's ruling 4); the one name stands alone only for a countryfolk person whose
 * given name no one of the town bears. The YORUBA: a given name and a praise name of the person's sex. The people's title
 * stands before the name; the ruler and the council's first bear the title and the given name alone ("Oba Ajayi", "Bashorun
 * Kolade"). No whole name twice; no father's name the bearer's own. No draw: every pick is the keyed hash.
 * @param {NameFormRow} row @param {NameInput} input @param {string} standing @param {string} tier
 * @param {AfricanTools} tools the maker's own: its keyed hash, its pick, its rule of a taken name, today's name
 * @returns {{ name: string, form: string }}
 */
export function africanName(row, input, standing, tier, { at, pickAt, taken, fallback }) {
  const p = row.pools.african;
  const sex = input.gender === 'female' ? 'female' : 'male';
  const titled = input.veiled ? null : africanTitleOf(p, input, standing, tier);
  const lead = titled ? `${titled.word} ` : '';
  const short = !!titled && !p.classes && (titled.office === 'sovereign' || titled.office === 'council');
  /** @type {{ name: string, form: string } | null} */ let first = null;
  for (let k = 0; k < 24; k += 1) {
    const pick = (/** @type {ReadonlyArray<string>} */ list, /** @type {string} */ label) => pickAt(list, at(k ? `${label}:${k}` : label));
    /** @type {{ name: string, form: string }} */ let made;
    if (p.classes) {
      const given = pick(row.pools.givens[sex], 'given');
      const own = p.classes.find((/** @type {Record<string, readonly string[]>} */ c) => c[sex].includes(given));
      const fathers = own.male.filter((/** @type {string} */ f) => f !== given);
      if (!titled && standing === 'country' && !input.takenGivens?.has(given)) made = { name: given, form: 'alone' };
      else if (!fathers.length) continue;
      else made = { name: `${lead}${given} ${sex === 'female' ? 'daughter of' : 'son of'} ${pick(fathers, 'father')}`, form: titled ? 'office' : 'father' };
    } else {
      const given = pick(p.given[sex], 'given');
      made = short ? { name: `${lead}${given}`, form: 'office' }
        : { name: `${lead}${given} ${pick(p.praise[sex], 'praise')}`, form: titled ? 'office' : 'praise' };
    }
    first = first || made;
    if (!taken(made.name, input.takenNames, input.takenGivens)) return made;
  }
  return first || { name: fallback(input), form: 'father' };
}

/**
 * THE AFRICAN-INSPIRED PEOPLES' NAMES AN EDITOR MAY OFFER (CULTURES WIRE 1): every name `africanName` can make for the sex, a
 * title before it where the people holds one.
 * @param {NameFormRow} row @param {'male' | 'female'} sex @param {{ add: (name: string) => unknown }} out
 */
export function offerAfrican(row, sex, out) {
  const p = row.pools.african;
  const titles = [...new Set(Object.values(p.titles).flatMap((t) => (typeof t === 'string' ? [t] : Object.values(t))))];
  if (p.classes) {
    for (const c of p.classes) for (const g of c[sex]) {
      out.add(g);
      for (const f of c.male) if (f !== g) {
        const whole = `${g} ${sex === 'female' ? 'daughter of' : 'son of'} ${f}`;
        out.add(whole);
        for (const t of titles) out.add(`${t} ${whole}`);
      }
    }
    return;
  }
  for (const g of p.given[sex]) {
    for (const t of [p.titles.sovereign, p.titles.council]) if (t) out.add(`${t} ${g}`);
    for (const w of p.praise[sex]) {
      out.add(`${g} ${w}`);
      for (const t of [p.titles.headman, p.titles.appointed]) if (t) out.add(`${t} ${g} ${w}`);
    }
  }
}
