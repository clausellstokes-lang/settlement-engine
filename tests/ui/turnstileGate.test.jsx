/**
 * @vitest-environment jsdom
 *
 * tests/ui/turnstileGate.test.jsx: the widget of the check that a person is there, and the four states it tells its form
 * (components/perimeter/TurnstileGate.jsx).
 */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TurnstileGate, { ANSWER_LIMIT_MS } from '../../src/components/perimeter/TurnstileGate.jsx';
import { turnstileStandIn } from '../helpers/turnstileStandIn.js';

let cloudflare;
let told;
let resetRef;

const gate = (props = {}) => (
  <TurnstileGate action="signin" onState={(...said) => told.push(said.filter((v) => v !== undefined))} resetRef={resetRef} {...props} />
);
const wait = (ms) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'a-key');
  cloudflare = turnstileStandIn();
  told = [];
  resetRef = { current: null };
});
afterEach(() => {
  cleanup();
  cloudflare.leave();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('the script', () => {
  it('is asked for when the form opens, once for two forms, and the widget is drawn with the build\'s key', async () => {
    render(<>{gate()}{gate({ resetRef: undefined })}</>);
    expect(cloudflare.tags()).toHaveLength(1);
    await cloudflare.load();
    expect(cloudflare.widgets.size).toBe(2);
    expect(cloudflare.last()).toMatchObject({ sitekey: 'a-key', action: 'signin', appearance: 'interaction-only', 'refresh-expired': 'auto' });
  });

  it.each([['does not load', 'fail'], ['loads and brings no widget', 'loadEmpty']])('that %s is blocked, its tag taken away, and a new try loads it anew', async (_what, how) => {
    const { rerender } = render(gate());
    await cloudflare[how]();
    expect(told).toEqual([['blocked']]);
    expect(cloudflare.tags()).toHaveLength(0);
    rerender(gate({ attempt: 1 }));
    expect(cloudflare.tags()).toHaveLength(1);
    await cloudflare.load();
    const token = await cloudflare.answer();
    expect(told.at(-1)).toEqual(['ready', token]);
  });

  it('that never answers is blocked at the limit, not before', async () => {
    render(gate());
    await wait(ANSWER_LIMIT_MS - 1);
    expect(told).toEqual([]);
    await wait(1);
    expect(told).toEqual([['blocked']]);
    expect(cloudflare.tags()).toHaveLength(0);
  });
});

describe('the widget', () => {
  it('with no answer is blocked at the limit; an answer that comes after all is taken', async () => {
    render(gate());
    await cloudflare.load();
    await cloudflare.call('error-callback');
    await wait(ANSWER_LIMIT_MS);
    expect(told).toEqual([['blocked']]);
    const token = await cloudflare.answer();
    expect(told.at(-1)).toEqual(['ready', token]);
  });

  it('is not blocked while the person is solving a challenge, and is drawn in the form\'s flow only then', async () => {
    const { container } = render(gate());
    await cloudflare.load();
    expect(container.firstChild.style.position).toBe('absolute');
    await cloudflare.call('before-interactive-callback');
    expect(container.firstChild.style.position).toBe('');
    await wait(ANSWER_LIMIT_MS * 6);
    expect(told).toEqual([['waiting']]);
    const token = await cloudflare.answer();
    await cloudflare.call('after-interactive-callback');
    await wait(ANSWER_LIMIT_MS * 2);
    expect(told.at(-1)).toEqual(['ready', token]);
  });

  it('says that its token expired, and gives the new one it gets by itself', async () => {
    render(gate());
    await cloudflare.load();
    await cloudflare.answer();
    await cloudflare.call('expired-callback');
    expect(told.at(-1)).toEqual(['expired']);
    const token = await cloudflare.answer();
    expect(told.at(-1)).toEqual(['ready', token]);
  });

  it('is asked for a new token by its form, waits for it, and leaves with its form', async () => {
    const onGone = vi.fn();
    const { unmount } = render(gate({ onGone }));
    await cloudflare.load();
    await cloudflare.answer();
    act(() => { resetRef.current(); });
    expect(cloudflare.resets).toHaveLength(1);
    expect(told.at(-1)).toEqual(['waiting']);
    await wait(ANSWER_LIMIT_MS);
    expect(told.at(-1)).toEqual(['blocked']);
    unmount();
    expect(cloudflare.widgets.size).toBe(0);
    expect(resetRef.current).toBeNull();
    expect(onGone).toHaveBeenCalledTimes(1);
  });

  it('takes its compact drawing in a form narrower than itself', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(276);
    render(gate());
    await cloudflare.load();
    expect(cloudflare.last().size).toBe('compact');
    width.mockReturnValue(320);
    render(gate());
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(cloudflare.last().size).toBe('normal');
    width.mockRestore();
  });
});
