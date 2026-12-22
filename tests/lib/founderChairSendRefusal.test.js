/**
 * founderChairSendRefusal.test.js: a letter that does not go says one line, with an act (NEW WORDS 2, row 28).
 *
 * The server's own words are never printed, and nothing names a "letterbox".
 */
import { afterEach, describe, expect, test, vi } from 'vitest';

const seam = vi.hoisted(() => ({ configured: true, insert: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  get isConfigured() { return seam.configured; },
  supabase: { from: () => ({ insert: (row) => seam.insert(row) }) },
}));

import { submitChairRequest } from '../../src/lib/founderChairRequest.js';

const LETTER = { userId: 'u1', email: 'a@b.c', answers: {} };
const LINE = 'Your letter was not sent. Try again.';

afterEach(() => { seam.configured = true; seam.insert = null; });

describe('the letter that does not go', () => {
  test('a refusal by the server, a thrown failure and an absent server each say the one line', async () => {
    seam.insert = async () => ({ error: { message: 'new row violates row-level security policy' } });
    expect(await submitChairRequest(LETTER)).toEqual({ ok: false, error: LINE });
    seam.insert = async () => { throw new Error('Failed to fetch'); };
    expect(await submitChairRequest(LETTER)).toEqual({ ok: false, error: LINE });
    seam.configured = false;
    expect(await submitChairRequest(LETTER)).toEqual({ ok: false, error: LINE });
  });

  test('positive control: a letter that goes says nothing', async () => {
    seam.insert = async () => ({ error: null });
    expect(await submitChairRequest(LETTER)).toEqual({ ok: true, error: null });
  });
});
