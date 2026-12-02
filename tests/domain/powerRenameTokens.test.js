/**
 * tests/domain/powerRenameTokens.test.js — POINT 124e, the fourteenth chair's ruling 124e-8 (3) (the (a) measure's item 3).
 *
 * THE NARRATIVE SERVER's ENTITY TOKENS MOVE WITH THE POWER, AS ONE KEYED MOVE. The server wraps a power's name in its prose as
 * `⟦entity:faction.<snake name>|<the name as written>⟧` (`generate-narrative/entityRefWrapper.ts`): the id is derived from the
 * NAME, so after a rename it no longer resolves (the link falls to plain text) and still spells the born name. A token whose id
 * is `factionIdFromName(old)` now takes `factionIdFromName(new)` and the new name where its words are the power's own form, case
 * kept (124e-19 (3): a token in another case, or a house's words the server folded in, keeps its id and words),
 * in the record's homes and the copy's alike (`factionRename.js :: substituteName`). Held:
 *   (i)   a token that resolved to the power before resolves to it after, in a home of the cascade (a card's goal) and in the
 *         copy's own prose (the thesis);
 *   (ii)  the rename back is byte for byte;
 *   (iii) where ANOTHER power of the town derives the same id as the old name or the new one, the token is left as it stood
 *         (never pointed at another power), and no other token moves.
 */
import { describe, test, expect } from 'vitest';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { factionIdFromName } from '../../src/lib/entities.js';

/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const tok = (/** @type {string} */ id, /** @type {string} */ shown) => `⟦entity:${id}|${shown}⟧`;
/** a town with the powers named, one card whose goal and the copy's thesis carry `text` @param {string[]} powers @param {string} text */
const town = (powers, text) => ({
  name: 'Testford',
  powerStructure: { factions: powers.map((faction) => ({ faction })) },
  npcs: [{ id: 'npc_a', name: 'Ana Ford', goal: { short: text } }],
  thesis: text,
});
/** the DM's rename of the copy, as the store makes it; the record is the copy without its thesis (the copy's own) @param {any} copy @param {string} from @param {string} to */
const renameCopy = (copy, from, to) => { const record = clone(copy); delete record.thesis; return powerRenameOfAiCopy(record, from, to, { storeKind: true })(copy, null).aiSettlement; };
/** the ids the client index gives the roster (`factionIdFromName` of each name) @param {any} rec */
const ids = (rec) => rec.powerStructure.factions.map((/** @type {any} */ f) => factionIdFromName(f.faction));

describe('(i) a power\'s token resolves to it after the rename, in the record\'s homes and the copy\'s own prose', () => {
  test('"Elder Council" renamed "Zyx Quorum": the goal (a home) and the thesis (the copy\'s own)', () => {
    const text = `Bring ${tok('faction.elder_council', 'Elder Council')} to heel; ${tok('faction.elder_council', 'elder council')} men laugh.`;
    // re-stated by the chair's ruling 124e-19 (3): a token's words that are not the power's own form, CASE KEPT ("elder council"),
    // are not the power's to move: that token keeps its id and its words and prints what the line prints
    const want = `Bring ${tok('faction.zyx_quorum', 'Zyx Quorum')} to heel; ${tok('faction.elder_council', 'elder council')} men laugh.`;
    const copy = renameCopy(town(['Elder Council', 'Merchant Guilds'], text), 'Elder Council', 'Zyx Quorum');
    expect(copy.npcs[0].goal.short).toBe(want);
    expect(copy.thesis).toBe(want);
    expect(ids(copy)).toContain('faction.zyx_quorum');
    // the record's homes alike
    const rec = town(['Elder Council'], text);
    applyFactionRenameToSettlement(rec, 'Elder Council', 'Zyx Quorum');
    expect(rec.npcs[0].goal.short).toBe(want);
  });
});

describe('(ii) the rename back is byte for byte', () => {
  test('"Elder Council" to "Old Elder Council" and to "The Ashen Hand", and back', () => {
    const born = town(['Elder Council'], `${tok('faction.elder_council', 'Elder Council')} rules; ask ${tok('faction.elder_council', 'ELDER COUNCIL')}.`);
    for (const to of ['Old Elder Council', 'The Ashen Hand']) {
      const there = renameCopy(clone(born), 'Elder Council', to);
      expect(there.thesis).toContain(tok(factionIdFromName(to) || '', to));
      const back = renameCopy(there, to, 'Elder Council');
      expect(back.thesis).toBe(born.thesis);
      expect(back.npcs[0].goal.short).toBe(born.npcs[0].goal.short);
    }
  });
});

describe('(ii) a power born with its article, matched inside a sentence ("the Independent Bloc")', () => {
  test('"The Independent Bloc" renamed "Zyx Quorum": the token says "the Zyx Quorum" (the prose rule\'s article form); back byte for byte', () => {
    const born = town(['The Independent Bloc'], `Ask ${tok('faction.the_independent_bloc', 'the Independent Bloc')} first.`);
    const there = renameCopy(clone(born), 'The Independent Bloc', 'Zyx Quorum');
    expect(there.thesis).toBe(`Ask ${tok('faction.zyx_quorum', 'the Zyx Quorum')} first.`);
    expect(renameCopy(there, 'Zyx Quorum', 'The Independent Bloc').thesis).toBe(born.thesis);
  });
});

describe('(iii) a shared id is never moved onto another power; its shown name follows (ruling 124e-9 (2b))', () => {
  // the id is the pointer and never moves where another power derives either id; the SHOWN name follows by the prose rule, so a
  // token left unresolved prints (EntityLink's fallback) the name its power now bears, never one no power holds
  test('another power derives the OLD name\'s id ("Elder-Council"): the id stays; the shown name follows', () => {
    const text = `${tok('faction.elder_council', 'Elder Council')} rules.`;
    const copy = renameCopy(town(['Elder Council', 'Elder-Council'], text), 'Elder Council', 'Zyx Quorum');
    expect(copy.thesis).toBe(`${tok('faction.elder_council', 'Zyx Quorum')} rules.`);
    expect(copy.npcs[0].goal.short).toBe(`${tok('faction.elder_council', 'Zyx Quorum')} rules.`);
  });
  test('another power derives the NEW name\'s id (a rename to its name): the id stays; another power\'s token never moves', () => {
    const text = `${tok('faction.elder_council', 'Elder Council')} and ${tok('faction.merchant_guilds', 'Merchant Guilds')}.`;
    const copy = renameCopy(town(['Elder Council', 'Merchant Guilds'], text), 'Elder Council', 'Merchant Guilds');
    expect(copy.thesis).toBe(`${tok('faction.elder_council', 'Merchant Guilds')} and ${tok('faction.merchant_guilds', 'Merchant Guilds')}.`);
    const other = renameCopy(town(['Elder Council', 'Merchant Guilds'], text), 'Elder Council', 'Zyx Quorum');
    expect(other.thesis).toBe(`${tok('faction.zyx_quorum', 'Zyx Quorum')} and ${tok('faction.merchant_guilds', 'Merchant Guilds')}.`);
  });
  test('THE WALK\'s CHAIN (C dp-town-14\'s "Town Mayor"): a new name, a third, another power\'s name, back: the token shows "Town Mayor"', () => {
    const text = `Every decision of ${tok('faction.town_mayor', 'Town Mayor')} goes out under its name.`;
    let copy = town(['Town Mayor', 'Merchant Guilds'], text);
    for (const [from, to] of [['Town Mayor', 'Zyx Quorum'], ['Zyx Quorum', 'Ashen Hand'], ['Ashen Hand', 'Merchant Guilds'], ['Merchant Guilds', 'Town Mayor']]) copy = renameCopy(copy, from, to);
    // the two rows merged at the third act (the line's collision): the id stays as the move left it; the shown name is the power's
    expect(copy.thesis).toMatch(/\u27E6entity:faction\.[a-z_]+\|Town Mayor\u27E7 goes out/u);
  });
});
