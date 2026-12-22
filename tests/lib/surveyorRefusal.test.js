/**
 * tests/lib/surveyorRefusal.test.js: what a refused Surveyor request prints. The chat, the Interview and the workshop
 * print a person's sentence and never the program's own message or code, which goes to the console.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { functions: { invoke } } }));
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: {} }));

import { readFileSync } from 'node:fs';
import { askAnalyst } from '../../src/lib/aiAnalyst.js';
import { refusalForClass } from '../../supabase/functions/ai-analyst/providerErrors.ts';
import { killSwitchRefusal } from '../../supabase/functions/_shared/surveyorStage.ts';
import { askInterview } from '../../src/lib/interview.js';
import { compileCustomContent } from '../../src/lib/surveyorWrite.js';
import { CLASS_SENTENCES, KEPT_SENTENCES, NO_SESSION_SENTENCE, PLAN_REFUSALS, SIGNED_OUT_SENTENCE } from '../../src/lib/surveyorRefusal.js';

/** The three transports, each through its own library. */
const TRANSPORTS = [
  ['the chat', () => askAnalyst({ question: 'Who rules here?' })],
  ['the Interview', () => askInterview({ question: 'Who rules here?' })],
  ['the workshop', () => compileCustomContent({ intent: 'a smoky tavern' })],
];
/** The service's refusal as supabase-js hands it over. */
const refuse = (status, body) => invoke.mockResolvedValue({
  data: null,
  error: Object.assign(new Error('Edge Function returned a non-2xx status code'), { context: { status, json: async () => body } }),
});
const SERVED = ['ai-analyst', 'interview', 'custom-content', 'interpret-session', 'surveyor-autonomy', 'construct-settlement', 'construct-realm']
  .map((slug) => readFileSync(`supabase/functions/${slug}/index.ts`, 'utf8'));

let warn;
beforeEach(() => { warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); invoke.mockReset(); });

describe('the service was not reached (rows 1768 and 1769)', () => {
  const RAW = 'Failed to send a request to the Edge Function';
  for (const [name, ask] of [['the analyst', askAnalyst], ['the Interview', askInterview]]) {
    it(`${name} says the question was not answered, and the raw message goes to the console`, async () => {
      invoke.mockResolvedValue({ data: null, error: Object.assign(new Error(RAW), { context: new TypeError('fetch failed') }) });
      expect((await ask({ question: 'Who rules here?' })).error).toBe('The question was not answered. Try again.');
      expect(warn.mock.calls.flat().join(' ')).toContain(RAW);
    });
  }
});

describe('a plan with no Surveyor (row 1822)', () => {
  it('every key is the sentence a function sends today, one for each of the seven', () => {
    const sent = SERVED.map((src) => PLAN_REFUSALS.filter((s) => src.includes(`json({ error: '${s}' }, 403, cors)`)));
    expect(sent.map((s) => s.length)).toEqual([1, 1, 1, 1, 1, 1, 1]);
    expect([...new Set(sent.flat())].sort()).toEqual([...PLAN_REFUSALS].sort());
  });

  for (const [name, send] of TRANSPORTS) {
    it(`${name} names the plans that have it, whichever function refused`, async () => {
      for (const error of PLAN_REFUSALS) {
        refuse(403, { error });
        expect(await send()).toMatchObject({ error: 'The Surveyor comes with Cartographer and Founder.', refusalKind: 'tier' });
      }
    });
  }
});

describe('the service refuses the request itself (row 1823)', () => {
  const UNAVAILABLE = 'The Surveyor is unavailable. Wait a while, then try again.';
  const CASES = [
    [401, 'session_superseded', SIGNED_OUT_SENTENCE],
    [401, 'Unauthorized', 'You are signed out. Sign in, then try again.'],
    [401, 'Missing authorization', NO_SESSION_SENTENCE],
    [403, 'Account is not active', 'This account is not active, so the Surveyor cannot be used.'],
    [413, 'too_large', 'That is too long to send at once. Shorten it, then try again.'],
    [400, 'invalid_json', UNAVAILABLE],
    [400, 'Missing construction request', UNAVAILABLE],
    [400, 'player request carried a non-player-safe slice', UNAVAILABLE],
    [409, 'custom_content_manifest_stale', UNAVAILABLE],
    [500, 'The construct-settlement request failed. Please try again.', UNAVAILABLE],
    [418, 'a code nobody has written yet', UNAVAILABLE],
  ];
  for (const [name, send] of TRANSPORTS) {
    it(`${name} prints a sentence for each code, and the code goes to the console`, async () => {
      for (const [status, error, sentence] of CASES) {
        refuse(status, { error });
        expect((await send()).error, error).toBe(sentence);
        expect(warn.mock.calls.at(-1).join(' ')).toContain(error);
      }
    });

    it(`${name} answers a refusal with no readable body in the same words`, async () => {
      invoke.mockResolvedValue({ data: null, error: Object.assign(new Error('non-2xx'), { context: { status: 504, json: async () => { throw new Error('html'); } } }) });
      expect((await send()).error).toBe(UNAVAILABLE);
    });

    it(`${name} still prints what the service says of credits and limits`, async () => {
      for (const error of KEPT_SENTENCES) {
        refuse(402, { error });
        expect((await send()).error).toBe(error);
      }
    });
  }

  it('the workshop, not reached at all, says the same and not the transport\'s English', async () => {
    invoke.mockResolvedValue({ data: null, error: Object.assign(new Error('Failed to send a request to the Edge Function'), { context: new TypeError('fetch failed') }) });
    expect((await compileCustomContent({ intent: 'a smoky tavern' })).error).toBe(UNAVAILABLE);
  });

  it('every kept sentence is one the service sends today', () => {
    const all = [...SERVED, ...['ai-analyst/byok.ts', '_shared/rateLimit.ts'].map((f) => readFileSync(`supabase/functions/${f}`, 'utf8'))].join('\n');
    expect(KEPT_SENTENCES.filter((s) => !all.includes(s))).toEqual([]);
  });
});

describe("the person's own key, cap or pause, and a stage switched off (row 1825)", () => {
  const { stage_disabled: STAGE, ...REFUSALS } = CLASS_SENTENCES;
  const STATUS = { cap: 402, paused: 403 };
  for (const [name, send] of TRANSPORTS) {
    it(`${name} prints each class's own sentence, from the refusal the service builds`, async () => {
      for (const [cls, sentence] of Object.entries(REFUSALS)) {
        const r = refusalForClass(cls, { window: 'daily_token' });
        expect(r.class, 'a class the service knows').toBe(cls);
        refuse(STATUS[cls] ?? 502, { error: r.message, refused: true, refusalClass: r.class, doors: r.doors });
        expect((await send()).error).toBe(sentence);
      }
    });
  }

  it('a stage switched off says it is paused, and the workshop keeps its class and doors', async () => {
    const r = killSwitchRefusal('custom_content');
    refuse(503, { error: r.message, refused: true, refusalClass: r.refusalClass, doors: r.doors });
    expect(await compileCustomContent({ intent: 'a smoky tavern' }))
      .toMatchObject({ error: STAGE, refusalClass: 'stage_disabled', doors: r.doors });
  });

  it('a class nobody has named yet prints the plain sentence', async () => {
    refuse(502, { error: 'some new sentence', refusalClass: 'new_class' });
    expect((await askAnalyst({ question: 'Who rules here?' })).error).toBe('The Surveyor is unavailable. Wait a while, then try again.');
  });
});
