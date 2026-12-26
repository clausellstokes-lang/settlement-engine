/**
 * generate-narrative/register.ts: the page's own scrub of what the model wrote (src/lib/ai.js :: scrubClerkRegister, a test
 * holds the two together): a long dash becomes a comma, an exclamation mark a full stop. The page applies it to every text it
 * receives; the server applies it too, so that the text it keeps is letter for letter the text the page shows.
 */
export function scrubRegister<T>(v: T): T {
  if (typeof v === 'string') return v.replace(/\s*—\s*/g, ', ').replace(/!/g, '.') as unknown as T;
  if (Array.isArray(v)) return v.map(scrubRegister) as unknown as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = scrubRegister(x);
    }
    return out as T;
  }
  return v;
}
