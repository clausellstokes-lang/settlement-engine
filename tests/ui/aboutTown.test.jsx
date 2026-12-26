/** @vitest-environment jsdom */
/**
 * aboutTown.test.jsx: THE PAGE OF A DOSSIER THAT THE ABOUT PAGE SHOWS IS THE FORGE'S OWN (the owner, 2026-12-24). howto/aboutTown.js keeps the
 * lines of one town's "Economics" as they are printed. Here the town is forged again from the same settings and its real page is read: every
 * line of the drawing stands on it, in the same order, and the sentence that the text above the drawing quotes is among them.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [], auth: { tier: 'anon' } };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { aboutTown } from '../../src/components/howto/aboutTown.js';
import AboutDossierPage from '../../src/components/howto/AboutDossierPage.jsx';
import AboutManifesto from '../../src/components/howto/AboutManifesto.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

afterEach(cleanup);
const flat = (text) => String(text).replace(/\s+/g, ' ').trim();

describe('the dossier page on About is a real one', () => {
  let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...structuredClone(aboutTown.config) }), null, { seed: aboutTown.seed, customContent: {} });
  }, 60000);

  test('the town bears the name, the size, the road and the land that the drawing names', () => {
    expect([town.name, town.population, town.tier]).toEqual([aboutTown.name, aboutTown.population, 'town']);
    expect([town.config.tradeRouteAccess, town.config.terrainType]).toEqual(['road', 'hills']);
    expect(town.config.nearbyResourcesDepleted ?? [], 'the fields are spent').toContain('grain_fields');
  });

  test('every line of the drawing is printed on "Economics", in its order', () => {
    const { container } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
    for (const e of [...container.querySelectorAll('[aria-expanded="false"]')]) if (e.textContent.includes(aboutTown.section)) fireEvent.click(e);
    const page = flat(container.textContent); let at = page.indexOf(aboutTown.section);
    expect(at, 'the section is on the page').toBeGreaterThan(-1);
    for (const g of aboutTown.groups) {
      for (const line of [g.label, `(${g.count})`, ...g.entries.flatMap((e) => [e.name, e.word, ...(e.text ? [e.text] : []), ...e.facts.flatMap(([label, value]) => [`${label}:`, ...value.split(', ')])])]) {
        const next = page.indexOf(line, at);
        expect(next, `"${line}" after what stands above it`).toBeGreaterThan(-1);
        at = next + line.length;
      }
    }
  });

  test('the drawing says what the text quotes, and it is text', () => {
    const quoted = aboutTown.groups[0].entries[0].text;
    const { container } = render(<AboutManifesto />);
    const section = container.querySelector('#how-it-works');
    expect(flat(section.textContent)).toContain(`On “Economics” the dossier says: “${quoted}”`);
    const drawing = section.querySelector('[data-testid="about-dossier-page"]');
    expect(flat(drawing.textContent)).toContain(quoted);
    // RE-AIMED 2026-12-26: a chain names its spent ground no longer; the imports of the same page do, and the text quotes them letter for letter
    const spent = 'Bulk grain (local grain fields depleted)';
    expect(flat(section.textContent)).toContain(`among the imports you come to “${spent}”`);
    const economics = render(<EconomicsTab settlement={town} narrativeNote={null} />).container;
    expect(flat(economics.textContent)).toContain(spent);
    expect(drawing.querySelectorAll('img')).toHaveLength(0);
    expect(drawing.querySelector('figcaption').textContent).toContain(aboutTown.name);
    cleanup();
    expect(render(<AboutDossierPage />).container.querySelectorAll('button, a')).toHaveLength(0);
  });
});
