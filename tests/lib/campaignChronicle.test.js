/**
 * campaignChronicle.test.js — correctness-2 regression pin (helper totality).
 *
 * requestCampaignChronicle must ALWAYS resolve to a { chronicle? , error? }
 * object and never reject — buildChronicleGrounding and supabase.auth.getSession
 * both run inside the try now. A rejection previously propagated to the panel's
 * bare await and left the paid Chronicle button stuck busy forever.
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi } from 'vitest';

// grounding builder: keep it inert so the test isolates the auth/session limb.
vi.mock('../../src/domain/worldPulse/chronicle.js', () => ({
  buildChronicleGrounding: () => ({ grounded: true }),
}));

// supabase: configured, but getSession REJECTS (a network/transport failure).
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    auth: { getSession: () => Promise.reject(new Error('offline')) },
    functions: { invoke: () => Promise.resolve({ data: {}, error: null }) },
  },
}));

const { supabase } = await import('../../src/lib/supabase.js');
const { requestCampaignChronicle } = await import('../../src/lib/campaignChronicle.js');

describe('requestCampaignChronicle — total (correctness-2)', () => {
  it('resolves with an error object instead of rejecting when getSession throws', async () => {
    const result = await requestCampaignChronicle({ campaign: {}, snapshot: {} });
    expect(result).toBeTruthy();
    expect(typeof result.error).toBe('string');
    expect(result.chronicle).toBeUndefined();
  });

  it('never rejects (the promise settles fulfilled)', async () => {
    await expect(requestCampaignChronicle({ campaign: {}, snapshot: {} })).resolves.toBeDefined();
  });
});

describe('requestCampaignChronicle — the reader gets the site\'s words', () => {
  const FAILED = 'The chronicle was not written. Try again.';
  /** One refused call, as supabase-js hands it over: its own message, the server's answer in the body. */
  const refusedWith = async (status, body) => {
    vi.spyOn(supabase.auth, 'getSession').mockResolvedValueOnce({ data: { session: { access_token: 't' } } });
    vi.spyOn(supabase.functions, 'invoke').mockResolvedValueOnce({
      data: null,
      error: { message: 'Edge Function returned a non-2xx status code', context: new Response(JSON.stringify(body), { status }) },
    });
    return (await requestCampaignChronicle({ campaign: {}, snapshot: {} })).error;
  };

  it('too few credits: what it costs, as the server charges it, and what the reader has', async () => {
    expect(await refusedWith(402, { error: 'insufficient_funds', balance: 1 })).toBe('You need 2 credits for this. You have 1.');
    expect(await refusedWith(402, { error: 'insufficient_funds', balance: 0 })).toBe('You need 2 credits for this. You have 0.');
    const server = readFileSync(new URL('../../supabase/functions/generate-chronicle/index.ts', import.meta.url), 'utf8');
    expect(server).toMatch(/const CHRONICLE_COST = 2;/);
  });

  it('every other failure is the one plain line, never the program\'s message', async () => {
    expect(await refusedWith(502, { error: 'Chronicle generation failed.', refunded: true })).toBe(FAILED);
    expect(await refusedWith(402, { error: 'Credit spend failed' })).toBe(FAILED); // no balance in the answer: nothing was counted
    expect((await requestCampaignChronicle({ campaign: {}, snapshot: {} })).error).toBe(FAILED); // the session read throws
  });
});
