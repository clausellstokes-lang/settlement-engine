/**
 * @vitest-environment jsdom
 *
 * LOOK 1, row L2 (the census's owner sheet, v-1: the ledger's filter "All (22)", a line under the chosen word): the chosen
 * filter is drawn as the house's chosen blot (the black ink of a chosen option, its words in the paper's colour once the
 * late sheet draws the patch), its line and its fill off; an unchosen filter stays words. The filter keeps its own sheet
 * (`.lk-ledger-filter`), and the press still chooses.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';

const sheet = readFileSync(resolve(process.cwd(), 'src/styles/organicEconomicsLedger.css'), 'utf8');
const chosenRule = (sheet.match(/\.lk-ledger-filter\[aria-pressed='true'\]\s*\{([^}]*)\}/) || [])[1] || '';

let filters;
afterAll(cleanup);
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'look-city', customContent: {} });
  const { container } = render(<EconomicsTab settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView={false} />);
  for (const d of container.querySelectorAll('details')) d.open = true;
  filters = () => [...container.querySelectorAll('.lk-ledger-filter')];
}, 120_000);

describe('the ledger\'s filter (L2)', () => {
  test('the chosen filter wears the chosen blot; the others do not', async () => {
    expect(filters().length, 'anchored: the filters are drawn').toBeGreaterThan(1);
    const chosen = filters().filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(chosen.length).toBe(1);
    expect(chosen[0].classList.contains('sf-blot')).toBe(true);
    expect(chosen[0].style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotchosen)');
    expect(chosen[0].style.getPropertyValue('--blot-words')).toBe('var(--oc-btn-blotchosenink)');
    for (const b of filters().filter((x) => x !== chosen[0])) expect(b.classList.contains('sf-blot')).toBe(false);
    const other = filters().find((b) => b.getAttribute('aria-pressed') !== 'true');
    await act(async () => { fireEvent.click(other); });
    expect(other.getAttribute('aria-pressed')).toBe('true');
    expect(other.classList.contains('sf-blot')).toBe(true);
    expect(chosen[0].classList.contains('sf-blot')).toBe(false);
  });
  test('the chosen filter draws no line under its word in its own sheet', () => {
    expect(chosenRule, 'anchored: the chosen rule').toBeTruthy();
    expect(chosenRule).not.toMatch(/border-bottom-color:\s*var\(--_rubric\)/); // anchored: the same rule is found on the line above
  });
});
