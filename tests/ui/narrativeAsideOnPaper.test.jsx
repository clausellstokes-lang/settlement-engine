/** @vitest-environment jsdom */

/**
 * tests/ui/narrativeAsideOnPaper.test.jsx: CARDS 3, STEP 3 (e), THE ASIDES. The narrative's thesis or per-tab note above a tab
 * (`DossierNarrativeBanner.jsx`) is written on the paper in the aside's form (the chair's ruling of 06:56 UTC): the kit's
 * Quotation (`.lk-quote`, indented italic lines, no rule at its left), with no ground, no box and no side bar. Its words and
 * its eyebrow stay letter for letter.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import DossierNarrativeBanner from '../../src/components/dossier/DossierNarrativeBanner.jsx';

afterEach(() => cleanup());

const noPanel = (el, what) => {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    const s = n.style;
    expect(s.borderLeft || '', `${what}: no side bar (${n.tagName})`).toBe('');
    expect(s.border || '', `${what}: no box (${n.tagName})`).toBe('');
    expect(s.background || s.backgroundColor || '', `${what}: no ground (${n.tagName})`).toBe('');
  }
};

describe("the narrative's aside is written on the paper as the kit's quotation", () => {
  test('the narrative\'s thesis above a tab', () => {
    render(<DossierNarrativeBanner showNarrative aiSettlement={{ thesis: 'A town that trades in salt and silence.' }}
      publicDossier={false} rawSettlement={null} selectedTab="summary" aiRegenerating={false} />);
    const para = screen.getByText('A town that trades in salt and silence.');
    expect(para.closest('blockquote.lk-quote'), 'the kit\'s quotation').toBeTruthy();
    const label = screen.getByText('Narrated');
    expect(label, 'its eyebrow stays (RE-AIMED, row 466)').toBeTruthy();
    // row 479: the page's own face at the size of its text, the label at the size of its labels, and no star
    expect(para.closest('p').style.fontSize).toBe('var(--oc-type-body)');
    expect(para.closest('p').style.fontFamily).toMatch(/^['"]?Lora/);
    expect(label.style.fontSize).toBe('var(--oc-type-uiS)');
    expect(document.body.textContent).not.toContain('\u2726'); // anchored: the passage and its label are read above
    noPanel(para, 'thesis');
  });

});
