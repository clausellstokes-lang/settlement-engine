/** @vitest-environment jsdom */
/**
 * tests/ui/anonCapWords.test.jsx: THE DAY'S CAP, ITS TEASER AND ITS REFUSAL (CURES LOOK 3, unit (27), w10 and w11; the chair's
 * words of 11:05 UTC on 2026-12-16, shown to the owner old beside new).
 * (w10) The teaser beneath the cap's block is headed "Plans" (it shows a paid plan too) and carries no button: "Create account"
 * above is the action and the unlock sentence's "Sign in" the link. Its tiers, prices and lines stand as before.
 * (w11) The draft's refusal at the day's limit says "That’s all for today. Sign in with a free account to keep forging and to reach {sizes}.", its
 * rubric unchanged.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { en } from '../../src/copy/en.js';
import AnonTierTeaser from '../../src/components/AnonTierTeaser.jsx';

afterEach(cleanup);

describe('the teaser beneath the cap (w10)', () => {
  it('is headed "Plans" and carries no button; its tiers stand', () => {
    const { container } = render(<AnonTierTeaser />);
    expect(screen.getByText('Plans')).toBeTruthy();
    expect(screen.queryByText(/What a free account unlocks/i)).toBeNull();
    expect(container.querySelectorAll('article').length, 'presence control: the tiers are drawn').toBeGreaterThan(0);
    expect(container.querySelectorAll('button')).toHaveLength(0);
    // anchored: the tiers are asserted drawn in this same container two lines above
    expect(container.textContent).not.toMatch(/Sign in \(free\)/);
  });
});

describe('the draft\'s refusal at the day\'s limit (w11)', () => {
  it('says the new words, its rubric unchanged', () => {
    expect(en.refusals.dailyCap.body).toBe('That’s all for today. Sign in with a free account to keep forging and to reach {sizes}.');
    expect(en.refusals.dailyCap.rubric).toBe('Free settlements');
  });
});
