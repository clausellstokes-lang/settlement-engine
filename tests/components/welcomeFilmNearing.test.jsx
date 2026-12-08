/** @vitest-environment jsdom */
/**
 * welcomeFilmNearing.test.jsx — THE WELCOME'S FILMS ARE FETCHED WHEN THE VISITOR NEARS THEM (P31).
 *
 * ⛔ MEASURED 2026-12-06 (SITE-DEFECTS B, the sixteenth chair; COMMON-SITE-DEFECTS.md
 * section B, P31): /home, signed out, 1440 wide, a fine pointer, no scroll at all: the
 * first two travel legs (`leg-1-desk-to-thorp.mp4`, 6,387 KB on disk, and
 * `leg-2-thorp-to-hamlet.mp4`, 6,100 KB) were requested before the visitor moved. At the
 * top of the page the first leg's film is drawn at opacity 0 (its mouth), so those bytes
 * bought nothing the visitor could see, against the law that ornament loads lazily.
 *
 * What is held: with every condition for the film met (the taste-gate on, a fine pointer,
 * motion allowed), the backdrop mounts NO <video> while the page sits at its top, and
 * mounts the film once the visitor has scrolled. The stills floor is drawn
 * throughout (anchored). The films and their register are untouched.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useRef } from 'react';

vi.mock('../../src/lib/landingFunnelAnalytics.js', () => ({ trackLandingJourneyStop: vi.fn() }));

import WelcomeJourneyBackdrop from '../../src/components/home/WelcomeJourneyBackdrop.jsx';

function Harness() {
  const rootRef = useRef(null);
  return (
    <>
      <WelcomeJourneyBackdrop rootRef={rootRef} />
      <div ref={rootRef}><div className="sf-welcome-leg" data-welcome-leg="0" /></div>
    </>
  );
}

beforeEach(() => {
  // A desktop reader: a fine pointer, motion allowed. Every condition for the film holds.
  window.matchMedia = (q) => ({
    matches: /pointer: fine/.test(q),
    media: q, addEventListener() {}, removeEventListener() {},
  });
  window.scrollY = 0;
});
afterEach(() => { cleanup(); delete window.matchMedia; window.scrollY = 0; });

describe('the Welcome film waits for the visitor (P31)', () => {
  test('at the top of the page no film is mounted, so none is fetched; the still floor is drawn', () => {
    const { container } = render(<Harness />);
    expect(container.querySelector('img[src*="/media/journey-legs/"]'), 'the stills floor is gone').not.toBeNull();
    expect(
      [...container.querySelectorAll('video')].map(v => v.getAttribute('src')),
      'films are fetched before the visitor has moved (P31)',
    ).toEqual([]);
  });

  test('once the visitor scrolls, the film mounts (the leg the scroll driver names)', () => {
    const { container } = render(<Harness />);
    act(() => { window.scrollY = 240; window.dispatchEvent(new Event('scroll')); });
    const srcs = [...container.querySelectorAll('video')].map(v => v.getAttribute('src'));
    expect(srcs.some(s => /\/journey-legs\/bg\/leg-\d-[a-z-]+\.mp4$/.test(s)), `the film never arrived: ${srcs}`).toBe(true);
  });

  test('a page restored already scrolled has its film at once', () => {
    window.scrollY = 600;
    const { container } = render(<Harness />);
    expect(container.querySelector('video')).not.toBeNull();
  });
});
