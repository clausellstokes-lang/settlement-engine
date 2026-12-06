/**
 * tests/security/figurelessRosterReadsEmpty.test.js — A ROSTER WHOSE POWERS CARRY NO FIGURE PRINTS WHAT AN EMPTY ROSTER PRINTS
 * (the sixteenth chair's ruling NAME IT, PIN IT, 2026-12-06; FIGURES F1: a row with no figure prints neither the row nor a
 * share). Three parts:
 *   (a) a minimal hand-built town: its players' page, stamped and unstamped, is byte for byte the page of the same town with
 *       an empty roster;
 *   (b) a born town with every power's figure removed: the UNSTAMPED page is byte for byte the empty-roster page;
 *   (c) the same town STAMPED: the only part of the page that differs from the empty-roster page is the stamp's traditions
 *       block. NAMED LIMIT, for the owner's open item on the old save shape: on a save whose roster carries no figures, the
 *       stamped page still names its powers as keepers of traditions while its roster prints none. The limit is pinned by
 *       name so it cannot widen silently.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';

/** The players' page at rest, stamped or not. */
const pageOf = (s, stamped) => atRestDossier({
  id: 'roster', public_slug: 'roster', name: s.name, tier: s.tier, gallery_share_dm: false,
  data: stamped ? withPublicProse(structuredClone(s), composePublicProse(s)) : s,
}).settlement;
/** The same town with every power's figure removed, and with no power at all. */
function twins(s) {
  const figureless = structuredClone(s);
  for (const f of figureless.powerStructure.factions) delete f.power;
  const empty = structuredClone(s);
  empty.powerStructure.factions = [];
  return { figureless, empty };
}
/** The parts of two pages that differ: each top-level key, and each block of the stamp by name. */
function differingParts(a, b) {
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 'publicProse' && a[k]?.blocks && b[k]?.blocks) {
      const ab = a[k].blocks; const bb = b[k].blocks;
      for (const site of new Set([...Object.keys(ab), ...Object.keys(bb)])) if (JSON.stringify(ab[site]) !== JSON.stringify(bb[site])) out.push(`publicProse.blocks.${site}`);
      const { blocks: _a, ...ra } = a[k]; const { blocks: _b, ...rb } = b[k];
      if (JSON.stringify(ra) !== JSON.stringify(rb)) out.push('publicProse');
    } else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) out.push(k);
  }
  return out.sort();
}

let BORN;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BORN = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'figures-town-0', customContent: {} });
}, 600000);

describe('a roster with no figure prints what an empty roster prints', () => {
  test('(a) a minimal hand-built town: byte for byte the empty roster, stamped and unstamped', () => {
    const town = { name: 'Composed', tier: 'town', powerStructure: { factions: [
      { faction: 'Ring', category: 'criminal', description: 'The Ring skims the quay.' }, { faction: 'Guard', category: 'military' },
    ] } };
    const { figureless, empty } = twins(town);
    for (const stamped of [false, true]) {
      // anchored: the hand-built roster above holds two powers, and the empty twin none
      expect(JSON.stringify(pageOf(figureless, stamped)), stamped ? 'stamped' : 'unstamped').toBe(JSON.stringify(pageOf(empty, stamped)));
    }
  });

  test('(b) a born town with every figure removed: the unstamped page is byte for byte the empty roster\'s', () => {
    const { figureless, empty } = twins(BORN);
    expect(BORN.powerStructure.factions.length).toBeGreaterThan(1);
    expect(JSON.stringify(pageOf(figureless, false))).toBe(JSON.stringify(pageOf(empty, false)));
  });

  test('(c) the same town stamped: only the stamp\'s traditions block differs (the named limit)', () => {
    const { figureless, empty } = twins(BORN);
    const page = pageOf(figureless, true);
    expect(page.powerStructure.factions).toEqual([]);
    expect(differingParts(page, pageOf(empty, true))).toEqual(['publicProse.blocks.traditions']);
  });
});
