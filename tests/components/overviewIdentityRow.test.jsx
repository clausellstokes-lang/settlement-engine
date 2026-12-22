/** @vitest-environment jsdom */
/**
 * overviewIdentityRow.test.jsx — THE PHONE FIX OF 2026-11-01 (the owner: "fix the friction on
 * the phone"; ODQ §934.103, X-34). The Overview's identity facts each carry their own
 * separator inside an unbreakable span, so the row wraps between facts and never ends a
 * line on a dangling dot or splits "133 years old".
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(() => cleanup());

describe('Overview — the identity facts wrap as units', () => {
  const town = generateSettlementPipeline({ settType: 'town', tradeRouteAccess: 'road' }, null, { seed: 'trim-overview', customContent: {} });
  it('every fact is one unbreakable particular of the head, its dot its own; no particular is a bare dot', () => {
    // RE-AIMED TO THE NEW LOOK (LOOK SUMMARY 1, 2026-12-14): the strip is the kit's sheet head, each fact one particular
    // (`.lk-head__part`); the dot before a fact is the head's own mark, drawn inside that fact's particular; the
    // Overview's sheet keeps each particular unbreakable and lets the line break only before a fact's dot.
    const { container } = render(<OverviewTab settlement={town} narrativeNote={null} />);
    const facts = screen.getAllByTestId('overview-identity-fact');
    expect(facts.length).toBeGreaterThanOrEqual(2);
    for (const fact of facts) {
      const part = fact.closest('.lk-head__part');
      expect(part, 'each fact is a particular of the head').not.toBeNull();
      expect(part.textContent).toBe(fact.textContent);
      expect(part.previousElementSibling?.classList.contains('lk-head__part'), 'a fact follows a particular, so its dot leads it').toBe(true);
    }
    const row = screen.getByTestId('overview-identity-row');
    expect(row.contains(facts[0])).toBe(true);
    const parts = [...row.querySelectorAll('.lk-head__part')];
    expect(parts.filter((el) => el.textContent.trim() === '·' || el.textContent.trim() === '')).toHaveLength(0); // anchored: the facts above are parts of this row
    const sheet = readFileSync(resolve(process.cwd(), 'src/styles/organicOverview.css'), 'utf8');
    expect(sheet).toContain('.lk-overview-page .lk-head__part { white-space: nowrap; }');
    // the dot is held to one of its two facts by a no-break space (found at 390 wide)
    // RE-AIMED 2026-12-22 (RUN 2, the owner's word of 2026-12-19, "Do fix 7", dde7da6a2c): the no-break space stands BEFORE the dot and the line breaks
    // after it, so a line never BEGINS with a dot; the owner's order turns the sentence above round.
    expect(sheet).toContain(".lk-overview-page .lk-head__part + .lk-head__part::before { white-space: normal; content: '\\00a0\\00b7\\0020'; }");
    void container;
  });
});
