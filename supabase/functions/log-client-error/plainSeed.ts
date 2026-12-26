/**
 * plainSeed.ts: which seeds a crash report may store. A seed that somebody typed is a word of theirs, so the shape alone is not believed.
 *
 * A SAMPLE'S OWN, by the list of them (src/lib/sampleVisit.js), without what a copy of it adds after it. A MINTED ONE, by what it is made of
 * (generateSeed of src/kernel/prng.js): eight characters for the moment of its minting in base 36, which lies between the site's first day and now; a count
 * within that moment, in three, which begins at nought; then chance. The oldest have no count. Each has a digit; a word has none.
 * The page holds itself to the same (src/lib/errorReporter.js); tests/functions/plainSeed.test.js holds the two to each other.
 */
const SAMPLES = ['cnocby-033a', 'lf-033', 'mossgate-004', 'blackcrag-045', 'my3pwy7y00j85hbo9xucxmqzs9apqytw6f0xd'];
const MINTED = /^(?=.*\d)[0-9a-z]{8}(?:[0-9a-z]{6}|00[0-9a-z](?:[0-9a-z]{6}|[0-9a-z]{13}|[0-9a-z]{26}))$/;
/** 2026-03-27, the first day of the site. */
const FIRST_DAY = Date.UTC(2026, 2, 27);
/** For a visitor's clock that runs ahead. */
const A_DAY = 86_400_000;

/** The seed a report may store, or null. */
export function plainSeed(v: unknown, now = Date.now()): string | null {
  if (typeof v !== 'string' || !/^[0-9a-z-]+$/.test(v)) return null;
  const moment = MINTED.test(v) ? parseInt(v.slice(0, 8), 36) : 0;
  if (moment > FIRST_DAY && moment < now + A_DAY) return v;
  return SAMPLES.find((s) => v === s || v.startsWith(`${s}-`)) ?? null;
}
