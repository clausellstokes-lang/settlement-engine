/** @vitest-environment jsdom */
/** importTakenOffPages5.test.jsx: an import taken off is felt on every page (docs/chair/2026-12-25/round-2/after.md, class 10), part 5 of 5; the sweep is tests/helpers/importTakenOffSweep.jsx. */
import { vi } from 'vitest';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { sweepOfImports } from '../helpers/importTakenOffSweep.jsx';

window.matchMedia = vi.fn((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
sweepOfImports(48, 60, mocks);
