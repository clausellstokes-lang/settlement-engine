/** @vitest-environment jsdom */
/**
 * tests/components/printedFigureWordsByAudience.test.jsx — THE WORDS BESIDE THE SHARES FOLLOW THE AUDIENCE AND NOTHING ELSE
 * (FIGURES, the fifteenth chair's ruling ARM P of 2026-12-05). Every share a players' page prints is a share of the rows that
 * page prints, and every players' page says so in the same words (`data/printedFigureWords.js`): stamped or not, at rest or
 * under a reveal, whatever the page withholds. The owner's page keeps its own words.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { defaultVeilFor, projectShareVeil, toggleVeilDelta, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { PRINTED_FIGURE_WORDS } from '../../src/data/printedFigureWords.js';
import { headIn } from '../../src/design/organic/deviceChoices.js';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';

const TIERS = ['town', 'city', 'metropolis'];
const CORPUS = Array.from({ length: 12 }, (_, i) => ({ seed: `printed-words-${i}`, tier: TIERS[i % 3], extra: i % 2 ? { priorityCriminal: 70 + i } : {} }));
const row = (seed, s, data) => ({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data, gallery_share_dm: false });

/** One tab's text, every fold open. */
function textOf(el) {
  const { container } = render(el);
  for (let pass = 0; pass < 6; pass += 1) {
    const shut = [...container.querySelectorAll('[aria-expanded="false"]')];
    if (!shut.length) break;
    for (const b of shut) fireEvent.click(b);
  }
  const t = container.textContent || '';
  cleanup();
  return t;
}
const econ = (s, players) => textOf(<EconomicsTab settlement={s} economicState={s.economicState} narrativeNote={null} saveId={null} publicDossier={players} playerView={players} />);
const power = (s, players) => textOf(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} publicDossier={players} playerView={players} worldState={null} />);

/** @type {Array<{ seed: string, s: any }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = CORPUS.map(({ seed, tier, extra }) => ({ seed, s: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...extra }), null, { seed, customContent: {} }) }));
}, 600000);
afterEach(cleanup);

describe('the words beside the shares follow the audience', () => {
  test('every players\' page carries them, whatever it withholds; the owner\'s page carries its own', () => {
    const bad = [];
    const kinds = { withholds: 0, withholdsNothing: 0, chainCards: 0 };
    const incomeTitle = headIn(PRINTED_FIGURE_WORDS.incomeTitle); // THE SWITCH (T-19 point 2 (c), FORM): the Economics tab's fold sets its head in the kit's case
    const powersTail = PRINTED_FIGURE_WORDS.powersTitleTail.trim();
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const pub = toPublicSafe(s);
      const firstReveal = defaultVeilFor(pub)[0]?.address;
      const pages = [
        ['stamped', atRestDossier(row(seed, s, withPublicProse(s, composePublicProse(s)))).settlement],
        ['unstamped', atRestDossier(row(seed, s, s)).settlement],
        ...(firstReveal ? [['under a reveal', projectShareVeil(pub, writeShareVeil({}, toggleVeilDelta([], firstReveal, defaultVeilFor(pub))))]] : []),
      ];
      const atRest = pages[1][1];
      if ((atRest.economicState?.incomeSources || []).length < (s.economicState?.incomeSources || []).length) kinds.withholds += 1; else kinds.withholdsNothing += 1;
      for (const [state, page] of pages) {
        const text = econ(page, true);
        if ((page.economicState?.incomeSources || []).length && !text.includes(incomeTitle)) bad.push(`${seed} ${state}: income words missing`);
        if (text.includes(PRINTED_FIGURE_WORDS.chainIncomeTail)) kinds.chainCards += 1;
        if (text.includes(incomeTitle) && text.includes('% of income')) bad.push(`${seed} ${state}: the owner's chain words on a players' page`);
        if ((page.powerStructure?.factions || []).length && !power(page, true).includes(powersTail)) bad.push(`${seed} ${state}: power words missing`);
      }
      const ownerEcon = econ(s, false);
      if (ownerEcon.includes(incomeTitle) || !ownerEcon.includes(headIn('Income Sources'))) bad.push(`${seed}: the owner's income words`);
      if (ownerEcon.includes(PRINTED_FIGURE_WORDS.chainIncomeTail)) bad.push(`${seed}: the players' chain words on the owner's page`);
      if (power(s, false).includes(powersTail)) bad.push(`${seed}: the owner's power words`);
    }
    expect(kinds.withholds).toBeGreaterThan(0);
    expect(kinds.withholdsNothing).toBeGreaterThan(0);
    expect(kinds.chainCards).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);
});
