/** @vitest-environment jsdom */
/**
 * calmBesideWave.test.jsx — SURVEY S-D-Y2-d (the chair's ruling of 04:03 UTC, 2026-11-29, on the survey's reader's narrow read):
 * THE CALM POOL BESIDE A CRIME WAVE. Y2 gave the recent-changes calm line C3 ("It has been a quiet stretch…") `excludes: crime
 * wave`; the pool's other six lines say the same of the place (nothing has changed, life goes on as usual, no news, no upset)
 * and printed beside a live crime wave on C 17 | V 22 wave towns, before Y2 and after. With S-D-Y2-b's vid 8 ("…more theft and
 * trouble of late than people here are used to.") the page then contradicts ITSELF: V dp-city-143 printed "The place has gone
 * about its business without upset for some while now." (C5) beside it, on the owner's page and the shared one. RULED: the calm
 * lines that say the town has been without upset declare `no crime wave`, as the Very Safe four do (the wave is public, Y1-d);
 * and (the chair's ruling of 04:39 UTC, not 39 empty slots) the pool gains ONE line, C8, needing `crime wave`, the chair's words
 * for the owner's veto: "Little has changed of late, except that people lock up more carefully than they used to."
 */
import { describe, it, expect, beforeAll } from 'vitest';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { galleryPayloadFor } from '../../src/domain/display/galleryVeil.js';
import { deriveDailyLife, deriveDailyLifeSlot } from '../../src/domain/dailyLife.js';
import { RECENT_CHANGES } from '../../src/data/dailyLife/recentChanges.js';
import { crimeWaveStands } from '../../src/domain/facts/lawBand.js';

const CALM = new Set(RECENT_CHANGES.calm.filter((r) => r.id !== 'C8').map((r) => r.text));
const C8 = () => RECENT_CHANGES.calm.find((r) => r.id === 'C8')?.text;

describe('S-D-Y2-d: no calm recent change beside a crime wave', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    // RE-AIMED 2026-12-23 (3f08e515fe: the past): was V dp-city-143, which holds no crime wave now; the lowest V dp-city whose recent change is
    // drawn from the calm list beside a wave (every V dp-city is born on one form, read from the stored town's row)
    const row = { ...TOWNS.find((t) => t.plan === 'V' && t.seed === 'dp-city-143'), seed: 'dp-city-18' };
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(b, composePublicProse(b));
  }, 240000);

  it('every calm line but C8 declares `no crime wave`; C8 needs it', () => {
    for (const r of RECENT_CHANGES.calm.filter((x) => x.id !== 'C8')) expect(r.excludes || [], r.id).toContain('crime wave');
    const c8 = RECENT_CHANGES.calm.find((x) => x.id === 'C8');
    expect(c8?.needs, 'C8 stands, needing the wave').toEqual(['crime wave']);
  });

  it('V dp-city-18 (a crime wave): the owner\'s page, a shared page and the PDF\'s chapter print no calm recent change', () => {
    expect(crimeWaveStands(town)).toBe(true);
    const owner = deriveDailyLife(town, { audience: 'owner' }).slots.recent_changes?.text;
    const shared = deriveDailyLife(galleryPayloadFor(town)).slots.recent_changes?.text;
    const pdf = deriveDailyLifeSlot('recent_changes', town)?.text; // `pdf/sections/IdentityDailyLife.jsx :: dailyLifeLinesOf`: no audience
    expect(CALM.has(owner), `the owner's page: ${owner}`).toBe(false);
    expect(CALM.has(shared), `a shared page: ${shared}`).toBe(false);
    expect(CALM.has(pdf), `the PDF: ${pdf}`).toBe(false);
    for (const [where, text] of [['the owner\'s page', owner], ['a shared page', shared], ['the PDF', pdf]]) expect(text, `${where} lands on C8`).toBe(C8());
  });
});
