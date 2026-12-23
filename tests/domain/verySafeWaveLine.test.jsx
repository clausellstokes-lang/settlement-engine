/** @vitest-environment jsdom */
/**
 * verySafeWaveLine.test.jsx — SURVEY S-D-Y2-b (the chair's ruling of 23:15 UTC, amended at 00:03 UTC, 2026-11-29; READER
 * SURVEY-1B by the stamps of every Very Safe town, and its simulation on all 1,800). Y2 declared DS-DEF-3 Very Safe #5
 * `no crime wave`, not #1, #2 or #3 of the same pool, and all five V Very Safe towns with a crime wave printed one of them
 * beside Y1's "…but crime is rising all the same.": #3 "…enforcement far outweighs the criminals, and there is little to write
 * down." (dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8), #2 "You can walk {settlement} at any hour without trouble, …"
 * (dp-metropolis-89); with #2 and #3 excluded all five fall to #1 ("Nothing much happens to people at {settlement}. …").
 * RULED: #1, #2 and #3 declare `no crime wave` (the wave is public, Y1-d: the same on an owner's and a reader's page), and the
 * pool gains ONE line of the chair's (for the owner's veto), needing `crime wave`, presuming no watch and no streets (vid 8):
 *   "{settlement} is still a safe place by any fair count, but there has been more theft and trouble of late than people here
 *   are used to."
 * S-D-Y2-c (1) (the chair's ruling of 00:36 UTC on SURVEY-FINAL's stamp measure): #4 "There is money at {settlement} and chances
 * to take it, but no gang has formed: the watch is too strong to be worth crossing." claims the absence of organised crime and
 * stood beside it on 8 of its 15 V stamps (V dp-city-147 and dp-metropolis-120 hold a Thieves' guild): it declares
 * `no organised crime`, answered as the lens answers today (the full record, both pages). The reader's stamp's door rule (a
 * line that reads a hideable house) is the share veil lane's, not this file's.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { crimeWaveStands } from '../../src/domain/facts/lawBand.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

afterEach(() => cleanup());

const pool = () => /** @type {any[]} */ (DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-3'].pools['Very Safe']);
const row = (vid) => pool().find((v) => v && v.vid === vid) ?? null;
const filled = (vid, name) => { const r = row(vid); if (!r) throw new Error(`DS-DEF-3 Very Safe holds no vid ${vid}`); return String(r.text).replace('{settlement}', name); };
/** A row as the page prints it: `{settlement}` the town's name, and the kernel's tier noun for "town" ("The city's record …"). */
const printedRe = (vid, name) => { const r = row(vid); if (!r) throw new Error(`DS-DEF-3 Very Safe holds no vid ${vid}`); return new RegExp(String(r.text).split('{settlement}').map((part) => part.split(/\btown\b/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[a-z]+')).join(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); };
/** V's birth: every V row of the fixture carries the one form (its size aside), so a V town the fixture does not list is born by the same. */
const born = (seed) => {
  const r = TOWNS.find((t) => t.plan === 'V' && t.seed === seed) ?? TOWNS.find((t) => t.plan === 'V');
  const b = generateSettlementPipeline(birthConfig({ ...r.config, settType: seed.split('-')[1] }), null, { seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};
const stampText = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? v.map(stampText).join('\n') : v && typeof v === 'object' ? Object.values(v).map(stampText).join('\n') : '');
const ownerDefense = (s) => { const { container, unmount } = render(<DefenseTab settlement={s} narrativeNote={null} publicDossier={false} playerView={false} />); const t = container.textContent || ''; unmount(); return t; };

describe('S-D-Y2-b: the Very Safe pool beside a crime wave', () => {
  // RE-KEYED on 2026-12-23 (RUN 21; 3f08e515fe, the past, and d2c40b09df, safe or dangerous): dp-city-8, -104, -143 and dp-metropolis-8, -89
  // are no longer Very Safe beside a crime wave; these are the lowest three cities and two metropolises of V that are
  const WAVE_TOWNS = ['dp-city-26', 'dp-city-82', 'dp-city-90', 'dp-metropolis-88', 'dp-metropolis-98'];
  /** @type {Record<string, any>} */ const t = {};
  beforeAll(async () => { await loadGenerationLawPayloads(); for (const s of WAVE_TOWNS) t[s] = born(s); }, 600000);

  it('#1, #2 and #3 declare `no crime wave`, as #5 does; vid 8 is the chair\'s line, needing `crime wave`', () => {
    for (const vid of [1, 2, 3, 4, 5]) expect(row(vid)?.marks, `#${vid}`).toContain('no crime wave'); // #4: the chair's word of 01:44 UTC
    expect(row(8)?.text, 'vid 8 is drawn by its vid (`proseDrawnAnchors`: no literal anchor)').toMatch(/^\{settlement\} /);
    expect(row(8)?.marks).toContain('crime wave');
    expect(row(8)?.marks).not.toContain('watch'); // anchored: the line above shows the row's marks hold `crime wave`
  });

  it('the five V wave towns: the owner\'s Defense tab and the reader\'s stamp print the chair\'s line, and none of #1 to #4', () => {
    const failures = collectSeedFailures(WAVE_TOWNS, (seed) => {
      const s = t[seed];
      expect(s.economicState?.safetyProfile?.safetyLabel, `premise: ${seed} is Very Safe`).toBe('Very Safe');
      expect(crimeWaveStands(s), `${seed} holds the wave`).toBe(true);
      const owner = ownerDefense(s);
      const stamp = stampText(s.publicProse?.blocks?.['defense:state']);
      const kept = [1, 2, 3, 4].flatMap((vid) => [printedRe(vid, s.name).test(owner) ? `owner #${vid}` : null, printedRe(vid, s.name).test(stamp) ? `stamp #${vid}` : null]).filter(Boolean);
      expect(kept, `${seed}: a quiet line beside the wave`).toEqual([]);
      expect(owner, `${seed}: the owner's page`).toContain(filled(8, s.name));
      expect(stamp, `${seed}: the reader's stamp`).toContain(filled(8, s.name));
    });
    expectNoSeedFailures(failures, 'the Very Safe line beside the wave');
  }, 240000);

  it('S-D-Y2-c (1): #4 declares `no organised crime`; V dp-city-147 and dp-metropolis-120 (a Thieves\' guild) no longer print it', () => {
    const failures = collectSeedFailures(['dp-city-147', 'dp-metropolis-120'], (seed) => {
      const s = born(seed);
      expect(s.economicState?.safetyProfile?.safetyLabel, `${seed} is Very Safe`).toBe('Very Safe');
      expect(s.institutions.some((i) => /thieves'? guild/i.test(String(i.name))), `${seed} holds a Thieves' guild`).toBe(true);
      expect(printedRe(4, s.name).test(ownerDefense(s)), `${seed}: the owner's page`).toBe(false);
      expect(printedRe(4, s.name).test(stampText(s.publicProse?.blocks?.['defense:state'])), `${seed}: the stamp`).toBe(false);
    });
    expectNoSeedFailures(failures, 'no claim of no gang beside a guild');
    expect(row(4)?.marks).toContain('no organised crime');
  }, 240000);
});
