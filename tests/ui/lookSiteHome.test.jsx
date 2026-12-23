/** @vitest-environment jsdom */
/**
 * lookSiteHome.test.jsx (LOOK SITE 1, unit 4): HOME'S DEMONSTRATIONS KEEP THE LOOK'S LAWS.
 *
 * Home is not rebuilt; the parts of it that broke the look's laws are cured in place. On the whole page as it is drawn
 * (the hero and the lazy part below it, with three published towns in the commons strip):
 *   - no element draws a shadow (an inset rule included);
 *   - no element draws a rounded corner, but two kinds that are not boxes and not this lane's: the round point that
 *     marks a stop on the road and a town on the realm's picture (a point, kept round, without its shadow), and the
 *     shared badges (StateBadge, Badge), which are LOOK PANELS 1's parts and are matched here by their own markup;
 *   - the five labels over the stops ("Forge", "The voice", ...) and the gold one beside a stop are words: no fill, no
 *     border, no pill;
 *   - no word moves: every section head still prints.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import HomeLanding from '../../src/components/HomeLanding.jsx';
import StateBadge from '../../src/components/primitives/StateBadge.jsx';
import Badge from '../../src/components/primitives/Badge.jsx';
import { landing, tl } from '../../src/copy/landing.js';
import { fixture } from '../../src/components/home/landingFixture.js';

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { homepageView: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchPublicGallery: async () => ({
    items: [1, 2, 3].map((n) => ({ slug: `town-${n}`, name: `Town ${n}`, tier: 'village', netVotes: n, imageUrl: null })),
    hasMore: false, total: 3,
  }),
}));

afterEach(() => cleanup());

/** The shared badges this page draws, each drawn alone in the same DOM: an element whose markup is one of these is theirs. */
const PRIMITIVES = [
  <StateBadge key="d" kind="draft" />, <StateBadge key="r" kind="raw" />, <StateBadge key="n" kind="narrated" />,
  <Badge key="p" tone="gold" size="md">{tl('brief.population', { n: fixture.town.population })}</Badge>,
];
const PRIMITIVE_MARKUP = new Set();
const inPrimitive = (el) => {
  for (let e = el; e; e = e.parentElement) if (PRIMITIVE_MARKUP.has(e.outerHTML)) return true;
  return false;
};
/** A point: a small square box drawn round (the road's stops, the realm picture's towns). */
const isPoint = (el) => {
  const w = parseFloat(el.style.width); const h = parseFloat(el.style.height);
  return w > 0 && w === h && w <= 12;
};

describe('Home keeps the look\'s laws', () => {
  test('no shadow and no rounded box on the whole page; the stops\' labels are words; every head prints', async () => {
    for (const p of PRIMITIVES) { PRIMITIVE_MARKUP.add(render(p).container.innerHTML); cleanup(); }
    expect(PRIMITIVE_MARKUP.size).toBe(4);
    const { container } = render(<HomeLanding isMobile={false} signedIn={false} onNavigate={() => {}} onSignIn={() => {}} />);
    await screen.findByText(landing.closer.h2, {}, { timeout: 15_000 });
    await screen.findByText('Town 3', {}, { timeout: 5_000 });
    // RE-AIMED (CURES REDS 2, unit 4): SITE-PAGE LANDING prints a head of two sentences one sentence a line (its
    // `sentenceLines`), so a head's words are read whole from the heading, not from one text node.
    const heads = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    for (const h2 of [landing.forge.h2, landing.voice.h2, landing.realm.h2, landing.commons.h2, landing.closer.h2]) {
      const words = new RegExp(`^${h2.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('{size}', '\\S+')}$`);
      expect(heads.some((t) => words.test(t)), h2).toBe(true);
    }

    const shadows = []; const rounded = [];
    for (const el of container.querySelectorAll('[style]')) {
      if (inPrimitive(el)) continue;
      const shadow = el.style.boxShadow;
      if (shadow && shadow !== 'none') shadows.push(`${el.tagName} "${el.textContent.slice(0, 30)}" ${shadow}`);
      const r = el.style.borderRadius;
      if (r && !['0', '0px'].includes(r) && !isPoint(el)) rounded.push(`${el.tagName} "${el.textContent.slice(0, 30)}" ${r}`);
    }
    expect(shadows, 'no shadow on Home').toEqual([]);
    expect(rounded, 'no rounded box on Home').toEqual([]);

    const forge = screen.getAllByText(tl('forge.waypoint'), { exact: true }).find((el) => el.tagName === 'SPAN');
    expect(forge, 'the first stop\'s label prints').toBeTruthy();
    expect(forge.style.background, 'a word, not a pill').toBe('');
    expect(forge.style.border).toBe('');
  });
});
