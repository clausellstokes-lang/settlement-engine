/** @vitest-environment jsdom */
/**
 * narrativeToggleAria.test.jsx: THE NARRATIVE VIEW SWITCH IS AN ACTION IN BOTH STATES (LOOK BUTTONS 1; the
 * twenty-first chair's order of 21:40 UTC on 2026-12-15, point (1), which reverses U3b's line for this button).
 * Its words name the act in both states ("View Narrative", "View without narrative"), so it says no pressed state:
 * the AI colour's button outside the narrative view and a sepia action inside it, as the shared Button draws them.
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

describe('the narrative view switch is an action in both states', () => {
  it('outside the narrative view: "View Narrative", the AI colour, no pressed state', () => {
    mount(false);
    const b = screen.getByRole('button', { name: 'View Narrative' });
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotai)');
  });
  it('inside it: "View without narrative", a sepia action, no pressed state', () => {
    mount(true);
    const b = screen.getByRole('button', { name: 'View without narrative' });
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)');
  });
});
