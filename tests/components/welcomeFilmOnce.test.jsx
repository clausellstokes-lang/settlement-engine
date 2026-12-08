/** @vitest-environment jsdom */
/**
 * welcomeFilmOnce.test.jsx — THE WELCOME'S FILM IS FETCHED ONCE A LEG (the landing's ruling 1).
 *
 * MEASURED 2026-12-08 (SITE-PAGE LANDING 4, its STATE): /home at 1440, signed out, walked by
 * screens on a production build: 33 film requests, 72,746 KB for 41,128 KB of files. Each of
 * legs 2 to 6 was fetched twice: once by the hidden element that prefetched it as the next
 * leg, again by the NEW element mounted when it became the current leg (the media cache is
 * the element's).
 *
 * What is held: (a) on the Welcome backdrop, the element that prefetched leg N+1 is the very
 * element that plays it once the visitor scrolls into it, and no leg's file is named by two
 * elements at once; (b) a hold: the clock driver's film (the generation and realm loading,
 * which pass no `keepNextLeg`) is as it was, a fresh element at each leg.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useRef } from 'react';

vi.mock('../../src/lib/landingFunnelAnalytics.js', () => ({ trackLandingJourneyStop: vi.fn() }));

import WelcomeJourneyBackdrop from '../../src/components/home/WelcomeJourneyBackdrop.jsx';
import { JourneyFilmView } from '../../src/components/loadingJourney/JourneyFilm.jsx';

const LEG_PX = 1000;

function Harness() {
  const rootRef = useRef(null);
  const legRef = (i) => (el) => {
    if (el) el.getBoundingClientRect = () => ({ top: i * LEG_PX - (window.scrollY || 0), height: LEG_PX, bottom: (i + 1) * LEG_PX - (window.scrollY || 0), left: 0, right: 0, width: 0, x: 0, y: 0 });
  };
  return (
    <>
      <WelcomeJourneyBackdrop rootRef={rootRef} />
      <div ref={rootRef}>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} ref={legRef(i)} data-welcome-leg={i} />)}
      </div>
    </>
  );
}

const videos = (c) => [...c.querySelectorAll('video')];
const legOf = (v) => (/leg-(\d)-/.exec(v.getAttribute('src')) || [])[1];
const scrollTo = async (y) => {
  await act(async () => {
    window.scrollY = y;
    window.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 40));
  });
};

beforeEach(() => {
  window.matchMedia = (q) => ({
    matches: /pointer: fine/.test(q),
    media: q, addEventListener() {}, removeEventListener() {},
  });
  window.scrollY = 0;
});
afterEach(() => { cleanup(); delete window.matchMedia; window.scrollY = 0; });

describe('the Welcome film is fetched once a leg (ruling 1)', () => {
  test('(a) the element that prefetched the next leg is the element that plays it', async () => {
    const { container } = render(<Harness />);
    await scrollTo(LEG_PX / 2 - window.innerHeight / 2); // the middle of leg 1
    const before = videos(container);
    expect(before.map(legOf), 'leg 1 playing, leg 2 prefetched').toEqual(['1', '2']);
    const prefetched = before.find((v) => legOf(v) === '2');

    await scrollTo(LEG_PX + LEG_PX / 2 - window.innerHeight / 2); // the middle of leg 2
    const after = videos(container);
    expect(after.map(legOf), 'leg 2 playing, leg 3 prefetched').toEqual(['2', '3']);
    const playing = after.find((v) => legOf(v) === '2');
    expect(playing === prefetched, 'leg 2 was mounted afresh: its file is fetched a second time').toBe(true);
    expect(playing.style.width, 'the kept element is drawn full size once it plays').toBe('100%');
  });

  test('(b) a hold: the clock driver\'s film is as it was (a fresh element at each leg)', () => {
    const frame = (leg) => ({ currentLeg: leg, legT: 0.5, floorStill: leg });
    const { container, rerender } = render(<JourneyFilmView frame={frame(0)} legsToPlay={6} />);
    const prefetched = videos(container).find((v) => legOf(v) === '2');
    expect(prefetched, 'the clock driver prefetches leg 2').toBeTruthy();
    rerender(<JourneyFilmView frame={frame(1)} legsToPlay={6} />);
    const playing = videos(container).find((v) => legOf(v) === '2' && v.style.width === '100%');
    expect(playing, 'leg 2 plays').toBeTruthy();
    expect(playing === prefetched).toBe(false);
  });
});
