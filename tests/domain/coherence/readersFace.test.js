/** readersFace.test.js: the reader's face, on the page's side: a birth, a copy composed today, one composed before, and the search inside it (2026-12-26). Migration 272 is its twin. */
import { beforeAll, describe, expect, test } from 'vitest';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { economyDeskRead } from '../../../src/components/new/economyDeskRead.js';
import { economicsDeskArgs } from '../../../src/components/new/deskHostArgs.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { playersRecordAtRest } from '../../../src/domain/display/playersRecordAtRest.js';
import { enumerateDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';
import { saysAgain } from '../../../src/domain/editKit/saysAgain.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button } from '../../helpers/round2Trade.js';

const SITES = ['economy:economics', 'economy:services', 'economy:resources', 'economy:daily_life'];
/** @type {Array<{ s: any, line: string }>} */ let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = ['village', 'town', 'city', 'metropolis'].map((size) => {
    const s = /** @type {any} */ (generateSettlementPipeline(birthConfig({ ...button(size, null), priorityCriminal: 85, _randomizePriorities: false }), null, { seed: `readers-face-${size}`, customContent: {} }));
    const drawn = /** @type {any} */ (economyDeskRead(s, { publicDossier: false, playerView: false, tier: s.tier, ...economicsDeskArgs(s) }));
    return { s, line: drawn.shadowEconomy?.sentence ?? '' };
  }).filter((t) => t.line);
}, 120_000);

describe('the reader\'s face', () => {
  test('the ground', () => { expect(TOWNS.length).toBeGreaterThan(1); });
  test('a copy composed today, and its search', () => {
    for (const { s, line } of TOWNS) {
      const copy = playersRecordAtRest({ ...s, publicProse: composePublicProse(s) });
      expect(JSON.stringify(copy)).not.toContain(line);
      expect(JSON.stringify(enumerateDossierObjects(copy, { playerView: true, publicDossier: true }).objects.map((o) => o.text))).not.toContain(line);
    }
  });
  test('a copy composed before', () => {
    for (const { s, line } of TOWNS) {
      const prose = /** @type {any} */ (composePublicProse(s));
      const blocks = { ...prose.blocks, ...Object.fromEntries(SITES.map((site) => [site, { ...prose.blocks[site], shadowEconomy: { glance: '', sentence: line, detail: [] } }])) };
      expect(JSON.stringify(playersRecordAtRest({ ...s, publicProse: { ...prose, blocks } }))).not.toContain(line);
    }
  });
});

describe('the reader\'s face: the pressing line', () => {
  /** @param {any} s @returns {Set<unknown>}  */
  const heldOf = (s) => new Set(s.npcs.filter((/** @type {any} */ n) => n.institution?.veiled === true).map((/** @type {any} */ n) => n.id));
  const heldTies = (/** @type {any} */ s) => { const held = heldOf(s); return (s.relationships ?? []).filter((/** @type {any} */ t) => held.has(t.from) || held.has(t.to)); };
  /** @type {any[]} */ let births = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    births = Array.from({ length: 48 }, (_, i) => generateSettlementPipeline(birthConfig(button(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][i % 6], null)), null, { seed: `pr${i}`, customContent: {} }));
  }, 180_000);
  test('a birth', () => {
    const withTies = births.filter((s) => heldTies(s).length);
    expect(withTies.length).toBeGreaterThan(10);
    expect(births.some((s) => (s.relationships ?? []).some((/** @type {any} */ t) => saysAgain(s.pressureSentence, t.tension))), 'some birth tells it of a tie').toBe(true);
    for (const s of withTies) for (const t of heldTies(s)) expect([saysAgain(s.pressureSentence, t.tension), saysAgain(s.pressureSentence, t.description)], s._seed).toEqual([false, false]);
  });
  test('a settlement saved before', () => {
    for (const s of births.filter((b) => heldTies(b).length).slice(0, 6)) {
      const [tie] = heldTies(s);
      for (const pressureSentence of [tie.tension, `First of all. ${tie.description}`]) expect(Object.hasOwn(playersRecordAtRest({ ...s, pressureSentence }), 'pressureSentence'), s._seed).toBe(false);
      expect(playersRecordAtRest({ ...s, pressureSentence: 'A line of its own.' }).pressureSentence).toBe('A line of its own.');
    }
  });
});
