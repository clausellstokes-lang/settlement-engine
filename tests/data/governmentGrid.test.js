/**
 * tests/data/governmentGrid.test.js: the grid of governments (GOVERNMENT TWO 1). Every power, way and band holds a name or is
 * closed for a reason; the rows of the one roll and the boxes agree; the functions answer as the plan's 1.5 gives them.
 */
import { describe, expect, test } from 'vitest';
import {
  ALL_GOVERNMENT_NAMES, CLOSED_BOXES, CRISIS_GOVERNMENTS, GOVERNMENT_BOXES, GOVERNMENT_HOUSES, KIND_OF_POWER, OLD_GOVERNMENT_NAMES, WAYS,
  WAY_ROWS, WAY_ROWS_BY_HAND, boxFor, boxHasTwoForms, boxOfOldName, folkBoxFor, governmentOfBox, gridBandOf, printedGovernmentName, verdictsOfBox, wayRowOf, governmentOfCrisis,
} from '../../src/data/governmentGrid.js';
import { BASE_POWER_WORDS } from '../../src/data/basePowerNames.js';
import { FACTION_DESCRIPTORS, FACTION_DESCRIPTORS_EXTRA } from '../../src/data/powerData.js';
import { FACTION_ARCHETYPES } from '../../src/domain/factionArchetypes.js';
import { GOVERNMENT_FAMILY } from '../../src/data/governmentFamily.js';
import { CROWN_REFUSED_WORDS } from '../helpers/crownRefusedWords.js';
import { RULER_KINDS } from '../../src/domain/facts/rulerKindLabel.js';
import { OFFICE_KEYS } from '../../src/domain/facts/officeForms.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';

const POWERS = Object.keys(KIND_OF_POWER);
const BANDS = ['small', 'town', 'large'];
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const FACTS = [undefined, {}, { garrison: true, soldiers: true }, { watchAlone: true }, { cityState: true }, { soldiers: true }];
const SHARES = [0, 0.3, 0.64, 0.66, 0.74, 0.76, 0.999];

describe('the boxes', () => {
  test('every power, way and band holds a name or is closed for a reason, never both', () => {
    for (const power of POWERS) for (const band of BANDS) for (const way of WAYS) {
      const key = `${power}.${band}.${way}`;
      const open = GOVERNMENT_BOXES.some((b) => b.key === key);
      expect([key, open]).toEqual([key, !CLOSED_BOXES[key]]);
    }
    for (const b of GOVERNMENT_BOXES) {
      expect(b.name && b.ruler && b.line.endsWith('.')).toBe(true);
      expect(b.tiers.length).toBeGreaterThan(0);
      for (const t of [...b.tiers, ...(b.handTiers ?? [])]) expect(gridBandOf(t)).toBe(b.band);
    }
    for (const why of Object.values(CLOSED_BOXES)) expect(why.length).toBeGreaterThan(5);
  });

  test('a way has weight at a size exactly where a box is open there, and every row but one makes a hundred', () => {
    for (const rows of [WAY_ROWS, WAY_ROWS_BY_HAND]) for (const [power, byTier] of Object.entries(rows)) for (const [tier, row] of Object.entries(byTier)) {
      expect(row).toHaveLength(WAYS.length);
      expect([power, tier, row.reduce((a, b) => a + b, 0)]).toEqual([power, tier, 100]);
      WAYS.forEach((way, i) => {
        expect([power, tier, way, boxFor({ kind: power, tier, way }) !== null]).toEqual([power, tier, way, row[i] > 0]);
      });
    }
    // a town's Military with no soldiers: the assembly is closed, by the row and by the box
    const row = wayRowOf({ kind: 'military', tier: 'town', facts: {} });
    expect(row?.reduce((a, b) => a + b, 0)).toBe(100);
    expect(row?.[3]).toBe(0);
    expect(boxFor({ kind: 'military', tier: 'town', way: 'assembly', facts: {} })).toBeNull();
    expect(boxFor({ kind: 'military', tier: 'town', way: 'assembly', facts: { soldiers: true } })?.name).toBe("Soldiers' Assembly");
    expect(wayRowOf({ kind: 'noble', tier: 'thorp' })).toBeNull(); // R-9
  });

  test('two names in one box: the fact first, then the share of the one number', () => {
    const at = (kind, tier, way, share, facts) => boxFor({ kind, tier, way, share, facts })?.name;
    for (const kind of ['government', 'criminal']) {
      expect(at(kind, 'town', 'council', 0.74)).toBe('Town Council');
      expect(at(kind, 'town', 'council', 0.76)).toBe('Council of Notables');
      expect(at(kind, 'metropolis', 'council', 0.74)).toBe('Grand Council');
      expect(at(kind, 'metropolis', 'council', 0.76)).toBe('Senate');
      expect(at(kind, 'city', 'council', 0.99)).toBe('City Council');
      expect(at(kind, 'metropolis', 'council', 0.99, { cityState: true })).toBe('City-State Council');
      expect(at(kind, 'village', 'office', 0.64)).toBe("Headman's Authority");
      expect(at(kind, 'village', 'office', 0.66)).toBe('Elected Overseer');
      expect(at(kind, 'village', 'assembly', 0.69)).toBe('Household Council');
      expect(at(kind, 'village', 'assembly', 0.71)).toBe('Commons Assembly');
      expect(at(kind, 'hamlet', 'office', 0.99)).toBe("Headman's Authority");
    }
    expect(at('military', 'town', 'office', 0.9, { garrison: true })).toBe('Garrison Command');
    expect(at('military', 'town', 'office', 0.1, {})).toBe('Watch Command');
    expect(at('military', 'village', 'office', 0.9, { watchAlone: true })).toBe('Watch Command');
    expect(at('military', 'village', 'office', 0.9, {})).toBe('Militia Command');
    // a share of 1 (the last of a way) still names a box
    for (const p of POWERS) for (const t of TIERS) for (const w of WAYS) if (wayRowOf({ kind: p, tier: t })?.[WAYS.indexOf(w)]) expect(boxFor({ kind: p, tier: t, way: w, share: 1 })).not.toBeNull();
  });

  test('a king only in a city or a metropolis, and Royal Authority the Nobility\'s alone', () => {
    const royal = /\b(?:King|Queen|Royal)\b/;
    for (const b of GOVERNMENT_BOXES) {
      const said = [b.name, b.femaleName, b.ruler, b.femaleRuler].filter(Boolean).join(' ');
      if (royal.test(said)) expect([b.name, b.band]).toEqual([b.name, 'large']);
      if (b.name === 'Royal Authority') expect(b.power).toBe('nobility');
    }
    expect(boxFor({ kind: 'arcane', tier: 'city', way: 'crown' })?.name).toBe('Wizard King');
    expect(boxFor({ kind: 'arcane', tier: 'town', way: 'crown' })?.name).toBe('Wizard Lord');
    expect(boxFor({ kind: 'merchant', tier: 'metropolis', way: 'crown' })?.name).toBe('Merchant King');
  });

  test('no government\'s name is a power\'s, a bloc\'s or a house\'s, but the houses named for their council', () => {
    const powers = new Set([...Object.keys(BASE_POWER_WORDS), 'Organized Crime', 'Officials', 'Elders', 'The Occupiers']);
    const blocs = new Set([...Object.values(FACTION_DESCRIPTORS), ...Object.values(FACTION_DESCRIPTORS_EXTRA)].flat());
    const houses = new Set(Object.values(institutionalCatalog).flatMap((byGroup) => Object.values(byGroup).flatMap((g) => Object.keys(g))));
    expect(houses.size).toBeGreaterThan(100);
    for (const n of ALL_GOVERNMENT_NAMES) expect([n, powers.has(n), blocs.has(n), houses.has(n)]).toEqual([n, false, false, false]);
    for (const h of Object.keys(GOVERNMENT_HOUSES)) expect([h, houses.has(h)]).toEqual([h, true]);
  });

  test('every house a box names is a government house of that size; its way is the way its words tell or fit', () => {
    for (const b of GOVERNMENT_BOXES) for (const h of b.houses ?? []) {
      expect([h, GOVERNMENT_HOUSES[h]?.tiers.some((t) => [...b.tiers, ...(b.handTiers ?? [])].includes(t))]).toEqual([h, true]);
    }
    for (const [name, h] of Object.entries(GOVERNMENT_HOUSES)) for (const t of h.tiers) {
      expect([name, t, GOVERNMENT_BOXES.some((b) => b.power === h.power && b.way === h.way && b.tiers.includes(t) && b.houses?.includes(name))]).toEqual([name, t, true]);
    }
  });
});

describe('Organized Crime wears the folk\'s names', () => {
  test('the same name, title and share at every size and way it has', () => {
    for (const tier of TIERS) for (const way of WAYS) for (const share of SHARES) for (const facts of FACTS) {
      const crime = boxFor({ kind: 'criminal', tier, way, share, facts });
      if (!crime) continue;
      const folk = folkBoxFor({ tier, way, share, facts });
      expect([folk.way, folk.name, folk.femaleName, folk.ruler, folk.femaleRuler]).toEqual([way, crime.name, crime.femaleName, crime.ruler, crime.femaleRuler]);
      expect(folk.line).not.toBe(crime.line);
    }
  });

  test('the folk\'s box always stands: no way takes the plain council, a crown they do not have their office', () => {
    const plain = { thorp: 'Elder Council', hamlet: 'Elder Council', village: 'Elder Council', town: 'Town Council', city: 'City Council', metropolis: 'Grand Council' };
    for (const tier of TIERS) {
      expect(folkBoxFor({ tier }).name).toBe(plain[tier]);
      expect(folkBoxFor({ tier, way: null }).name).toBe(plain[tier]);
      for (const way of WAYS) expect(folkBoxFor({ tier, way })?.power).toBe('folk');
    }
    expect(folkBoxFor({ tier: 'city', way: 'crown' }).name).toBe('City Mayor');
    expect(folkBoxFor({ tier: 'village', way: 'crown' }).name).toBe('Chieftain');
    expect(folkBoxFor({ tier: undefined }).name).toBe('Town Council');
  });
});

describe('the record and the old names', () => {
  test('the seat\'s kinds are archetypes, and a kind the grid does not name is the folk', () => {
    for (const kind of Object.values(KIND_OF_POWER)) expect(Object.values(FACTION_ARCHETYPES)).toContain(kind);
    expect(boxFor({ kind: 'labor', tier: 'town', way: 'council' })?.power).toBe('folk');
  });

  test('a box as a government: the ruler\'s form, and no one title for a body', () => {
    const king = boxFor({ kind: 'arcane', tier: 'city', way: 'crown' });
    expect(boxHasTwoForms(king)).toBe(true);
    expect(governmentOfBox(king, { sex: 'female' })).toMatchObject({ way: 'crown', box: 'mages.large.crown', name: 'Wizard Queen', title: 'Wizard Queen' });
    expect(governmentOfBox(boxFor({ kind: 'noble', tier: 'city', way: 'crown' }), { sex: 'female' })).toMatchObject({ name: 'Royal Authority', title: 'Queen' });
    expect(governmentOfBox(boxFor({ kind: 'merchant', tier: 'town', way: 'council' }))).toMatchObject({ name: 'Merchant Council', title: null });
  });

  test('every name of before the grid tells its power and its way; a maker\'s own name tells nothing', () => {
    for (const name of [...OLD_GOVERNMENT_NAMES, ...Object.keys(GOVERNMENT_FAMILY)]) for (const tier of TIERS) {
      const read = boxOfOldName(name, { tier });
      expect([name, read?.power != null, WAYS.includes(read?.way)]).toEqual([name, true, true]);
      if (read?.box) expect([read.box.power, read.box.way]).toEqual([read.power, read.way]);
    }
    expect(boxOfOldName('Merchant oligarchy', { tier: 'metropolis' })).toMatchObject({ power: 'merchants', kind: 'merchant', way: 'council', box: { name: 'Grand Merchant Senate' } });
    expect(boxOfOldName('Council of Notables', { tier: 'town' })?.box?.name).toBe('Council of Notables');
    expect(boxOfOldName('Church Council Ascendant', { tier: 'town' })).toMatchObject({ power: 'religion', way: 'council' });
    expect(boxOfOldName('Ironhold occupation authority', { tier: 'town' })).toMatchObject({ power: 'occupiers', way: 'office' });
    expect(boxOfOldName('War Council', { tier: 'town' })).toMatchObject({ power: null, way: 'council', crisis: true });
    expect(boxOfOldName('Feudal Stewardship', { tier: 'thorp' })).toMatchObject({ power: 'nobility', way: 'steward', box: null });
    expect(boxOfOldName('The Quiet Lantern', { tier: 'town' })).toBeNull();
    expect(boxOfOldName(null)).toBeNull();
  });

  test('every name prints in capitals, and a maker\'s own is left alone (R-15)', () => {
    const small = /(?:^|\s)(?!of\b|the\b)[a-z]/;
    for (const n of [...ALL_GOVERNMENT_NAMES, ...OLD_GOVERNMENT_NAMES]) expect([n, small.test(String(printedGovernmentName(n)))]).toEqual([n, false]);
    expect(printedGovernmentName('Merchant oligarchy')).toBe('Merchant Oligarchy');
    expect(printedGovernmentName('Democratic assembly Ascendant')).toBe('Democratic Assembly Ascendant');
    expect(printedGovernmentName('Ironhold occupation authority')).toBe('Ironhold Occupation Authority');
    expect(printedGovernmentName('the quiet lantern')).toBe('the quiet lantern');
    expect(printedGovernmentName(null)).toBeNull();
  });

  test('the crises\' governments: two councils, each one power\'s, over every way but a crown; a regency, no power\'s, over a crown alone', () => {
    expect(CRISIS_GOVERNMENTS.map((c) => [c.kind, c.name, c.power, c.over.length, c.over.includes('crown')])).toEqual([
      ['under_siege', 'War Council', 'military', 4, false], ['wartime', 'War Council', 'military', 4, false], ['plague_onset', 'Quarantine Council', 'religion', 4, false],
      ['succession_void', 'Regency', null, 1, true]]);
  });
});

describe('the verdicts of a box', () => {
  test('every box says who rules, whether a body does, whose it is and how it is read; both sexes of a pair the same', () => {
    const families = new Set([...Object.values(GOVERNMENT_FAMILY), 'sovereign']);
    for (const b of GOVERNMENT_BOXES) {
      const v = verdictsOfBox(b);
      const at = (x) => [b.key, b.name, x];
      expect(at([...RULER_KINDS, 'officer'].includes(v.ruler))).toEqual(at(true));
      expect(at(v.body)).toEqual(at(b.way === 'council' || b.way === 'assembly'));
      expect(at(v.form.row)).toEqual(at(KIND_OF_POWER[b.power]));
      expect(at(families.has(v.form.family))).toEqual(at(true));
      expect(at(v.form.crown)).toEqual(at(b.way === 'crown'));
      for (const o of v.office) expect(OFFICE_KEYS).toContain(o);
      if (boxHasTwoForms(b)) expect(governmentOfBox(b, { sex: 'female' }).verdicts).toEqual(governmentOfBox(b, { sex: 'male' }).verdicts);
    }
    // one person under one kind of ruler, a body under another, and never a lord made of a merchant's warden
    expect(verdictsOfBox(boxFor({ kind: 'merchant', tier: 'village', way: 'office' })).ruler).toBe('officer');
    expect(verdictsOfBox(boxFor({ kind: 'religious', tier: 'town', way: 'office' })).ruler).toBe('priest');
    expect(verdictsOfBox(boxFor({ kind: 'arcane', tier: 'town', way: 'crown' }))).toMatchObject({ ruler: 'lord', body: false, form: { row: 'arcane', family: 'sovereign' } });
  });

  test('Organized Crime\'s verdicts are the folk\'s but for whose row it is', () => {
    for (const b of GOVERNMENT_BOXES.filter((x) => x.power === 'crime')) {
      const folk = GOVERNMENT_BOXES.find((x) => x.power === 'folk' && x.name === b.name && x.band === b.band);
      const { form: own, ...rest } = verdictsOfBox(b);
      const { form: theirs, ...others } = verdictsOfBox(folk);
      expect(rest).toEqual(others);
      expect({ ...own, row: 'government' }).toEqual(theirs);
    }
  });

  test('a crisis\'s government (R89): only over its own power\'s seat, the first that fits, never over a crown; a regency over any crown', () => {
    const standing = governmentOfBox(boxFor({ kind: 'arcane', tier: 'city', way: 'crown' }), { sex: 'male' });
    const town = governmentOfBox(boxFor({ kind: 'government', tier: 'town', way: 'council' }));
    const named = (/** @type {string[]} */ kinds, /** @type {any} */ over, /** @type {string} */ holder) => governmentOfCrisis(kinds, over, holder)?.government.name ?? null;
    expect(['military', 'religious', 'merchant', 'noble', 'government', 'criminal'].map((holder) => named(['plague_onset', 'under_siege'], town, holder))).toEqual(['War Council', 'Quarantine Council', null, null, null, null]);
    expect([named(['wartime'], town, 'military'), named(['plague_onset'], town, 'military'), named(['under_siege'], standing, 'military')]).toEqual(['War Council', null, null]);
    expect(governmentOfCrisis(['succession_void'], standing, 'arcane')?.government).toMatchObject({ way: 'crown', name: 'Regency', title: 'Regent', verdicts: standing.verdicts });
    expect(governmentOfCrisis(['succession_void'], town, 'military')).toBeNull();
    expect(governmentOfCrisis(['famine', 'slave_revolt'], standing, 'arcane')).toBeNull();
    expect(governmentOfCrisis(['plague_onset'], town, 'religious')).toMatchObject({ kind: 'plague_onset', government: { name: 'Quarantine Council', title: null } });
  });
});

test('A CROWN IS A TITLE AND NEVER A CLASS: no name, title or line of one says, implies or denies what its ruler can do', () => {
  for (const b of GOVERNMENT_BOXES.filter((x) => x.way === 'crown')) {
    const said = [b.name, b.femaleName, b.ruler, b.femaleRuler, b.line].filter(Boolean).join(' ');
    for (const word of CROWN_REFUSED_WORDS) expect([b.key, word.source, word.test(said)]).toEqual([b.key, word.source, false]);
  }
  // the list bites the sentences it was made for
  for (const bad of ['The ruler casts spells.', 'Spells or no spells, one mage rules.', 'Whether or not they can cast a spell.', 'The king prays for the town.', 'A queen who fights.', 'He trades in silk.', 'There is one tower here, and one master in it.']) {
    expect([bad, CROWN_REFUSED_WORDS.some((w) => w.test(bad))]).toEqual([bad, true]);
  }
});
