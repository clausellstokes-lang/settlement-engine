/** @vitest-environment jsdom */
/**
 * tests/design/covenantNames.census.test.jsx — P36 of the sixteenth chair's site
 * defects (section C): one name for one covenant.
 *
 * Measured before the cure (signed out, 1440): three things were headed "covenant":
 * the page /covenant ("The Portability Covenant"), the Founders' Hall's clauses ("The
 * covenant") and About's band of structural promises ("The covenant"). As the
 * roadmap's 4.I6 sets it: the page stays "The Portability Covenant"; the Hall's
 * clauses become "The Founders’ Covenant" (the Hall's own apostrophe); About's band
 * names the Portability Covenant in full, whose page it already points to. The band's
 * address (#the-covenant) does not move.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import HallCovenant from '../../src/components/founders/HallCovenant.jsx';
import CovenantPage from '../../src/components/legal/CovenantPage.jsx';
import { ABOUT_UNITS } from '../../src/lib/aboutMapping.js';

const headings = (container) => [...container.querySelectorAll('h1,h2,h3')].map((h) => h.textContent.trim());

describe('P36: one name for one covenant', () => {
  afterEach(() => cleanup());

  it('the page is "The Portability Covenant"', () => {
    const { container } = render(<CovenantPage />);
    expect(headings(container)).toContain('The Portability Covenant');
  });

  it('the Hall’s clauses are "The Founders’ Covenant"', () => {
    const { container } = render(<HallCovenant />);
    expect(headings(container)).toEqual(['The Founders’ Covenant']);
    expect(container.querySelector('section').getAttribute('aria-label')).toBe('The Founders’ Covenant');
  });

  // RULED-4 (1.2, 2026-12-06): About's covenant band goes, so About heads nothing "covenant".
  it('About heads no covenant: its band is retired, with its unit and address', async () => {
    const { default: AboutPage } = await import('../../src/components/about/AboutWhatThisIs.jsx');
    const { container } = render(<AboutPage />);
    const all = headings(container);
    expect(all).toContain('One tick, in dependency order');
    expect(all.filter((h) => /covenant/i.test(h))).toEqual([]);
    expect(ABOUT_UNITS.map((u) => u.id)).toContain('mechanism');
    expect(ABOUT_UNITS.find((u) => u.id === 'covenant')).toBeUndefined();  // anchored: the band its facts joined is asserted present just above
    expect(container.querySelector('#the-covenant')).toBeNull();  // anchored: the page's headings are asserted present above
  });
});
