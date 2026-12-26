/** @vitest-environment jsdom */
/** THE PLAYERS' PDF OF A METROPOLIS IN A CRISIS: what is guaranteed, and how it is held, stands in playersPdf.shared.jsx. */
import { afterEach, beforeAll, describe, test, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
vi.unmock('../../src/domain/display/townPrinted.js');
vi.mock('../../src/store/index.js', async () => (await import('../helpers/playersMocks.js')).store());
vi.mock('../../src/lib/supabase.js', async () => (await import('../helpers/playersMocks.js')).server());
vi.mock('../../src/lib/analytics.js', async () => (await import('../helpers/playersMocks.js')).counting());
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('@react-pdf/renderer', async (original) => (await import('../helpers/playersMocks.js')).renderer(original));
import { chainDb } from '../security/migrationChainPglite.js';
import { linkServer } from '../helpers/linkServed.js';
import { provePlayersPdf } from './playersPdf.shared.jsx';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
/** @type {any} */ let serve;
beforeAll(async () => { serve = await linkServer((await chainDb()).db); }, PGLITE_BOOT_TIMEOUT_MS);
afterEach(cleanup);
window.matchMedia ??= /** @type {any} */ ((/** @type {string} */ media) => ({ media, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

provePlayersPdf({ describe, test }, () => serve, [['metropolis', 'pl-24', ['politically_fractured']]]);
