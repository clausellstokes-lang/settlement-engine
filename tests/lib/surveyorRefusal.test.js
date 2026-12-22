/**
 * tests/lib/surveyorRefusal.test.js: what a refused Surveyor request prints. The chat, the Interview and the workshop
 * print a person's sentence and never the program's own message or code, which goes to the console.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { functions: { invoke } } }));
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: {} }));

import { askAnalyst } from '../../src/lib/aiAnalyst.js';
import { askInterview } from '../../src/lib/interview.js';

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
