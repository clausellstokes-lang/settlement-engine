/**
 * round1Changes.js: a settlement changed as its maker changes it, through the one door (src/domain/townEdit/door.js), for the sweeps of round 1:
 * a line that holds at a birth is to hold after each kind of change.
 */
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';

const housesOf = (s, re) => (s.institutions || []).map((i) => i.name).filter((n) => re.test(n));
const other = (rows) => (rows || []).filter((r) => !r.on).at(-1)?.id;
const crisesOf = (s) => (Array.isArray(s.stress) ? s.stress : [s.stress]).map((x) => x?.type).filter(Boolean);
const wordOf = (row) => (typeof row === 'string' ? row : row?.label || row?.name);
/** Every house that keeps order or bears arms. */
const FORCE = /watch|garrison|barracks|militia|guard|mercenar|free compan|hired|armou?ry|citadel|patrol/i;

/** The kinds, each with the changes it makes in their order, read of the settlement as it stands. @type {Readonly<Record<string, (s: any) => any[]>>} */
export const CHANGES = Object.freeze({
  'the force gone': (s) => housesOf(s, FORCE).map((name) => ({ kind: 'remove-institution', name })),
  'the church gone': (s) => housesOf(s, /church|temple|shrine|chapel|cathedral|worship/i).map((name) => ({ kind: 'remove-institution', name })),
  'a mill gone': (s) => housesOf(s, /mill/i).slice(0, 1).map((name) => ({ kind: 'remove-institution', name })),
  'an import gone': (s) => [wordOf((s.economicState?.primaryImports || [])[0])].filter(Boolean).map((label) => ({ kind: 'remove-import', label })),
  'a siege laid': () => [{ kind: 'add-crisis', type: 'under_siege' }],
  'a famine laid': () => [{ kind: 'add-crisis', type: 'famine' }],
  'the crises over': (s) => crisesOf(s).map((type) => ({ kind: 'remove-crisis', type })),
  'another ruler': (s) => [other(rulerChoicesOf(s))].filter(Boolean).map((power) => ({ kind: 'choose-ruler', power })),
  'another government': (s) => [other(governmentChoicesOf(s))].filter(Boolean).map((name) => ({ kind: 'choose-government', name })),
  'a person gone': (s) => [s.npcs?.[0]?.id].filter(Boolean).map((id) => ({ kind: 'remove-person', id })),
  'made larger': (s) => [{ kind: 'change-place', ...(['city', 'metropolis'].includes(s.tier) ? { size: 'metropolis', population: 30000 } : { size: 'city', population: 9000 }) }],
  'made smaller': (s) => [{ kind: 'change-place', ...(['thorp', 'hamlet'].includes(s.tier) ? { size: 'thorp', population: 40 } : { size: 'village', population: 500 }) }],
  'the road cut': () => [{ kind: 'change-place', route: 'isolated' }],
});

/** The settlement after a kind of change, or null where nothing here can be changed so. @param {Record<string, any>} settlement @param {string} kind @returns {Record<string, any> | null} */
export function changedBy(settlement, kind) {
  let row = { id: 'save-1', settlement };
  let made = 0;
  for (const change of CHANGES[kind](settlement)) {
    const answer = applyTownChange(row, change);
    if (!answer.ok) continue;
    row = answer.town; made += 1;
  }
  return made ? row.settlement : null;
}

/** Each settlement after one kind of change, the kinds in turns, so that a list of births gives every kind. @param {Array<Record<string, any>>} births @param {readonly string[]} [kinds] @returns {Array<{ kind: string, s: Record<string, any>, before: Record<string, any> }>} */
export function changedInTurns(births, kinds = Object.keys(CHANGES)) {
  return births.flatMap((before, i) => {
    for (let k = 0; k < kinds.length; k += 1) {
      const kind = kinds[(i + k) % kinds.length];
      const s = changedBy(before, kind);
      if (s) return [{ kind, s, before }];
    }
    return [];
  });
}
