/**
 * tests/domain/seat/crisisMovesUnsaid.test.js: the page's half of what migration 260 guarantees of the houses' moves in a crisis. On the
 * reader's face no move speaks of a house or a power that is closed; every other move stands, and the houses that hold back are on no copy. The
 * server's half is tests/security/crisisMovesReaders.pglite.test.js, which holds the two equal. And what the town's notes, its history and its word on
 * public order say by a hidden power's share (the server's half: tests/security/hiddenPowersUnsaid.pglite.test.js).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CARD_KINDS, projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { CRISIS_POWERS, MOVE_KINDS } from '../../../src/domain/seat/crisisMovesUnsaid.js';
import { stabilityBandOf } from '../../../src/domain/display/labelBands.js';
import { stabilityPoolKey } from '../../../src/domain/display/stateProse/powerStateProse.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { readerFaceOf } from '../../../src/domain/seat/readerFace.js';
import { BACKING_ROWS } from '../../../src/data/institutionBacking.js';
import { powerOfCrisis } from '../../../src/domain/institutions/crisisMoves.js';
import { CRISIS_MOVES, POWERS_OF_CRISIS } from '../../../src/data/crisisMoves.js';
import { crisisTownWith, loadGenerationLawPayloads, movesOf } from '../../helpers/crisisTowns.js';

const cardOf = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
const pageOf = (s, closed = [], full = false) => projectShareVeil(toPublicSafe(s, { full }), writeShareVeil({}, closed.map((address) => ({ address, hidden: true }))));
const military = (s) => s.powerStructure.factions.filter((f) => f.category === 'military');

describe('the houses\' moves in a crisis, on the reader\'s face', () => {
  let siege;
  let famine;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    siege = crisisTownWith('under_siege', (s) => s.crisisHolds?.length > 0 && movesOf(s).filter((m) => m.to === 'military').length > 2 && military(s).length === 1 && !military(s)[0].isGoverning && military(s)[0].hidden !== true);
    famine = crisisTownWith('famine', (s) => movesOf(s).some((m) => m.to === 'own') && !!powerOfCrisis(s.powerStructure.factions, 'famine'));
  }, 120_000);

  it('with nothing closed every move stands, on the page and on the whole share', () => {
    for (const s of [siege, famine]) for (const full of [false, true]) expect(pageOf(s, [], full).powerStructure.crisisMoves).toEqual(movesOf(s));
  });

  it('the houses that hold back are the maker\'s own: on no copy, the whole share among them', () => {
    expect(siege.crisisHolds.length, 'positive control').toBeGreaterThan(0);
    for (const full of [false, true]) {
      const copy = pageOf(siege, [], full);
      expect(copy.name, 'positive control').toBe(siege.name);
      // anchored: the settlement holds them, and the copy its name
      expect(Object.hasOwn(copy, 'crisisHolds'), `full ${full}`).toBe(false);
    }
  });

  it('a closed house\'s move leaves, and no other; its entry stands', () => {
    const { house } = movesOf(siege)[0];
    const row = siege.institutions.find((i) => i.name === house);
    const copy = pageOf(siege, [cardOf('institution', row)]);
    expect(copy.institutions.some((i) => i.name === house), 'positive control: it is sent by its name').toBe(true);
    expect(copy.powerStructure.crisisMoves).toEqual(movesOf(siege).filter((m) => m.house !== house));
  });

  it('a move to a power that is hidden, or whose card is closed, leaves; the others stand', () => {
    const [guard] = military(siege);
    const others = movesOf(siege).filter((m) => m.to !== 'military');
    const hidden = { ...siege, powerStructure: { ...siege.powerStructure, factions: siege.powerStructure.factions.map((f) => (f === guard ? { ...f, hidden: true } : f)) } };
    for (const copy of [pageOf(hidden), pageOf(siege, [cardOf('faction', guard)])]) {
      expect(copy.powerStructure.crisisMoves ?? []).toEqual(others);
      // anchored: the settlement's own list, held in beforeAll, has more than two such moves
      expect(JSON.stringify(copy.powerStructure.crisisMoves ?? [])).not.toContain('"military"');
    }
  });

  it('a move to the power the crisis raised leaves with it, under a name of its maker\'s too', () => {
    const own = powerOfCrisis(famine.powerStructure.factions, 'famine');
    const others = movesOf(famine).filter((m) => m.to !== 'own');
    const put = (row) => ({ ...famine, powerStructure: { ...famine.powerStructure, factions: famine.powerStructure.factions.map((f) => (f === own ? row : f)) } });
    const renamed = { ...own, faction: 'The Barn Keepers', formerNames: [own.faction] };
    for (const copy of [pageOf(put({ ...own, hidden: true })), pageOf(put({ ...renamed, hidden: true })), pageOf(famine, [cardOf('faction', own)]), pageOf(put(renamed), [cardOf('faction', renamed)])]) {
      expect(copy.powerStructure.crisisMoves ?? []).toEqual(others);
    }
    expect(pageOf(put(renamed)).powerStructure.crisisMoves, 'positive control: shown under the new name').toEqual(movesOf(famine));
  });

  it('every kind a move may name is read, and every power a crisis raises', () => {
    const kinds = new Set([...Object.values(CRISIS_MOVES).flat().flatMap((s) => [s.to, s.from]), ...Object.values(BACKING_ROWS).flatMap((r) => Object.keys(r.shares))].filter((k) => k && !['own', 'any', 'government'].includes(k)));
    expect([...kinds].filter((k) => !MOVE_KINDS[k])).toEqual([]);
    for (const [type, names] of Object.entries(POWERS_OF_CRISIS)) for (const name of CRISIS_POWERS[type]) expect(powerOfCrisis([{ faction: name }], type), name).toBeTruthy();
    expect(Object.values(CRISIS_POWERS).flat().length).toBeGreaterThan(Object.values(POWERS_OF_CRISIS).flat().length);
  });
});

describe('what a town says by a hidden power, on the reader\'s face', () => {
  /** A town as it is forged, and the reader's page of it, open and with one power hidden. */
  const forged = (n, dials = {}) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...DEFAULT_CONFIG, _seatLawVersion: 3, settType: 'town', ...dials }, null, { seed: `reader2-${n}`, customContent: {} })));
  const hide = (s, category) => ({ ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((f) => (f.category === category ? { ...f, hidden: true } : f)) } });
  const past = (s) => JSON.stringify(s.history);
  /** The line, or the way, stands on the page of the town that hides nothing and leaves with the power. */
  const leaves = (s, category, words) => {
    expect(past(pageOf(s)), 'positive control').toContain(words);
    // anchored: the same words stand on the open page above
    expect(past(pageOf(hide(s, category)))).not.toContain(words);
  };

  it('an old event of magic tells of a strong arcane power only where the page shows one', () => {
    leaves(forged(129, { priorityMagic: 95 }), 'magic', 'the arcane houses still hold the standing in public affairs');
  });

  it('an old event of faith follows the faith the page shows, beside the seat too', () => {
    leaves(forged(51, { priorityReligion: 95 }), 'religious', 'the faith has kept its hold here ever since');
  });

  it('an old seizure of power goes no way that the hidden power alone goes', () => {
    leaves(forged(333, { priorityMilitary: 95 }), 'economy', 'economic pressure');
    leaves(forged(189, { priorityMilitary: 95 }), 'military', 'armed negotiation');
  });

  it('with any power\'s card closed no note that rests on a share is told; every other stands', () => {
    const note = (type, tab) => ({ type, tab, severity: 'notable', note: 'Words.' });
    const s = { ...forged(3), coherenceNotes: [note('power_economic', 'economics'), note('power_economic', 'power'), note('stress_economic', 'economics'), note('power_economic', 'overview')] };
    const open = (closed) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, [{ address: 'block:housekeeping.coherenceNotes', hidden: false }, ...closed.map((address) => ({ address, hidden: true }))])).coherenceNotes.map((n) => `${n.type} ${n.tab}`);
    expect(open([cardOf('institution', s.institutions[0])])).toEqual(['power_economic economics', 'power_economic power', 'stress_economic economics', 'power_economic overview']);
    for (const f of s.powerStructure.factions.slice(0, 2)) expect(open([cardOf('faction', f)]), f.faction).toEqual(['power_economic power', 'stress_economic economics']);
  });

  it('the word on public order loses the trade with it, in the seat and beside it, and is read by the same band', () => {
    const order = (s) => pageOf(s).powerStructure.stability;
    // RE-KEYED 2026-12-25: 27 -> 1, 243 -> 5, the lowest with one criminal power and the word; the forge was changed on purpose since and the towns moved
    for (const [n, after] of [[1, ''], [5, '; monsters on the roads']]) {
      const s = forged(n, { priorityCriminal: 95 });
      expect(order(s), 'positive control').toBe(`Unstable (pervasive organized crime)${after}`);
      expect(order(hide(s, 'criminal')), `${n}`).toBe(`Unstable${after}`);
      const beside = (town, more) => readerFaceOf({ ...town, powerStructure: { ...town.powerStructure, factions: [...town.powerStructure.factions, { faction: 'The Dock Ring', category: 'criminal', power: 4, desc: 'x', ...more }] } }).powerStructure.stability;
      expect(beside(s, { hidden: true }), 'the power of the trade the word names is shown').toBe(s.powerStructure.stability);
      expect(beside(hide(s, 'criminal'), {}), 'another power of the trade is shown').toBe(`Unstable${after}`);
      for (const read of [stabilityBandOf, stabilityPoolKey]) expect(read(order(hide(s, 'criminal')))).toBe(read(s.powerStructure.stability));
    }
    // RE-KEYED 2026-12-25: 423 -> 9, the lowest with the criminals in the seat
    const seated = forged(9, { priorityCriminal: 95 });
    expect([seated.powerStructure.seat.kind, order({ ...seated, powerStructure: { ...seated.powerStructure, stability: 'Unstable \u2014 criminal governance; monsters on the roads' } })]).toEqual(['criminal', 'Unstable; monsters on the roads']);
  });

  /** The town with that power under a name of its maker's, and hidden. */
  const renamed = (s, category) => ({ ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((f) => (f.category === category ? { ...f, faction: 'The Iron Hand', formerNames: [f.faction], hidden: true } : f)) } });

  it('an old seizure of power goes no way of a hidden power by a name it had', () => {
    for (const [n, category, way] of [[333, 'economy', 'economic pressure'], [189, 'military', 'armed negotiation']]) {
      const s = forged(n, { priorityMilitary: 95 });
      expect(past(pageOf(s)), 'positive control').toContain(way);
      // anchored: the same words stand on the open page above
      expect(past(pageOf(renamed(s, category))), category).not.toContain(way);
    }
  });

  it('the word on public order loses an ending that names a hidden power, whatever power it is', () => {
    for (const [n, dials, category, was, now] of [[120, { priorityReligion: 95 }, 'military', 'Ordered (strong military presence); monsters on the roads', 'Ordered; monsters on the roads'],
      [9, { settType: 'metropolis', priorityMilitary: 95 }, 'other', 'Strained \u2014 the creditors have a say in every decision', 'Strained']]) {
      const s = forged(n, { selectedStressesRandom: true, ...dials });
      expect(pageOf(s).powerStructure.stability, 'positive control').toBe(was);
      for (const town of [hide(s, category), renamed(s, category)]) expect(pageOf(town).powerStructure.stability).toBe(now);
      for (const read of [stabilityBandOf, stabilityPoolKey]) expect(read(now), now).toBe(read(was));
    }
  });

  it('where the criminals are the government, the safety line leaves with the word, another power of the trade shown or not', () => {
    // RE-KEYED 2026-12-25: 282 -> 4, the lowest whose criminals govern; the forge was changed on purpose since and the towns moved
    const s = forged(4, { priorityCriminal: 95, selectedStressesRandom: true });
    const order = (town) => { const p = pageOf(town); return [p.powerStructure.stability, p.economicState.safetyProfile.safetyLabel, p.economicState.safetyProfile.safetyDesc.split('. ')[0]]; };
    expect(order(s), 'positive control').toEqual(['Unstable \u2014 criminal governance', 'Dangerous \u2014 Criminal Governance', 'The criminals are the government here']);
    const ring = { faction: 'The Dock Ring', category: 'criminal', power: 4, desc: 'x' };
    const more = (town) => ({ ...town, powerStructure: { ...town.powerStructure, factions: [...town.powerStructure.factions, ring] } });
    for (const town of [hide(s, 'criminal'), more(hide(s, 'criminal'))]) expect(order(town)).toEqual(['Unstable', 'Dangerous', 'Violence and theft are routine']);
  });

  it('no line on the safety of a town names a hidden power; its other sentences stand', () => {
    // RE-KEYED 2026-12-25: village 134 -> city 5, the lowest city whose safety line speaks of the foothold beside a criminal power; no village of 300 holds both now
    const s = forged(5, { settType: 'city', priorityEconomy: 95, selectedStressesRandom: false });
    const line = (town) => pageOf(town).economicState.safetyProfile.safetyDesc;
    expect(line(s), 'positive control').toContain('organized crime has a limited foothold.');
    expect(line(hide(s, 'criminal'))).toBe(line(s).split(/(?<=[.]) /).filter((t) => !t.includes('organized crime')).join(' '));
    expect(line(hide(s, 'criminal')).length).toBeGreaterThan(20);
  });

  it('a recent conflict that names a hidden power is not told, nor the pressure line where it is the same; another\'s stands', () => {
    // RE-KEYED 2026-12-25: 114 -> 1, the lowest with the military in its recent conflict; the forge was changed on purpose since and the towns moved
    const s = forged(1, { priorityMilitary: 95, selectedStressesRandom: true });
    const { recentConflict } = s.powerStructure;
    expect(recentConflict, 'positive control').toContain('The military commanders want more power over');
    for (const pressureSentence of [recentConflict, 'The bridge is out.']) {
      const town = { ...s, pressureSentence };
      const told = (p) => [p.powerStructure.recentConflict, p.pressureSentence];
      expect(told(pageOf(town)), 'positive control').toEqual([recentConflict, pressureSentence]);
      expect(told(pageOf(hide(town, 'religious')))).toEqual([recentConflict, pressureSentence]);
      for (const shut of [hide(town, 'military'), renamed(town, 'military')]) expect(told(pageOf(shut))).toEqual([null, pressureSentence === recentConflict ? null : pressureSentence]);
    }
  });
});
