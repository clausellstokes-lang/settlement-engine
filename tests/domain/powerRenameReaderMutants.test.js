/**
 * tests/domain/powerRenameReaderMutants.test.js — POINT 124e, the fourteenth chair's ruling 124e-24 (READER 124e-2's F11): one
 * assertion for each of the reader's surviving mutants that still has a line to bite.
 *   R-G1  the door trims: a padded exact name of another power is that power;
 *   R-C1  the copy's list entries are matched to the record's BY ID: a reordered copy keeps a name the record does not move;
 *   R-C3  a padded text that IS the old name takes the new name whole (never the head arm's "The <new body>");
 *   R-T3  (its line is gone: 124e-19 (3) keeps a token whose words are not the power's own form, case kept) an upper-case
 *         token keeps its id and its words through a rename.
 * (R-G2 is killed by powerRenameGuardKeys (2): it would report the typed name, not the power's; R-G3 by powerRenameGuardText
 * (the queue); R-G4 is EQUIVALENT and named: no await stands between the store writer's check and its producer.)
 */
import { describe, test, expect } from 'vitest';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';
import { powerNameHeldBy } from '../../src/domain/powerNameHeld.js';

/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));

describe('124e-24 F11: the reader\'s mutants', () => {
  test('R-G1: "  Merchant Guilds " is the power "Merchant Guilds"; " Decimia Silanus " is the person', () => {
    const town = { name: 'T', powerStructure: { factions: [{ faction: 'Town Mayor' }, { faction: 'Merchant Guilds' }] }, npcs: [{ name: 'Decimia Silanus' }] };
    expect(powerNameHeldBy(town, 'Town Mayor', '  Merchant Guilds ')).toEqual({ kind: 'power', name: 'Merchant Guilds' });
    // a power's padded name is caught by the identity fold too; a person's only by the trim
    expect(powerNameHeldBy(town, 'Town Mayor', ' Decimia Silanus ')).toEqual({ kind: 'person', name: 'Decimia Silanus' });
  });
  test('R-C1: a copy whose people stand in another order keeps a person\'s name the record does not move', () => {
    const record = { name: 'T', powerStructure: { factions: [{ faction: 'Merchant Guilds' }] },
      npcs: [{ id: 'npc.a', name: 'Ada Ford' }, { id: 'npc.b', name: 'Merchant Guilds Smith' }] };
    const copy = clone(record);
    copy.npcs.reverse();
    const r = clone(record);
    applyFactionRenameToSettlement(r, 'Merchant Guilds', 'Zyx Quorum');
    const ai = /** @type {any} */ (applyPowerRenameToAiData({ aiSettlement: copy, aiDailyLife: null }, powerRenameOfAiCopy(r, 'Merchant Guilds', 'Zyx Quorum')));
    expect(r.npcs[1].name).toBe('Merchant Guilds Smith');
    expect(ai.aiSettlement.npcs.find((/** @type {any} */ n) => n.id === 'npc.b').name).toBe('Merchant Guilds Smith');
  });
  test('R-C3: a padded text that IS the old name takes the new name whole', () => {
    const rec = { name: 'T', powerStructure: { factions: [{ faction: 'The Independent Bloc' }] }, coherenceNotes: [{ note: 'The Independent Bloc ' }] };
    applyFactionRenameToSettlement(rec, 'The Independent Bloc', 'Ashen Hand');
    expect(rec.coherenceNotes[0].note).toBe('Ashen Hand ');
  });
  test('R-T3: an upper-case token keeps its id and its words through a rename (case kept)', () => {
    const text = 'Ask ⟦entity:faction.elder_council|ELDER COUNCIL⟧ first.';
    const rec = { name: 'T', powerStructure: { factions: [{ faction: 'Elder Council' }] }, coherenceNotes: [{ note: text }] };
    applyFactionRenameToSettlement(rec, 'Elder Council', 'Zyx Quorum');
    expect(rec.coherenceNotes[0].note).toBe(text);
  });
});
