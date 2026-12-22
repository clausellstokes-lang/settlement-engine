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
import { askInterview } from '../../src/lib/interview.js';
import { compileCustomContent } from '../../src/lib/surveyorWrite.js';
import { PLAN_REFUSALS } from '../../src/lib/surveyorRefusal.js';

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
