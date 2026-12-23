/** @vitest-environment node */
/**
 * tests/components/publicProseLift.test.js: THE STAMP'S SITE OF LIFTED RUMOURS (LIFT 1; N-145).
 *
 * The save composes `town:rumors` from the maker's record and the share's stored overrides: the rumours the share lifts
 * that the one judge admits, each its telling and where it is heard as the maker's page tells it, in the town's order.
 * A share that lifts nothing, a share not marked and a rumour the judge refuses stamp nothing; a reader's compose stamps
 * nothing.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorLiftable } from '../../src/domain/rumors/rumorWords.js';

/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): every rumour of rr-germanic-town-5 may be lifted now; of 0..15 town-0 is the lowest with some that may and some that may not
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-0', customContent: {} });
}, 120_000);

const lift = (/** @type {string[]} */ ids) => writeShareVeil({}, ids.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));

describe('the stamp\'s site of lifted rumours', () => {
  it('stamps the lifted rumours the judge admits, each its telling and where it is heard, in the town\'s order', () => {
    const all = townRumorsOf(town);
    const yes = all.filter((r) => rumorLiftable(town, r.id));
    const no = all.filter((r) => !rumorLiftable(town, r.id));
    expect(yes.length).toBeGreaterThan(1);
    expect(no.length).toBeGreaterThan(0);
    const told = new Map(townRumorWordsOf(town).map((w) => [w.id, w]));
    const stamp = composePublicProse(town, { memberOverrides: lift([...yes.map((r) => r.id), no[0].id]) });
    expect(stamp?.blocks['town:rumors']).toEqual(yes.map((r) => ({ telling: told.get(r.id)?.telling, heard: told.get(r.id)?.heard })));
  });
  it('a lifted rumour that names a power the maker keeps hidden is not stamped, and the power\'s name is not in the site', () => {
    const r = townRumorsOf(town).find((x) => rumorLiftable(town, x.id) && x.power);
    expect(r, 'the town holds a liftable rumour that names a power').toBeTruthy();
    const kept = JSON.parse(JSON.stringify(town));
    const row = (kept.powerStructure?.factions || []).find((/** @type {any} */ f) => f.faction === r?.power);
    expect(row, 'the power is on the record').toBeTruthy();
    row.hidden = true;
    expect(rumorLiftable(kept, String(r?.id)), 'the judge alone still admits it').toBe(true);
    const site = composePublicProse(kept, { memberOverrides: lift([String(r?.id)]) })?.blocks['town:rumors'];
    expect(site ?? null).toBe(null);
    expect(JSON.stringify(site ?? null).includes(String(r?.power))).toBe(false);
  });
  it('a share that lifts nothing, one not marked, a refused rumour alone and a reader\'s compose stamp no site', () => {
    const all = townRumorsOf(town);
    const no = all.filter((r) => !rumorLiftable(town, r.id));
    for (const memberOverrides of [writeShareVeil({}, []), {}, null, { [`x`]: { revealDm: true } }, lift([no[0].id])]) {
      expect(composePublicProse(town, { memberOverrides })?.blocks['town:rumors'], JSON.stringify(memberOverrides)).toBeUndefined();
    }
    expect(composePublicProse(town)?.blocks['town:rumors']).toBeUndefined();
    expect(composePublicProse(town, { publicDossier: true, memberOverrides: lift(all.map((r) => r.id)) })?.blocks['town:rumors']).toBeUndefined();
  });
});
