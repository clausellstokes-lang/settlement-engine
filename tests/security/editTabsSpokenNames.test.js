/**
 * A GUARD OF A MEASURE SENT BY MESSAGE (EDIT TABS 10). WHAT IS GUARANTEED: no catalogue name that a matcher of the shared copy's
 * rules (225) or of the readers' page can meet is changed by the size word the settlement speaks: each such name, spoken under every
 * size word by the product's own speaker, reads as it was written. A name that would change goes red here, naming its catalogue.
 */
import { describe, expect, it } from 'vitest';
import { TIER_ORDER } from '../../src/data/constants.js';
import { speakTierNoun } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { ALL_CATALOG_NAMES } from '../../src/domain/institutions/institutionCategory.js';
import { INSTITUTION_DISPLAY_NAMES, HOUSE_LABEL_PLURALS, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../src/data/houseNamesByCulture.js';
import { houseNameFormsOf } from '../../src/domain/display/churchLinesElsewhere.js';

/** Every module of the data catalogues, read whole. */
const DATA = import.meta.glob('../../src/data/**/*.js', { eager: true });
/** A key whose values are names: of a person, a house, a good or a place (`...name`, `...names`), a power (`faction`, `factions`,
 * `power`), or the parts a settlement's name is made of (`...Prefixes`, `...Suffixes`). */
const NAME_KEY = /(?:names?|factions?|^power|prefixes|suffixes)$/i;

/** Every string a catalogue holds as a name: a value under a name's key, at any depth, and the keys of a table held under one. */
function namesIn(v, key, out, seen) {
  if (typeof v === 'string') { if (key && NAME_KEY.test(key) && v.trim()) out.add(v); return; }
  if (!v || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  if (Array.isArray(v)) { for (const x of v) namesIn(x, key, out, seen); return; }
  if (key && NAME_KEY.test(key)) for (const k of Object.keys(v)) if (k.trim()) out.add(k);
  for (const [k, x] of Object.entries(v)) namesIn(x, k, out, seen);
}

/** Each catalogue a matcher can meet, by where it is read, with its names. */
function catalogues() {
  /** @type {Map<string, Set<string>>} */
  const out = new Map();
  for (const [path, mod] of Object.entries(DATA)) {
    const names = new Set();
    for (const [k, v] of Object.entries(mod)) namesIn(v, k, names, new Set());
    if (names.size) out.set(path.replace('../../', ''), names);
  }
  // the house catalogue 225 holds (catalogIds.mjs), and every form the page prints for a house of a catalogue name (pageForms.mjs)
  out.set('the house catalogue (225)', new Set(ALL_CATALOG_NAMES));
  const keys = [...new Set([...ALL_CATALOG_NAMES, ...Object.keys(INSTITUTION_DISPLAY_NAMES), ...Object.keys(HOUSE_LABEL_PLURALS), ...Object.keys(HOUSE_NAMES_BY_CULTURE)])];
  out.set('the page\'s house forms (225, the page)', new Set(keys.flatMap((k) => [k, institutionHouseLabel(k), ...houseNameFormsOf(k)]).filter((f) => typeof f === 'string' && f.trim())));
  return out;
}

/** The size words under which the name reads otherwise. */
const spokenAs = (name) => TIER_ORDER.filter((size) => speakTierNoun(name, size) !== name);

describe('a guard of a measure sent by message', () => {
  it('positive control: the speaker rewords a line that holds its pattern', () => {
    expect(spokenAs('Everyone in the whole town knows it.').length, 'the speaker speaks').toBeGreaterThan(0);
  });

  it('no catalogue name a matcher can meet is changed by the size word the settlement speaks', () => {
    const all = catalogues();
    const count = [...all.values()].reduce((n, s) => n + s.size, 0);
    expect(count, 'positive control: the catalogues are read').toBeGreaterThan(4000);
    const spoken = [...all].flatMap(([where, names]) => [...names].filter((n) => spokenAs(n).length).map((n) => `${where}: ${n}`));
    expect(spoken, 'a catalogue name that the size word would change: a matcher that compares a stored name would miss it').toEqual([]);
  });
});
