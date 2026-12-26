/** @vitest-environment jsdom */
/**
 * narrativeToggleAria.test.jsx: THE ENHANCED VIEW SWITCH IS AN ACTION IN BOTH STATES (LOOK BUTTONS 1; the
 * twenty-first chair's order of 21:40 UTC on 2026-12-15, point (1), which reverses U3b's line for this button).
 * Its words name the act in both states ("View enhanced", "View simulated"), so it says no pressed state:
 * the AI colour's button outside the enhanced view and a sepia action inside it, as the shared Button draws them.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import DossierNarrativeButtons from '../../src/components/dossier/DossierNarrativeButtons.jsx';

afterEach(() => cleanup());
const mount = (on) => render(
  <DossierNarrativeButtons narrativeEnabled aiSettlement={{ narrative: {} }}
    aiLoading={false} aiRegenerating={false} displayProgress={null} storeShowNarrative={on}
    setShowNarrative={vi.fn()} runNarrativeLayer={vi.fn()} />,
);

describe('the enhanced view switch is an action in both states', () => {
  it('outside the enhanced view: "View enhanced", the AI colour, no pressed state', () => {
    mount(false);
    const b = screen.getByRole('button', { name: 'View enhanced' });
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotai)');
  });
  it('inside it: "View simulated", a sepia action, no pressed state', () => {
    mount(true);
    const b = screen.getByRole('button', { name: 'View simulated' });
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)');
  });
});
