/** @vitest-environment jsdom */
/**
 * doorsCuresExportPicker.test.jsx: WHILE THE REALM IS CLOSED, THE EXPORT PICKER'S LINE FOR THE CAMPAIGN STATE VARIANT
 * NAMES NEITHER THE LIVING WORLD NOR THE WAR FRONT NOR THE PANTHEON, AND SAYS WHAT THE VARIANT PRINTS FOR A TOWN MADE
 * TODAY IN THE LINE'S OWN WORDS (src/lib/underDevelopment.js; the nineteenth chair's ruling N-52 point 4 (c), row X6 of
 * EXPORTS CHECK 1).
 *
 * DOORS 28's measure (its STATE, unit X (b)): for a canon town made today, the Realm closed, the variant prints the
 * Overview, Tonight, Current State, Plot Hooks & Quests, Power Structure, Defense & Security, Relationships and the
 * Timeline, and no Faith & War chapter. So the closed line keeps "state" and "the timeline" and cuts the rest. Opened
 * by the one helper, today's line returns. The words are made in one place (`src/pdf/variants.js`); the picker
 * (`ExportSheet.jsx`) prints them in the card and in the card's tip.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null, phase: 'canon' }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/store/index.js', () => {
  const state = () => ({ phase: H.phase, eventLog: [], aiSettlement: null });
  function useStore(selector) { return selector(state()); }
  useStore.getState = state;
  return { useStore };
});

const { default: ExportSheet } = await import('../../src/components/settlement/ExportSheet.jsx');
const { PDF_VARIANTS } = await import('../../src/pdf/variants.js');
const { DOOR } = await import('../../src/lib/underDevelopment.js');

const OPEN = 'The living-world snapshot: state, the war front and the pantheon, and the timeline.';
const CLOSED = 'The snapshot: state and the timeline.';

/** The Campaign State card as a person meets it: its printed text and its tip. */
function campaignCard() {
  render(<ExportSheet open onClose={() => {}} onExport={() => {}} exporting={false} />);
  const card = [...document.body.querySelectorAll('button')].find((b) => b.textContent.startsWith('Campaign State / War Room'));
  return { text: card?.textContent, title: card?.getAttribute('title') };
}

beforeEach(() => { H.open = null; H.phase = 'canon'; });
afterEach(cleanup);

describe('the Realm closed: the Campaign State line names no closed thing', () => {
  test('where the words are made', () => {
    expect(PDF_VARIANTS.campaign_state.description).toBe(CLOSED);
  });

  test('a canon town: the card prints the closed line and its tip speaks it', () => {
    const { text, title } = campaignCard();
    expect(text, 'anchor: the card prints its name and the line').toBe(`Campaign State / War Room${CLOSED}`);
    expect(title).toBe(CLOSED);
    // anchored: the card's text and its tip are pinned whole, present, on the two lines above
    for (const closed of [/living/i, /war front/i, /pantheon/i]) expect(`${text} ${title}`).not.toMatch(closed);
  });

  // sheet 10 row 1200: the four kinds are an old canon settlement's alone
  test('a draft town: no kind is offered at all', () => {
    H.phase = 'draft';
    const { text } = campaignCard();
    expect(document.body.textContent).toContain('Export PDF'); // anchor: the part is drawn
    expect(text).toBeUndefined();
  });
});

describe('the Realm opened by the one helper: today\'s line', () => {
  test('where the words are made, and on the card', () => {
    H.open = [DOOR.REALM];
    expect(PDF_VARIANTS.campaign_state.description).toBe(OPEN);
    const { text, title } = campaignCard();
    expect(text).toBe(`Campaign State / War Room${OPEN}`);
    expect(title).toBe(OPEN);
  });
});
