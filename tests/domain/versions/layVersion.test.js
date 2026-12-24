/**
 * tests/domain/versions/layVersion.test.js: WHAT IS SEEN IS WHAT COMES BACK (VERSIONS, 2026-12-24). The one laying of a version over the settlement as
 * it stands: what comes from the version, what is always today's, and what a version never held.
 */
import { describe, expect, it } from 'vitest';
import { layState, layVersion, wholeOf } from '../../../src/domain/versions/layVersion.js';
import { narrationOf, rowInState } from '../../../src/domain/versions/wholeState.js';
import { openSave } from '../../../src/domain/openSettlement.js';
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
const version = (over = {}) => ({ name: 'Oldmoor', tier: 'town', data: then(), dossier_edits: WORDS, narration: told('then'), closed: [], closings: 0, ...over });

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

describe('what was hidden', () => {
  it('goes with a version as the server kept it, and one that does not say is told as one that cannot', () => {
    expect(layVersion(version({ closed: ['card:event:e1'], closings: 7 }), row())).toMatchObject({ closed: ['card:event:e1'], closings: 7, eyes: null, over: null });
    expect(layVersion({ data: then() }, row())).toMatchObject({ closed: null, closings: null });
    expect(layVersion(version({ closings: '7' }), row()).closings).toBeNull();
  });

  it('of a side that stood goes back as it came; of a row the page says nothing of its own', () => {
    const now = row({ gallery_member_overrides: { $veil: { v: 1, deltas: [{ address: 'card:event:e1', hidden: true }] } } });
    expect(wholeOf(now)).toMatchObject({ closed: null, closings: null, eyes: null });
    const said = { closed: ['card:event:e1'], closings: 7, eyes: { a: 1 } };
    expect(layState({ ...wholeOf(now), ...said, over: { b: 1 } }, now)).toMatchObject({ ...said, over: { b: 1 } });
  });
});
