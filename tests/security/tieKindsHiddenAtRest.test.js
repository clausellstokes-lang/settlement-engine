/**
 * tests/security/tieKindsHiddenAtRest.test.js: THE TWO NEW KINDS OF TIE OF THE HIDDEN CLASS ARE HIDDEN AT REST (TIES 3;
 * the owner's order of 2026-12-21, "Update and expand ties and quarrels"; the sheet
 * docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md, part B, K8 Money on Account and K9 A Secret Between Them).
 *
 * WHAT IS GUARANTEED:
 *   H1  each of the two kinds stands in the store with a type word of the class hidden from players by default (a debt,
 *       a hold over someone).
 *   H2  in towns drawn by the store's own tie draw, each kind is dealt, and every tie of it is of that class.
 *   H3  the players' record of a town at rest serves no tie of either kind, nor any of its words; a tie of a kind that
 *       is shown stands on the same record (the control).
 *   H4  where the maker shows such a tie, the players' record serves it.
 */
import { describe, expect, it } from 'vitest';
import { createPRNG } from '../../src/kernel/prng.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../src/data/npcData.js';
import { drawTies } from '../../src/generators/people/ties.js';
import { CARD_KINDS, isHideableTie, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { withTiesLaid } from '../../src/domain/people/linesThatFit.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';

const S = /** @type {Record<string, any>} */ (STRESS_ECONOMIC_EFFECTS);
const HIDDEN_KINDS = Object.freeze(['money_on_account', 'secret_between']);
const NAMES = 'Ada Brook Cole Dain Edda Fenn Gale Hale Isla Jory Kell Lark Mott Nell Orin Pell'.split(' ');

/** A cast whose pairs hold the two kinds' facts: half of the economy, half not; every third card carries a secret. */
const cast = () => NAMES.map((name, n) => ({
  id: `npc_${n}`, name, role: 'the card', category: n % 2 ? 'economy' : 'other', power: n % 2 ? 7 : 3,
  personality: { dominant: 'stoic', flaw: null, modifier: 'plain' }, physical: { age: 'late thirties' }, memberships: [],
  secret: n % 3 === 0 ? { what: 'Keeps a second household in another town.', stakes: 'A marriage.' } : null,
}));

/** Towns drawn by the store's own tie draw, each a plain record. */
const TOWNS = Array.from({ length: 30 }, (_, i) => {
  const npcs = cast();
  const relationships = drawTies(npcs, { config: {}, institutions: [], tier: 'town', government: null }, createPRNG(`hidden-kinds-${i}`));
  return { name: `Hollin ${i}`, tier: 'town', npcs, relationships, institutions: [], powerStructure: { factions: [] }, conflicts: [] };
});
const tiesOf = (/** @type {string} */ key) => TOWNS.flatMap((town) => town.relationships.filter((/** @type {any} */ t) => t.archetypeKey === key).map((/** @type {any} */ tie) => ({ town, tie })));
const servedTies = (/** @type {any} */ rec) => (Array.isArray(rec?.relationships) ? rec.relationships : []);
const text = (/** @type {unknown} */ v) => JSON.stringify(v ?? null);

describe('THE TWO NEW KINDS OF THE HIDDEN CLASS', () => {
  it('H1: each stands in the store with a type word of the hidden class', () => {
    expect(HIDDEN_KINDS.map((key) => [key, Boolean(S[key]), isHideableTie({ type: S[key]?.type })]))
      .toEqual(HIDDEN_KINDS.map((key) => [key, true, true]));
  });

  it('H2: drawn towns deal both kinds, and each such tie is of the hidden class', () => {
    expect(HIDDEN_KINDS.map((key) => [key, tiesOf(key).length > 0])).toEqual(HIDDEN_KINDS.map((key) => [key, true]));
    const shown = HIDDEN_KINDS.flatMap((key) => tiesOf(key).filter(({ tie }) => !isHideableTie(tie)).map(({ tie }) => `${key} ${tie.id}`));
    expect(shown).toEqual([]);
  });

  it('H3: the players\' record at rest serves no tie of either kind nor its words; a shown tie stands (the control)', () => {
    const served = []; const control = [];
    for (const key of HIDDEN_KINDS) {
      for (const { town, tie } of tiesOf(key)) {
        const rec = playersRecordAtRest(town);
        const all = text(rec);
        // R1 VOICES: a tie is said as the maker's page says it before the veil cuts, so its words there are looked for too
        const laid = withTiesLaid(town).relationships.find((/** @type {any} */ t) => t.id === tie.id);
        if (servedTies(rec).some((/** @type {any} */ t) => t.archetypeKey === key || t.typeName === tie.typeName)
          || [tie, laid].some((x) => all.includes(x.description) || all.includes(x.tension))) served.push(`${town.name} ${key} ${tie.id}`);
      }
    }
    for (const town of TOWNS) {
      const shownTie = withTiesLaid(town).relationships.find((/** @type {any} */ t) => !isHideableTie(t));
      if (shownTie && !text(playersRecordAtRest(town)).includes(shownTie.description)) control.push(`${town.name} ${shownTie.id}`);
    }
    expect(served, 'served at rest').toEqual([]);
    expect(control, 'a shown tie missing at rest').toEqual([]);
  });

  it('H4: where the maker shows such a tie, the players\' record serves it', () => {
    const missing = [];
    for (const key of HIDDEN_KINDS) {
      const found = tiesOf(key)[0];
      if (!found) { missing.push(`${key}: none dealt`); continue; }
      const { town, tie } = found;
      const shown = projectShareVeil(toPublicSafe(town), writeShareVeil({}, [{ address: `card:relationship:${CARD_KINDS.relationship.idOf(tie)}`, hidden: false }]));
      if (!text(shown).includes(tie.description)) missing.push(`${key} ${tie.id}`);
    }
    expect(missing).toEqual([]);
  });
});
