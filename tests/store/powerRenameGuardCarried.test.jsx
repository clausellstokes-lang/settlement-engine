/** @vitest-environment jsdom */
/**
 * tests/store/powerRenameGuardCarried.test.jsx — POINT 124e, the fourteenth chair's rulings 124e-12 (READER 124e-2's stopper)
 * and 124e-13: THE DOOR REFUSES A NAME THE CASCADE WOULD HIT INSIDE ANOTHER ENTITY's NAME, by the cascade's own matcher.
 *
 * A power renamed to N, then to a third name, moves every text the cascade's matcher for N hits. So the door refuses N, the
 * record untouched, where that matcher hits inside the name of another named entity of the town, as the name is written: another
 * power (also in the forms a sentence gives it: "the Guard" for "Military/Guard"), a person, a house or institution, a quarter,
 * the town; a house's exact name is one of these (124e-13 (b), superseding 124e-10's open house). The two exact cases keep
 * their sentences; the carried case says which name carries it, in the same voice (124e-12 (3), 124e-13 (e)).
 *   (2) one matcher: the door asks the cascade's own (`domain/powerNameMatch.js`), held by source and by behaviour;
 *   (4) near-twins: the "/" half, with and without "The", a possessive refused; another capitalisation open (case is the
 *       matcher's own: a named limit);
 *   (6) a town already holding a carried name (stored before the door) stays loadable, editable and renamable away.
 * A birth now writes the simpler names ("Military", never the label "Military/Guard"; no base name of two words) (the chair's
 * ruling of 2026-12-21, O labels): the cases whose witness is the label or a word of a base name read C dp-town-14 as
 * stored before the simpler names (`storedTown`, by `asStoredBefore`).
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { substitutePowerName } from '../../src/domain/powerNameMatch.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import SettlementDetailEditNames from '../../src/components/settlementDetail/SettlementDetailEditNames.jsx';
import { powerNameHeldBy, powerNameHeldSentence, withoutNamesHeld } from '../../src/domain/powerNameHeld.js';
import { factionCompendium } from '../../src/domain/factions/factionCatalog.js';
import { powerNameAfterArticle, powerSentenceName, powerPossessive } from '../../src/domain/display/powerSentenceName.js';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** THE CARRIED SENTENCE, as printed (the owner's veto list quotes it) */
const SAID_CARRIED = (/** @type {string} */ n, /** @type {string} */ c) => `“${n}” is written in the name “${c}” here. Choose a different name, so renaming this power never rewrites that name.`;
/** a house's whole name (124e-13 (e): the first sentence's shape, the carried ending) */
const SAID_HOUSE = (/** @type {string} */ n) => `“${n}” is already the name of a house here. Choose a different name, so renaming this power never rewrites that name.`;
const KINDS = /** @type {const} */ (['power', 'person', 'house', 'quarter', 'town']);

/**
 * A town as one stored before the simpler names (the chair's ruling of 2026-12-21, O labels): born now, then each simpler
 * base name written back as the old name the birth wrote for it (BASE_POWER_RENAMES read in reverse; "Nobility" by the
 * town's size; "Military" as the declared label "Military/Guard") through the converged rename cascade
 * (`applyFactionRenameToSettlement`), so every copy of the name and its sentence form reads as the birth wrote it ("the
 * Guard"), and the birth's close run as it ran (`resolveFactionLabelsAtClose`: the label kept where a guard stands, its
 * twin "Military Party" where none does).
 * @param {any} rec @returns {any}
 */
const asStoredBefore = (rec) => {
  const back = Object.fromEntries(Object.entries(BASE_POWER_RENAMES)
    .filter(([old]) => old !== 'Military Party' && old !== (rec.tier === 'metropolis' ? 'Noble Families' : 'Noble Houses'))
    .map(([old, now]) => [now, old]));
  const stored = clone(rec);
  for (const now of (stored.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction))) {
    if (Object.hasOwn(back, now)) applyFactionRenameToSettlement(stored, now, back[now]);
  }
  resolveFactionLabelsAtClose(stored);
  return stored;
};

/** @type {any} */ let town;
/** @type {any} C dp-town-14 as stored before the simpler names */ let storedTown;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} });
  storedTown = asStoredBefore(town);
}, HEAVY);

/** a narrated, saved, active town @param {any} rec */
function storeWith(rec) {
  const aiData = { aiSettlement: clone(rec), aiDailyLife: { morning: 'The town wakes.' }, narrativeMode: 'narrated' };
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return st;
}
const OWN = 'Town Mayor';
/** the town's other named entities, by kind (the test's own reading of the record) @param {any} rec @returns {Array<[string, string]>} */
const entities = (rec) => [
  ...rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction).filter((/** @type {string} */ n) => n !== OWN).map((/** @type {string} */ n) => ['power', n]),
  ...rec.npcs.map((/** @type {any} */ n) => ['person', n.name]), ...rec.institutions.map((/** @type {any} */ i) => ['house', i.name]),
  ...(rec.spatialLayout?.quarters || []).map((/** @type {any} */ q) => ['quarter', q.name]), ['town', rec.name],
].filter(([, n]) => typeof n === 'string' && n);
/** a bare word that names of `kind` carry and no other entity's name (nor the power's own) holds @param {any} rec @param {string} kind */
function wordOf(rec, kind) {
  const all = entities(rec);
  const words = (/** @type {string} */ n) => n.split(/[\s/,()'’-]+/).filter((w) => w.length >= 4);
  const elsewhere = new Set([...all.filter(([k]) => k !== kind).flatMap(([, n]) => words(n)), ...words(OWN)]);
  const mine = all.filter(([k]) => k === kind).flatMap(([, n]) => words(n));
  return mine.find((w) => !elsewhere.has(w) && !all.some(([, n]) => n === w));
}

describe('(2) the door refuses a bare word another entity\'s name carries, the carrier named, the record untouched', () => {
  it('C dp-town-14 "Town Mayor": a word of a power\'s, a person\'s, a house\'s, a quarter\'s and the town\'s name', async () => {
    const i = storedTown.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN);
    for (const kind of KINDS) {
      const word = kind === 'town' ? storedTown.name : wordOf(storedTown, kind);
      expect(word, `a word only a ${kind}'s name holds`).toBeTruthy();
      const st = storeWith(storedTown);
      const before = JSON.stringify(st.getState().settlement);
      const r = await st.getState().renameFaction(i, word);
      expect(r.changed, `${kind}: ${word}`).toBe(false);
      expect(r.refused?.kind, `${kind}: ${word}`).toBe('carried');
      expect(r.refused?.of, `${kind}: ${word}`).toBe(kind);
      expect(r.refused?.carrier.includes(word), `${kind}: ${word} in ${r.refused?.carrier}`).toBe(true);
      expect(JSON.stringify(st.getState().settlement)).toBe(before);
      expect(st.getState().savedSettlements[0].aiData.aiSettlement).toEqual(storedTown);
    }
  }, HEAVY);
  it('a house\'s exact name is refused (124e-13 (b)): the store\'s writer and the library\'s', async () => {
    const house = town.institutions.map((/** @type {any} */ x) => x.name).find((/** @type {string} */ n) => n && !town.powerStructure.factions.some((/** @type {any} */ f) => f.faction === n));
    const st = storeWith(town);
    const r = await st.getState().renameFaction(town.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN), house);
    expect(r.refused).toEqual({ kind: 'carried', name: house, carrier: house, of: 'house' });
    const save = { id: 'h', settlement: clone(town) };
    expect(withFactionRenamed(save, true, town.name, OWN, house)).toBe(save);
  }, HEAVY);
  it('the exact cases keep their kinds; a fresh name stays open', () => {
    expect(powerNameHeldBy(town, OWN, 'Merchants')).toEqual({ kind: 'power', name: 'Merchants' });
    expect(powerNameHeldBy(town, OWN, town.npcs[0].name)).toEqual({ kind: 'person', name: town.npcs[0].name });
    expect(powerNameHeldBy(town, OWN, 'Zyx Quorum')).toBe(null);
  });
});

describe('(4) near-twins of a carried name', () => {
  it('"Military/Guard": its "/" half, its prose form with and without "The", a possessive: refused; another capitalisation open', () => {
    expect(storedTown.powerStructure.factions.map((/** @type {any} */ f) => f.faction)).toContain('Military/Guard');
    for (const n of ['Guard', 'Military', 'The Guard', 'Military/Guard\'s', 'Guard\'s']) {
      expect(powerNameHeldBy(storedTown, OWN, n), n).toEqual({ kind: 'carried', name: n, carrier: 'Military/Guard', of: 'power' });
    }
    // THE NAMED LIMIT: case is the matcher's own; "guard" moves only "guard", never "Guard"
    expect(powerNameHeldBy(storedTown, OWN, 'guard')).toBe(null);
    // a word the name only begins (the matcher's word boundary): "Merchant Guild" is not in "Merchant Guilds"
    expect(powerNameHeldBy(storedTown, OWN, 'Merchant Guild')).toBe(null);
    // the power's OWN name is no other entity's: "Military/Guard" may take its own half
    expect(powerNameHeldBy(storedTown, 'Military/Guard', 'Guard')).toBe(null);
  });
});

describe('(2) the event composer\'s "add a power" list offers no name the door would refuse', () => {
  it('a catalogue power whose name a house here carries is not offered; the rest are', () => {
    const all = factionCompendium({ powerStructure: { factions: [] }, npcs: [] }).flatMap((g) => g.options.map((o) => o.name));
    const town2 = { powerStructure: { factions: [] }, npcs: [], institutions: [{ name: `${all[0]} Hall` }] };
    const offered = withoutNamesHeld(factionCompendium(town2), town2).flatMap((g) => g.options.map((o) => o.name));
    expect(offered[0]).toBe(all.filter((n) => !powerNameHeldBy(town2, '', n))[0]);
    expect(offered.length).toBeLessThan(all.length);
    expect(offered.includes(all[0])).toBe(false);
  });
});

describe('(2) one matcher: the door asks the cascade\'s own', () => {
  it('by source: the cascade substitutes through powerNameMatch, the door hits through it, and neither writes a matcher of its own', () => {
    const src = (/** @type {string} */ f) => readFileSync(resolve(__dirname, '../../src/domain', f), 'utf8');
    expect(src('factionRename.js')).toMatch(/import \{[^}]*\bsubstitutePowerName\b[^}]*\} from '\.\/powerNameMatch\.js'/);
    expect(src('factionRename.js').includes('function substituteCore')).toBe(false);
    expect(src('powerNameHeld.js')).toMatch(/import \{ powerNameHits, substitutePowerName \} from '\.\/powerNameMatch\.js'/);
    // the one structural pattern it holds masks the tokens the cascade never touches; it matches no name
    expect(/new RegExp|\.test\(|\.match\(/.test(src('powerNameHeld.js'))).toBe(false);
    expect(src('powerNameHeld.js').match(/\.replace\(/g)).toEqual(['.replace(']);
    expect(src('powerNameHeld.js')).toContain('.replace(UNTOUCHED_TOKEN, MASK)');
  });
  it('by identity: the cascade\'s prose rule IS the shared substitution, every power of the town over every form a sentence writes', () => {
    const powers = storedTown.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    const texts = powers.flatMap((/** @type {string} */ p) => [`Ask anyone; ${p} answers.`, `${powerSentenceName(p)} answers.`, `Ask anyone; The ${powerNameAfterArticle(p)} answers.`,
      `about the ${powerNameAfterArticle(p)}'s men`, `${powerPossessive(p)} men`, `A list: ${powers.join('; ')}.`]);
    /** @type {string[]} */ const unlike = [];
    for (const old of powers) {
      const probe = { name: '', powerStructure: { factions: [{ faction: old }] }, coherenceNotes: texts.map((note) => ({ note })) };
      applyFactionRenameToSettlement(probe, old, 'Zyx Quorum');
      probe.coherenceNotes.forEach((x, k) => { if (x.note !== substitutePowerName(texts[k], old, 'Zyx Quorum')) unlike.push(`${old}: ${texts[k]} -> ${x.note}`); });
    }
    expect(unlike).toEqual([]);
    expect(texts.some((t, k) => substitutePowerName(t, 'Military/Guard', 'Zyx Quorum') !== texts[k] && t.includes('The Guard'))).toBe(true);
  });
  it('by behaviour: every word run of every name here is refused as carried exactly where the cascade, renaming a power so named, would move another entity\'s name', () => {
    const all = entities(town);
    /** the cascade's own run: a power called `n` renamed, over a record whose prose holds each name as written @param {string} n */
    const cascadeHits = (n) => {
      const written = all.flatMap(([k, e]) => [e, `${e}'s`, `${e}’s`, ...(k === 'power' ? [powerSentenceName(e), powerPossessive(e), `the ${powerNameAfterArticle(e)}`, `The ${powerNameAfterArticle(e)}`, `the ${powerNameAfterArticle(e)}'s`, `The ${powerNameAfterArticle(e)}'s`] : [])]);
      const probe = { name: '', powerStructure: { factions: [{ faction: n }] }, coherenceNotes: written.map((note) => ({ note })) };
      applyFactionRenameToSettlement(probe, n, 'Qqzz Vvxx');
      return probe.coherenceNotes.some((x, k) => x.note !== written[k]);
    };
    const candidates = new Set();
    for (const [, e] of all) { const w = e.split(/\s+/); for (let a = 0; a < w.length; a++) for (let b = a + 1; b <= w.length; b++) candidates.add(w.slice(a, b).join(' ')); }
    let carried = 0; /** @type {string[]} */ const unlike = [];
    for (const c of candidates) {
      if (c === OWN) continue;
      const held = powerNameHeldBy(town, OWN, c);
      const exact = held?.kind === 'power' || held?.kind === 'person';
      if (exact) continue;
      if (held) carried += 1;
      if (!!held !== cascadeHits(c)) unlike.push(c);
    }
    expect(unlike).toEqual([]);
    expect(carried).toBeGreaterThan(50);
  });
});

describe('(3) the carried sentence, in the rename\'s own place', () => {
  it('as printed, and under the library\'s Edit Names field, nothing applied', () => {
    expect(powerNameHeldSentence({ kind: 'carried', name: 'Guard', carrier: 'Military/Guard', of: 'power' })).toBe(SAID_CARRIED('Guard', 'Military/Guard'));
    // a house's, a quarter's or the town's WHOLE name, as printed
    expect(powerNameHeldSentence({ kind: 'carried', name: 'Market Quarter', carrier: 'Market Quarter', of: 'quarter' })).toBe('“Market Quarter” is already the name of a part of this town. Choose a different name, so renaming this power never rewrites that name.');
    expect(powerNameHeldSentence({ kind: 'carried', name: 'Ripacolonia', carrier: 'Ripacolonia', of: 'town' })).toBe('“Ripacolonia” is already this town\'s name. Choose a different name, so renaming this power never rewrites that name.');
    const apply = vi.fn();
    render(<SettlementDetailEditNames settlement={storedTown} editNamesOpen setEditNamesOpen={() => {}}
      editingName={{ type: 'faction', id: OWN, oldName: OWN }} setEditingName={() => {}}
      editDraft="Guard" setEditDraft={() => {}} isCanonLocked={false} handleApplyRename={apply} />);
    fireEvent.click(screen.getByText('Save'));
    expect(apply).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe(SAID_CARRIED('Guard', 'Military/Guard'));
    cleanup();
  });
});

describe('124e-14 (2), (3): a power born under its house\'s name cannot type that name back once renamed (the named limit)', () => {
  // RE-KEYED 2026-12-23 (RUN 25): dp-town-10 to dp-town-31. Since the houses of a place were tuned (3d53e4737e) no Merchant oligarchy stands in
  // dp-town-10; dp-town-31 is the lowest with the house and the power of that name.
  it('C dp-town-31 "Merchant oligarchy" (one of the 116): renamed "Zyx Quorum", the born name typed back is refused, as printed', async () => {
    const born = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-31', customContent: {} });
    const i = born.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Merchant oligarchy');
    expect(i, 'premise: a power of that name').toBeGreaterThanOrEqual(0);
    expect(born.institutions.map((/** @type {any} */ h) => h.name)).toContain('Merchant oligarchy');
    const st = storeWith(born);
    expect((await st.getState().renameFaction(i, 'Zyx Quorum')).changed).toBe(true);
    const renamed = st.getState().settlement;
    const before = JSON.stringify(renamed);
    const r = await st.getState().renameFaction(i, 'Merchant oligarchy');
    expect(r.refused).toEqual({ kind: 'carried', name: 'Merchant oligarchy', carrier: 'Merchant oligarchy', of: 'house' });
    expect(JSON.stringify(st.getState().settlement)).toBe(before);
    const apply = vi.fn();
    render(<SettlementDetailEditNames settlement={renamed} editNamesOpen setEditNamesOpen={() => {}}
      editingName={{ type: 'faction', id: 'Zyx Quorum', oldName: 'Zyx Quorum' }} setEditingName={() => {}}
      editDraft="Merchant oligarchy" setEditDraft={() => {}} isCanonLocked={false} handleApplyRename={apply} />);
    fireEvent.click(screen.getByText('Save'));
    expect(apply).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe(SAID_HOUSE('Merchant oligarchy'));
    cleanup();
  }, HEAVY);
});

describe('(6) a town already holding a carried name stays loadable, editable and renamable away', () => {
  it('a power stored as "Guard" beside "Military/Guard": it renames away; another power renames; "Guard" is not given again', async () => {
    const stored = clone(storedTown);
    const i = stored.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === OWN);
    stored.powerStructure.factions[i].faction = 'Guard'; // a rename before the door
    const st = storeWith(stored);
    expect(st.getState().settlement.powerStructure.factions[i].faction).toBe('Guard');
    expect((await st.getState().renameFaction(i, 'Zyx Quorum')).changed).toBe(true);
    const j = stored.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Merchant Guilds');
    expect((await st.getState().renameFaction(j, 'Ashen Hand')).changed).toBe(true);
    expect((await st.getState().renameFaction(i, 'Guard')).refused?.kind).toBe('carried');
  }, HEAVY);
});
