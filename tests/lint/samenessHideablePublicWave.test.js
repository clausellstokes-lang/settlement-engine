/** @vitest-environment jsdom */
/**
 * samenessHideablePublicWave.test.js — THE PROOF BESIDE samenessHideable's RULE 1 (SURVEY S-D-Y2-b; the chair's ruling of
 * 03:58 UTC, 2026-11-29: "(a), ON ONE PROOF FIRST ... with the proof pinned as a test beside the walker (so the rule cannot
 * drift from the fact)").
 *
 * RULE 1 counts a line that NEEDS a crime fact as a hideable-house red, because a veil could hide what the line reads. The crime
 * wave is not such a fact: a tension card is never hidden whole (X-21b, `galleryVeil.js`'s head; S-D-Y1-d), its identity
 * fields stay, and the wave is read from one of them (`lawBand.js :: crimeWaveStands`, `currentTensions[].type`). Executed on all
 * 1,800 births before the rule moved: 241 wave towns, 921 hideable houses, 1,403 asks, 0 changed. THIS FILE HOLDS IT on the
 * fixture's wave towns: each hideable house hidden through the veil alone, and all together, never changes the door's answer to
 * the atom `crime wave` on the reader's record. If it ever does, the wave IS hideable there, and RULE 1 must count it again.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { galleryPayloadFor, applyVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds, FACT_DIMENSIONS, parseAtom } from '../../src/domain/facts/factVocabulary.js';
import { crimeWaveStands } from '../../src/domain/facts/lawBand.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The walker's public crime homes, read from its source (importing a test file would run its tests here). */
const PUBLIC_CRIME_HOMES = JSON.parse(String(/export const PUBLIC_CRIME_HOMES = Object\.freeze\((\[[^\]]*\])\);/.exec(readFileSync(join(__dirname, 'samenessHideable.walker.test.js'), 'utf8'))?.[1] ?? '[]').replace(/'/g, '"'));

const ask = (page) => atomHolds('crime wave', factsOf(page));

describe('the crime wave is a public crime fact: no hide of a house moves it', () => {
  /** @type {Array<{ seed: string, shown: any, ids: string[] }>} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    // every town of the fixture since 2026-12-23, not those of the plan V alone: the tuning deals the crises again, and V holds three
    for (const row of TOWNS) {
      const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const s = withPublicProse(b, composePublicProse(b));
      if (!crimeWaveStands(s)) continue;
      const shown = galleryPayloadFor(s);
      towns.push({ seed: row.seed, shown, ids: (shown.institutions || []).filter((i) => isHideableHouse(i)).map((i) => CARD_KINDS.institution.idOf(i)).filter(Boolean) });
    }
  }, 600000);

  it('the public home is the wave\'s, and the veil keeps the field it is read from', () => {
    expect([...PUBLIC_CRIME_HOMES]).toEqual([FACT_DIMENSIONS[parseAtom('crime wave').dimension].home]);
    expect(CARD_KINDS.tension.floor).toContain('type');
  });

  it('every hideable house hidden alone, and all together: the answer to `crime wave` never moves', () => {
    expect(towns.length, 'NOT VACUOUS: the fixture holds wave towns').toBeGreaterThanOrEqual(5);
    expect(towns.reduce((n, t) => n + t.ids.length, 0), 'NOT VACUOUS: they hold hideable houses').toBeGreaterThan(0);
    const moved = [];
    for (const { seed, shown, ids } of towns) {
      const base = ask(shown);
      if (base !== true) moved.push(`${seed}: the shown page holds no wave`);
      for (const id of ids) {
        const page = applyVeil(shown, new Set([`card:institution:${id}`]));
        if ((page.institutions || []).length !== (shown.institutions || []).length - 1) moved.push(`${seed}: ${id} was not hidden`);
        if (ask(page) !== base) moved.push(`${seed}: hiding ${id} moves the wave`);
      }
      if (ids.length && ask(applyVeil(shown, new Set(ids.map((id) => `card:institution:${id}`)))) !== base) moved.push(`${seed}: hiding every house moves the wave`);
    }
    expect(moved).toEqual([]);
  }, 240000);
});
