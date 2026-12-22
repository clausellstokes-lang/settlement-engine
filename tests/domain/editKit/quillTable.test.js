/**
 * QUILLS 1: THE ONE TABLE OF THE TEXTS A MAKER MAY WRITE ANEW (`QUILL-PARTS.md` on the chair's record), on forged towns. Each part
 * is found by its address, found by nobody else's, and its words are laid in every home; a maker's words are printed as written.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { PART_KINDS, itemMark, listedPartAddress, partAt, partFields } from '../../../src/domain/editKit/partFields.js';
import { withOwnWords, openOwnWords } from '../../../src/domain/editKit/ownWords.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { deriveSafetyLine, deriveGuardAssessment } from '../../../src/domain/display/defenseDisplay.js';
import { powerDescShownOf } from '../../../src/domain/dossier/powerStrata.js';

let towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = ['town', 'city', 'city', 'metropolis'].map((settType, i) => {
    const made = generateSettlementPipeline({ ...birthConfig({ settType, tradeRouteAccess: 'road' }), _seatLawVersion: 3 }, null, { seed: `quills-${i + 2}`, customContent: {} });
    return structuredClone(made?.settlement ?? made);
  });
}, 60000);

const at = (o, path) => path.reduce((x, k) => x?.[k], o);
const homeOf = (k) => (k.item ? [k.item] : k.lists || []);
/** Every address the table finds in a record, with its kind. */
const addressesIn = (r) => Object.entries(PART_KINDS).flatMap(([kind, k]) => (k.address ? [[kind, k.address]]
  : homeOf(k).flatMap((l) => (at(r, l) || []).map((x) => [kind, listedPartAddress(kind, x)])))).filter(([, a]) => a && partFields(r, a).length);
const edit = (part, field, html) => ({ part, field, html });

describe('the table', () => {
  it('an item is marked by its own words, eight figures of base sixteen', () => {
    expect(itemMark('Officials|Military')).toMatch(/^[0-9a-f]{8}$/);
    expect(itemMark('')).toBe('811c9dc5');
  });

  it('every part a town holds is found by its address, once, and every kind of the table is met', () => {
    const met = new Set();
    for (const t of towns) for (const [kind, address] of addressesIn(t)) {
      met.add(kind);
      expect(partAt(t, address)?.kind, address).toBe(kind);
      expect(partFields(t, address).every((f) => f.words.trim()), address).toBe(true);
    }
    for (const kind of ['power', 'recentConflict', 'powerTie', 'quarrel', 'order', 'crimePattern', 'income', 'outlookHook', 'defenseHook', 'pressure', 'character']) expect([...met], kind).toContain(kind);
  });

  it('a quarrel is found in one home and laid in both, and keeps the id its forged words gave it', () => {
    const t = towns.find((x) => x.conflicts?.length && x.powerStructure.conflicts?.length);
    const address = listedPartAddress('quarrel', t.conflicts[0]);
    const out = withOwnWords(t, [edit(address, ['issue'], 'WRITTEN ISSUE'), edit(address, ['stakes'], '')]);
    for (const list of [out.conflicts, out.powerStructure.conflicts]) {
      const c = list.find((x) => listedPartAddress('quarrel', x) === address);
      expect([c.issue, 'stakes' in c]).toEqual(['WRITTEN ISSUE', false]);
    }
  });

  it('every text of every town is laid as written, and taken out leaves the record without it', () => {
    for (const t of towns) for (const [, address] of addressesIn(t)) {
      const f = partFields(t, address)[0];
      const laid = withOwnWords(t, [edit(address, f.field, 'WRITTEN here')]);
      expect(JSON.stringify(laid), address).toContain('WRITTEN here');
      const gone = withOwnWords(t, [edit(address, f.field, '')]);
      expect(partFields(gone, address).map((x) => x.words), address).not.toContain(f.words);
    }
  });
});

describe("a maker's words are printed as written", () => {
  // each names what a gate would refuse or tell again: a famine no town has, a guild no town holds, a priest of another culture
  const OWN = 'The settlement is starving under the Guild of Nobody, and the priest hides the church bell.';
  it('the public order, the guard and a power', () => {
    for (const t of towns) {
      const power = t.powerStructure.factions[0];
      const out = withOwnWords(t, [edit('part:defense.order', ['safetyDesc'], OWN), edit('part:defense.guard', ['guardEffectivenessDesc'], OWN), edit(listedPartAddress('power', power), ['desc'], OWN)]);
      for (const audience of ['owner', 'reader']) expect(deriveSafetyLine(out, { audience })).toBe(OWN);
      if (partFields(t, 'part:defense.guard').length) expect(deriveGuardAssessment(out, { audience: 'owner' })).toBe(OWN);
      expect(powerDescShownOf(out, out.powerStructure.factions[0], out.powerStructure.factions[0].desc)).toBe(OWN);
    }
  });

  it('a hook: no gate drops it, and the same line in another home takes the same words', () => {
    const t = structuredClone(towns[3]);
    const tension = t.history.currentTensions[0];
    const event = t.history.historicalEvents[0];
    tension.plotHooks = ['A letter names the man who paid.'];
    event.plotHooks = ['A letter names the man who paid.'];
    const address = listedPartAddress('tension', tension);
    const said = (r) => collectPlotHooks(r).map((h) => h.text);
    expect(said(t)).toContain('A letter names the man who paid.');
    const mine = said(withOwnWords(t, [edit(address, ['plotHooks', 0], OWN)]));
    expect(mine.filter((x) => x === OWN)).toHaveLength(1);
    expect(mine).not.toContain('A letter names the man who paid.');
    expect(said(withOwnWords(t, [edit(address, ['plotHooks', 0], '')]))).not.toContain('A letter names the man who paid.');
  });

  it('a tie that is the maker\'s own lends its forged words to neither line of the Overview', () => {
    const tie = { from: 'a', to: 'b', npc1Name: 'Ana', npc2Name: 'Bo', type: 'rival', tension: 'They have not spoken since the flood.' };
    const t = { relationships: [tie], prominentRelationship: { npc1: 'Ana', npc2: 'Bo', phrasing: 'Ask in the inn. They have not spoken since the flood.' }, pressureSentence: 'Two families hold the ford. They have not spoken since the flood.' };
    const out = withOwnWords(t, [edit(listedPartAddress('tie', tie), ['tension'], 'WRITTEN')]);
    expect(out.prominentRelationship).toEqual({ npc1: 'Ana', npc2: 'Bo' });
    expect('pressureSentence' in out).toBe(false);
  });
});

describe('the readers\' door', () => {
  it('an item and a line of a list open with their words by the address the page draws them at', () => {
    const mark = '\ue004';
    const t = structuredClone(towns[1]);
    t.economicState.incomeSources[0].desc = `${mark}WRITTEN <b>income</b>`;
    t.economicState.safetyProfile.plotHooks = [`${mark}WRITTEN hook`];
    const { settlement, ownWords } = openOwnWords(t);
    expect(ownWords.map((e) => [e.part, e.field, e.html])).toEqual(expect.arrayContaining([
      [listedPartAddress('income', settlement.economicState.incomeSources[0]), ['desc'], 'WRITTEN <b>income</b>'],
      [listedPartAddress('defenseHook', 'WRITTEN hook'), ['line'], 'WRITTEN hook'],
    ]));
  });
});
