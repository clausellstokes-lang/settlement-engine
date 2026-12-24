/**
 * tests/domain/versions/layVersion.test.js: WHAT IS SEEN IS WHAT COMES BACK (VERSIONS, 2026-12-24). The one laying of a version over the settlement as
 * it stands: what comes from the version, what is always today's, and what a version never held.
 */
import { describe, expect, it } from 'vitest';
import { closedOf, layState, layVersion, returningClosed, wholeOf } from '../../../src/domain/versions/layVersion.js';
import { narrationOf, rowInState } from '../../../src/domain/versions/wholeState.js';
import { openSave } from '../../../src/domain/openSettlement.js';
import { writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { forgedTown } from '../../helpers/oldSeatTowns.js';

const copyOf = (v) => JSON.parse(JSON.stringify(v));
/** a settlement as the Library hands it: opened by the one door */
const record = copyOf(openSave({ settlement: copyOf(forgedTown('town', 1)) }).settlement);
const WORDS = [{ part: 'part:history.founding', field: ['reason'], html: 'Then.', font: '', size: '', ink: '' }];
const told = (words) => ({ aiSettlement: { name: record.name, words }, aiDailyLife: { morning: words }, narrativeMode: 'narrated', narrativeGeneratedAt: '2026-12-01T10:00:00.000Z', narrativeSourceFingerprint: 'a' });

const then = () => {
  const s = copyOf(record);
  s.name = 'Oldmoor'; s.neighbourNetwork = [{ id: 'gone' }]; s.institutions = s.institutions.slice(0, -1);
  s.config = { ...s.config, _userRoutes: [{ to: 'old' }] };
  return s;
};
const row = (over = {}) => {
  const settlement = { ...copyOf(record), id: 'today', neighbourNetwork: [{ id: 'now' }], publicProse: { v: 1 } };
  settlement.config = { ...settlement.config, _userRoutes: [{ to: 'new' }] };
  return { id: 'row-1', name: record.name, tier: record.tier, settlement, dossier_edits: [], aiData: { dossierNotes: { dmNotes: 'mine' }, ...told('now') }, gallery_member_overrides: null, ...over };
};
const version = (over = {}) => ({ name: 'Oldmoor', tier: 'town', data: then(), dossier_edits: WORDS, narration: told('then'), closed: [], ...over });

describe('a version laid over the settlement as it stands', () => {
  it('brings the record, the words, the narration, the name and the size', () => {
    const laid = layVersion(version(), row());
    expect(laid.name).toBe('Oldmoor');
    expect(laid.tier).toBe('town');
    expect(laid.settlement.institutions).toHaveLength(record.institutions.length - 1);
    expect(laid.dossierEdits).toEqual(WORDS);
    expect(laid.aiData.aiDailyLife).toEqual({ morning: 'then' });
    expect(laid.aiData.narrativeMode).toBe('narrated');
  });

  it('leaves the ties whose other half stands on another settlement as they are today, and the notes out of it', () => {
    const laid = layVersion(version(), row());
    expect(laid.settlement.id).toBe('today');
    expect(laid.settlement.neighbourNetwork).toEqual([{ id: 'now' }]);
    expect(laid.settlement.config._userRoutes).toEqual([{ to: 'new' }]);
    expect(laid.aiData).not.toHaveProperty('dossierNotes');
    expect(laid.settlement).not.toHaveProperty('publicProse');
  });

  it('a tie of today that is gone does not come back', () => {
    const now = row(); delete now.settlement.neighbourNetwork; delete now.settlement.config._userRoutes;
    const laid = layVersion(version(), now);
    expect(laid.settlement).not.toHaveProperty('neighbourNetwork');
    expect(laid.settlement.config).not.toHaveProperty('_userRoutes');
  });

  it('a version without a narration puts today\'s away and deletes nothing of it', () => {
    const laid = layVersion(version({ narration: null }), row());
    expect(laid.aiData).toEqual({ ...narrationOf(row().aiData), narrativeMode: 'raw' });
  });

  it('a snapshot of the record alone leaves the words as they are and does not say what was closed', () => {
    const laid = layVersion({ data: then() }, row({ dossier_edits: WORDS }));
    expect(laid.dossierEdits).toEqual(WORDS);
    expect(laid.closed).toBeNull();
    expect(laid.name).toBe('Oldmoor');
  });

  it('a copy that holds no record is none', () => {
    expect(layVersion({}, row())).toBeNull();
    expect(layVersion({ data: [] }, row())).toBeNull();
  });
});

describe('there and back', () => {
  it('a side laid over what a version left is the state that stood, the narration it had not among it', () => {
    const before = row({ aiData: { dossierNotes: {} }, dossier_edits: WORDS });
    const side = wholeOf(before);
    const laid = layVersion(version(), before);
    const after = { ...before, name: laid.name, tier: laid.tier, settlement: laid.settlement, dossier_edits: laid.dossierEdits, aiData: { dossierNotes: {}, ...laid.aiData } };
    expect(rowInState(after, laid)).toBe(true);
    expect(rowInState(after, side)).toBe(false);
    const back = layState(side, after);
    expect(back.aiData).toBeNull();
    expect(rowInState(before, back)).toBe(true);
    // the server keeps the version's narration on the row, put away: the row stands in the older state all the same, and not while it is read
    const kept = { ...before, aiData: { ...laid.aiData, narrativeMode: 'raw' } };
    expect(rowInState(kept, back)).toBe(true);
    expect(rowInState({ ...before, aiData: laid.aiData }, back)).toBe(false);
  });

  it('sameness is by the letters, whatever the order of the keys, the stamps and today\'s ties aside', () => {
    const now = row();
    const turned = Object.fromEntries(Object.entries(now.settlement).reverse());
    expect(rowInState(now, { ...wholeOf(now), settlement: { ...turned, id: 'x', neighbourNetwork: [] } })).toBe(true);
    expect(rowInState(now, { ...wholeOf(now), name: 'Else' })).toBe(false);
    expect(rowInState(now, { ...wholeOf(now), dossierEdits: WORDS })).toBe(false);
  });
});

describe('what comes back closed', () => {
  /** a house the defence's own lists do not hold beside the record's */
  const guards = new Set(Object.values(record.defenseProfile?.institutions || {}).flat().map((i) => i?.name));
  const gone = record.institutions.find((i) => !guards.has(i.name));
  const without = () => { const r = row(); r.settlement.institutions = r.settlement.institutions.filter((i) => i.name !== gone.name); return r; };
  const full = () => ({ ...version(), data: copyOf(record) });

  it('a card the settlement does not hold today comes back closed where it was closed then', () => {
    const all = returningClosed({ ...layVersion(full(), without()), closed: null }, without());
    expect(all.length, 'NOT VACUOUS: a house comes back').toBeGreaterThan(0);
    expect(all.every((a) => a.startsWith('card:')), gone.name).toBe(true);
    expect(returningClosed({ ...layVersion(full(), without()), closed: [all[0]] }, without())).toEqual([all[0]]);
    expect(returningClosed({ ...layVersion(full(), without()), closed: [] }, without())).toEqual([]);
    const field = `${all[0].replace(/^card:/, 'field:')}:description`;
    expect(returningClosed({ ...layVersion(full(), without()), closed: [field, 'section:war'] }, without()), 'a closed field of it too').toEqual([field]);
  });

  it('a card that stands today keeps the eye it has', () => {
    const standing = returningClosed({ ...layVersion(full(), row()), closed: ['card:institution:any'] }, row());
    expect(standing).toEqual([]);
  });

  it('the closed addresses of a row are read by the last writing of each', () => {
    const shut = writeShareVeil(null, [{ address: 'card:event:e1', hidden: true }, { address: 'card:event:e2', hidden: true }, { address: 'card:event:e1', hidden: false }]);
    expect(closedOf(shut)).toEqual(['card:event:e2']);
    expect(closedOf(null)).toEqual([]);
  });
});
