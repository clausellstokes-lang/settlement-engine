/**
 * tests/domain/display/powerSays.test.js: what each power says (src/domain/display/powerSays.js), rule by rule on hand-made
 * records, over a stand-in that names the cell each line stands in (tests/helpers/powerSaysStandIn.js).
 */
import { describe, expect, test } from 'vitest';
import { CRISIS_KINDS } from '../../../src/domain/facts/crisisKind.js';
import { INSIDE, RULE_CRISES, SPEAKERS, cellsAbout, placeCellOf, placeWordOf, powerSaysOf, speakerOf, standingOf, tieBetween } from '../../../src/domain/display/powerSays.js';
import { saysLabelOf } from '../../../src/lib/powerSays.js';
import { PAIR_CELLS, restCellsOf, spokenOfBy, standInLines } from '../../helpers/powerSaysStandIn.js';

const LINES = standInLines(4);
const row = (faction, power, more = {}) => ({ faction, power, powerLabel: 'Minor', category: 'other', desc: '', ...more });
const place = ({ tier = 'town', factions, ties = [], conflicts = [], legitimacy = 'Tolerated', stability = 'Stable', prosperity = 'Comfortable', stress = [], ...more }) => ({
  id: 's1', _seed: 'only the maker holds this', name: 'Mossgate', tier, config: {}, npcs: [], institutions: [],
  economicState: { prosperity }, stress, stressors: stress,
  powerStructure: { factions, factionRelationships: ties.map(([a, b, type]) => ({ pair: [a, b], type })), conflicts: conflicts.map((parties) => ({ parties })), stability, publicLegitimacy: { label: legitimacy, score: 50 } },
  ...more,
});
const THREE = [row('Artisans', 20, { isGoverning: true, powerLabel: 'Significant' }), row('Merchants', 36, { powerLabel: 'Dominant' }), row('Organized Crime', 9, { powerLabel: 'Suppressed' })];
const saysOf = (settlement, options) => powerSaysOf(settlement, LINES, options);
const textOf = (says, name, of) => says.get(name)?.find((r) => r.of === of)?.text;
const selfOf = (says, name) => says.get(name)?.find((r) => r.about === 'self')?.text;
const placeOf = (says, name) => says.get(name)?.find((r) => r.about === 'place')?.text;
/** The powers a crisis raises, by the names they are born with today: the crisis and the lines each is given of it. */
const RAISED = [
  ['The Grain Holders', 'famine', 'own'], ['The Creditors', 'indebted', 'own'], ['The Newcomers', 'mass_migration', 'own'], ['The Rebels', 'slave_revolt', 'own'],
  ['The New Faith', 'religious_conversion', 'new'], ['The Breakaway Faith', 'religious_conversion', 'breakaway'], ['The Old Faith', 'religious_conversion', 'old'],
  ...["The People's Cause", 'Reform Movement', 'The Commons for Reform', "Journeymen's League", 'Loyalist Noble Opposition', 'The Reforming Landholders'].map((name) => [name, 'insurgency', 'own']),
];

describe('every combination gives a line', () => {
  // 2026-12-25 (round 1): one its maker wrote is spoken of as any other; one a crisis raised has a cell of its own, `raised`
  const OTHER = 'The Lamplighters';
  const words = (of) => ({ merchants: 'Merchants', artisans: 'Artisans', religion: 'Religion', military: 'Military', nobility: 'Nobility', mages: 'Arcane', crime: 'Organized Crime', elders: 'Elders', officials: 'Officials', general: 'The Newcomers' }[of]);
  test('over all speakers, all powers spoken of, three seats, two weights and three ties', () => {
    const empty = []; let asked = 0;
    for (const speaker of SPEAKERS) {
      for (const of of speaker === 'general' ? SPEAKERS.filter((x) => x !== 'general') : [...spokenOfBy(speaker), 'general']) {
        for (const cell of PAIR_CELLS) {
          const [seat, weight, tie] = cell.split('.');
          const tier = [speaker, of].includes('elders') ? 'village' : 'town';
          const a = row(words(speaker), 20, { isGoverning: seat === 'we' }); const b = row(of === 'general' ? OTHER : words(of), weight === 'more' ? 20 : 19, { isGoverning: seat === 'they' });
          const s = place({ tier, factions: seat === 'none' ? [row('The Creditors', 50, { isGoverning: true }), a, b] : [a, b], ties: tie === 'none' ? [] : [[a.faction, b.faction, tie === 'friends' ? 'symbiotic' : 'tense']] });
          const text = textOf(saysOf(s), a.faction, b.faction); asked += 1;
          const want = speaker === 'general' ? `general anyone ${cell} ` : of === 'general' ? `${speaker} other.${weight} ` : `${speaker} ${of} ${cell} `;
          if (!text?.startsWith(want)) empty.push(`${want} -> ${text}`);
        }
      }
    }
    expect(empty).toEqual([]);
    expect(asked).toBe(18 * (9 + 7 * 9 + 2 * 8));
  });
  test('and every other cell of every speaker is reached by a settlement that asks for it', () => {
    const reached = new Set(); const all = [];
    const onAsk = (kind, of, cell) => { if (of === null) reached.add(`${kind} ${cell}`); };
    const ask = (s) => { for (const rows of powerSaysOf(s, LINES, { onAsk }).values()) for (const r of rows) if (!r.text) all.push(r); };
    for (const speaker of SPEAKERS) {
      for (const tier of ['village', 'town'].filter((t) => !(speaker === 'elders' && t === 'town') && !(speaker === 'officials' && t === 'village'))) {
        const other = speaker === 'merchants' ? 'Artisans' : 'Merchants';
        for (const label of ['Dominant', 'Strong', 'Significant', 'Minor', 'Suppressed']) for (const isGoverning of [true, false]) {
          ask(place({ tier, factions: [row(words(speaker), 20, { powerLabel: label, isGoverning }), row(other, 19, { isGoverning: !isGoverning })] }));
        }
        for (const legitimacy of ['Endorsed', 'Tolerated', 'Contested']) for (const isGoverning of [true, false]) ask(place({ tier, legitimacy, factions: [row(words(speaker), 20, { isGoverning }), row(other, 19, { isGoverning: !isGoverning })] }));
        for (const [prosperity, stability] of [['Poor', 'Stable'], ['Wealthy', 'Stable'], ['Moderate', 'Tense (x)'], ['Moderate', 'Rigid'], ['Moderate', 'Stable']]) ask(place({ tier, prosperity, stability, factions: [row(words(speaker), 20)] }));
        for (const type of CRISIS_KINDS) for (const isGoverning of [true, false]) ask(place({ tier, stress: [{ type }], factions: [row(speaker === 'general' ? 'The Lamplighters' : words(speaker), 20, { isGoverning }), row(other, 19, { isGoverning: !isGoverning })] }));
        for (const power of [10, 30]) for (const other of [OTHER, speaker === 'general' ? 'The Creditors' : 'The Newcomers']) ask(place({ tier, factions: [row(words(speaker), 20), row(other, power), row('The Occupiers', 5)] }));
        // a power a crisis raised is spoken of as that while the crisis stands (round 1, the third reading)
        for (const [name, type] of RAISED.filter(([name]) => name !== words(speaker))) ask(place({ tier, stress: [{ type }], factions: [row(words(speaker), 20), row(name, 12)] }));
        ask(place({ tier, factions: [row(words(speaker), 20), row('The Second Ones', 5, { contestsNiche: words(speaker), of: { merchants: 'merchant', artisans: 'craft', religion: 'religious', military: 'military', nobility: 'noble', mages: 'arcane', crime: 'criminal' }[speaker] })] }));
      }
    }
    for (const [name, type] of RAISED) ask(place({ stress: [{ type }], factions: [row('Merchants', 20, { isGoverning: true }), row(name, 12)] }));
    ask(place({ stress: [{ type: 'occupied' }], factions: [row('The Occupiers', 30, { isGoverning: true }), row('Merchants', 20)] }));
    expect(all).toEqual([]);
    expect(SPEAKERS.flatMap((speaker) => restCellsOf(speaker).map((cell) => `${speaker} ${cell}`)).filter((cell) => !reached.has(cell))).toEqual([]);
  });
});

describe('who is spoken of, and how', () => {
  test('who rules and who counts for more: the Merchants count for more and the Artisans rule', () => {
    const says = saysOf(place({ factions: THREE }));
    expect(textOf(says, 'Merchants', 'Artisans')).toMatch(/^merchants artisans they\.less\.none \d\. merchants ruler\.tolerated \d\.$/);
    expect(textOf(says, 'Artisans', 'Merchants')).toMatch(/^artisans merchants we\.more\.none \d\.$/);
    expect(textOf(says, 'Merchants', 'Organized Crime')).toMatch(/^merchants crime none\.less\.none \d\.$/);
    expect(textOf(says, 'Organized Crime', 'Merchants')).toMatch(/^crime merchants none\.more\.none \d\.$/);
  });
  test('one and the same share counts as more, on both sides', () => {
    const says = saysOf(place({ factions: [row('Merchants', 15), row('Religion', 15)] }));
    expect(textOf(says, 'Merchants', 'Religion')).toMatch(/none\.more\.none/);
    expect(textOf(says, 'Religion', 'Merchants')).toMatch(/none\.more\.none/);
  });
  test('each kind of tie makes friends or rivals, both ways, and outweighs a quarrel', () => {
    for (const [type, tie] of [['symbiotic', 'friends'], ['dependent', 'friends'], ['subordinate', 'friends'], ['corrupted', 'friends'], ['tense', 'rivals'], ['competitive', 'rivals']]) {
      const s = place({ factions: THREE, ties: [['Organized Crime', 'Merchants', type]], conflicts: [['Merchants', 'Organized Crime']] });
      expect(tieBetween(s, 'Merchants', 'Organized Crime'), type).toBe(tie);
      expect(textOf(saysOf(s), 'Merchants', 'Organized Crime'), type).toContain(`none.less.${tie}`);
      expect(textOf(saysOf(s), 'Organized Crime', 'Merchants'), type).toContain(`none.more.${tie}`);
    }
  });
  test('no tie: the two parties of a quarrel are rivals; no other two are', () => {
    const s = place({ factions: THREE, conflicts: [['Merchants', 'Artisans']] });
    expect(tieBetween(s, 'Artisans', 'Merchants')).toBe('rivals');
    expect(tieBetween(s, 'Artisans', 'Organized Crime')).toBe('none');
  });
  test('the ruler stands first and the rest in the order of the page', () => {
    const says = saysOf(place({ factions: [row('Religion', 5), ...THREE] }), { order: ['Merchants', 'Artisans', 'Organized Crime', 'Religion'] });
    expect(says.get('Religion').map((r) => r.of)).toEqual(['Religion', 'town', 'Artisans', 'Merchants', 'Organized Crime']);
    expect(says.get('Artisans').map((r) => r.of)).toEqual(['Artisans', 'town', 'Merchants', 'Organized Crime', 'Religion']);
  });
});

describe('its own place and the ruler', () => {
  test('a self line by the word for its strength; the one that rules says too how it is taken', () => {
    const says = saysOf(place({ factions: THREE }));
    expect(selfOf(says, 'Merchants')).toMatch(/^merchants self\.dominant\.not\.large \d\.$/);
    expect(selfOf(says, 'Artisans')).toMatch(/^artisans self\.significant\.rules\.large \d\. artisans seat\.tolerated \d\.$/);
  });
  test('the ruler is backed, tolerated or doubted, in its own words and in the others\'', () => {
    for (const [legitimacy, standing] of [['Endorsed', 'backed'], ['Approved', 'backed'], ['Tolerated', 'tolerated'], ['Contested', 'doubted'], ['Legitimacy Crisis', 'doubted']]) {
      const s = place({ factions: THREE, legitimacy });
      expect(standingOf(s), legitimacy).toBe(standing);
      expect(selfOf(saysOf(s), 'Artisans'), legitimacy).toContain(`artisans seat.${standing} `);
      expect(textOf(saysOf(s), 'Organized Crime', 'Artisans'), legitimacy).toContain(`crime ruler.${standing} `);
    }
  });
  test('one place of each of the six sizes: its heading and its line say its own word, a thorp as the site prints it', () => {
    const lines = { ...LINES, merchants: { ...LINES.merchants, rest: { ...LINES.merchants.rest, 'place.quiet': ['Half the {place} would come looking.'] } } };
    const printed = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].map((tier) => {
      const row = powerSaysOf(place({ tier, factions: THREE }), lines).get('Merchants').find((r) => r.about === 'place');
      return [placeWordOf({ tier }), saysLabelOf(row, String), row.text];
    });
    expect(printed).toEqual([['thorp', 'The thorpe', 'Half the thorpe would come looking.'], ['hamlet', 'The hamlet', 'Half the hamlet would come looking.'],
      ['village', 'The village', 'Half the village would come looking.'], ['town', 'The town', 'Half the town would come looking.'],
      ['city', 'The city', 'Half the city would come looking.'], ['city', 'The city', 'Half the city would come looking.']]);
    expect(placeWordOf({ tier: 'thorpe' })).toBe('thorp');
  });
  test('small and large: which lines may be drawn asks the size, not the word', () => {
    for (const tier of ['thorp', 'hamlet', 'village']) expect(selfOf(saysOf(place({ tier, factions: THREE })), 'Merchants')).toContain('.not.small');
    for (const tier of ['town', 'city', 'metropolis']) expect(selfOf(saysOf(place({ tier, factions: THREE })), 'Merchants')).toContain('.not.large');
  });
  test('the slot {place} takes the word of the size', () => {
    const lines = { ...LINES, merchants: { ...LINES.merchants, rest: { ...LINES.merchants.rest, 'place.quiet': ['A quiet {place}. This {place} suits us.'] } } };
    expect(placeOf(powerSaysOf(place({ tier: 'metropolis', factions: THREE }), lines), 'Merchants')).toBe('A quiet city. This city suits us.');
  });
});

describe('the settlement as it is today', () => {
  const cell = (more, kind) => placeCellOf(place({ factions: THREE, ...more }), kind);
  test('poor, rich and neither', () => {
    for (const [prosperity, want] of [['Subsistence', 'poor'], ['Struggling', 'poor'], ['Poor', 'poor'], ['Moderate', 'quiet'], ['Comfortable', 'quiet'], ['Prosperous', 'rich'], ['Wealthy', 'rich']]) {
      for (const kind of SPEAKERS) expect(cell({ prosperity }, kind), `${kind}: ${prosperity}`).toBe(want);
    }
  });
  test('uneasy, whatever stands after the word, and forced', () => {
    for (const band of ['Tense', 'Unstable', 'Strained', 'Volatile', 'Fractured', 'Shaken', 'Anxious', 'Vulnerable', 'Critical', 'Fragile', 'Desperate']) {
      for (const kind of SPEAKERS) expect(cell({ stability: `${band} (for a reason)` }, kind), `${kind}: ${band}`).toBe('uneasy');
    }
    for (const band of ['Ordered', 'Enforced Order', 'Suppressed', 'Rigid']) for (const kind of SPEAKERS) expect(cell({ stability: band }, kind), `${kind}: ${band}`).toBe('forced');
  });
  test('what each kind cares for first where two things are out of the ordinary', () => {
    const firsts = (more) => Object.fromEntries(SPEAKERS.map((kind) => [kind, cell(more, kind)]));
    const all = (kinds, value) => Object.fromEntries(kinds.map((kind) => [kind, value]));
    const purse = ['merchants', 'artisans', 'nobility', 'general']; const peace = ['military', 'crime', 'elders', 'officials', 'mages'];
    expect(firsts({ prosperity: 'Poor', stability: 'Tense' })).toEqual({ ...all(purse, 'poor'), ...all(peace, 'uneasy'), religion: 'poor' });
    expect(firsts({ prosperity: 'Wealthy', stability: 'Tense' })).toEqual({ ...all(purse, 'rich'), ...all(peace, 'uneasy'), religion: 'uneasy' });
    expect(firsts({ prosperity: 'Wealthy', stability: 'Rigid' })).toEqual({ ...all(purse, 'rich'), ...all(peace, 'forced'), religion: 'forced' });
  });
  test('a crisis that stands is what they speak of, each of the fifteen', () => {
    expect(CRISIS_KINDS).toHaveLength(15);
    for (const type of CRISIS_KINDS) {
      const says = saysOf(place({ factions: THREE, prosperity: 'Poor', stability: 'Tense', stress: [{ type }] }));
      expect([...says.keys()].map((name) => placeOf(says, name))).toEqual([expect.stringContaining(`artisans crisis.${type}${RULE_CRISES.includes(type) ? '.rules' : ''} `), expect.stringContaining(`merchants crisis.${type} `), expect.stringContaining(`crime crisis.${type} `)]);
    }
  });
  test('two crises: the powers take turns in the order of the page', () => {
    const says = saysOf(place({ factions: THREE, stress: [{ type: 'famine' }, { type: 'wartime' }] }), { order: ['Merchants', 'Artisans', 'Organized Crime'] });
    expect(placeOf(says, 'Merchants')).toContain('crisis.famine'); expect(placeOf(says, 'Artisans')).toContain('crisis.wartime'); expect(placeOf(says, 'Organized Crime')).toContain('crisis.famine');
  });
  test('a crisis of the maker\'s own is no kind of ours: they speak of the day', () => {
    expect(placeOf(saysOf(place({ factions: THREE, stress: [{ type: 'the_long_night' }] })), 'Merchants')).toContain('place.quiet');
  });
});

describe('who rules and who came with a crisis see it from the inside', () => {
  const named = { merchants: 'Merchants', artisans: 'Artisans', religion: 'Religion', military: 'Military', nobility: 'Nobility', mages: 'Arcane', crime: 'Organized Crime', elders: 'Elders', officials: 'Officials', general: 'The Lamplighters' };
  test('nobody chosen to rule, or nobody agreed on: each of the ten in the seat has lines of its own, and the others the plain ones', () => {
    for (const type of RULE_CRISES) for (const speaker of SPEAKERS) {
      const other = speaker === 'merchants' ? 'Artisans' : 'Merchants'; const tier = speaker === 'elders' ? 'village' : 'town';
      const says = saysOf(place({ tier, stress: [{ type }], factions: [row(named[speaker], 20, { isGoverning: true }), row(other, 30)] }));
      expect(placeOf(says, named[speaker]), `${speaker} in the seat`).toMatch(new RegExp(`^${speaker} crisis\\.${type}\\.rules \\d`));
      expect(placeOf(says, other), `${other} beside ${speaker}`).toMatch(new RegExp(`^${other.toLowerCase()} crisis\\.${type} \\d`));
    }
  });
  test('each power a crisis raised speaks of that crisis as its own, whatever else stands and whosever turn it is', () => {
    expect(RAISED.map(([, type, cell]) => `crisis.${type}.${cell}`).filter((cell, at, all) => all.indexOf(cell) === at).sort()).toEqual([...new Set(Object.values(INSIDE))].sort());
    for (const [name, type, cell] of RAISED) {
      for (const stress of [[{ type }], [{ type: 'wartime' }, { type }], [{ type }, { type: 'wartime' }]]) {
        for (const factions of [[...THREE, row(name, 12)], [row(name, 40, { isGoverning: true }), ...THREE.map((r) => ({ ...r, isGoverning: false }))]]) {
          expect(placeOf(saysOf(place({ factions, stress })), name), `${name}, ${JSON.stringify(stress)}`).toMatch(new RegExp(`^general crisis\\.${type}\\.${cell} \\d`));
        }
      }
      const renamed = saysOf(place({ factions: [...THREE, row('The Eel Party', 12, { formerNames: [name] })], stress: [{ type }] }));
      expect(placeOf(renamed, 'The Eel Party'), `${name} under a new name`).toMatch(new RegExp(`^general crisis\\.${type}\\.${cell} \\d`));
      expect(placeOf(saysOf(place({ factions: [...THREE, row(name, 12)] })), name), `${name} when it is over`).toMatch(/^general place\.quiet/);
      expect(placeOf(saysOf(place({ factions: [...THREE, row(name, 12)], stress: [{ type: 'wartime' }] })), name), `${name} in another crisis`).toMatch(/^general crisis\.wartime \d/);
    }
  });
  test('the occupiers speak of the settlement they hold, in every crisis and in a forced quiet; those who resist them speak as the held', () => {
    for (const more of [{}, { stability: 'Enforced Order' }, { prosperity: 'Poor' }, { stress: [{ type: 'occupied' }] }, { stress: [{ type: 'occupied' }, { type: 'famine' }] }, { stress: [{ type: 'famine' }, { type: 'occupied' }] }]) {
      const says = saysOf(place({ factions: [row('The Occupiers', 40, { isGoverning: true }), row('Resistance Network', 8), row('Merchants', 20)], ...more }));
      expect(placeOf(says, 'The Occupiers'), JSON.stringify(more)).toMatch(/^general place\.occupiers \d/);
    }
    const held = saysOf(place({ factions: [row('The Occupiers', 40, { isGoverning: true }), row('Resistance Network', 8), row('Merchants', 20)], stress: [{ type: 'occupied' }] }));
    expect(placeOf(held, 'Resistance Network')).toMatch(/^general crisis\.occupied \d/); expect(placeOf(held, 'Merchants')).toMatch(/^merchants crisis\.occupied \d/);
  });
  test('people who leave are not the newcomers the lines speak of', () => {
    const says = (direction) => saysOf(place({ factions: THREE, stress: [{ type: 'mass_migration', direction }] }));
    expect(placeOf(says('arrivals'), 'Merchants')).toContain('crisis.mass_migration'); expect(placeOf(says(undefined), 'Merchants')).toContain('crisis.mass_migration');
    expect(placeOf(says('departures'), 'Merchants')).toContain('place.quiet');
  });
});

describe('second groups, occupiers and the powers of a maker', () => {
  const second = row('The Trade Compact', 7, { contestsNiche: 'Merchants', of: 'merchant' });
  test('a second group speaks as its host does, each of the other as its own kind, and never one sentence twice', () => {
    const says = powerSaysOf(place({ factions: [...THREE, second] }), standInLines(2));
    expect(textOf(says, 'Merchants', 'The Trade Compact')).toMatch(/^merchants own\.first \d\.$/);
    expect(textOf(says, 'The Trade Compact', 'Merchants')).toMatch(/^merchants own\.second \d\.$/);
    expect(textOf(says, 'Artisans', 'The Trade Compact')).toMatch(/^artisans merchants we\.less\.none/);
    expect(placeOf(says, 'The Trade Compact')).toMatch(/^merchants place\.quiet/);
    const said = [...says.values()].flat().map((r) => r.text);
    expect(new Set(said).size).toBe(said.length);
  });
  test('its host says what it would say if the second group were not there', () => {
    const alone = saysOf(place({ factions: THREE })); const beside = saysOf(place({ factions: [second, ...THREE] }));
    for (const name of ['Artisans', 'Merchants', 'Organized Crime']) expect(beside.get(name).filter((r) => r.of !== second.faction && !(name !== 'Merchants' && r.of === 'Merchants'))).toEqual(alone.get(name).filter((r) => !(name !== 'Merchants' && r.of === 'Merchants')));
  });
  test('two second groups of one kind: the one that stands first in the record is the first', () => {
    const says = saysOf(place({ factions: [second, row('The Merchant Bloc', 5, { contestsNiche: 'Artisans', of: 'merchant' })] }));
    expect(textOf(says, 'The Trade Compact', 'The Merchant Bloc')).toContain('own.first'); expect(textOf(says, 'The Merchant Bloc', 'The Trade Compact')).toContain('own.second');
  });
  test('the occupiers are spoken of as the occupiers, and speak as anyone does', () => {
    const says = saysOf(place({ factions: [...THREE, row('The Occupiers', 9)] }));
    expect(textOf(says, 'Merchants', 'The Occupiers')).toMatch(/^merchants occupiers/);
    expect(textOf(says, 'The Occupiers', 'Merchants')).toMatch(/^general anyone none\.more\.none/);
  });
  test('a power the maker made is served like any other', () => {
    const says = saysOf(place({ factions: [...THREE, row('The Lamplighters', 12)] }));
    expect(textOf(says, 'Merchants', 'The Lamplighters')).toMatch(/^merchants other\.less/); expect(textOf(says, 'Organized Crime', 'The Lamplighters')).toMatch(/^crime other\.more/);
    expect(says.get('The Lamplighters')).toHaveLength(5);
  });
  test('a power the maker renamed keeps its kind and its words, and is called by its new name', () => {
    const before = saysOf(place({ factions: THREE }));
    const after = saysOf(place({ factions: THREE.map((f) => (f.faction === 'Merchants' ? { ...f, faction: 'The Silk Hand', formerNames: ['Merchants'] } : f)) }));
    expect(speakerOf({ faction: 'The Silk Hand', formerNames: ['Merchants'] }, false)).toBe('merchants');
    expect(after.get('The Silk Hand').map((r) => r.text)).toEqual(before.get('Merchants').map((r) => r.text));
    expect(textOf(after, 'Artisans', 'The Silk Hand')).toBe(textOf(before, 'Artisans', 'Merchants'));
  });
  test('a name from before the simpler names is read as the new one', () => {
    expect(['Merchant Guilds', 'Craft Guilds', 'Religious Authorities', 'Military/Guard', 'Arcane Orders', 'Noble Families', "Thieves' Guild"].map((faction) => speakerOf({ faction }, false)))
      .toEqual(['merchants', 'artisans', 'religion', 'military', 'mages', 'nobility', 'crime']);
  });
  test('a power that the record does not hold is neither heard nor spoken of', () => {
    const says = saysOf(place({ factions: THREE.slice(0, 2), ties: [['Merchants', 'Organized Crime', 'tense']], conflicts: [['Artisans', 'Organized Crime']] }));
    expect([...says.keys()]).toEqual(['Artisans', 'Merchants']);
    expect(JSON.stringify([...says])).not.toMatch(/Organized Crime|crime/); // anchored: the two that stand are found to speak above
  });
});

describe('the same words again', () => {
  test('two loads of one settlement say the same, and an edit that leaves a cell alone leaves its words alone', () => {
    const s = place({ factions: THREE }); const says = saysOf(s);
    expect([...saysOf(structuredClone(s))]).toEqual([...says]);
    const edited = structuredClone(s); edited.powerStructure.factions[1].desc = 'Other words.'; edited.powerStructure.factions[1].power = 33; edited.name = 'Elsewhere';
    expect([...saysOf(edited)]).toEqual([...says]);
    const crowned = saysOf(place({ factions: THREE, legitimacy: 'Approved' }));
    expect(textOf(crowned, 'Merchants', 'Organized Crime')).toBe(textOf(says, 'Merchants', 'Organized Crime')); expect(placeOf(crowned, 'Merchants')).toBe(placeOf(says, 'Merchants'));
  });
  test('other settlements say other words', () => {
    const texts = new Set(Array.from({ length: 12 }, (_, i) => selfOf(saysOf({ ...place({ factions: THREE }), id: `other-${i}` }), 'Merchants')));
    expect(texts.size).toBeGreaterThan(1);
  });
  test('a shared copy, without the seed, the config and the earlier names, chooses what the maker\'s page chooses', () => {
    const renamed = THREE.map((f, i) => (i === 2 ? f : { ...f, faction: `The New ${i}`, formerNames: [f.faction], category: 'economy', kind: i === 0 ? { craftPower: true } : { commerceGuild: true } }));
    const s = place({ factions: [...renamed, row('The Newcomers', 6)] });
    const { _seed, config, ...copy } = structuredClone(s);
    for (const f of copy.powerStructure.factions) delete f.formerNames;
    expect([_seed, config]).toEqual(['only the maker holds this', {}]);
    expect([...saysOf(copy)]).toEqual([...saysOf(s)]);
    expect(speakerOf({ faction: 'X', category: 'economy', kind: { dmFace: [3] } }, false), 'a power of a crisis is nobody of the known').toBe('general');
  });
  test('each line tells the cell it was chosen from, and the cell that says how things stand', () => {
    const says = saysOf(place({ factions: THREE, legitimacy: 'Contested', ties: [['Artisans', 'Merchants', 'tense']] }));
    const rows = says.get('Merchants');
    expect(rows[0].from).toEqual([{ speaker: 'merchants', of: null, cell: 'self.dominant.not.large', situation: 'self.dominant.not.large' }]);
    expect(rows.find((r) => r.of === 'Artisans').from).toEqual([{ speaker: 'merchants', of: 'artisans', cell: 'they.less.rivals', situation: 'they.less.rivals' }, { speaker: 'merchants', of: null, cell: 'ruler.doubted', situation: 'ruler.doubted' }]);
    const spent = { ...LINES, merchants: { ...LINES.merchants, pairs: { ...LINES.merchants.pairs, artisans: { ...LINES.merchants.pairs.artisans, 'they.less.rivals': [] } } } };
    const looser = powerSaysOf(place({ factions: THREE, ties: [['Artisans', 'Merchants', 'tense']] }), spent).get('Merchants').find((r) => r.of === 'Artisans');
    expect(looser.from[0]).toMatchObject({ cell: 'they.less.none', situation: 'they.less.rivals' });
  });
  test('nothing at all where there is nothing: no powers, no lines, no throw', () => {
    for (const s of [null, undefined, {}, { powerStructure: null }, { powerStructure: { factions: [] } }]) expect(saysOf(s).size).toBe(0);
    expect(powerSaysOf(place({ factions: THREE }), null).size).toBe(0);
    expect([...powerSaysOf(place({ factions: THREE }), {}).values()]).toEqual([[], [], []]);
    expect(cellsAbout({ kind: 'merchants', power: 1, name: 'a', rules: false }, { kind: 'crime', power: 1, name: 'b', rules: false, row: {} }, {})[0].cell).toBe('none.more.none');
  });
});
