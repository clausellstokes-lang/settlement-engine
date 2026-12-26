/**
 * AN ENTRY OF THE STORY DELETED WHOLE (REMOVING 1, (q) to (s); the owner's word of 08:21 UTC on 2026-12-22): a past event, a tension, a tie
 * and a quarrel, each by its card's address through the one door, on settlements of every size. The entry goes with all that repeats it, every
 * difference is told, nothing else moves; a deletion asked twice is refused; what the saved row keeps on the card is read beside the record.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { butFigures, placeFaults } from '../../helpers/placesHold.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { addressesGone, removalStepOf, rowHalfOf } from '../../../src/domain/townEdit/removalStep.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { eventOfReason } from '../../../src/domain/seat/pastReasons.js';
import { tieIsOpen } from '../../../src/domain/townEdit/personAttribute.js';
import { writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { withConflictRelations } from '../../../src/generators/factionDynamics.js';
import { quarrelIdOf } from '../../../src/domain/townEdit/peaceEnds.js';
import { isMakersQuarrel, quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { saidOfPowers } from '../../../src/generators/power/tiesToday.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crisis) => copy(generateSettlementPipeline({ ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crisis ? [crisis] : [] }), _seatLawVersion: 3 }, null, { seed, customContent: {} }));
/** @type {any[]} */ let settlements;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  settlements = SIZES.flatMap((size) => ['under_siege', 'famine', null].map((crisis, k) => forge(size, `ev-${size}-${k}`, crisis)));
}, 120_000);

/** The change of one card, held to the door's proof, and refused a second time. */
function removed(s, kind, card) {
  const step = removalStepOf(cardPartAddress(kind, card));
  const save = { id: 's', name: s.name, settlement: s };
  const before = JSON.stringify(s);
  const done = applyTownChange(save, step);
  expect(done.ok, `${s.name}, ${JSON.stringify(step)}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  expect(unlistedDifferences(s, done.town.settlement, done.delta)).toEqual([]);
  expect(JSON.stringify(s), 'the record handed in stands').toBe(before);
  expect(applyTownChange(done.town, step)).toEqual({ ok: false, code: 'unknown_entry' });
  return { after: done.town.settlement, done };
}
/** The crises less who they fall on, which follows everybody's place. */
const crises = (s) => JSON.stringify([s.stress, s.stressors].map((box) => [box].flat().map((e) => (e ? { ...e, cast: null } : e))));
/** The record less some of its parts. */
const without = (s, ...parts) => JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k]) => !parts.includes(k))));

test('a card\'s address gives its step; every other address gives none', () => {
  expect(removalStepOf('card:npc:npc_mint')).toEqual({ kind: 'remove-person', id: 'npc_mint' });
  expect(removalStepOf('card:event:event.the-siege')).toEqual({ kind: 'remove-event', id: 'event.the-siege' });
  expect(removalStepOf('card:tension:tension.crime-wave')).toEqual({ kind: 'remove-tension', id: 'tension.crime-wave' });
  expect(removalStepOf('card:relationship:tie_npc_mint')).toEqual({ kind: 'remove-tie', id: 'tie_npc_mint' });
  expect(removalStepOf('card:conflict:conflict.a:b')).toEqual({ kind: 'remove-quarrel', id: 'conflict.a:b' });
  for (const other of ['card:institution:mill', 'card:faction:x', 'card:government:x', 'card:constructor:x', 'part:history.founding', 'part:overview.arrival', 'field:npc:x:secret', 'tab:history', 'card:event:', '', null, undefined]) expect(removalStepOf(other), String(other)).toBeNull();
});

describe('each kind, on every size', () => {
  test('a past event goes from the page, the timeline and every line that names it; the figures, the people and the powers stand', () => {
    const met = { character: 0, note: 0, siege: 0, reason: 0, tension: 0 };
    for (const s of settlements) {
      for (const event of s.history.historicalEvents) {
        const { after, done } = removed(s, 'event', event);
        const h = after.history;
        expect(JSON.stringify([h.eventsTimeline.map((e) => e.name), h.historicalEvents.map((e) => e.name), h.legacyAnnotations ?? [], h.historicalCharacter, h.siegeNarrative])).not.toContain(event.name.replace(/^The /, '')); // anchored: the same record's events are held equal to all the others on the line below
        expect(h.historicalEvents).toEqual(s.history.historicalEvents.filter((e) => e !== event));
        for (const reason of after.powerStructure.seat?.why?.way ?? []) expect(eventOfReason(s.history.historicalEvents, reason) !== null && eventOfReason(h.historicalEvents, reason) === null).toBe(false);
        // the reason an event gave the government is remembered beside the places (townPlaces), which no page reads
        expect(without(after, 'history', 'powerStructure', 'townPlaces')).toBe(without(s, 'history', 'powerStructure', 'townPlaces'));
        const bare = (ps) => JSON.stringify({ ...ps, seat: { ...ps.seat, why: null } });
        expect(bare(after.powerStructure)).toBe(bare(s.powerStructure));
        if (h.historicalCharacter !== s.history.historicalCharacter) met.character += 1;
        if ((h.legacyAnnotations ?? []).length !== (s.history.legacyAnnotations ?? []).length) met.note += 1;
        if (h.siegeNarrative !== s.history.siegeNarrative) met.siege += 1;
        if (JSON.stringify(after.powerStructure) !== JSON.stringify(s.powerStructure)) met.reason += 1;
        met.tension += done.delta.filter((l) => l.cause === 'rested_on_event').length;
      }
    }
    expect([met.character > 0, met.note > 0], `NOT VACUOUS: ${JSON.stringify(met)}`).toEqual([true, true]);
  }, 120_000);

  test('the last past event deleted: no line in quotes is left; a tension that may stand only beside its own event goes with it, and a reason of the seat', () => {
    const s = copy(settlements[9]);
    const [one] = s.history.historicalEvents;
    s.history.historicalEvents = [{ ...one, name: 'The Old Yoke', templateType: 'occupation_legacy', yearsAgo: 20 }];
    s.history.eventsTimeline = [{ name: 'The Old Yoke', yearsAgo: 20, type: one.type }];
    s.history.currentTensions = [{ type: 'occupation_legacy', description: 'Old scores.', factions: [] }, { type: 'crime_wave', description: 'Thieves.', factions: [] }];
    s.history.historicalCharacter = 'The Old Yoke is remembered.';
    const { after, done } = removed(s, 'event', s.history.historicalEvents[0]);
    expect([after.history.historicalCharacter, after.history.currentTensions.map((t) => t.type), after.history.eventsTimeline]).toEqual([null, ['crime_wave'], []]);
    expect(addressesGone(done.delta)).toEqual([cardPartAddress('event', s.history.historicalEvents[0]), cardPartAddress('tension', s.history.currentTensions[0])]);
    const held = copy(settlements[9]);
    held.history.historicalEvents = [{ ...one, name: 'The Siege', templateType: 'external_threat', severity: 'major', yearsAgo: 40 }, { ...one, name: 'The Fair', templateType: 'x', severity: 'minor', yearsAgo: 9 }];
    held.powerStructure.seat.why = { seat: null, way: [{ key: 'siege_held', years: 40, type: 'external_threat' }, { key: 'walls' }] };
    expect(removed(held, 'event', held.history.historicalEvents[0]).after.powerStructure.seat.why.way).toEqual([{ key: 'walls' }]);
    expect(removed(held, 'event', held.history.historicalEvents[1]).after.powerStructure.seat.why.way).toHaveLength(2);
  });

  test('a tension goes, with the line that quotes it, and nothing else', () => {
    let quoted = 0;
    for (const s of settlements) for (const tension of s.history.currentTensions) {
      const { after } = removed(s, 'tension', tension);
      expect(after.history.currentTensions).toEqual(s.history.currentTensions.filter((t) => t !== tension));
      if (tension.description) expect(String(after.history.siegeNarrative)).not.toContain(tension.description); // anchored: the same narrative is counted as changed below, so the quoting line is met and taken
      if (after.history.siegeNarrative !== s.history.siegeNarrative) quoted += 1;
      const rest = (x) => without({ ...x, history: { ...x.history, currentTensions: 0, siegeNarrative: 0 } });
      expect(rest(after)).toBe(rest(s));
    }
    expect(quoted, 'NOT VACUOUS').toBeGreaterThan(0);
  }, 60_000);

  test('a tie goes; neither line of the Overview repeats it, also where the other person\'s own tie back stands; no figure and no other tie moves', () => {
    let retold = 0; let asNone = 0; let peace = 0;
    for (const s of settlements) {
      const said = JSON.stringify([s.prominentRelationship, s.pressureSentence]);
      const ties = s.relationships.filter((t, k) => k % 7 === 0 || said.includes(JSON.stringify(t.tension).slice(1, -1)));
      for (const tie of ties) {
        const { after, done } = removed(s, 'relationship', tie);
        // RE-AIMED 2026-12-24 (RANKS B to D): the ranks, the ties that lean on one and the powers' figures read the ties, so each may follow; whatever did is named
        const named = (kind) => new Set(done.delta.filter((l) => l.op === 'change' && l.thing.kind === kind).map((l) => l.thing.id));
        expect(after.relationships.filter((t) => !named('tie').has(t.id))).toEqual(s.relationships.filter((t) => t !== tie && !named('tie').has(t.id)));
        expect(after.relationships.map((t) => [t.id, t.from, t.to])).toEqual(s.relationships.filter((t) => t !== tie).map((t) => [t.id, t.from, t.to]));
        expect(placeFaults(after)).toEqual([]);
        expect(JSON.stringify([after.prominentRelationship, after.pressureSentence])).not.toContain(JSON.stringify(tie.tension).slice(1, -1)); // anchored: the same two lines are counted as retold below, so the quoting line is met and taken
        if (JSON.stringify([after.prominentRelationship, after.pressureSentence]) !== said) retold += 1;
        // "None" on the person's own page is the same: a sentence of the tie may name one of the two alone
        if (tie.id === `tie_${tie.from}` && said.includes(JSON.stringify(tie.tension).slice(1, -1))) {
          const none = applyTownChange({ id: 's', name: s.name, settlement: s }, { kind: 'set-person-attribute', id: tie.from, attribute: 'tie', value: 'none' });
          // the face of a power that a crisis brought (59e25f41d9, R123: the Grain Holders) chooses no tie of its own, as no power's face does
          if (!tieIsOpen(s, s.npcs.find((p) => p.id === tie.from))) expect(none).toEqual({ ok: false, code: 'not_an_option' });
          else {
            expect(JSON.stringify([none.town.settlement.prominentRelationship, none.town.settlement.pressureSentence])).not.toContain(JSON.stringify(tie.tension).slice(1, -1)); // anchored: the words are found said in these two fields by the if above
            asNone += 1;
          }
        }
        // in a crisis the institutions weigh their people's ties (R129): what they hold back for them may follow, as the figures do, and whom it falls on (crisisCastsAnew.js)
        const FOLLOW = ['npcs', 'relationships', 'prominentRelationship', 'pressureSentence', 'powerStructure', 'townPlaces', 'crisisHolds', 'stress', 'stressors'];
        // peace ends a conflict (conflict-people, 2026-12-25): one that stood between the powers of these two may go with their tie, and then the change says so by name
        const ended = new Set(done.delta.filter((l) => l.op === 'remove' && l.thing.kind === 'quarrel' && l.cause === 'peace_made').map((l) => l.thing.id));
        const ofBoth = (c) => c.parties.every((power) => [tie.from, tie.to].some((id) => s.npcs.find((p) => p.id === id).memberships.some((m) => m.power === power)));
        const inPeace = (x) => ({ ...x, conflicts: (x.conflicts ?? []).filter((c) => !ended.has(quarrelIdOf(c))), powerStructure: { ...x.powerStructure, conflicts: (x.powerStructure.conflicts ?? []).filter((c) => !ended.has(quarrelIdOf(c))) } });
        for (const c of (s.conflicts ?? []).filter((q) => ended.has(quarrelIdOf(q)))) { expect(ofBoth(c), `${s.name}: ${c.issue}`).toBe(true); peace += 1; }
        expect(after.conflicts ?? []).toEqual(inPeace(s).conflicts);
        expect(without(after, 'conflicts', ...FOLLOW)).toBe(without(s, 'conflicts', ...FOLLOW));
        expect(crises(after)).toBe(crises(s));
        if (!s.stress) expect(butFigures(after)).toEqual(butFigures(inPeace(s)));
        // in a crisis the figures move by more than the unity: which powers stand, who rules and what is fought over do not
        const stand = (x) => [x.powerStructure.factions.map((f) => [f.faction, f.isGoverning === true]).sort(), x.powerStructure.seat.name, x.powerStructure.conflicts];
        expect(stand(after)).toEqual(stand(inPeace(s)));
        // a goal that rested on the tie, of the two it held; of any other person, their place and what reads it
        for (const [k, p] of after.npcs.entries()) {
          if ([tie.from, tie.to].includes(p.id)) continue;
          const fields = Object.keys(p).filter((f) => JSON.stringify(p[f]) !== JSON.stringify(s.npcs[k][f]));
          expect(fields.filter((f) => !['memberships', 'importance', 'structuralRank'].includes(f) && !(f === 'goal' && s.npcs[k].goal.intent && ['short', 'long'].some((v) => s.npcs[k].goal.intent[v]?.family === 'RANK')) && !(f === 'goal' && ended.size && ['short', 'long'].some((v) => s.npcs[k].goal?.intent?.[v]?.kind === 'conflict'))), p.name).toEqual([]); // a goal that spoke of a conflict that ended in peace is dealt again
        }
      }
    }
    expect(retold, 'NOT VACUOUS').toBeGreaterThan(0);
    expect(asNone, 'NOT VACUOUS: "None" too').toBeGreaterThan(0);
    expect(peace, 'NOT VACUOUS: a conflict ended in peace').toBeGreaterThan(0);
  }, 120_000);

  test('a quarrel goes from both its homes and from the note of its two powers alone, which reads as it did before the quarrel', () => {
    const met = { quarrels: 0, notes: 0, told: 0, places: 0 };
    for (const s of settlements) for (const quarrel of s.conflicts ?? []) {
      met.quarrels += 1;
      const { after, done } = removed(s, 'conflict', quarrel);
      expect([after.conflicts, after.powerStructure.conflicts]).toEqual([s.conflicts, s.powerStructure.conflicts].map((l) => l.filter((c) => JSON.stringify(c) !== JSON.stringify(quarrel))));
      const notes = (x) => x.powerStructure.factionRelationships;
      // a small place's powers stand on the list since 2026-12-23 (81215189b0, R126), and two that quarrel there may have no note between them
      // conflict-people, 2026-12-25: without the quarrel the ranks and so the figures move further, and the writer of the notes, asked of today's, may have none for a pair whose figures moved
      const [was, now] = [s, after].map((x) => new Map(x.powerStructure.factions.map((f) => [f.faction, f.power])));
      const today = saidOfPowers(after).ties;
      const kept = notes(s).filter((row) => notes(after).some((n) => String(n.pair) === String(row.pair)) || !(row.pair.some((power) => was.get(power) !== now.get(power)) && !today.some((n) => String(n.pair) === String(row.pair))));
      expect(notes(after).map((n) => String(n.pair))).toEqual(kept.map((n) => String(n.pair)));
      if (notes(s).length) met.places += 1;
      expect(JSON.stringify(notes(after)).toLowerCase()).not.toContain(JSON.stringify(quarrel.issue.toLowerCase()).slice(1, -1)); // anchored: as many notes stand as before the removal on the line above, and places with some are counted
      notes(after).forEach((row, k) => {
        if (JSON.stringify(row) === JSON.stringify(kept[k])) return;
        // in a crisis the institutions of both powers answer anew (R129), so the figures may follow, and with them how a pair compares
        if (row.pair.some((power) => was.get(power) !== now.get(power)) && (JSON.stringify({ ...row, ratio: null }) === JSON.stringify({ ...kept[k], ratio: null }) || today.some((n) => JSON.stringify(n) === JSON.stringify(row)))) return;
        met.notes += 1;
        expect([...row.pair].sort()).toEqual([...quarrel.parties].sort());
        // the birth's own writer, asked again with the quarrel, writes the note that stood
        expect({ ...withConflictRelations({ seat: s.powerStructure.seat, factionRelationships: [row] }, s.conflicts).factionRelationships[0], ratio: null }).toEqual({ ...kept[k], ratio: null });
      });
      met.told += done.left.filter((l) => l.cause === 'words_name_gone').length;
      // a conflict is read by the ranks of whoever serves both its powers (RANKS B), and in a crisis by the institutions of both (R129): those may follow, and what reads them
      expect(without(after, 'conflicts', 'powerStructure', 'npcs', 'relationships', 'townPlaces', 'crisisHolds')).toBe(without(s, 'conflicts', 'powerStructure', 'npcs', 'relationships', 'townPlaces', 'crisisHolds'));
      expect(placeFaults(after)).toEqual([]);
    }
    expect([met.quarrels > 3, met.notes > 0, met.places > 3], `NOT VACUOUS: ${JSON.stringify(met)}`).toEqual([true, true, true]);
  }, 60_000);

  test('a conflict its maker chose and then deletes: the mark that made it the maker\'s goes with it', () => {
    let seen = 0;
    for (const size of ['village', 'town', 'city']) {
      const s = forge(size, `remove-${size}`);
      for (const c of s.conflicts) {
        const id = quarrelIdOf(c);
        const may = quarrelChoices(s, id);
        const about = may?.kinds.find((k) => k.fits && k.key !== may.about)?.key;
        if (!may || !about) continue;
        const made = applyTownChange({ id: 'x', settlement: copy(s) }, { kind: 'set-quarrel', id, from: may.from, to: may.to, about });
        if (!made.ok) continue;
        const mine = made.town.settlement;
        const own = mine.conflicts.find((x) => !s.conflicts.some((y) => quarrelIdOf(y) === quarrelIdOf(x)));
        expect(isMakersQuarrel(mine)(own), size).toBe(true);
        const done = applyTownChange({ id: 'x', settlement: copy(mine) }, { kind: 'remove-quarrel', id: quarrelIdOf(own) });
        expect(done.ok, size).toBe(true);
        // a conflict of the site's own over the same issue, should one come, is no conflict of the maker's
        expect([isMakersQuarrel(done.town.settlement)(own), (done.town.settlement.townPlaces?.madeQuarrels ?? []).map((m) => m.issue)], size).toEqual([false, []]);
        expect(unlistedDifferences(mine, done.town.settlement, done.delta), size).toEqual([]);
        seen += 1;
        break;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  test('an id that no entry has, or that two share, is refused by every kind', () => {
    const s = settlements[9];
    for (const kind of ['remove-event', 'remove-tension', 'remove-tie', 'remove-quarrel']) for (const id of ['none', '', undefined]) expect(applyTownChange({ id: 's', settlement: s }, { kind, id })).toEqual({ ok: false, code: 'unknown_entry' });
    const twice = copy(s);
    twice.history.historicalEvents.push(copy(twice.history.historicalEvents[0]));
    expect(applyTownChange({ id: 's', settlement: twice }, removalStepOf(cardPartAddress('event', twice.history.historicalEvents[0]))).code).toBe('unknown_entry');
  });
});

test('the row\'s half: the maker\'s words on the card and the eye that hides it, of what went and of nothing else; told before Save', () => {
  const s = settlements[9];
  const [event, other] = s.history.historicalEvents.map((e) => cardPartAddress('event', e));
  const words = (part) => ({ part, field: ['description'], html: 'Mine.', font: 'lora', size: 'body', ink: 'ink' });
  const row = { id: 's', settlement: s, dossier_edits: [words(event), words(other)], gallery_member_overrides: writeShareVeil({}, [{ address: event, hidden: true }, { address: other, hidden: true }]) };
  const done = applyTownChange(row, removalStepOf(event));
  const { part: _part, ...entry } = words(event);
  expect(rowHalfOf(row, addressesGone(done.delta))).toEqual({ words: [{ part: event, entries: [entry] }], hides: [event] });
  expect(done.left).toContainEqual({ thing: { kind: 'event', id: event.slice('card:event:'.length) }, cause: 'makers_words_on_removed', where: 'dossier_edits' });
  expect(rowHalfOf({ settlement: s }, [event])).toEqual({ words: [], hides: [] });
});
