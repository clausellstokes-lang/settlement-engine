/** @vitest-environment jsdom */
/**
 * progressJourneyOverlay.test.jsx — the dormant-safe socket, both states.
 *
 *   ABSENT  → renders the fallback (the current loading presentation), no <video>.
 *   PRESENT → mounts the scrub overlay at the contract src, with the lazy-ratchet
 *             fingerprint on the rendered root.
 *   REDUCED-MOTION → fallback even when present (E-I gate; also spares a 20 MB pull).
 *   TEARDOWN → the <video> is paused + its src dropped on unmount (no lingering decode).
 *   NEVER BLANK → while present, the fallback stays UNDER the overlay and the video
 *             stays transparent until its first decoded frame (`loadeddata`, not
 *             `loadedmetadata`); a line too slow to deliver a frame shows the
 *             fallback for the whole wait, never a solid ink layer.
 *
 * jsdom fires no media events, so `videoReady` stays false and the rAF chase never
 * runs — exactly the intended floor: the element mounts and covers, and the pure
 * chase law is proven decode-free in progressChase.test.js.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor, fireEvent } from '@testing-library/react';
import ProgressJourneyOverlay, {
  PROGRESS_JOURNEY_FINGERPRINT,
} from '../../src/components/loadingJourney/ProgressJourneyOverlay.jsx';
import { __resetJourneyVideoProbeCache } from '../../src/components/loadingJourney/useJourneyVideoAsset.js';

function mm(matchesFor) {
  window.matchMedia = (q) => ({
    matches: matchesFor(q), media: q,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
  });
}
const enableMotion = () => mm((q) => (q.includes('reduced-motion') ? false : q.includes('pointer: fine') ? true : true));
const reducedMotion = () => mm((q) => (q.includes('reduced-motion') ? true : q.includes('pointer: fine') ? true : false));

const present = () => Promise.resolve(true);
const absent = () => Promise.resolve(false);

afterEach(() => { cleanup(); __resetJourneyVideoProbeCache(); delete window.matchMedia; });

describe('ProgressJourneyOverlay — dormant-safe socket', () => {
  it('ABSENT asset → renders the fallback, no <video>', async () => {
    enableMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.5} probe={absent} fallback={<div data-testid="fb">current</div>} />,
    );
    await waitFor(() => expect(container.querySelector('[data-testid="fb"]')).not.toBeNull());
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('[data-progress-journey]')).toBeNull();
  });

  it('PRESENT asset + motion-ok → mounts the scrub overlay at the contract src + fingerprint', async () => {
    enableMotion();
    const { container } = render(<ProgressJourneyOverlay progress={0.3} probe={present} />);
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    const root = container.querySelector('[data-progress-journey]');
    expect(root).not.toBeNull();
    expect(root.getAttribute('data-progress-journey')).toBe(PROGRESS_JOURNEY_FINGERPRINT);
    const v = container.querySelector('video');
    expect(v.getAttribute('src')).toBe('/videos/realm-journey.mp4');
    expect(v.getAttribute('aria-hidden')).toBe('true');
  });

  it('REDUCED MOTION → fallback even when present (no video, no 20 MB pull)', async () => {
    reducedMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.5} probe={present} fallback={<div data-testid="fb">still</div>} />,
    );
    await waitFor(() => expect(container.querySelector('[data-testid="fb"]')).not.toBeNull());
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('[data-progress-journey]')).toBeNull();
  });

  it('NEVER BLANK: present, no frame decoded yet → the fallback shows and the video is transparent', async () => {
    enableMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.4} probe={present} fallback={<div data-testid="fb">still</div>} />,
    );
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    expect(container.querySelector('[data-testid="fb"]')).not.toBeNull();
    const v = container.querySelector('video');
    expect(v.style.opacity).toBe('0');
    // The overlay root must not paint opaque ink over the fallback before a frame exists.
    expect(container.querySelector('[data-progress-journey]').style.background).toBe('transparent');
  });

  it('NEVER BLANK: metadata alone is not a frame — the video stays transparent over the fallback', async () => {
    enableMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.4} probe={present} fallback={<div data-testid="fb">still</div>} />,
    );
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    fireEvent(container.querySelector('video'), new Event('loadedmetadata'));
    expect(container.querySelector('video').style.opacity).toBe('0');
    expect(container.querySelector('[data-testid="fb"]')).not.toBeNull();
  });

  it('NEVER BLANK: the first decoded frame (loadeddata) shows the video, then the fallback is released', async () => {
    enableMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.4} probe={present} fallback={<div data-testid="fb">still</div>} />,
    );
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    fireEvent(container.querySelector('video'), new Event('loadeddata'));
    await waitFor(() => expect(container.querySelector('video').style.opacity).toBe('1'));
    await waitFor(() => expect(container.querySelector('[data-testid="fb"]')).toBeNull());
    expect(container.querySelector('video')).not.toBeNull();
  });

  it('NEVER BLANK: no ink while the first frame fades in — the fallback shows through until the video covers it', async () => {
    // Measured at 25 Mbps (2026-12-05): ink painted the instant `loadeddata` fired, while the
    // video was still at opacity 0, so the loaded still under it vanished into a flat ink frame.
    enableMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.4} probe={present} fallback={<div data-testid="fb">still</div>} />,
    );
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    fireEvent(container.querySelector('video'), new Event('loadeddata'));
    const root = () => container.querySelector('[data-progress-journey]');
    // The fade has begun: the fallback is still mounted and nothing opaque sits above it.
    expect(container.querySelector('[data-testid="fb"]')).not.toBeNull();
    expect(root().style.background).toBe('transparent');
    // Once the fade has run the fallback is released and the ink backs the video.
    await waitFor(() => expect(container.querySelector('[data-testid="fb"]')).toBeNull());
    expect(root().style.background).not.toBe('transparent');
  });

  it('THE COVER GUARANTEE: a first frame far behind the reached place does not cover the stills; the landed seek does', async () => {
    // Measured at 25 Mbps (2026-12-06): the first frame decoded while the chase was already seeking
    // near the end, so the film covered the stills with its FIRST frame, frozen, for the reveal's end.
    enableMotion();
    const { container } = render(
      <ProgressJourneyOverlay progress={0.9} probe={present} fallback={<div data-testid="fb">still</div>} />,
    );
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    const v = container.querySelector('video');
    let ct = 0;
    let seeking = false;
    Object.defineProperty(v, 'duration', { configurable: true, get: () => 15 });
    Object.defineProperty(v, 'currentTime', { configurable: true, get: () => ct, set: (x) => { ct = x; } });
    Object.defineProperty(v, 'seeking', { configurable: true, get: () => seeking });
    // Frame 0 decoded while the reveal stands at 13.5 s of 15: the stills stay, no ink.
    fireEvent(v, new Event('loadeddata'));
    fireEvent(v, new Event('canplay'));
    expect(v.style.opacity).toBe('0');
    expect(container.querySelector('[data-testid="fb"]')).not.toBeNull();
    expect(container.querySelector('[data-progress-journey]').style.background).toBe('transparent');
    // Mid-seek is not a frame of the reached place either.
    seeking = true; ct = 13.4;
    fireEvent(v, new Event('canplay'));
    expect(v.style.opacity).toBe('0');
    // The seek lands at the reached place: now the film covers the stills.
    seeking = false;
    fireEvent(v, new Event('seeked'));
    await waitFor(() => expect(v.style.opacity).toBe('1'));
    await waitFor(() => expect(container.querySelector('[data-testid="fb"]')).toBeNull());
  });

  it('no fallback given → the overlay covers with ink from the first paint (the realm cover is unchanged)', async () => {
    enableMotion();
    const { container } = render(<ProgressJourneyOverlay progress={0.4} probe={present} />);
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    expect(container.querySelector('[data-progress-journey]').style.background).not.toBe('transparent');
  });

  it('HOLD: holdVideo keeps the video unrequested (no <video>) over the fallback; releasing it mounts the film', async () => {
    enableMotion();
    const fb = <div data-testid="fb">still</div>;
    const { container, rerender } = render(
      <ProgressJourneyOverlay progress={0.2} probe={present} holdVideo fallback={fb} />,
    );
    await waitFor(() => expect(container.querySelector('[data-progress-journey]')).not.toBeNull());
    expect(container.querySelector('video'), 'no realm video request while held').toBeNull();
    expect(container.querySelector('[data-testid="fb"]')).not.toBeNull();
    expect(container.querySelector('[data-progress-journey]').style.background).toBe('transparent');
    rerender(<ProgressJourneyOverlay progress={0.2} probe={present} holdVideo={false} fallback={fb} />);
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    expect(container.querySelector('[data-testid="fb"]')).not.toBeNull();
  });

  it('tears the <video> down on unmount (no lingering decode)', async () => {
    enableMotion();
    const { container, unmount } = render(<ProgressJourneyOverlay progress={0.3} probe={present} />);
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
    const v = container.querySelector('video');
    const pauseSpy = vi.spyOn(v, 'pause').mockImplementation(() => {});
    v.load = vi.fn();                       // jsdom lacks load(); stub it
    unmount();
    expect(pauseSpy).toHaveBeenCalled();
    expect(v.getAttribute('src')).toBeNull();
    expect(v.load).toHaveBeenCalled();
  });
});
