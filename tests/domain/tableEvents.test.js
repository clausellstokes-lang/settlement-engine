/**
 * tableEvents.test.js — V-17 THE CAMPAIGN IMPORT schema wall + bucketing clerk pins.
 *
 * The finite-semantics law made testable: the vocabulary is closed, magnitude is
 * bounded and band-derived only, the clerk is deterministic, and no free text ever
 * reaches a mechanical field.
 */
import { describe, it, expect } from 'vitest';
import {
  TABLE_EVENT_KINDS,
  TABLE_EVENT_META,
  MAGNITUDE_BANDS,
  TABLE_EVENT_SOURCE,
  isTableEventKind,
  isMagnitudeBand,
  bandMagnitude,
  significanceForBand,
  validateTableEvent,
  buildTableEvent,
  segmentNotes,
  classifySegment,
  proposeBuckets,
  tableEventToNewsEntry,
  sortRecordsForReview,
} from '../../src/domain/tableEvents.js';

describe('the closed vocabulary (V-F parity)', () => {
  it('is exactly the eight mirrored kinds, in order, frozen', () => {
    expect([...TABLE_EVENT_KINDS]).toEqual([
      'incident', 'stressor-relief', 'obligation', 'exposure',
      'structure-harm', 'structure-restored', 'supply-loss', 'supply-restored',
    ]);
    expect(Object.isFrozen(TABLE_EVENT_KINDS)).toBe(true);
  });
  it('is exactly the three named bands, frozen', () => {
    expect([...MAGNITUDE_BANDS]).toEqual(['minor', 'moderate', 'major']);
    expect(Object.isFrozen(MAGNITUDE_BANDS)).toBe(true);
  });
  it('provenance stamp is the literal table source (the soak excludes it)', () => {
    expect(TABLE_EVENT_SOURCE).toBe('table');
  });
  it('display metadata is TOTAL over the vocabulary (the review UI can pick any kind)', () => {
    expect(Object.keys(TABLE_EVENT_META).sort()).toEqual([...TABLE_EVENT_KINDS].sort());
    for (const kind of TABLE_EVENT_KINDS) {
      const meta = TABLE_EVENT_META[kind];
      expect(meta.label, kind).toBeTruthy();
      expect(meta.effect, kind).toBeTruthy();
      expect(meta.verb, kind).toBeTruthy();
    }
  });

  it('a news entry for EVERY kind composes from typed fields, never from undefined', () => {
    // A missing META row would ship "undefined at the table" as a headline.
    for (const kind of TABLE_EVENT_KINDS) {
      const rec = buildTableEvent({ kind, band: 'moderate', tick: 3, targets: { settlementIds: ['s1'] }, flavor: 'a line' });
      const news = tableEventToNewsEntry(rec);
      expect(news.headline, kind).not.toContain('undefined');
      expect(news.impactKind, kind).toBe(`table_${kind.replace(/-/g, '_')}`);
      // NEWS ADDRESS LAW: the affected settlement rides by id, and the DM's
      // words stay in the summary — never parsed into a typed field.
      expect(news.settlementIds, kind).toEqual(['s1']);
      expect(news.summary, kind).toBe('a line');
      expect(news.source, kind).toBe('table');
    }
  });

  it('the deterministic clerk never throws on a kind with no keyword row', () => {
    // KIND_KEYWORDS is DELIBERATELY partial over the vocabulary (the four
    // economy kinds carry no rows — eager bytes). classifySegment must iterate
    // the keyword table, not the vocabulary, or adding a kind crashes the clerk.
    expect(() => proposeBuckets('the granary burned and a caravan was looted')).not.toThrow();
    for (const p of proposeBuckets('a debt fell due. the harvest was saved.')) {
      expect(TABLE_EVENT_KINDS).toContain(p.kind);
    }
  });

  it('kind/band guards reject anything outside the vocabulary', () => {
    expect(isTableEventKind('incident')).toBe(true);
    expect(isTableEventKind('coup')).toBe(false);
    expect(isTableEventKind('')).toBe(false);
    expect(isMagnitudeBand('major')).toBe(true);
    expect(isMagnitudeBand('apocalyptic')).toBe(false);
  });
});

// FOLD SEAM (pass 3): tableEvents MIRRORS V-F's tableLedger vocabulary. The import-
// unification the seam originally called for was REVERTED at fold — tableEvents is
// eager (campaignSlice imports it), so importing the otherwise-lazy tableLedger drags
// its whole module into the first-paint closure (+1,863 B measured, against a razor
// budget). The mirror stays; THIS pin is the value-identity guard the seam actually
// needs — it re-imports tableLedger directly and proves the shared vocabulary matches,
// so any future drift on either module fails here (not in prod). Zero eager cost (a
// dev-only test). Recorded follow-on: a shared-constants leaf both modules import
// would single-source without the eager pull.
describe('tableLedger mirror parity (fold seam pass 3)', async () => {
  const ledger = await import('../../src/domain/tableLedger.js');
  it('the closed kinds are the SAME frozen list as tableLedger', () => {
    expect([...TABLE_EVENT_KINDS]).toEqual([...ledger.TABLE_EVENT_KINDS]);
  });
  it('the provenance stamp is the SAME literal as tableLedger', () => {
    expect(TABLE_EVENT_SOURCE).toBe(ledger.TABLE_EVENT_SOURCE);
  });
  it('the band names are exactly the keys of tableLedger MAGNITUDE_BANDS', () => {
    expect([...MAGNITUDE_BANDS]).toEqual(Object.keys(ledger.MAGNITUDE_BANDS));
  });
  it('every band maps to the SAME bounded number tableLedger records', () => {
    for (const band of MAGNITUDE_BANDS) {
      expect(bandMagnitude(band)).toBe(ledger.MAGNITUDE_BANDS[band]);
    }
  });
});

describe('bounded magnitude — bands only, never raw numbers', () => {
  it('every band maps into severity range [0,1], monotonic', () => {
    const vals = MAGNITUDE_BANDS.map(bandMagnitude);
    for (const v of vals) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
    expect(bandMagnitude('minor')).toBeLessThan(bandMagnitude('moderate'));
    expect(bandMagnitude('moderate')).toBeLessThan(bandMagnitude('major'));
  });
  it('significance tier: only major band is major news', () => {
    expect(significanceForBand('major')).toBe('major');
    expect(significanceForBand('moderate')).toBe('notable');
    expect(significanceForBand('minor')).toBe('notable');
  });
});

describe('the schema wall (validateTableEvent)', () => {
  const good = { kind: 'incident', band: 'moderate', tick: 3, targets: { settlementIds: ['a'] }, flavor: 'the well ran dry' };
  it('admits a well-formed typed event', () => {
    expect(validateTableEvent(good)).toEqual({ ok: true, errors: [] });
  });
  it('rejects an out-of-vocabulary kind', () => {
    const r = validateTableEvent({ ...good, kind: 'coup' });
    expect(r.ok).toBe(false);
    expect(r.errors.join(' ')).toMatch(/kind/i);
  });
  it('rejects an out-of-vocabulary band', () => {
    expect(validateTableEvent({ ...good, band: 'nuclear' }).ok).toBe(false);
  });
  it('rejects a non-integer / negative tick', () => {
    expect(validateTableEvent({ ...good, tick: -1 }).ok).toBe(false);
    expect(validateTableEvent({ ...good, tick: 2.5 }).ok).toBe(false);
    expect(validateTableEvent({ ...good, tick: 'soon' }).ok).toBe(false);
  });
  it('rejects malformed targets but accepts absent targets', () => {
    expect(validateTableEvent({ ...good, targets: { settlementIds: 'a' } }).ok).toBe(false);
    expect(validateTableEvent({ kind: 'incident', band: 'minor', tick: 0 }).ok).toBe(true);
  });
  it('flavor may be any string (it is FLAVOR) but not a non-string', () => {
    expect(validateTableEvent({ ...good, flavor: 'anything at all; <script>' }).ok).toBe(true);
    expect(validateTableEvent({ ...good, flavor: 42 }).ok).toBe(false);
  });
  it('never throws on garbage', () => {
    expect(validateTableEvent(null).ok).toBe(false);
    expect(validateTableEvent(undefined).ok).toBe(false);
    expect(validateTableEvent(7).ok).toBe(false);
  });
});

describe('buildTableEvent — the typed record', () => {
  it('derives magnitude from the band ONLY, stamps source:table, deterministic id', () => {
    const rec = buildTableEvent({ kind: 'stressor-relief', band: 'major', tick: 5, targets: { settlementIds: ['ashford'] }, flavor: 'the party saved the granary', index: 0 });
    expect(rec.source).toBe('table');
    expect(rec.magnitude).toBe(bandMagnitude('major'));
    expect(rec.tick).toBe(5);
    expect(rec.flavor).toBe('the party saved the granary');
    expect(rec.id).toMatch(/^table\.5\.stressor-relief\./);
    const rec2 = buildTableEvent({ kind: 'stressor-relief', band: 'major', tick: 5, targets: { settlementIds: ['ashford'] }, flavor: 'DIFFERENT WORDS', index: 0 });
    // Same mechanical inputs ⇒ same id; flavor does not perturb the id (flavor is not mechanical).
    expect(rec2.id).toBe(rec.id);
  });
  it('freezes the record and its targets', () => {
    const rec = buildTableEvent({ kind: 'incident', band: 'minor', tick: 0 });
    expect(Object.isFrozen(rec)).toBe(true);
    expect(Object.isFrozen(rec.targets)).toBe(true);
    expect(rec.targets.settlementIds).toEqual([]);
  });
});

describe('the bucketing clerk — deterministic keyword classification', () => {
  it('segments notes by line and sentence, stripping bullets, order-preserving', () => {
    const segs = segmentNotes('- The famine struck Ashford. The party saved the granary.\n* A lord swore an oath.');
    expect(segs).toEqual([
      'The famine struck Ashford.',
      'The party saved the granary.',
      'A lord swore an oath.',
    ]);
    expect(segmentNotes('')).toEqual([]);
    expect(segmentNotes('   ')).toEqual([]);
  });
  it('classifies each vocabulary into its kind', () => {
    expect(classifySegment('a great famine and plague struck', 0).kind).toBe('incident');
    expect(classifySegment('the party rescued the town and the granary was saved', 0).kind).toBe('stressor-relief');
    expect(classifySegment('the baron swore a solemn oath and a debt was owed', 0).kind).toBe('obligation');
    expect(classifySegment('the steward was exposed as corrupt, his lie uncovered', 0).kind).toBe('exposure');
  });
  it('reads magnitude hints; absence ⇒ moderate', () => {
    expect(classifySegment('the entire realm was devastated by famine', 0).band).toBe('major');
    expect(classifySegment('a minor fire, briefly', 0).band).toBe('minor');
    expect(classifySegment('a fire in the market', 0).band).toBe('moderate');
  });
  it('flags a no-match segment as not confident (defaults to incident/moderate)', () => {
    const p = classifySegment('the weather was pleasant that spring', 0);
    expect(p.confident).toBe(false);
    expect(p.kind).toBe('incident');
    expect(p.band).toBe('moderate');
  });
  it('NEVER extracts targets from free text — the human assigns them', () => {
    const p = classifySegment('the famine struck the great city of Ashford, killing thousands', 0);
    expect(p.targets).toEqual({ settlementIds: [], npcNames: [] });
  });
  it('is deterministic: identical notes ⇒ identical proposals', () => {
    const notes = 'The famine struck.\nThe granary was saved.\nA debt was owed.';
    expect(proposeBuckets(notes)).toEqual(proposeBuckets(notes));
    expect(proposeBuckets(notes).map(p => p.kind)).toEqual(['incident', 'stressor-relief', 'obligation']);
  });
});

describe('tableEventToNewsEntry — history projection, flavor stays display-only', () => {
  it('places flavor as the SUMMARY, composes the headline from typed fields ONLY', () => {
    const rec = buildTableEvent({ kind: 'incident', band: 'major', tick: 7, targets: { settlementIds: ['ashford'] }, flavor: 'the harvest failed and winter came early' });
    const entry = tableEventToNewsEntry(rec);
    expect(entry.source).toBe('table');
    expect(entry.summary).toBe('the harvest failed and winter came early'); // verbatim flavor
    expect(entry.headline).not.toContain('harvest'); // headline is typed-only, never the free text
    expect(entry.headline).toBe('From your table: a happening'); // row 861
    expect(entry.significance).toBe('major');
    expect(entry.impactKind).toBe('table_incident');
    expect(entry.tags).toEqual(['table', 'incident', 'major']);
    expect(entry.settlementIds).toEqual(['ashford']);
  });
});

describe('sortRecordsForReview', () => {
  it('orders newest tick first, id tie-break, pure', () => {
    const a = buildTableEvent({ kind: 'incident', band: 'minor', tick: 1, index: 0 });
    const b = buildTableEvent({ kind: 'incident', band: 'minor', tick: 9, index: 1 });
    const sorted = sortRecordsForReview([a, b]);
    expect(sorted.map(r => r.tick)).toEqual([9, 1]);
  });
});
