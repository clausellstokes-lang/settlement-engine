/** @vitest-environment jsdom */
/**
 * narrativeToggleAria.test.jsx: THE NARRATIVE VIEW IS A SWITCH (LOOK BUTTONS 1, U3b; the twenty-first chair's message
 * of 20:56 UTC on 2026-12-15). The toggle that shows or hides a settlement's narrative marked its "on" state by the
 * gold variant alone; it says its state by aria-pressed, on and off alike, and the shared Button draws it by that
 * state (B4). Its words and its press are unchanged.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import DossierNarrativeButtons from '../../src/components/dossier/DossierNarrativeButtons.jsx';

afterEach(() => cleanup());
const mount = (on) => render(
  <DossierNarrativeButtons narrativeEnabled isConfigured getCost={() => 0} aiSettlement={{ narrative: {} }}
    aiLoading={false} aiRegenerating={false} displayProgress={null} storeShowNarrative={on}
    setShowNarrative={vi.fn()} runNarrativeLayer={vi.fn()} />,
);

describe('the narrative view toggle says its state', () => {
  it('on: pressed', () => {
    mount(true);
    expect(screen.getByRole('button', { name: 'View without narrative' }).getAttribute('aria-pressed')).toBe('true');
  });
  it('off: not pressed', () => {
    mount(false);
    expect(screen.getByRole('button', { name: 'View Narrative' }).getAttribute('aria-pressed')).toBe('false');
  });
});
