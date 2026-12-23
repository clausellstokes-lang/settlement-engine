/**
 * engineGenerateBodyRead.test.js — THE WHOLE-BODY CAP IS HELD BEFORE AND WHILE THE BODY IS READ
 * (the sixteenth chair's ruling on part C, engine-generate, 2026-12-06).
 *
 * Driven on the REAL handler (bundled by e2e/support/engineFunction.js). The guarantee:
 *   - a request whose `content-length` exceeds the whole-body cap (2 MiB) is answered 413 with
 *     the reply the function gives an oversized body today, and NOT ONE byte of its body is read;
 *   - a request with no `content-length`, or with one its body does not match, is read with a
 *     byte limit and answered the same 413 as soon as the cap is passed: the bytes read never
 *     exceed the cap by more than the one chunk that passed it;
 *   - an honest body is served as today (a declared length that matches; a streamed body under
 *     the cap with no declared length).
 * The bodies are derive calls, an account's own, so they are sent signed in.
 * The same arms run under Deno in supabase/functions/engine-generate/index.test.ts (CI).
 */
import { describe, it, expect, beforeAll } from 'vitest';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const CAP = 2 * 1024 * 1024;
const CHUNK = 64 * 1024;
const TOO_LARGE = { error: 'payload_too_large', maxBytes: CAP };

/** @type {(req: Request, deps?: object) => Promise<Response>} */
let handleEngineGenerate;
/** @type {(opts?: { underRate?: boolean, users?: Record<string, string> }) => () => object} */
let adminDouble;

beforeAll(async () => {
  const support = await import('../../e2e/support/engineFunction.js');
  ({ handleEngineGenerate } = await support.loadEngineFunction());
  adminDouble = support.adminDouble;
}, 120_000);

/**
 * A body of `total` bytes served in CHUNK pieces, counting what the reader pulls.
 * @param {Uint8Array} bytes
 */
function countingStream(bytes) {
  const seen = { pulled: 0, done: false };
  let at = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (at >= bytes.length) { seen.done = true; controller.close(); return; }
      const piece = bytes.subarray(at, at + CHUNK);
      at += piece.length;
      seen.pulled += piece.length;
      controller.enqueue(piece);
    },
  }, { highWaterMark: 0 });
  return { stream, seen };
}

/** A JSON body of about `size` bytes (a generate call whose config carries a pad). */
function jsonBytes(size) {
  const head = '{"op":"derive","seed":"s","config":{"settType":"thorp"},"pins":{"pad":"';
  const tail = '"}}';
  return new TextEncoder().encode(head + 'x'.repeat(Math.max(0, size - head.length - tail.length)) + tail);
}

/** @param {Uint8Array} bytes @param {Record<string, string>} headers */
function streamed(bytes, headers = {}) {
  const { stream, seen } = countingStream(bytes);
  const req = new Request('https://edge.test/functions/v1/engine-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': UA, 'cf-connecting-ip': '203.0.113.9', Authorization: 'Bearer jwt-u1', ...headers },
    body: stream,
    duplex: 'half',
  });
  return { req, seen };
}

async function answer(req) {
  let made = 0;
  const admin = adminDouble({ users: { 'jwt-u1': 'user-1' } });
  const res = await handleEngineGenerate(req, { adminClient: () => { made += 1; return admin(); } });
  return { status: res.status, reply: await res.json(), made };
}

describe('the whole-body cap is held before and while the body is read', () => {
  it('a declared content-length past the cap is 413 before any byte of the body is read', async () => {
    const bytes = jsonBytes(2 * CAP);
    const { req, seen } = streamed(bytes, { 'content-length': String(bytes.length) });
    const { status, reply, made } = await answer(req);
    expect(status).toBe(413);
    expect(reply).toEqual(TOO_LARGE);
    expect(seen.pulled, 'no byte of the body was read').toBe(0);
    expect(made).toBe(0);
  }, 120_000);

  it('no content-length: the body is read only until the cap is passed, then 413', async () => {
    const { req, seen } = streamed(jsonBytes(4 * CAP));
    const { status, reply, made } = await answer(req);
    expect(status).toBe(413);
    expect(reply).toEqual(TOO_LARGE);
    expect(seen.pulled, `read ${seen.pulled} bytes`).toBeLessThanOrEqual(CAP + CHUNK);
    expect(seen.done).toBe(false);
    expect(made).toBe(0);
  }, 120_000);

  it('a content-length the body does not match is read with the same limit, then 413', async () => {
    const { req, seen } = streamed(jsonBytes(4 * CAP), { 'content-length': '1024' });
    const { status, reply } = await answer(req);
    expect(status).toBe(413);
    expect(reply).toEqual(TOO_LARGE);
    expect(seen.pulled, `read ${seen.pulled} bytes`).toBeLessThanOrEqual(CAP + CHUNK);
    expect(seen.done).toBe(false);
  }, 120_000);

  it('an honest body is served as today: a matching content-length, and a streamed body under the cap', async () => {
    const plain = new TextEncoder().encode(JSON.stringify({ op: 'derive', seed: 's', config: { settType: 'thorp' } }));
    const declared = streamed(plain, { 'content-length': String(plain.length) });
    const first = await answer(declared.req);
    expect(first.status, JSON.stringify(first.reply).slice(0, 200)).toBe(200);
    expect(declared.seen.done).toBe(true);
    const big = jsonBytes(CAP - 64);
    const open = streamed(big);
    const second = await answer(open.req);
    expect(second.status, JSON.stringify(second.reply).slice(0, 200)).toBe(200);
    expect(open.seen.pulled).toBe(big.length);
  }, 240_000);
});
