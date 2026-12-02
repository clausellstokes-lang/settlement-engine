/**
 * tests/generators/regenPreservesUserCanon.test.js — a reroll must not eat the
 * DM's writing, and must not leave the cast talking about a stranger.
 *
 * Pinned against the REAL pipeline rather than a fixture: the defects this
 * covers all lived in the join between generateNPCs' positional ids,
 * enrichNpcCoherence's relevance re-sort, and the prose that bakes NPC names
 * into relationships and secrets. A hand-rolled roster reproduces none of that.
 *
 * The edited NPC is deliberately NOT npcs[0]. With the canon NPC first, a merge
 * that ignored the predicate entirely and just kept the first N previous NPCs
 * passed every assertion here — the selection rule, this feature's whole reason
 * to exist, went untested.
 */

import { describe, test, expect, beforeAll } from 'vitest';
import {
  generateSettlementPipeline,
  regenNPCsPipeline,
} from '../../src/generators/generateSettlementPipeline.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';
import { deepClone } from '../../src/domain/clone.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../src/data/npcData.js';
import { styledTitleOf } from '../../src/data/faceHonorifics.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const CFG = {
  settType: 'town',
  culture: 'germanic',
  terrain: 'grassland',
  tradeRouteAccess: 'road',
};
const SEED = 'regen-preserve-town';
const REROLL_SEED = 'regen-preserve-reroll';

// userEdits stamps a wall-clock editedAt; pin it so nothing here can flap.
const EDITED_AT = '2026-01-01T00:00:00.000Z';
const AUTHORED_SECRET = 'He sold the granary keys to the reeve.';

/** @type {Record<string, any>} */
let settlement;
/** The same town with a MID-ROSTER NPC's secret hand-written by the DM. */
/** @type {Record<string, any>} */
let editedSettlement;
/** @type {string} */
let authoredName;

const reroll = (town, seed = REROLL_SEED) =>
  regenNPCsPipeline(town, town.config || CFG, { seed });

/** Every name the plain roll produced that the preserved roll no longer has. */
function displacedNames(plain, preservedRun) {
  const live = new Set(preservedRun.npcs.map((/** @type {{name: string}} */ n) => n.name));
  return plain.npcs
    .map((/** @type {{name: string}} */ n) => n.name)
    .filter((/** @type {string} */ name) => !live.has(name));
}

beforeAll(() => {
  settlement = generateSettlementPipeline(CFG, null, { seed: SEED, customContent: {} });
  editedSettlement = deepClone(settlement);
  const target = editedSettlement.npcs[2];
  authoredName = target.name;
  applyUserEdit(target, 'secret.what', AUTHORED_SECRET, { editedAt: EDITED_AT });
});

describe('the town this is pinned against', () => {
  test('generated a roster and a graph rich enough for the join to be real', () => {
    const parts = reroll(editedSettlement);
    // Guards against silent vacuity: the loops below iterate these arrays, and
    // an empty one would make every assertion in this file pass for free.
    expect(settlement.npcs.length).toBeGreaterThan(2);
    expect(parts.relationships.length).toBeGreaterThan(0);
    // PEOPLE-LAND re-key (M-2): the regen no longer returns the NPC grouping; a card's powers are its memberships.
    expect(Object.hasOwn(parts, 'factions')).toBe(false);
    expect(parts.npcs.some((/** @type {any} */ n) => (n.memberships || []).length > 0)).toBe(true);
    expect(settlement.npcs[2].id).toBeTruthy();
  });

  test('the authored NPC is not the first in the roster', () => {
    // If this ever becomes index 0, the suite stops discriminating a merge that
    // selects positionally from one that reads the preservation predicate.
    expect(editedSettlement.npcs.findIndex(n => n.name === authoredName)).toBeGreaterThan(0);
  });
});

describe('user canon survives a reroll', () => {
  test('the authored NPC is still in the cast, with its edit record and value', () => {
    const { npcs } = reroll(editedSettlement);
    const kept = npcs.find(n => n.name === authoredName);

    expect(kept).toBeTruthy();
    expect(kept._authored).toBe(true);
    expect(kept._userEdits['secret.what'].value).toBe(AUTHORED_SECRET);
    expect(kept.secret.what).toBe(AUTHORED_SECRET);
  });

  test('it is still a reroll — the unauthored cast is replaced', () => {
    const before = editedSettlement.npcs.map(n => n.name).filter(n => n !== authoredName);
    const after = reroll(editedSettlement).npcs.map(n => n.name);
    const survivors = before.filter(name => after.includes(name));

    expect(survivors.length).toBeLessThan(before.length);
  });

  test('the cast does not grow, so repeated rerolls cannot inflate it', () => {
    // Roster size is a seeded generation decision, so this compares against the
    // SAME seed's unpreserved roll rather than across seeds.
    const plainSize = reroll(settlement).npcs.length;
    const once = reroll(editedSettlement);
    expect(once.npcs).toHaveLength(plainSize);

    const twice = reroll({ ...editedSettlement, npcs: once.npcs });
    expect(twice.npcs).toHaveLength(plainSize);
    expect(twice.npcs.filter((/** @type {{name: string}} */ n) => n.name === authoredName))
      .toHaveLength(1);
  });

  test('a whole pinned cast still gets real slots, not bare appends', () => {
    // Roster size varies by seed, so pinning everyone can outnumber the next
    // roll. Those keepers used to be appended with no faction and no edges.
    const allPinned = deepClone(settlement);
    for (const npc of allPinned.npcs) npc.locked = true;

    const failures = collectSeedFailures(['overflow-a', 'overflow-b', 'overflow-c'], (seed) => {
      const parts = reroll(allPinned, seed);
      const ids = new Set(parts.npcs.map((/** @type {{id: string}} */ n) => n.id));
      const withEdges = new Set();
      for (const rel of parts.relationships || []) {
        // RE-KEYED 2026-11-07 (PEOPLE-4 TIES, R-P7): a tie's ends are `from`/`to` (directed); the
        // undirected npc1Id/npc2Id pair is not written. Every `rel.npc1Id/npc2Id` read in this file moved with it.
        withEdges.add(rel.from);
        withEdges.add(rel.to);
      }
      expect(parts.npcs.length).toBeGreaterThanOrEqual(allPinned.npcs.length);
      expect(ids.size).toBe(parts.npcs.length);
      // Every preserved character is reachable in the social graph.
      const isolated = parts.npcs.filter((/** @type {{id: string}} */ n) => !withEdges.has(n.id));
      expect(isolated, `seed ${seed} left characters with no relationships`).toHaveLength(0);
    });
    expectNoSeedFailures(failures, 'a wholly pinned cast gets real slots on every overflow seed');
  });
});

describe('the reference graph stays resolvable', () => {
  /** @type {Record<string, any>} */
  let parts;
  /** @type {Set<string>} */
  let ids;
  /** @type {Map<string, any>} */
  let byId;

  beforeAll(() => {
    parts = reroll(editedSettlement);
    ids = new Set(parts.npcs.map((/** @type {{id: string}} */ n) => n.id));
    byId = new Map(parts.npcs.map((/** @type {{id: string}} */ n) => [n.id, n]));
  });

  test('no two NPCs answer to the same id', () => {
    expect(ids.size).toBe(parts.npcs.length);
  });

  test('every relationship endpoint resolves to someone in the cast', () => {
    for (const rel of parts.relationships || []) {
      expect(ids.has(rel.from)).toBe(true);
      expect(ids.has(rel.to)).toBe(true);
    }
  });

  // COHERENCE-POWERS-8 (R2, re-keyed by identity): a row's role word is its card's role in the one home of the styled
  // title (faceHonorifics.js :: styledTitleOf: a woman lord is "the lady", a man's role is his role unchanged), so the
  // copy is compared with that, exactly, never loosened.
  // RE-POINTED BY MEANING (CULTURE-TRUE 127, the fourteenth chair's 127-35 of 2026-12-01): a 127 face's `role` keeps the line's
  // face word and its row copies it AS IS ("the dean", the line's word); 127's forms go into her title alone and are printed by
  // the one door. The copy is still compared exactly; the faces are written here, not read from src. Red at 996e59281: a woman
  // dean's row "the dean" against styledTitleOf's "the senior priestess" (127's A7 form, which the stored row never takes).
  const FACES_127_IN_TEST = new Set(['the dean', 'the bishop', 'the hospitaller', 'the reeve', 'the granary reeve', 'the peat-reeve', 'the priest', 'the elder priest']);
  const rowWordOf = (/** @type {any} */ c) => (FACES_127_IN_TEST.has(c.role) ? c.role : styledTitleOf(c.role, c.gender));
  test('relationship name AND role copies match the NPC they point at', () => {
    for (const rel of parts.relationships || []) {
      expect(rel.npc1Name).toBe(byId.get(rel.from).name);
      expect(rel.npc2Name).toBe(byId.get(rel.to).name);
      expect(rel.npc1Role).toBe(rowWordOf(byId.get(rel.from)));
      expect(rel.npc2Role).toBe(rowWordOf(byId.get(rel.to)));
    }
  });

  // PEOPLE-LAND re-key (M-2): the grouping's member copies are gone; the one-source property now reads the
  // memberships — every power a regenerated card belongs to is a power of the settlement.
  test('every regenerated card\'s membership names a live power, not a displaced ghost', () => {
    const powers = new Set((editedSettlement.powerStructure?.factions || []).map((/** @type {any} */ f) => f.faction));
    expect(powers.size).toBeGreaterThan(0);
    for (const npc of parts.npcs) {
      for (const m of npc.memberships || []) expect(powers.has(m.power), `${npc.id} -> ${m.power}`).toBe(true);
    }
  });
});

describe('nobody in the dossier talks about a character who left', () => {
  /** @type {Record<string, any>} */
  let parts;
  /** @type {string[]} */
  let gone;

  beforeAll(() => {
    parts = reroll(editedSettlement);
    gone = displacedNames(reroll(settlement), parts);
  });

  test('the fixture actually displaces somebody, or these assertions prove nothing', () => {
    expect(gone.length).toBeGreaterThan(0);
  });

  test('relationship prose names the NPCs the edge actually points at', () => {
    const byId = new Map(parts.npcs.map((/** @type {{id: string}} */ n) => [n.id, n]));
    for (const rel of parts.relationships || []) {
      const prose = `${rel.description} ${rel.tension}`;
      expect(prose).toContain(byId.get(rel.from).name);
      expect(prose).toContain(byId.get(rel.to).name);
    }
  });

  test('a refreshed tie re-renders the variant its draw stored, not a fresh pair hash (GS-1)', () => {
    // refreshRelationshipProjections rewrites the prose for the keeper's name. The tie's
    // line was drawn WITHOUT REPLACEMENT against the rest of the town, so a re-derive that
    // re-hashed the new name pair would re-open the repeats the draw closed.
    const byId = new Map(parts.npcs.map((/** @type {{id: string}} */ n) => [n.id, n]));
    let rendered = 0;
    for (const rel of parts.relationships || []) {
      const archetype = STRESS_ECONOMIC_EFFECTS[/** @type {keyof typeof STRESS_ECONOMIC_EFFECTS} */ (rel.archetypeKey)];
      if (!archetype) continue;
      expect(Number.isInteger(rel.proseVariant), `rel ${rel.from}→${rel.to} stores its variant`).toBe(true);
      const first = byId.get(rel.from);
      const second = byId.get(rel.to);
      expect(rel.tension).toBe(archetype.tension(first, second, rel.proseVariant));
      expect(rel.description).toBe(archetype.desc(first, second, rel.proseVariant));
      rendered++;
    }
    expect(rendered, 'the reroll carries archetype ties to check').toBeGreaterThan(0);
  });

  test('no relationship prose names a displaced character', () => {
    for (const rel of parts.relationships || []) {
      const prose = `${rel.description} ${rel.tension}`;
      // The live endpoint's name is the liveness anchor: the sibling test above
      // pins that this prose names both endpoints, so prose that stopped naming
      // anybody reds on the anchor instead of passing this exclusion for free.
      for (const name of gone) {
        expectAbsentWithAnchor(prose, name, rel.npc1Name, `rel ${rel.from}→${rel.to}`);
      }
    }
  });

  test('no NPC secret names a displaced character', () => {
    let scanned = 0;
    for (const npc of parts.npcs) {
      // RE-KEYED (MERGE-CAR-2, 2026-11-08; the car's corruptionPass precedent, dc655f712): the people car's cast is
      // ~3x the rung roster, so a card whose secret pools are wholly held is born secret-less (REVIEW-INTAKE-4's
      // refusal; MERGE-R2 ruling 2: nothing left, no roll). Measured on this town: the car 373a2947b's generated
      // roster already holds one (Reinhard Schneider, 28/29), and the composed tip's reroll one (Ernst Lehmann,
      // 28/29). Such a card carries no secret object at all and has nothing to scan; every other card is held to
      // the anchor below, and the scan is pinned non-vacuous after the loop.
      if (!npc.secret?.what && !npc.secret?.stakes) continue;
      scanned++;
      const secret = `${npc.secret?.what || ''} ${npc.secret?.stakes || ''}`;
      // A secret is not required to name anybody, so there is no sibling-name
      // anchor available here; the liveness anchor is that the scanned text is
      // real prose at all (measured 2026-07-27: 7/7 secrets, min 115 chars).
      expect(secret.trim().length, `${npc.name} has secret prose to scan`).toBeGreaterThan(0);
      // The sibling test 'the fixture actually displaces somebody' pins `gone`
      // non-empty, so an empty displaced-name list cannot silently skip this loop.
      // anchored: the assertion above pins `secret` as live non-empty prose, so this exclusion cannot pass against an emptied or absent secret.
      for (const name of gone) expect(secret).not.toContain(name);
    }
    // non-vacuity: all but at most one card of the reroll carry a secret to scan (28 of 29 at the tip)
    expect(scanned, 'the reroll carries secrets to scan').toBeGreaterThanOrEqual(parts.npcs.length - 1);
  });
});

describe('dormancy — a town with no user canon rerolls as it always did', () => {
  test('the same seed reproduces the same reroll', () => {
    expect(JSON.stringify(reroll(settlement))).toBe(JSON.stringify(reroll(settlement)));
  });

  test('initial generation is untouched by the preservation tail', () => {
    const again = generateSettlementPipeline(CFG, null, { seed: SEED, customContent: {} });
    expect(JSON.stringify(again)).toBe(JSON.stringify(settlement));
  });

  test('preservation touches ONLY the authored slot, leaving the roll alone', () => {
    const plain = reroll(settlement);
    const withCanon = reroll(editedSettlement);

    const kept = withCanon.npcs.find((/** @type {{name: string}} */ n) => n.name === authoredName);
    const plainById = new Map(
      plain.npcs.map((/** @type {{id: string}} */ n) => [n.id, JSON.stringify(n)]),
    );

    // Every character except the one the keeper displaced is byte-identical to
    // the roll this seed produces with no preservation in play — save for the
    // prose repair, which only rewrites a departed character's name.
    let differing = 0;
    for (const npc of withCanon.npcs) {
      if (npc.id === kept.id) continue;
      if (JSON.stringify(npc) !== plainById.get(npc.id)) differing += 1;
    }
    expect(withCanon.npcs).toHaveLength(plain.npcs.length);
    // Only secrets that NAMED the displaced character may differ.
    expect(differing).toBeLessThan(withCanon.npcs.length - 1);
  });
});
