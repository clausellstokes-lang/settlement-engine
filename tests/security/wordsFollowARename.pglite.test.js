/**
 * tests/security/wordsFollowARename.pglite.test.js: migration 259 on the whole chain. WHERE A WRITE RENAMES A POWER, THE MAKER'S WORDS GO
 * WITH IT in that write: the power's own, and those of a quarrel, a tie or an item that bears its name, there and back again; where none
 * or more than one answers, they stay where they are and are laid nowhere.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { newBench, TOWN, ROWS, ROADS, entry, words, says, cardOf, mark, QUARREL } from './newWordsBench.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

const OLD = 'Merchant League';
const NEW = 'Salt (& Iron) Pact';
const KEYS = ['league', 'issue', 'stakes', 'powers', 'tax'];

describe('the maker\'s words follow a power\'s new name', () => {
  let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(async () => { await w.share(); await w.served(KEYS.map((k) => entry(k))); });
  /** The site's own rename of a power, over a record. */
  const renamed = (town, from, to) => {
    const next = structuredClone(town);
    applyFactionRenameToSettlement(next, from, to, { storeKind: true, keepFormer: true });
    return next;
  };
  const saveAsMaker = (town) => w.owner('update public.settlements set data = $2::jsonb where id = $1', [T, JSON.stringify(town)]);
  const parts = async () => (await w.row()).dossier_edits.map((e) => e.part);
  const at = (name) => [cardOf('faction', { faction: name }), cardOf('conflict', { ...QUARREL, parties: [name, 'Dock Union'] }), cardOf('conflict', { ...QUARREL, parties: [name, 'Dock Union'] }),
    `item:powerStructure.factionRelationships:${mark(`${name}|Dock Union`)}`, ROWS.tax.part];

  it('the site\'s own rename, in the maker\'s own write, and back again: each address moves with it, and readers are given the words after the press', async () => {
    const there = renamed(TOWN, OLD, NEW);
    expect(there.powerStructure.factions[0].faction, 'positive control').toBe(NEW);
    await saveAsMaker(there);
    expect(await parts()).toEqual(at(NEW));
    // before the press the shared copy is served as it stood, its words with it
    const before = await w.read({ previews: false });
    for (const road of ['listed', 'players', 'import']) for (const k of KEYS) expect(says(before[road], words(k)), `${road} ${k}, before the press`).toBe(true);
    await w.press();
    const all = await w.read();
    for (const road of ROADS) for (const k of KEYS) expect([says(all[road], words(k)), says(all[road], ROWS[k].forged)], `${road} ${k}`).toEqual([true, false]);
    await saveAsMaker(renamed(there, NEW, OLD));
    expect(await parts()).toEqual(at(OLD));
  });

  it('a share that begins in the same write takes the words at their new address', async () => {
    await w.owner('select public.unpublish_settlement($1)', [T]);
    await w.q(`update public.settlements set data = $2::jsonb, is_public = true, visibility = 'public', public_slug = coalesce(public_slug, 'again') where id = $1`, [T, JSON.stringify(renamed(TOWN, OLD, NEW))]);
    expect((await w.row()).shared_copy.dossier_edits.map((e) => e.part)).toEqual(at(NEW));
  });

  it('where none answers, or two do, or another entry stands at the new address, the words stay where they are and are laid nowhere', async () => {
    const lost = structuredClone(TOWN);
    lost.powerStructure.factions[0].faction = NEW; // no earlier name kept: nothing says which it was
    const two = renamed(TOWN, OLD, NEW);
    two.powerStructure.factions[1].formerNames = [OLD];
    for (const town of [lost, two]) {
      await saveAsMaker(town);
      expect(await parts()).toEqual(at(OLD));
      const all = await w.served((await w.row()).dossier_edits);
      for (const road of ROADS) expect(says(all[road], words('league')), road).toBe(false);
      await w.data(TOWN);
      await w.edits(KEYS.map((k) => entry(k)));
    }
    const there = renamed(TOWN, OLD, NEW);
    await w.edits([entry('league'), { part: at(NEW)[0], field: ['desc'], html: 'WAITING' }]);
    await saveAsMaker(there);
    expect(await parts()).toEqual([ROWS.league.part, at(NEW)[0]]);
  });

  it('a write that renames no power moves no entry, a power taken out included', async () => {
    const less = structuredClone(TOWN);
    less.powerStructure.factions.shift();
    less.population = 901;
    await saveAsMaker(less);
    expect(await parts()).toEqual(at(OLD));
  });
});
