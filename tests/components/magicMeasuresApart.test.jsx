/** @vitest-environment jsdom */
/**
 * magicMeasuresApart.test.jsx — PAGE-1 MAGIC (F3c): "Reliance on magic: Relied upon" beside "Magical Capability: Weak".
 *
 * Two honest measures (the build's measure, docs/chair/2026-11-20/content/page/build/MAGIC/measure.out.txt): reliance
 * counts what depends on magic (the clergy's "Divine & Magical Healing" among it, a chain the generator gates on magic);
 * capability is the defence's magic part (the magic dial, the magic houses, the land; nothing in a small place with no
 * arcane house). On the chair's 300 they sat two steps or more apart in 26 towns with nothing on the page to say why.
 *
 * THE GUARD, over the born pool as the page renders it (no leaf is imported: the words are read off the DOM):
 *   1. On the Overview, wherever the reliance word and the capability bar's word sit on opposite sides (Relied upon or
 *      Integral beside Weak or Critical; None or Present beside Adequate or Strong: B's pairs two steps or more apart),
 *      the reliance tag carries ONE line saying what each counts; everywhere else it carries none.
 *   2. The line names what the town leans on in the Magic tab's own words (its "· for …" list), and the capability in
 *      the bar's own word, spoken plainly.
 *   3. The Magic tab says nothing of the magic of the world at large (the owner's order of 2026-12-25; before it a headline of one
 *      word stood there under a caption); a settlement without magic prints its one sentence.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { SIZES } from './pageCensusWalk.shared.mjs';

afterEach(cleanup);

/** The chair's 300 (measureA's recipe): SIZES x 0..49, seed `hxd-<size>-<i>`, DEFAULT_CONFIG untouched. */
/** @type {Array<{ seed: string, t: any }>} */ const POOL = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of SIZES) for (let i = 0; i < 50; i++) {
    const seed = `hxd-${size}-${i}`;
    POOL.push({ seed, t: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} }) });
  }
}, 600_000);

const RELIES = ['relied upon', 'integral'];
const STRONG = ['adequate', 'strong'];
const PLAIN = /** @type {Record<string, string>} */ ({ 'very weak': 'very weak', weak: 'weak', adequate: 'adequate', strong: 'strong' });

/** @param {any} t */
function overviewRead(t) {
  const { container, unmount } = render(<OverviewTab settlement={t} />);
  // RE-AIMED TO THE NEW LOOK (LOOK SUMMARY 1): reliance and capability are rows of the Overview's situation register,
  // each its label cell, its word, and (reliance) its note.
  const tag = container.querySelector('[data-testid="overview-magic-reliance"]')?.closest('tr') ?? null;
  const reliance = (tag?.cells[1]?.textContent || '').trim().toLowerCase();
  const capRow = [...container.querySelectorAll('tr')].find((tr) => tr.cells[0]?.textContent === 'Magical capability:');
  const capability = (capRow?.cells[1]?.textContent || '').trim().toLowerCase();
  const line = tag?.querySelector('[data-testid="overview-magic-apart"]')?.textContent ?? null;
  const lines = container.querySelectorAll('[data-testid="overview-magic-apart"]').length;
  unmount();
  return { reliance, capability, line, lines };
}

/** @param {any} t */
function magicTabRead(t) {
  const { container, unmount } = render(<MagicTab settlement={t} />);
  const forText = container.querySelector('[data-testid="magic-reliance-for"]')?.textContent || '';
  const line = container.querySelector('[data-testid="magic-tab"] > p')?.textContent ?? null;
  const first = container.querySelector('[data-testid="magic-tab"] :is(h2, h3)')?.textContent ?? null;
  const text = container.textContent || '';
  unmount();
  return { relyFor: forText.replace(/^ · for /, ''), line, first, text };
}

describe('PAGE-1 MAGIC: where reliance and capability sit apart, the Overview says what each counts', () => {
  test('the 300: a line exactly where the two words sit on opposite sides, in the page\'s own words', () => {
    let apart = 0; let lined = 0;
    /** @type {string[]} */ const failures = [];
    for (const { seed, t } of POOL) {
      const o = overviewRead(t);
      if (!o.reliance || !o.capability) { failures.push(`${seed}: a magic word is missing (${o.reliance} | ${o.capability})`); continue; }
      const relies = RELIES.includes(o.reliance);
      const opposite = relies ? !STRONG.includes(o.capability) : STRONG.includes(o.capability);
      if (opposite) apart += 1;
      if (o.line) lined += 1;
      if (o.lines > 1) failures.push(`${seed}: ${o.lines} lines`);
      if (!opposite) { if (o.line) failures.push(`${seed}: a line where the two agree: ${o.line}`); continue; }
      if (!o.line) { failures.push(`${seed}: ${o.reliance} beside ${o.capability}, and no line`); continue; }
      const want = relies
        ? `The ${t.tier} leans on magic for ${magicTabRead(t).relyFor}, but its magical capability is ${PLAIN[o.capability]}.`
        : `Nothing in the ${t.tier} depends on magic, though its magical capability is ${PLAIN[o.capability]}.`;
      if (o.line !== want) failures.push(`${seed}: "${o.line}" ≠ "${want}"`);
    }
    expect(failures).toEqual([]);
    // The liveness anchor: B measured 26 of the 300 two steps or more apart (f3.out.txt §c); the guard saw them all.
    // RE-MEASURED 2026-11-23 (THE FLIP, both birth laws lit): 26 -> 29, read by this test on the lit births; the failures
    // list above stays empty.
    // RE-MEASURED 2026-12-22 (RUN 2, the law of the seat and the names by people): 29 -> 28, the failures list empty.
    // RE-MEASURED 2026-12-26 (JOIN 7, the joined lanes of 2026-12-24 to 26 dealt the births anew): 28 -> 27, the failures list empty.
    expect(apart).toBe(27);
    expect(lined).toBe(apart);
  }, 600_000);

  test('the Magic tab: no headline and no caption of the world\'s magic; it opens with the settlement\'s own', () => {
    /** @type {string[]} */ const failures = [];
    for (const { seed, t } of POOL) {
      const m = magicTabRead(t);
      if (m.line !== null) failures.push(`${seed}: a line over the first section, "${m.line}"`);
      if (m.first !== 'Magic in this settlement') failures.push(`${seed}: opens with "${m.first}"`);
      if (/world/i.test(m.text)) failures.push(`${seed}: speaks of the world`);
    }
    expect(failures).toEqual([]);
    const dead = magicTabRead({ ...POOL[0].t, config: { ...POOL[0].t.config, magicExists: false } });
    expect(dead.line).toBe('There is no magic here.');
  }, 600_000);
});
