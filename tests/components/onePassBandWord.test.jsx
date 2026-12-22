/**
 * @vitest-environment jsdom
 *
 * LOOK 1, the one pass, row P1 (ONE-PASS.md; the census's i-4): the band's word on a saved settlement's line in the
 * Library ("Vulnerable") stood at 12 px, under a sentence's floor of 14; it stands at 14, at a desk and on a phone.
 */
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import HealthPip from '../../src/components/settlements/HealthPip.jsx';

afterEach(cleanup);

describe("the band's word (P1)", () => {
  it('stands at 14 px', () => {
    render(<HealthPip pip={{ band: 'Vulnerable', color: '#9a4a16' }} />);
    const pip = screen.getByTestId('health-pip');
    expect(pip.textContent).toBe('Vulnerable');
    expect(pip.style.fontSize).toBe('14px');
  });
});
