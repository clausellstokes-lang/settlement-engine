/** @vitest-environment jsdom */
/**
 * errorReporter.test.js — pins the in-session dedup + sampling cap added for the
 * production error-reporting hardening. These guard the NETWORK send only: the
 * local console.error is unconditional (a dev breadcrumb), but a render-loop
 * crash must not fire hundreds of identical beacons at the sink.
 *
 * Where a report goes, that it holds nothing of a user's, and which settlement it names are pinned here too.
 *
 * ENDPOINT is captured at module-eval from the build's env, so every test
 * stubs the env then re-imports the module fresh (vi.resetModules).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ENDPOINT = 'https://sink.test/report';

/** Fresh module with the endpoint configured + a mock sendBeacon; returns the beacon spy. */
async function loadWithEndpoint(url = ENDPOINT) {
  vi.resetModules();
  vi.stubEnv('VITE_ERROR_REPORT_URL', url);
  const beacon = vi.fn(() => true);
  Object.defineProperty(globalThis.navigator, 'sendBeacon', { value: beacon, configurable: true });
  const mod = await import('../../src/lib/errorReporter.js');
  // Fresh module per test (vi.resetModules) → the in-memory dedup Set + counter
  // start empty; no reset export needed.
  return { beacon, reportError: mod.reportError, setCrashForensics: mod.setCrashForensics };
}

/** An Error with a deterministic stack so the signature is stable across calls. */
function errAt(message, frame = 'at foo (app.js:1:1)') {
  const e = new Error(message);
  e.stack = `Error: ${message}\n    ${frame}`;
  return e;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('errorReporter dedup + sampling cap', () => {
  it('sends a given signature at most once per session (dedup)', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    reportError(errAt('boom'));
    reportError(errAt('boom'));
    reportError(errAt('boom'));
    expect(beacon).toHaveBeenCalledTimes(1);
  });

  it('sends distinct signatures separately', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    reportError(errAt('boom-a'));
    reportError(errAt('boom-b'));
    expect(beacon).toHaveBeenCalledTimes(2);
  });

  it('caps total reports at 25 per session even with all-distinct signatures', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    for (let i = 0; i < 40; i++) reportError(errAt(`boom-${i}`));
    expect(beacon).toHaveBeenCalledTimes(25);
  });

  it('never touches the network when no endpoint is configured', async () => {
    const { beacon, reportError } = await loadWithEndpoint('');
    reportError(errAt('boom'));
    expect(beacon).not.toHaveBeenCalled();
  });

  // [security-3] The reported url must be origin+pathname only — never the query
  // string or fragment. The founder-transfer cooling email's one-click abort link is
  // /account?section=subscription&transfer_case=<id>&transfer_abort=<token>; a client
  // crash on that page must NOT persist the single-use abort token into client_error_events.
  it('strips the query string + fragment from the reported url (never leaks a token)', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const TOKEN = 'abrt_SECRET_9f3c2a1b';
    window.history.pushState({}, '', `/account?section=subscription&transfer_abort=${TOKEN}#frag`);
    reportError(errAt('crash while aborting'));
    expect(beacon).toHaveBeenCalledTimes(1);
    const body = JSON.parse(beacon.mock.calls[0][1]);
    expect(body.url).toBe(window.location.origin + '/account');
    expect(body.url).not.toContain(TOKEN);
    expect(body.url).not.toContain('transfer_abort');
    expect(body.url).not.toContain('?');
    expect(body.url).not.toContain('#');
  });
});

// ── WHERE IT GOES ─────────────────────────────────────────────────────────────
describe('the address a report goes to', () => {
  /** @param {{ url?: string, base?: string, prod: boolean }} build @returns {Promise<any[][]>} the calls of the beacon */
  async function sentBy({ url = '', base = '', prod }) {
    vi.stubEnv('PROD', prod);
    vi.stubEnv('VITE_SUPABASE_URL', base);
    const { beacon, reportError } = await loadWithEndpoint(url);
    reportError(errAt('boom'));
    return beacon.mock.calls;
  }

  it("is the sink of the site's own database in a production build, with or without a last stroke", async () => {
    for (const base of ['https://db.test', 'https://db.test/']) {
      expect((await sentBy({ base, prod: true }))[0][0]).toBe('https://db.test/functions/v1/log-client-error');
    }
  });

  it('is the address that was set, where one was', async () => {
    expect((await sentBy({ url: ENDPOINT, base: 'https://db.test', prod: true }))[0][0]).toBe(ENDPOINT);
  });

  it('is none on a development server and none in a copy without a database', async () => {
    expect(await sentBy({ base: 'https://db.test', prod: false })).toHaveLength(0);
    expect(await sentBy({ prod: true })).toHaveLength(0);
  });
});

// ── WHICH SETTLEMENT ──────────────────────────────────────────────────────────
// Set to the new truth on 2026-12-25: the tick and the flags are no longer sent. The Privacy page's sentence on
// crash reports names a settlement's seed and neither of them, and the sink never stored them.
const MINTED = 'mox1k2x4001a1b2c3d4e5f6g7h8i9j0k1l2m3'.slice(0, 24);
const OTHER = 'mox1k2x4002z1b2c3d4e5f6g7h8i9j0k1l2m3'.slice(0, 24);

describe("the settlement's seed, and nothing else of it", () => {
  /** @returns {any} the last body sent */
  const last = (beacon) => JSON.parse(beacon.mock.calls.at(-1)[1]);

  it('comes from the store when the caller names none', async () => {
    const { beacon, reportError, setCrashForensics } = await loadWithEndpoint();
    setCrashForensics(() => ({ seed: 'mossgate-004', tick: 137, flags_on: ['heirsEnabled'] }));
    reportError(errAt('crash in a known settlement'));
    expect(last(beacon).forensics).toEqual({ seed: 'mossgate-004' });
    expect(last(beacon)).toHaveProperty('release');
  });

  it('comes from the caller when they hand it in: null too, and then the store is not asked', async () => {
    const { beacon, reportError, setCrashForensics } = await loadWithEndpoint();
    const asked = vi.fn(() => ({ seed: 'mossgate-004' }));
    setCrashForensics(asked);
    reportError(errAt('of this one'), { seed: MINTED });
    expect(last(beacon).forensics).toEqual({ seed: MINTED });
    reportError(errAt('of a shared copy'), { seed: null });
    expect(last(beacon).forensics).toEqual({});
    reportError(errAt('of one without a seed'), { seed: undefined });
    expect(last(beacon).forensics).toEqual({});
    expect(asked).not.toHaveBeenCalled();
  });

  it('a provider that hands over a whole world gives its seed alone', async () => {
    const { beacon, reportError, setCrashForensics } = await loadWithEndpoint();
    setCrashForensics(() => ({
      seed: MINTED,
      worldState: { npcs: [{ name: 'Reeve of Harrowmoor', bonds: [1, 2, 3] }], tick: 5 },
      settlement: { name: "Kelder's Reach", population: 4410 },
      email: 'player@example.com',
      userId: 'auth-uuid-1234',
      npcs: [{ secret: 'covert corruption' }],
    }));
    reportError(errAt('crash with a fat provider'));
    expect(last(beacon).forensics).toEqual({ seed: MINTED });
    const wire = beacon.mock.calls[0][1];
    for (const leak of ['npcs', 'worldState', 'population', 'covert corruption', 'player@example.com', 'auth-uuid-1234', 'Kelder']) {
      expect(wire).not.toContain(leak);
    }
  });

  it("a seed somebody typed, a realm's and an object are none", async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const typed = ['My typed name', 'typed', 'world-pulse:My typed name', { nested: 'obj' }, 42, '', 'greenhill-2024', 'thegreendragon', 'mountainvalley'];
    for (const seed of typed) {
      reportError(errAt(`of ${JSON.stringify(seed)}`), { seed });
      expect(last(beacon).forensics, JSON.stringify(seed)).toEqual({});
    }
    expect(beacon).toHaveBeenCalledTimes(typed.length);
  });

  it('a throwing or absent provider gives none, and the report still goes', async () => {
    const { beacon, reportError, setCrashForensics } = await loadWithEndpoint();
    reportError(errAt('no provider'));
    expect(last(beacon).forensics).toEqual({});
    setCrashForensics(() => { throw new Error('provider blew up'); });
    reportError(errAt('throwing provider'));
    expect(last(beacon).forensics).toEqual({});
    expect(beacon).toHaveBeenCalledTimes(2);
  });

  it('the same fault in a second settlement is told too, and once', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    for (const seed of [MINTED, OTHER, MINTED, OTHER]) reportError(errAt('boom'), { kind: 'dossier.page.power', seed });
    expect(beacon.mock.calls.map(([, wire]) => JSON.parse(wire).forensics.seed)).toEqual([MINTED, OTHER]);
  });
});

// ── NOTHING OF A USER'S ───────────────────────────────────────────────────────
describe("an error's text leaves without a name, a sentence or a value", () => {
  const NAME = 'Marlow Quill';
  const SENTENCE = "The miller's daughter keeps the keys";
  const GOOD = 'Moonberry Cheese';

  /** What `throwing` throws, as it is sent. @param {() => unknown} throwing */
  async function told(throwing) {
    const { beacon, reportError } = await loadWithEndpoint();
    try { throwing(); } catch (e) { reportError(e); }
    return { wire: beacon.mock.calls[0][1], body: JSON.parse(beacon.mock.calls[0][1]) };
  }

  it('whatever the engine quotes and however: assignment, reading, `in`, JSON, RegExp, BigInt, our own', async () => {
    const cases = {
      assignment: () => { 'use strict'; /** @type {any} */ (SENTENCE).name = 1; },
      reading: () => /** @type {any} */ (undefined)[GOOD],
      in: () => 'x' in /** @type {any} */ (SENTENCE),
      json: () => JSON.parse(`"The "ollde" ${SENTENCE}`),
      regexp: () => new RegExp(`(${NAME}`),
      bigint: () => BigInt(SENTENCE),
      quoted: () => { throw new Error(`Unknown institution "${GOOD}" of ${NAME}`); },
      unquoted: () => { throw new Error(`${NAME} was not found: ${SENTENCE}`); },
      lines: () => { throw new Error(`one\n${SENTENCE}\n    at ${NAME}\n    at the mill`); },
      string: () => { throw SENTENCE; },
      record: () => { throw { name: NAME, message: SENTENCE, code: GOOD, stack: `${NAME}\n${SENTENCE}` }; },
      changed: () => { const e = new Error(SENTENCE); e.message = 'other'; throw e; },
    };
    for (const [label, throwing] of Object.entries(cases)) {
      const { wire } = await told(throwing);
      for (const word of ['Marlow', 'Quill', 'miller', 'daughter', 'keys', 'Moonberry', 'Cheese', '"x"', 'ollde']) {
        // the frames of this test hold its own file's path and none of the words
        expect(wire, `${label}: ${word}`).not.toContain(word);
      }
    }
  });

  it('what is left says what kind of fault it was', async () => {
    expect((await told(() => /** @type {any} */ (undefined)[GOOD])).body.message).toBe('TypeError: Cannot read properties of undefined (reading …');
    expect((await told(() => { throw Object.assign(new Error(`${NAME} is null`), { name: 'PostgrestError', code: 'PGRST116' }); })).body.message)
      .toBe('PostgrestError: PGRST116: … is null');
    expect((await told(() => { throw new Error('Minified React error #418; visit https://react.dev/errors/418?args[]=Marlow'); })).body.message)
      .toBe('Error: Minified React error #418; …');
  });

  it('the stack is sent as frames alone, without the line that repeats the text and without what follows a path', async () => {
    const { body } = await told(() => {
      const e = new Error(SENTENCE);
      e.stack = `Error: ${SENTENCE}\n    at forge (https://site.test/a.js?t=Marlow:1:2)\n    at async https://site.test/b.js:3:4\ndraw@https://site.test/c.js:5:6`;
      throw e;
    });
    expect(body.stack).toBe('    at forge (https://site.test/a.js:1:2)\n    at async https://site.test/b.js:3:4\ndraw@https://site.test/c.js:5:6');
  });

  it("a maker's page is told by its pattern, every other page by its address", async () => {
    window.history.pushState({}, '', '/gallery/by/marlow-quill');
    expect((await told(() => { throw new Error('a'); })).body.url).toBe(`${window.location.origin}/gallery/by/:id`);
    window.history.pushState({}, '', '/settlements/abc-1');
    expect((await told(() => { throw new Error('a'); })).body.url).toBe(`${window.location.origin}/settlements/abc-1`);
    window.history.pushState({}, '', '/');
  });
});

// ── BENIGN BROWSER NOTICES ───────────────────────────────────────────────────
// "ResizeObserver loop completed with undelivered notifications." is posted to
// window.onerror by the engine itself when an observer callback changes layout;
// the deferred notifications are delivered on the next frame, so nothing is lost
// and there is nothing to act on. A desktop Realm mount reported it TWICE, which
// both buried real console errors and spent two of the 25 per-session beacons on
// a non-event. It must leave by BOTH doors — the local console.error and the
// network send — while every other error keeps both.
//
// It is DROPPED, NOT ERASED. A silent suppression is how a genuine runaway
// observer loop becomes invisible, so the first match per page load leaves one
// console.debug naming the class; later matches are silent (a real loop fires
// every frame, and a per-match breadcrumb would be the flood the filter exists to
// stop). Nothing about the beacon path changes: a notice is never reported.
describe('benign browser notices are not application errors', () => {
  const NOTICES = [
    'ResizeObserver loop completed with undelivered notifications.', // current spelling
    'ResizeObserver loop limit exceeded',                            // older spelling
  ];

  /** Silence + spy BOTH console levels the filter touches. */
  function spyConsole() {
    return {
      logged: vi.spyOn(console, 'error').mockImplementation(() => {}),
      debugged: vi.spyOn(console, 'debug').mockImplementation(() => {}),
    };
  }

  // One parameterless test looping over NOTICES in its body, with a per-notice
  // assertion label — NOT `it.each`. A registration callback that declares a row
  // parameter parks the whole file in the lighting census's each-family debt
  // (tests/lint/sovereigntyLightingContract.walker.test.js), whose ceiling only
  // ever shrinks. Every notice and every assertion is kept.
  it('drops each known notice from the error log AND the network', async () => {
    const { logged, debugged } = spyConsole();
    for (const notice of NOTICES) {
      // Per-notice isolation: a fresh module (so the once-per-page-load debug
      // breadcrumb re-arms) and counters cleared, since vi.spyOn hands back the
      // SAME spy on a second call and its calls would otherwise accumulate.
      logged.mockClear();
      debugged.mockClear();
      const { beacon, reportError } = await loadWithEndpoint();
      // The window 'error' listener forwards `e.error || e.message`; this notice
      // carries no Error object, so a bare string is what actually arrives.
      reportError(notice, { kind: 'window.error' });
      expect(beacon, notice).not.toHaveBeenCalled();
      expect(logged, notice).not.toHaveBeenCalled();
      // …but the suppression itself is discoverable, once, at debug level.
      expect(debugged, notice).toHaveBeenCalledTimes(1);
      expect(String(debugged.mock.calls[0][0]), notice).toContain('ResizeObserver loop');
      expect(debugged.mock.calls[0][1], notice).toBe(notice);
    }
  });

  it('announces the dropped class ONCE per page load, however many notices arrive', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const { logged, debugged } = spyConsole();
    // A real runaway loop fires this on every frame: the breadcrumb must not flood.
    for (let i = 0; i < 50; i++) {
      reportError('ResizeObserver loop completed with undelivered notifications.', { kind: 'window.error' });
    }
    expect(debugged).toHaveBeenCalledTimes(1);
    expect(logged).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });

  it('tolerates the browser envelope (an Uncaught prefix, a missing/extra full stop)', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const { logged, debugged } = spyConsole();
    reportError('Uncaught ResizeObserver loop completed with undelivered notifications', { kind: 'window.error' });
    reportError('ResizeObserver loop limit exceeded.', { kind: 'window.error' });
    reportError(new Error('ResizeObserver loop completed with undelivered notifications.'));
    expect(beacon).not.toHaveBeenCalled();
    expect(logged).not.toHaveBeenCalled();
    expect(debugged).toHaveBeenCalledTimes(1); // all three matched; one breadcrumb
  });

  it('still reports a REAL error that merely mentions ResizeObserver', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const { logged, debugged } = spyConsole();
    reportError(errAt('ResizeObserver callback threw: cannot read properties of null'));
    expect(beacon).toHaveBeenCalledTimes(1);
    expect(logged).toHaveBeenCalledTimes(1);
    expect(debugged).not.toHaveBeenCalled(); // not a suppression — nothing to announce
    // Set to the new truth on 2026-12-25: a word the reporter does not know is not sent.
    expect(JSON.parse(beacon.mock.calls[0][1]).message)
      .toBe('Error: … cannot read properties of null');
  });

  it('leaves every unrelated error on both paths, and adds no debug noise', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const { logged, debugged } = spyConsole();
    reportError(errAt('the forge stalled'));
    expect(beacon).toHaveBeenCalledTimes(1);
    expect(logged).toHaveBeenCalledTimes(1);
    expect(debugged).not.toHaveBeenCalled();
  });
});

describe('where a crash happened', () => {
  it("carries the visit's ID as sessionId.js keeps it, the page's pattern and the browser's family", async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    const { getSessionId } = await import('../../src/lib/sessionId.js');
    const visit = getSessionId();
    window.history.pushState({}, '', '/settlements/abc-123?key=1');
    reportError(errAt('boom'));
    const body = JSON.parse(beacon.mock.calls[0][1]);
    expect(body.sessionId).toBe(visit);
    expect(body.page).toBe('/settlements/:id');
    expect(body.browser).toBe('other'); // jsdom's own line names no family
    window.history.pushState({}, '', '/');
    sessionStorage.clear();
  });

  it('carries no visit when usage events are switched off, or before one has begun', async () => {
    const { beacon, reportError } = await loadWithEndpoint();
    reportError(errAt('before a visit'));
    const { getSessionId } = await import('../../src/lib/sessionId.js');
    const { setConsent } = await import('../../src/lib/consent.js');
    getSessionId();
    setConsent({ essential: false });
    reportError(errAt('switched off'));
    expect(beacon).toHaveBeenCalledTimes(2);
    for (const [, wire] of beacon.mock.calls) expect(JSON.parse(wire).sessionId).toBeUndefined();
    setConsent({ essential: true });
    sessionStorage.clear();
  });
});
