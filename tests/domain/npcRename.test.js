/**
 * npcRename.test.js — THE NPC CASCADE DENOMINATOR PIN.
 *
 * The sibling of tests/domain/factionRename.test.js, built on the same method
 * and for the same reason: a character's display name is a JOIN KEY, and the two
 * rename lanes each moved a different subset of the places that hold it. The
 * store lane wrote exactly `npcs[index].name`; the library lane wrote that plus
 * the relationship joins and the neighbour contacts. NEITHER walked
 * `factions[].members[].name`.
 *
 * SAVES, NOT SETTLEMENTS. Every fixture here is JSON round-tripped through
 * `reloaded()` before it is renamed, because that is the step the bug hid behind.
 * At generation the member record IS the `npcs[]` object (power/factionGrouping.js
 * pushes the very reference), so an in-memory rename appears to move both homes
 * and every in-memory probe agrees. Serialization splits the alias, and the member
 * copies were the stale ones on every reloaded save — the ones the dossier renders
 * as faction member chips (tabs/RelationshipsTab.jsx).
 *
 * THE DENOMINATOR IS INDEPENDENT. `walkNpcNamePaths` walks the ENTIRE settlement
 * blob and reports the path shape of every string that equals, or whole-word
 * contains, a roster character's name. It reads nothing from the module under
 * test. Every shape it finds must be covered by NPC_RENAME_SURFACES (it cascades)
 * or NPC_NON_CASCADED_SURFACES (a written ruling), so a FUTURE field carrying a
 * character name reds this file instead of hiding behind an un-probed path.
 *
 * WHY THE EXEMPTION LIST IS ALL PROSE. No rename lane rewrote generated prose
 * about a person until K12, and doing so was new capability the code reserved to
 * the owner (NPC_NON_CASCADED_SURFACES). The owner left K12 to the chair by name
 * (02:04 UTC on 2026-11-30), and the chair decided the TOWN's rule:
 * `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` (lane/chair-2026-11-08).
 * Point 124d builds it: the person's GENERATED sentences are their own declared
 * list, NPC_SENTENCE_SURFACES, rewritten by `townRename.js :: personNameRewrite`
 * (the town's shields and do-nothing rule); the DM's own words are never
 * rewritten, on any path (a home the DM edited keeps its field and ledger value;
 * the engine's original follows, as for a town, K2-3 (A)). The two prose rows
 * still exempted (the contact sentence, the receipt) stay in the ledger.
 */

import { describe, expect, test, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { applyUserEdit, getOriginalValue, revertUserEdit } from '../../src/domain/userEdits.js'; // K12: the edit ledger's one writer
import {
  NPC_NON_CASCADED_SURFACES,
  NPC_SENTENCE_SURFACES,
  NPC_RENAME_SURFACES,
  applyNpcRenameToPartner,
  applyNpcRenameToSettlement,
  npcRenameChanges,
} from '../../src/domain/factionRename.js';

const NEW_NAME = 'Wren Ashdown';

/**
 * Three worlds, deliberately unlike each other: tier drives roster size and the
 * relationship edge count, culture drives the name shapes the walk has to match.
 */
const DENOMINATOR_CASES = Object.freeze([
  { seed: 'npc-rename-cascade-a', config: { settType: 'city', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' } },
  { seed: 'npc-rename-cascade-b', config: { settType: 'town', culture: 'coastal', terrain: 'coastal', tradeRouteAccess: 'river' } },
  { seed: 'npc-rename-cascade-c', config: { settType: 'metropolis', culture: 'imperial', terrain: 'hills', tradeRouteAccess: 'crossroads' } },
]);

/** A settlement as a RELOADED SAVE. See the file header. */
function reloaded(settlement) {
  return JSON.parse(JSON.stringify(settlement));
}

/** Resolve a DECLARED surface path (`factions[].members[].name`) against a blob. */
function valuesAtPath(root, path) {
  let nodes = [root];
  for (const segment of path.split('.')) {
    const isList = segment.endsWith('[]');
    const key = isList ? segment.slice(0, -2) : segment;
    const next = [];
    for (const node of nodes) {
      if (!node || typeof node !== 'object') continue;
      const value = node[key];
      if (value === undefined || value === null) continue;
      if (isList) {
        if (Array.isArray(value)) next.push(...value);
      } else {
        next.push(value);
      }
    }
    nodes = next;
  }
  return nodes;
}

/** The whole-word test the module's own prose substitution uses. */
function wholeWordRe(name) {
  return new RegExp(
    `(?<![\\p{L}\\p{N}\\p{M}_])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}\\p{M}_])`,
    'u',
  );
}

/** Values a key-surface path returned that EXACTLY equal `name`. */
function exactHits(values, name) {
  return values.filter(v => typeof v === 'string' && v.trim() === name).length;
}

/**
 * THE INDEPENDENT DENOMINATOR. Walk every string in the blob and return the path
 * SHAPE (array indices collapsed to `[]`) of each one that exactly equals, or
 * whole-word contains, `name`.
 *
 * @returns {Map<string, { count: number, sample: string }>}
 */
function walkNpcNamePaths(root, name) {
  const re = wholeWordRe(name);
  /** @type {Map<string, { count: number, sample: string }>} */
  const shapes = new Map();
  (function rec(node, path) {
    if (typeof node === 'string') {
      if (node.trim() !== name && !re.test(node)) return;
      const shape = path.replace(/\[\d+\]/g, '[]');
      const entry = shapes.get(shape) || { count: 0, sample: node };
      entry.count += 1;
      shapes.set(shape, entry);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((value, index) => rec(value, `${path}[${index}]`));
      return;
    }
    if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node)) rec(value, path ? `${path}.${key}` : key);
    }
  })(root, '');
  return shapes;
}

const DECLARED_PATHS = new Set([...NPC_RENAME_SURFACES, ...NPC_SENTENCE_SURFACES].map(s => s.path)); // K12: the joins and the sentences
const NON_CASCADED_PATHS = new Set(NPC_NON_CASCADED_SURFACES.map(s => s.path));

/** Roster names that whole-word contain, or are contained by, another roster name. */
function collidingNames(roster) {
  return roster.filter(a => roster.some(b => b !== a && wholeWordRe(a).test(b)));
}

/** @type {Array<{ seed: string, save: any, roster: string[] }>} */
let worlds = [];
let base;
let leadName;

beforeAll(() => {
  worlds = DENOMINATOR_CASES.map(({ seed, config }) => {
    const settlement = generateSettlementPipeline(config, null, { seed, customContent: {} });
    return {
      seed,
      save: reloaded(settlement),
      roster: (settlement.npcs || []).map(npc => npc?.name).filter(Boolean),
    };
  });
  base = worlds[0].save;
  leadName = worlds[0].roster[0];
});

describe('NPC rename — the INDEPENDENT denominator', () => {
  test('every stored path that carries a character name is declared, or ruled out in writing', () => {
    /** @type {Map<string, { sample: string, seeds: Set<string> }>} */
    const seen = new Map();
    for (const world of worlds) {
      for (const name of world.roster) {
        for (const [shape, info] of walkNpcNamePaths(world.save, name)) {
          const entry = seen.get(shape) || { sample: info.sample, seeds: new Set() };
          entry.seeds.add(world.seed);
          seen.set(shape, entry);
        }
      }
    }

    // Anti-vacuity: the walk must have found real ground. If the generator stops
    // emitting NPCs, or the walk breaks, this floor says so rather than an empty
    // "no undeclared paths" green.
    expect(
      seen.size,
      `the whole-blob walk found only ${seen.size} character-name-bearing paths across ${worlds.length} worlds`,
    ).toBeGreaterThanOrEqual(8);

    const undeclared = [...seen.entries()]
      .filter(([shape]) => !DECLARED_PATHS.has(shape) && !NON_CASCADED_PATHS.has(shape))
      .map(([shape, info]) => `${shape}  (seeds: ${[...info.seeds].join(', ')})  e.g. ${JSON.stringify(info.sample.slice(0, 80))}`)
      .sort();

    expect(
      undeclared,
      '\nStored paths hold a character display name but appear in NEITHER'
      + ' NPC_RENAME_SURFACES nor NPC_NON_CASCADED_SURFACES.\nEither cascade the path'
      + ' or record why it must not move:\n' + undeclared.map(u => `  ${u}`).join('\n') + '\n',
    ).toEqual([]);
  });

  test('renaming any character on any seed leaves no KEY join holding the dead name', () => {
    const cases = worlds.flatMap(world => world.roster.map(name => ({ seed: world.seed, name, save: world.save })));
    expect(cases.length, 'no characters to rename across the denominator worlds').toBeGreaterThanOrEqual(10);

    const failures = collectSeedFailures(cases, ({ seed, name, save }) => {
      const collisions = collidingNames([name, ...worlds.find(w => w.seed === seed).roster.filter(n => n !== name)]);
      const settlement = reloaded(save);

      // PRESENT-THEN-ABSENT anchor: prove the name is really in the blob before
      // measuring its removal, so a walk that silently returns nothing cannot pass.
      const before = walkNpcNamePaths(settlement, name);
      expect(before.size, `"${name}" holds no path at all before the rename`).toBeGreaterThan(0);

      applyNpcRenameToSettlement(settlement, name, NEW_NAME);

      const stale = [...walkNpcNamePaths(settlement, name).keys()]
        .filter(shape => !NON_CASCADED_PATHS.has(shape))
        .sort();
      expect(
        stale,
        `renaming "${name}" left these paths holding the old name: ${stale.join(', ')}`
        + (collisions.length ? ` (NOTE: roster name collision — ${collisions.join(' / ')})` : ''),
      ).toEqual([]);
    });
    expectNoSeedFailures(failures, 'every character on every denominator seed renames cleanly');
  });

  test('the two ledgers are disjoint and every non-cascade decision carries its reason', () => {
    const both = [...DECLARED_PATHS].filter(p => NON_CASCADED_PATHS.has(p));
    expect(both, `paths declared as BOTH cascaded and not cascaded: ${both.join(', ')}`).toEqual([]);
    for (const entry of NPC_NON_CASCADED_SURFACES) {
      expect(entry.why.length, `NPC_NON_CASCADED_SURFACES entry ${entry.path} has no written reason`)
        .toBeGreaterThan(10);
    }
    // Every cascaded JOIN is an exact-name join; the prose is not in this list. K12 (point 124d; OWNER-ANSWERS-2026-11-30.md): the person's
    // generated sentences are their own declared list, NPC_SENTENCE_SURFACES, substituted by the town's shielded rule.
    expect(NPC_RENAME_SURFACES.filter(s => s.kind !== 'key')).toEqual([]);
    expect(NPC_SENTENCE_SURFACES.filter(s => s.kind === 'key').map(s => s.path)).toEqual(['prominentRelationship.npc1', 'prominentRelationship.npc2']);
    expect(NPC_SENTENCE_SURFACES.filter(s => s.kind !== 'key' && s.kind !== 'prose')).toEqual([]);
    const sentence = new Set(NPC_SENTENCE_SURFACES.map(s => s.path));
    expect([...NON_CASCADED_PATHS].filter(p => sentence.has(p)), 'the sentences and the non-cascaded ledger are disjoint').toEqual([]);
    expect(NPC_RENAME_SURFACES.length).toBeGreaterThanOrEqual(5);
  });
});

describe('NPC rename — the second home (the regression this pin exists for)', () => {
  // PEOPLE-5B (2026-11-07, M-7): the grouping's member copy LEFT the record, and with it the second home;
  // the arm now proves the one home on a reloaded save and that no `factions[].members[]` surface is touched.
  test('a saved-and-reloaded character is renamed at its ONE home (the second home left with the grouping)', () => {
    const settlement = reloaded(base);
    expect('factions' in settlement, 'a v2 record carries no grouping').toBe(false);
    const held = settlement.npcs.filter(n => n?.name === leadName);
    expect(held.length, `no card carries "${leadName}" on this seed`).toBeGreaterThan(0);
    const result = applyNpcRenameToSettlement(settlement, leadName, NEW_NAME);
    expect(result.changed).toBe(true);
    expect(result.touched).toContain('npcs[].name');
    expect(result.touched.some(t => t.startsWith('factions[]')), 'no grouping surface exists to touch').toBe(false);
    expect(settlement.npcs.filter(n => n?.name === leadName)).toEqual([]);
    expect(settlement.npcs.filter(n => n?.name === NEW_NAME).length).toBe(held.length);
  });

  test('the relationship edges are joined by NAME and follow the rename', () => {
    const settlement = reloaded(base);
    const ends = (edge) => [edge?.npc1Name, edge?.npc2Name];
    const before = (settlement.relationships || []).filter(edge => ends(edge).includes(leadName));
    // Anchored: this seed's edge list provably names the renamed character.
    expect(before.length, `no relationship edge names "${leadName}" on this seed`).toBeGreaterThan(0);

    applyNpcRenameToSettlement(settlement, leadName, NEW_NAME);

    const stale = (settlement.relationships || []).filter(edge => ends(edge).includes(leadName));
    expect(stale, `${stale.length} relationship edges kept the dead name`).toEqual([]);
    expect((settlement.relationships || []).filter(edge => ends(edge).includes(NEW_NAME)).length)
      .toBe(before.length);
  });
});

describe('NPC rename — the declared surface set', () => {
  test('TOTALITY: a fixture holding the name at every declared surface moves all of them', () => {
    const OLD = 'Aldis Vane';
    /** One character record, built fresh at each home — a RELOADED save has no aliases. */
    const npcRecord = () => ({ id: 'npc.1', name: OLD, role: 'Guildmaster' });
    // K12: the person's stored sentences, at the canonical home
    const npcHome = () => ({ ...npcRecord(), goal: { short: `See ${OLD} seated on the bench`, long: `Outlast every rival of ${OLD}` }, secret: { what: `${OLD} sells manifests.`, stakes: `${OLD}'s partners would pay to bury it.` } });
    const castFixture = () => ({
      nature: 'natural',
      roles: [
        { role: 'lever', kind: 'npc', id: 'npc.1', name: OLD, reason: 'runs the granary', temporary: false },
        { role: 'brunt', kind: 'faction', id: 'Harbour Compact', name: 'Harbour Compact', reason: 'the commons', temporary: false },
      ],
      stakes: [{ factionId: 'Harbour Compact', stake: 'loses', reason: 'loses' }],
      levers: [{ institution: 'Town granary', holderId: 'npc.1', holderName: OLD }],
    });
    const settlement = {
      name: 'Bramblewatch',
      npcs: [npcHome()],
      factions: [{ name: 'Harbour Compact', members: [npcRecord()] }],
      relationships: [
        { npc1Id: 'npc.1', npc2Id: 'npc.2', npc1Name: OLD, npc2Name: 'Mira Solt', description: `${OLD} owes Mira Solt.`, tension: `Mira Solt wants ${OLD} gone.` },
        { npc1Id: 'npc.3', npc2Id: 'npc.1', npc1Name: 'Bex Harrow', npc2Name: OLD },
      ],
      interSettlementRelationships: [
        { partnerSettlement: 'Elsewhere', npcName: OLD, partnerName: 'Odo Wick' },
      ],
      // RUNG1B-F7: the crisis cast names the person on an NPC-kind row and as a lever's
      // holder. The object home is at `stress`, the array home at `stressors`; the mirror
      // holds the other two.
      stress: { type: 'famine', cast: castFixture() },
      stressors: [{ type: 'famine', cast: castFixture() }],
      // K12: the town's prominent tie and its pressure line
      prominentRelationship: { npc1: OLD, npc2: 'Mira Solt', type: 'rivalry', phrasing: `${OLD} and Mira Solt`, full: `${OLD} and Mira Solt are rivals.`, tension: `${OLD} will not yield.` },
      pressureSentence: `${OLD} holds the granary keys.`,
    };
    const mirror = { stress: [{ type: 'famine', cast: castFixture() }], stressors: { type: 'famine', cast: castFixture() },
      prominentRelationship: { npc1: 'Mira Solt', npc2: OLD, type: 'rivalry', phrasing: `Mira Solt and ${OLD}` } }; // K12: the tie's other end
    const fixtures = [settlement, mirror];
    // a KEY surface holds the name exactly; a PROSE surface (K12) holds it as a whole word
    const hitsOf = (surface, values, name) => (surface.kind === 'prose' ? values.filter(v => typeof v === 'string' && wholeWordRe(name).test(v)).length : exactHits(values, name));
    const anyHits = (surface, name) => fixtures.some(f => hitsOf(surface, valuesAtPath(f, surface.path), name) > 0);
    // Anti-vacuity: prove the fixture really holds every surface BEFORE renaming.
    const ALL = [...NPC_RENAME_SURFACES, ...NPC_SENTENCE_SURFACES]; // K12: the joins and the sentences
    const unheld = ALL
      .filter(surface => !anyHits(surface, OLD))
      .map(surface => surface.path);
    expect(unheld, `totality fixture does not exercise: ${unheld.join(', ')}`).toEqual([]);

    const result = applyNpcRenameToSettlement(settlement, OLD, NEW_NAME);
    const mirrorResult = applyNpcRenameToSettlement(mirror, OLD, NEW_NAME);
    expect(result.changed).toBe(true);
    expect(mirrorResult.changed).toBe(true);
    expect([...new Set([...result.touched, ...mirrorResult.touched])].sort()).toEqual([...ALL.map(s => s.path)].sort());

    const stale = ALL
      .filter(surface => anyHits(surface, OLD))
      .map(surface => surface.path);
    expect(stale, `surfaces STILL holding the old name: ${stale.join(', ')}`).toEqual([]);
    const lost = ALL
      .filter(surface => !anyHits(surface, NEW_NAME))
      .map(surface => surface.path);
    expect(lost, `surfaces that did not gain the new name: ${lost.join(', ')}`).toEqual([]);
    // The OTHER end of each edge, and the neighbour's own person, stay put.
    expect(settlement.relationships[0].npc2Name).toBe('Mira Solt');
    expect(settlement.relationships[1].npc1Name).toBe('Bex Harrow');
    expect(settlement.interSettlementRelationships[0].partnerName).toBe('Odo Wick');
  });
});

describe('NPC rename — what it must NOT touch', () => {
  test('K12 (point 124d): the person\'s generated sentences follow; the contact sentence and the receipt keep the old name', () => {
    // REWRITTEN DELIBERATELY, BY THE REGISTER's OWN DOOR: this pin asserted the owner-gated exemption ("generated prose keeps
    // the old name"). The owner left K12 to the chair by name and the chair decided the town's rule
    // (docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md on lane/chair-2026-11-08), so the person's generated
    // sentences now cascade (NPC_SENTENCE_SURFACES) and the two rows still exempted are pinned here.
    const settlement = {
      name: 'Bramblewatch',
      npcs: [{ id: 'npc.1', name: 'Aldis Vane', secret: { what: 'Aldis Vane sells manifests.' } }],
      relationships: [{ npc1Name: 'Aldis Vane', npc2Name: 'Mira Solt', description: 'Aldis Vane owes Mira Solt.' }],
      interSettlementRelationships: [{ partnerSettlement: 'Elsewhere', npcName: 'Odo Wick', partnerName: 'Pell Rook', description: 'Aldis Vane once wrote to Elsewhere.' }],
    };
    applyNpcRenameToSettlement(settlement, 'Aldis Vane', NEW_NAME);
    expect(settlement.npcs[0].name).toBe(NEW_NAME);
    expect(settlement.relationships[0].npc1Name).toBe(NEW_NAME);
    expect(settlement.npcs[0].secret.what).toBe(`${NEW_NAME} sells manifests.`);
    expect(settlement.relationships[0].description).toBe(`${NEW_NAME} owes Mira Solt.`);
    expect(settlement.interSettlementRelationships[0].description, 'the contact sentence: non-cascaded').toBe('Aldis Vane once wrote to Elsewhere.');
  });

  test('K12 (the town\'s rule, K2-3 (A)): a DM-EDITED home keeps the DM\'s words in its field and its ledger value; the engine\'s original follows', () => {
    const settlement = {
      name: 'Bramblewatch',
      pressureSentence: 'Aldis Vane holds the granary keys.',
      prominentRelationship: { npc1: 'Aldis Vane', npc2: 'Mira Solt', type: 'rivalry', phrasing: 'Aldis Vane and Mira Solt', full: 'They are rivals.' },
      npcs: [{ id: 'npc.1', name: 'Aldis Vane', goal: { short: 'Seat Aldis Vane on the bench', long: 'Outlast Aldis Vane\'s rivals' }, secret: { what: 'Aldis Vane sells manifests.' } }],
    };
    // the DM's words, by the ledger's one writer: each names the person too (`goal.long` is not a registered editable path:
    // the rule holds on any path the ledger holds)
    /** @type {Array<[any, string, string]>} */
    const edits = [
      [settlement, 'pressureSentence', 'Aldis Vane keeps the keys, and the town knows it.'],
      [settlement, 'prominentRelationship.phrasing', 'Aldis Vane against Mira Solt'],
      [settlement.npcs[0], 'goal.short', 'Aldis Vane wants the bench'],
      [settlement.npcs[0], 'goal.long', 'Aldis Vane wants it all'],
      [settlement.npcs[0], 'secret.what', 'Aldis Vane forged the manifests.'],
    ];
    for (const [owner, path, words] of edits) applyUserEdit(owner, path, words);
    applyNpcRenameToSettlement(settlement, 'Aldis Vane', NEW_NAME);
    expect(settlement.npcs[0].name).toBe(NEW_NAME);
    for (const [owner, path, words] of edits) {
      const record = owner._userEdits[path];
      const field = path.split('.').reduce((o, k) => o?.[k], owner);
      expect(field, `${path}: the field is the DM's words, as typed`).toBe(words);
      expect(record.value, `${path}: the ledger value is the DM's words, as typed`).toBe(words);
      expect(wholeWordRe('Aldis Vane').test(String(getOriginalValue(owner, path))), `${path}: the engine's original follows`).toBe(false);
      expect(wholeWordRe(NEW_NAME).test(String(record.originalValue)), `${path}: the original says the new name`).toBe(true);
    }
    revertUserEdit(settlement, 'pressureSentence');
    expect(settlement.pressureSentence, 'a revert prints the engine\'s sentence under the new name').toBe(`${NEW_NAME} holds the granary keys.`);
  });

  test('a character record never GAINS a field it did not carry', () => {
    const settlement = { npcs: [{ id: 'npc.1', name: 'Aldis Vane' }] };
    applyNpcRenameToSettlement(settlement, 'Aldis Vane', NEW_NAME);
    expect(Object.keys(settlement.npcs[0]).sort()).toEqual(['id', 'name']);
  });

  test('a neighbour contact naming a DIFFERENT person is left alone', () => {
    // `npcName` is this save's own person and `partnerName` is the neighbour's;
    // renaming ours must not rewrite a link that merely mentions the name in the
    // partner slot (that is a stranger who happens to share it).
    const settlement = {
      npcs: [{ id: 'npc.1', name: 'Aldis Vane' }],
      interSettlementRelationships: [
        { partnerSettlement: 'Elsewhere', npcName: 'Bex Harrow', partnerName: 'Aldis Vane' },
      ],
    };
    applyNpcRenameToSettlement(settlement, 'Aldis Vane', NEW_NAME);
    const link = settlement.interSettlementRelationships[0];
    expect(link.npcName).toBe('Bex Harrow');
    expect(link.partnerName).toBe('Aldis Vane');
  });

  test('a no-op rename reports no change and touches nothing', () => {
    const settlement = reloaded(base);
    const before = JSON.stringify(settlement);
    expect(applyNpcRenameToSettlement(settlement, leadName, leadName).changed).toBe(false);
    expect(applyNpcRenameToSettlement(settlement, leadName, '').changed).toBe(false);
    expect(JSON.stringify(settlement)).toBe(before);
  });
});

describe('NPC rename — the immutable form used by the library lane', () => {
  test('npcRenameChanges returns only touched buckets and never mutates its input', () => {
    const settlement = reloaded(base);
    const before = JSON.stringify(settlement);
    const { changed, changes } = npcRenameChanges(settlement, leadName, NEW_NAME);
    expect(changed).toBe(true);
    expect(JSON.stringify(settlement)).toBe(before);
    expect(changes.npcs.some(npc => npc.name === NEW_NAME)).toBe(true);
    // Buckets the settlement does not declare are not invented.
    const invented = Object.keys(changes).filter(k => settlement[k] === undefined);
    expect(invented).toEqual([]);
  });

  test('the immutable form carries the same surfaces as the in-place form', () => {
    const inPlace = reloaded(base);
    const direct = applyNpcRenameToSettlement(inPlace, leadName, NEW_NAME);
    const viaChanges = npcRenameChanges(reloaded(base), leadName, NEW_NAME);
    expect([...viaChanges.touched].sort()).toEqual([...direct.touched].sort());
  });
});

describe('NPC rename — the neighbour cascade', () => {
  const HOST = 'Bramblewatch';

  test("a partner's contact with the renamed person is rewritten", () => {
    const partner = {
      interSettlementRelationships: [
        { partnerSettlement: HOST, npcName: 'Odo Wick', partnerName: 'Aldis Vane' },
      ],
    };
    const { settlement, changed } = applyNpcRenameToPartner(partner, HOST, 'Aldis Vane', NEW_NAME);
    expect(changed).toBe(true);
    expect(settlement.interSettlementRelationships[0].partnerName).toBe(NEW_NAME);
    // The partner's OWN person is untouched.
    expect(settlement.interSettlementRelationships[0].npcName).toBe('Odo Wick');
  });

  test('a link pointing at a DIFFERENT settlement is left alone even on a name collision', () => {
    const partner = {
      interSettlementRelationships: [
        { partnerSettlement: 'Somewhere Else', partnerName: 'Aldis Vane' },
      ],
    };
    const { settlement, changed } = applyNpcRenameToPartner(partner, HOST, 'Aldis Vane', NEW_NAME);
    expect(changed).toBe(false);
    expect(settlement.interSettlementRelationships[0].partnerName).toBe('Aldis Vane');
  });

  test('a partner holding its own same-named person keeps it', () => {
    const partner = {
      npcs: [{ id: 'npc.9', name: 'Aldis Vane' }],
      interSettlementRelationships: [
        { partnerSettlement: HOST, npcName: 'Aldis Vane', partnerName: 'Odo Wick' },
      ],
    };
    const { changed } = applyNpcRenameToPartner(partner, HOST, 'Aldis Vane', NEW_NAME);
    expect(changed).toBe(false);
    expect(partner.npcs[0].name).toBe('Aldis Vane');
  });
});
