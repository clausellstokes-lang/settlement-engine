/**
 * sentRow.test.js: WHAT THE SERVER IS SENT OF A SAVED ROW IS ALL THAT THE DOOR READS OF IT (EDIT SERVICE, 2026-12-23).
 *
 * In a build whose forge stands on the server, a change that works a settlement over is worked by the one door there, on what `sentRow`
 * sends of the saved row. The guarantee: each of the twelve kinds is run on a row that notes every field asked of it, and a field the door
 * asks that is not sent is red here by its name; and the door's answer on what is sent is its answer on the whole row, with the maker's
 * words and the share's hides on what the change takes away. What the door does not read stays with the maker: the words themselves, the
 * share's copy, the notes, the narration.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import * as KIND_TABLE from '../../../src/domain/townEdit/kindTable.js';
import { applyTownChange, kindsByWord } from '../../../src/domain/townEdit/door.js';
import { WORKING_KINDS } from '../../../src/domain/townEdit/crimeRule.js';
import { sentRow } from '../../../src/domain/townEdit/sentRow.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { VEIL_OVERRIDE_KEY } from '../../../src/domain/display/galleryVeil.js';
import { bornAs, everyKind, savedRow, wire } from '../../helpers/townChangeRuns.js';

/** @type {any[]} */
let runs;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  runs = everyKind(bornAs({ settType: 'town' }, 'sent-row')).map(([settlement, change]) => [savedRow(settlement), change]);
}, 60_000);

/** The fields of the row that may be sent; a field the door comes to read is added to `sentRow` and named here. */
const SENT = ['campaignState', 'canonizedAt', 'dossier_edits', 'gallery_member_overrides', 'phase', 'settlement'];

/** A row that notes the name of every field asked of it, and lists only the ones that are sent. @param {any} row @param {Set<string>} asked */
const noting = (row, asked) => new Proxy(row, {
  get(of, key) { if (typeof key === 'string') asked.add(key); return Reflect.get(of, key); },
  ownKeys: (of) => Reflect.ownKeys(of).filter((key) => SENT.includes(String(key))),
});

describe('what the server is sent of a saved row', () => {
  it('each of the twelve kinds asks the row for no field that is not sent', () => {
    const kinds = kindsByWord(/** @type {any} */ (KIND_TABLE));
    expect(runs.map(([, change]) => change.kind).sort()).toEqual([...WORKING_KINDS].sort());
    const all = new Set();
    for (const [row, change] of runs) {
      const asked = /** @type {Set<string>} */ (new Set());
      const result = applyTownChange(noting(row, asked), change);
      expect([change.kind, result.ok]).toEqual([change.kind, true]);
      // the door hands a kind a copy of the row: asked here of the row itself
      /** @type {any} */ (kinds.get(change.kind)).leftOnRow?.(noting(row, asked), change);
      asked.delete('toJSON'); // the copy's own question
      expect([change.kind, [...asked].filter((key) => !SENT.includes(key))]).toEqual([change.kind, []]);
      for (const key of asked) all.add(key);
    }
    expect([...all].sort(), 'NOT VACUOUS: the door asks for every one of them').toEqual(SENT);
    // and the noting itself is not blind: a field that is not sent is noted
    const asked = /** @type {Set<string>} */ (new Set());
    void noting(runs[0][0], asked).notes;
    expect([...asked]).toEqual(['notes']);
  }, 60_000);

  it('the door answers what is sent as it answers the whole row, and what the change leaves behind is among it', () => {
    const left = new Set();
    for (const [row, change] of runs) {
      const [whole, sent] = [row, wire(sentRow(row))].map((save) => /** @type {any} */ (applyTownChange(save, change)));
      expect([change.kind, sent.ok, JSON.stringify([sent.town.settlement, sent.delta, sent.left]) === JSON.stringify([whole.town.settlement, whole.delta, whole.left])])
        .toEqual([change.kind, true, true]);
      for (const line of whole.left) left.add(line.cause);
    }
    expect([...left], 'NOT VACUOUS: a hide on what was removed').toContain('maker_mark_on_removed');
  }, 60_000);

  it('a canon settlement is told by what is sent, wherever the row says it', () => {
    const [row, change] = runs[0];
    for (const over of [{ phase: 'canon' }, { canonizedAt: 5 }, { phase: null, campaignState: { phase: 'canon' } }, { campaignState: { canonizedAt: 5, history: [] } }]) {
      expect(applyTownChange(wire(sentRow({ ...row, ...over })), change)).toEqual({ ok: false, code: 'canon_locked' });
    }
  });

  it('nothing else of the row is sent: no words, no notes, no narration, no copy of the share', () => {
    const [row] = runs[0];
    const sent = sentRow({ ...row, dossier_edits: [...row.dossier_edits, ...row.dossier_edits] });
    expect(Object.keys(sent).every((key) => SENT.includes(key))).toBe(true);
    expect(sent.dossier_edits).toEqual([...new Set(row.dossier_edits.map((/** @type {any} */ e) => e.part))].map((part) => ({ part })));
    expect(Object.keys(sent.gallery_member_overrides[VEIL_OVERRIDE_KEY])).toEqual(['deltas']);
    const { settlement: _record, ...beside } = sent;
    expect(JSON.stringify(row)).toMatch(/kept here/);
    expect(JSON.stringify(beside)).not.toMatch(/kept here|My own words/); // anchored: the row is found to hold them on the line above
    expect(sentRow({ settlement: row.settlement })).toEqual({ settlement: row.settlement });
  });
});
