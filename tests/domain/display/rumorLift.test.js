/** @vitest-environment node */
/**
 * tests/domain/display/rumorLift.test.js: THE LIFT IN THE SHARE'S VEIL (LIFT 1; N-145).
 *
 * A share lifts a rumour by one stored row, `card:rumor:<id>` written shown; every rumour is hidden by default. The
 * veil reads which rumours a share lifts (a share that is not marked lifts none; the last row for an address wins), its
 * eye lifts and takes back one rumour at a time and leaves the list empty when nothing is lifted, and the screen that
 * chooses what is hidden lists one row a liftable rumour in the Rumours section, its telling over where it is heard.
 * The rows are inert to the veil's cut: a lift changes nothing else of what a page is served.
 */
import { describe, it, expect } from 'vitest';
import { writeShareVeil, resolveVeil, defaultVeilFor, applyVeil, toggleVeilDelta } from '../../../src/domain/display/galleryVeil.js';
import { liftedRumorIdsOf, toggleShareEye, curateModelWithRumors, overridesAfterLift } from '../../../src/domain/display/rumorLift.js';

const A = 'rumor.1.0a0b0c0d';
const B = 'rumor.2.1f2e3d4c';
const at = (/** @type {string} */ id) => `card:rumor:${id}`;

describe('which rumours a share lifts', () => {
  it('a marked share lifts the rumours written shown, the last row for an address winning', () => {
    const ov = writeShareVeil({}, [{ address: at(A), hidden: false }, { address: at(B), hidden: false }, { address: at(B), hidden: true }]);
    expect([...liftedRumorIdsOf(ov)]).toEqual([A]);
  });
  it('a share not marked, or no share, lifts none; nor does a row of any other kind', () => {
    expect(liftedRumorIdsOf({ $veil: 'x' }).size).toBe(0);
    expect(liftedRumorIdsOf(null).size).toBe(0);
    expect(liftedRumorIdsOf({}).size).toBe(0);
    expect(liftedRumorIdsOf(writeShareVeil({}, [{ address: 'card:rumour:x', hidden: false }, { address: 'block:rumors.dmTruth', hidden: false }])).size).toBe(0);
  });
});

describe('the eye lifts one rumour at a time', () => {
  it('the first press lifts, the second takes it back and leaves the list as it was', () => {
    const once = toggleShareEye([], at(A), []);
    expect(once).toEqual([{ address: at(A), hidden: false }]);
    expect(toggleShareEye(once, at(A), [])).toEqual([]);
    const two = toggleShareEye(once, at(B), []);
    expect([...liftedRumorIdsOf(writeShareVeil({}, two))].sort()).toEqual([A, B]);
  });
  it('every other eye is the veil\'s own', () => {
    expect(toggleShareEye([], 'tab:plot_hooks', [])).toEqual(toggleVeilDelta([], 'tab:plot_hooks', []));
  });
  it('a lift is inert to the veil\'s cut: the record a page is served is the same lifted or not', () => {
    const s = { id: 'x', name: 'Ashby', tier: 'town', npcs: [{ id: 'n1', name: 'Ada', secret: 'kept' }], institutions: [] };
    const plain = applyVeil(s, resolveVeil(defaultVeilFor(s), []));
    expect(applyVeil(s, resolveVeil(defaultVeilFor(s), [{ address: at(A), hidden: false }]))).toEqual(plain);
  });
});

describe('the screen that chooses what is hidden', () => {
  const rows = [{ id: A, telling: 'The miller owes the smith.', heard: 'Heard at the mill, from a carter.' }, { id: B, telling: 'Two houses quarrel.', heard: 'Heard in the market.' }];
  it('lists a row a liftable rumour in the Rumours section, its telling over where it is heard, hidden by default', () => {
    const model = curateModelWithRumors({ name: 'Ashby' }, [], rows);
    const sec = model.sections.find((x) => x.id === 'rumors');
    const eyes = sec.groupings.filter((/** @type {any} */ g) => g.address.startsWith('card:rumor:'));
    expect(eyes.map((/** @type {any} */ g) => [g.address, g.label, g.text, g.hidden, g.defaultHidden])).toEqual([
      [at(A), rows[0].telling, rows[0].heard, true, true], [at(B), rows[1].telling, rows[1].heard, true, true]]);
    expect(model.lines.filter((l) => l.address.startsWith('card:rumor:')).map((l) => [l.text, l.byDefault])).toEqual([[rows[0].telling, true], [rows[1].telling, true]]);
    expect(model.count).toBe(model.lines.length);
  });
  it('a lifted row reads shown, by the maker; a screen given no rows lists none', () => {
    const model = curateModelWithRumors({ name: 'Ashby' }, [{ address: at(B), hidden: false }], rows);
    const eye = model.sections.find((x) => x.id === 'rumors').groupings.find((/** @type {any} */ g) => g.address === at(B));
    expect([eye.hidden, eye.defaultHidden]).toEqual([false, true]);
    const none = curateModelWithRumors({ name: 'Ashby' }, [{ address: at(B), hidden: false }], []);
    expect(none.sections.find((x) => x.id === 'rumors').groupings.some((/** @type {any} */ g) => g.address.startsWith('card:rumor:'))).toBe(false);
  });
});

describe('one rumour\'s eye on a saved row', () => {
  it('lifting writes one row shown and takes nothing back; taking it back says so and leaves the list as it was', () => {
    const lift = overridesAfterLift({ gallery_member_overrides: writeShareVeil({}, []), gallery_share_dm: false }, at(A));
    expect([...liftedRumorIdsOf(lift.overrides)]).toEqual([A]);
    expect(lift.closing).toBe(false);
    const back = overridesAfterLift({ gallery_member_overrides: lift.overrides, gallery_share_dm: false }, at(A));
    expect(liftedRumorIdsOf(back.overrides).size).toBe(0);
    expect(back.closing).toBe(true);
  });
});
