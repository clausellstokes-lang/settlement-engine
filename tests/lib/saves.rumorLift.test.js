/** @vitest-environment jsdom */
/**
 * tests/lib/saves.rumorLift.test.js: THE SAVE READS THE ROW'S STORED OVERRIDES BEFORE IT STAMPS (LIFT 1; N-145).
 *
 * The stamp is composed from the record the save writes and the share's overrides the row already holds, so a rumour the
 * share lifts is stamped at the save. A row whose overrides cannot be read, or lift nothing, stamps none.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { rumorLiftable } from '../../src/domain/rumors/rumorWords.js';

const H = vi.hoisted(() => ({ /** @type {any} */ overrides: null, /** @type {any} */ updated: null, fail: false, /** @type {string[]} */ reads: [] }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    /** @type {any} */ const b = {
      select(/** @type {string} */ c) { if (c !== 'id') H.reads.push(c); return b; },
      eq() { return b; },
      limit() { return Promise.resolve(H.fail ? { data: null, error: { message: 'no' } } : { data: [{ gallery_member_overrides: H.overrides }], error: null }); },
      update(/** @type {any} */ u) { H.updated = u; return b; },
      then(/** @type {any} */ res, /** @type {any} */ rej) { return Promise.resolve({ data: [{ id: 'row-1' }], error: null }).then(res, rej); },
    };
    return b;
  };
  return { isConfigured: true, supabase: { from: () => builder(), auth: { getUser: async () => ({ data: { user: { id: 'u-1' } } }) } } };
});

/** @type {any} */ let town;
/** @type {string[]} */ let liftable = [];
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
  liftable = townRumorsOf(town).filter((r) => rumorLiftable(town, r.id)).map((r) => r.id);
}, 120_000);
beforeEach(() => { H.overrides = null; H.updated = null; H.fail = false; H.reads = []; });

describe('the save stamps the rumours the row\'s share lifts', () => {
  it('reads the row\'s overrides, and the stamp carries the lifted rumours', async () => {
    const { saves } = await import('../../src/lib/saves.js');
    H.overrides = writeShareVeil({}, liftable.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));
    await saves.update('row-1', { settlement: town });
    // RE-AIMED (R5, the chair's ruling: the save reads the row's way as well): was the select 'gallery_member_overrides'
    expect(H.reads).toContain('gallery_member_overrides, is_public, public_slug, unlisted_slug');
    expect(H.updated?.data?.publicProse?.blocks?.['town:rumors']?.length).toBe(liftable.length);
  }, 120_000);
  it('overrides handed to the save are read in place of the row\'s (L1c: the next ones, before the row is written)', async () => {
    const { saves } = await import('../../src/lib/saves.js');
    H.overrides = writeShareVeil({}, liftable.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));
    await saves.update('row-1', { settlement: town, memberOverrides: writeShareVeil({}, []) });
    // RE-AIMED (R5, the chair's ruling: the save reads the row's way as well): was no select equal to 'gallery_member_overrides'; now no select naming it (the way alone is read)
    expect(H.reads.some((c) => c.includes('gallery_member_overrides'))).toBe(false);
    expect(H.updated?.data?.publicProse?.blocks?.['town:rumors']).toBeUndefined();
    expect(Object.keys(H.updated || {})).toContain('data');
    expect(Object.keys(H.updated || {})).not.toContain('memberOverrides'); // anchored: the same written row is found to hold its data on the line above
  }, 120_000);
  // READER 2 on R5, the chair's ruling (fail closed): an unread way reads as a private link, so handed overrides lift nothing
  it('a save handed overrides that lift every liftable rumour, its row\'s way unread: no rumour in the stamp', async () => {
    const { saves } = await import('../../src/lib/saves.js');
    H.fail = true;
    expect(liftable.length).toBeGreaterThan(0);
    await saves.update('row-1', { settlement: town, memberOverrides: writeShareVeil({}, liftable.map((id) => ({ address: `card:rumor:${id}`, hidden: false }))) });
    expect(H.updated?.data?.publicProse?.blocks).toBeTruthy();
    expect(H.updated?.data?.publicProse?.blocks?.['town:rumors']).toBeUndefined();
  }, 120_000);
  it('a row whose overrides cannot be read, or lift nothing, stamps none', async () => {
    const { saves } = await import('../../src/lib/saves.js');
    H.fail = true;
    await saves.update('row-1', { settlement: town });
    expect(H.updated?.data?.publicProse?.blocks).toBeTruthy();
    expect(H.updated?.data?.publicProse?.blocks?.['town:rumors']).toBeUndefined();
    H.fail = false;
    H.overrides = writeShareVeil({}, []);
    await saves.update('row-1', { settlement: town });
    expect(H.updated?.data?.publicProse?.blocks?.['town:rumors']).toBeUndefined();
  }, 120_000);
});
