// @vitest-environment jsdom
/**
 * WHAT THE SAVED PAGE'S HEAD STRIP ALONE HELD STANDS IN THE BAR (the twentieth chair's T-49 point 9 (g); DRAFT ACTIONS 4, unit 3).
 * The strip (SettlementDetail.jsx) is drawn in edit mode alone now; in read mode the dossier's bar (organic/DossierBar.jsx) prints,
 * on the owner's face, the two states only the strip printed, in the strip's words with its hints, handed by the strip's own names:
 * the narrative's state ("Narrated"; "Raw" no more, FIXES 6 (BB)) where the bar draws no choice of view, and the count of hand edits ("Edited · N")
 * where there are any. A visitor's face prints neither; a town with no edits prints no count. A browser case on a saved page holds
 * the strip's absence and the way back (e2e/saved-head-strip.spec.js); this file holds the count, which a free maker cannot make.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import DossierBar from '../../src/components/organic/DossierBar.jsx';

const TOWN = { name: 'Erdenkul', tier: 'village', population: 633, config: {} };
const OWNER = { settlement: TOWN, stressObj: null, readOnly: true, saveId: 'save-1', stage: 'saved', onBack: () => {} };
const EDITED_HINT = 'Edited NPCs are kept when NPCs are regenerated, and the narrative keeps edits as written.'; // RE-AIMED (WORDS 2, group A rows 14, 15)
const byText = (c, words) => [...c.querySelectorAll('span')].filter((e) => e.textContent === words);

afterEach(() => cleanup());

describe('the head strip\'s two states, in the bar', () => {
  // The chip is the host's: since the owner's order of 2026-12-23 ("remove the word saved in the black bar") the host's own prints "Canon"
  // alone, so the owner's face is proved by that word and the bar is asserted to print no "Saved" of its own.
  // RE-AIMED (FIXES 6, (BB)): the owner's word of 2026-12-19, "Remove the raw in the black.": a town with no narrative prints no
  // "Raw" and no "No narrative" in the bar; the count of hand edits stays, with its hint (the positive control of the owner's face).
  // RE-AIMED 2026-12-22 (RUN 2, row 459): the count of hand edits left the bar with its hover note; the owner's face is proved by the chip.
  test('the owner\'s face: no "Raw" (the owner\'s word), and no count of hand edits', () => {
    const { container } = render(<DossierBar {...OWNER} narrated={false} editedCount={2} chip={<span>Canon</span>} />);
    // positive control: the bar holds the name; the owner's face is proved by the chip below. No way back is drawn
    // (X-2 point 3 (a); re-aimed, DRAFT ACTIONS 6)
    expect(container.textContent).toContain('Erdenkul');
    // anchored: the bar's name is asserted on the line above
    expect(container.textContent).not.toContain('Library');
    expect(byText(container, 'Simulated')).toHaveLength(0);
    expect(container.querySelector('[title="No narrative"]')).toBeNull();
    expect(byText(container, 'Canon').length, 'the owner\'s face').toBeGreaterThan(0);
    // anchored: the bar's name and the owner's chip are asserted printed above
    expect(container.textContent).not.toMatch(/edit/i);
    // anchored: as above
    expect(container.textContent).not.toContain('Saved');
    expect(container.querySelector(`[title="${EDITED_HINT}"]`)).toBeNull();
  });

  test('a narrated town where no choice is drawn: "Narrated" with its hint; no edits: no count', () => {
    const { container } = render(<DossierBar {...OWNER} narrated editedCount={0} />);
    const n = byText(container, 'Narrated');
    expect(n).toHaveLength(1);
    expect(n[0].getAttribute('title')).toBeNull(); // RE-AIMED (WORDS 2, group A row 9): the hover note is cut
    // anchored: 'Narrated' is asserted once in this container above
    expect(container.textContent).not.toContain('Edited');
  });

  test('a visitor\'s face prints neither (positive control: the name is printed)', () => {
    const { container } = render(<DossierBar settlement={TOWN} stressObj={null} narrated={false} editedCount={2} chip={<span>Canon</span>} />);
    expect(container.textContent).toContain('Erdenkul');
    expect(byText(container, 'Simulated')).toHaveLength(0);
    // anchored: the bar's name is asserted printed two lines above
    expect(container.textContent).not.toContain('Edited');
    expect(byText(container, 'Canon'), 'nor the phase\'s chip').toHaveLength(0);
  });

  // THE STATUS CHIP INTO THE BAR (T-51 point 1 (i); DRAFT ACTIONS 5): the host hands the phase badge's chip whole; the owner's face
  // prints it once, in the line of facts.
  test('the owner\'s face prints the chip it is handed, once, in its line of facts', () => {
    const { container } = render(<DossierBar {...OWNER} narrated={false} chip={<span data-chip="">Canon</span>} />);
    const chips = container.querySelectorAll('[data-chip]');
    expect(chips).toHaveLength(1);
    expect(chips[0].closest('.lk-db__facts')).not.toBeNull();
  });
});
