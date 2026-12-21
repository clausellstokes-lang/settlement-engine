/**
 * tests/ui/renameHidesWhole.test.js: THE CHECK OF A SAVE THAT RENAMES READS EVERY CARD OR REFUSES (TOWN SECOND 8; the chair's ruling of
 * 05:56 UTC on 2026-12-21). `townPages/renameHides.js :: renameSaveCheck`: where a rename step leaves a list of cards with another
 * length, or a card with no id on either side, the check refuses as it does for a writing it cannot move whole; the cards of a list
 * held under another record are read as the plain lists' cards are; a made town, every power renamed, is still not refused.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

// one kind whose id can be empty, for the empty id's case alone: a tension marked `noId` has none; every other id is the page's own
vi.mock('../../src/domain/display/galleryVeil.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, CARD_KINDS: { ...real.CARD_KINDS, tension: { ...real.CARD_KINDS.tension, idOf: (card) => (card && card.noId ? '' : real.CARD_KINDS.tension.idOf(card)) } } };
});

import { renameSaveCheck } from '../../src/components/townPages/renameHides.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { nameOf } from '../../src/domain/rulingPower.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const made = (settType, n) => generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `ts5-${settType}-${n}`, customContent: {} });
const clone = (v) => JSON.parse(JSON.stringify(v));
/** @type {any} */
let MADE;
beforeAll(async () => { await loadGenerationLawPayloads(); MADE = made('village', 0); }, 120_000);

/** One rename step: the town after it, laid by the cascade the kind runs, then changed by `also` (what the step is made to leave). */
function stepOf(before, from, to, also = (_town) => {}) {
  const town = clone(before);
  applyFactionRenameToSettlement(town, from, to, { storeKind: true, keepFormer: true });
  also(town);
  return { change: { kind: 'rename-powers', renames: [[from, to]] }, town: { settlement: town } };
}
const rival = (town) => nameOf(town.powerStructure.factions.find((f) => !f.isGoverning && !f.hidden));

describe('the check reads every card a rename step could re-key, or refuses', () => {
  test('a step that leaves a plain list of cards with another length refuses, with no writing on the row', () => {
    const base = clone(MADE);
    base.conflicts = [{ parties: ['a', 'b'], issue: 'one' }, { parties: ['c', 'd'], issue: 'two' }];
    const A = rival(base);
    expect(renameSaveCheck(null, base, [stepOf(base, A, 'Qb Bloc')]).refuse, 'anchored: the step alone is not refused').toBe(null);
    const r = renameSaveCheck(null, base, [stepOf(base, A, 'Qb Bloc', (town) => { town.conflicts.pop(); })]);
    expect(r.refuse).toBe(A);
  });

  test('a step that leaves a list held under another record with another length refuses', () => {
    const base = clone(MADE);
    const A = rival(base);
    base.powerStructure.factions[0].members = [{ id: 'npc.one', name: 'One' }, { id: 'npc.two', name: 'Two' }];
    expect(renameSaveCheck(null, base, [stepOf(base, A, 'Qb Bloc')]).refuse, 'anchored').toBe(null);
    const r = renameSaveCheck(null, base, [stepOf(base, A, 'Qb Bloc', (town) => { town.powerStructure.factions[0].members.pop(); })]);
    expect(r.refuse).toBe(A);
  });

  test.each([['before the step', true, false], ['after the step', false, true], ['on both sides', true, true]])('a card with no id %s refuses', (_when, was, now) => {
    const base = clone(MADE);
    const A = rival(base);
    base.history = { ...(base.history || {}), currentTensions: [{ name: 'The weir', noId: was }] };
    expect(renameSaveCheck(null, { ...base, history: { ...base.history, currentTensions: [{ name: 'The weir' }] } }, [stepOf(base, A, 'Qb Bloc', (town) => { town.history.currentTensions[0].noId = false; })]).refuse, 'anchored: with its id the card refuses nothing').toBe(null);
    const r = renameSaveCheck(null, base, [stepOf(base, A, 'Qb Bloc', (town) => { town.history.currentTensions[0].noId = now; })]);
    expect(r.refuse).toBe(A);
  });

  describe('a card of a list held under another record, re-keyed by the step, is read as a plain list\'s card is', () => {
    /** A person held only under a power's members, with no id of its own, whose name the step is made to change. */
    const seat = () => {
      const base = clone(MADE);
      const A = rival(base);
      base.powerStructure.factions[0].members = [{ name: 'Old Warden' }];
      const step = stepOf(base, A, 'Qb Bloc', (town) => { town.powerStructure.factions[0].members[0].name = 'New Warden'; });
      return { base, A, step, was: CARD_KINDS.npc.idOf({ name: 'Old Warden' }), now: CARD_KINDS.npc.idOf({ name: 'New Warden' }) };
    };
    test('its card hide is carried to its new address', () => {
      const { base, step, was, now } = seat();
      const r = renameSaveCheck(writeShareVeil(null, [{ address: `card:npc:${was}`, hidden: true }]), base, [step]);
      expect(r.refuse).toBe(null);
      expect(r.close).toEqual([`card:npc:${now}`]);
    });
    test('a field writing at its old id refuses; a shown writing at its new id refuses', () => {
      const { base, A, step, was, now } = seat();
      expect(renameSaveCheck(writeShareVeil(null, [{ address: `field:npc:${was}:goals`, hidden: true }]), base, [step]).refuse).toBe(A);
      expect(renameSaveCheck(writeShareVeil(null, [{ address: `field:npc:${now}:goals`, hidden: false }]), base, [step]).refuse).toBe(A);
    });
  });

  test('A MADE TOWN STILL SAVES: 18 made towns, every power renamed in one step, no writing on the row: none refused', () => {
    let seen = 0;
    for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let n = 0; n < 3; n += 1) {
      const town = made(settType, n);
      const names = [...new Set((town.powerStructure?.factions || []).map(nameOf).filter(Boolean))];
      const renames = names.map((x, i) => [x, `Zq${i} Bloc`]);
      const res = applyTownChange({ id: 's', name: town.name, settlement: town }, { kind: 'rename-powers', renames });
      expect(res.ok, `${settType}-${n}: ${res.code}`).toBe(true);
      const r = renameSaveCheck(null, town, [{ change: { kind: 'rename-powers', renames }, town: res.town }]);
      expect(r.refuse, `${settType}-${n}`).toBe(null);
      seen += 1;
    }
    expect(seen).toBe(18);
  }, 300_000);
});
