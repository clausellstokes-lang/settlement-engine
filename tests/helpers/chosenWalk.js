/**
 * chosenWalk.js: a settlement whose maker CHOSE one line of every kind for one person and TYPED one of every kind for another, then changed the place in
 * a chain of steps, for the walk that reads every surface after each (chosenLinesWalk.test.js). Every step goes through the one door.
 */
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { collectPlotHooksShown } from '../../src/domain/dossier/storedHookShown.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { constraintShown } from '../../src/domain/display/churchLinesElsewhere.js';
import { dealingShown } from '../../src/domain/display/dealingShown.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../src/domain/display/npcInteriorityRead.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { withPeopleShown } from '../../src/domain/people/linesThatFit.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';

/** @typedef {Record<string, any>} Rec */
/** The kinds of line a person's page holds: its word, and the words a maker types for it. Two of them hold a word that a culture says otherwise. */
export const KINDS = Object.freeze([
  { key: 'secret', change: { attribute: 'secret' }, typed: 'Lied to the abbot about the missing cup' },
  { key: 'short', change: { attribute: 'goal', part: 'short' }, typed: 'Ask the abbot for the key to the crypt' },
  { key: 'long', change: { attribute: 'goal', part: 'long' }, typed: 'Be buried by the bridge, beside the abbot' },
  { key: 'dealing', change: { attribute: 'presentation' }, typed: 'Talks about the abbot before anything else' },
  { key: 'hook', change: { attribute: 'hook' }, typed: 'Wants the abbot to say who rang the bell' },
  { key: 'constraint', change: { attribute: 'constraint' }, typed: 'Cannot leave while the abbot is ill' },
]);

export const cardOf = (/** @type {Rec} */ s, /** @type {string} */ id) => s.npcs.find((/** @type {Rec} */ n) => String(n.id) === id);
/** One step, or null where the door refuses it. @param {Rec} s @param {Rec} change @returns {{ s: Rec, left: Rec[], delta: Rec[] } | null} */
export function stepOf(s, change) {
  const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change));
  return done.ok ? { s: done.town.settlement, left: done.left, delta: done.delta } : null;
}

const plain = (/** @type {unknown} */ t) => String(t ?? '').replace(/[*_\\]/g, '').replace(/<[^>]*>/g, '').replace(/&#39;|[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim().replace(/[.]$/, '');
const strings = (/** @type {any} */ v, /** @type {string[]} */ out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out)); return out; };
/** The six lines of a card as a page of this record prints them. @param {Rec} page @param {string} id @returns {Record<string, string>} */
function linesOn(page, id) {
  const card = cardOf(page, id);
  const goal = npcGoalShownOf(page, card).goal ?? {};
  return Object.fromEntries(Object.entries({
    secret: card.secret?.what, short: goal.short, long: goal.long, dealing: dealingShown(card, page), hook: card.plotHooks?.[0], constraint: constraintShown(npcOnImportsOf(page, card).activeConstraint, page, card),
  }).map(([k, v]) => [k, plain(v)]));
}

/**
 * Where a line of this person is said otherwise than it is written, on every surface.
 * @param {Rec} s @param {string} id @param {Record<string, string>} words by the kind @returns {string[]}
 */
export function saidOtherwise(s, id, words) {
  /** @type {string[]} */ const wrong = [];
  const say = (/** @type {string} */ where, /** @type {string} */ key, /** @type {unknown} */ now) => { if (plain(now) !== plain(words[key])) wrong.push(`${where} ${key}: ${plain(now)} [${plain(words[key])}]`); };
  for (const [where, record] of /** @type {Array<[string, Rec]>} */ ([['page', s], ['saved and opened', JSON.parse(JSON.stringify(s))]])) {
    const page = withPeopleShown(withHistoryShown(record));
    const lines = linesOn(page, id);
    for (const key of Object.keys(words)) say(where, key, lines[key]);
    if (words.hook && !collectPlotHooksShown(page).some((/** @type {Rec} */ h) => plain(h.text) === plain(words.hook))) wrong.push(`${where}, Plot hooks: ${words.hook}`);
  }
  const print = printRecordOf(s, { audience: 'owner' });
  const lines = linesOn(print, id);
  for (const key of Object.keys(words)) say('print', key, lines[key]);
  const vm = buildViewModel({ settlement: print, phase: 'canon' });
  const row = vm.npcs.all.find((/** @type {Rec} */ n) => String(n.id) === id);
  const pdf = plain([row?.motivation, row?.dealing, ...strings(row?.secrets), ...strings(row?.plotHooks)].join(' | '));
  const journal = plain(strings(buildJournalPages(vm, { variant: 'canon_dossier', faithUnlocked: true, settlement: print })).join(' | '));
  for (const [key, line] of Object.entries(words)) {
    if (key === 'constraint') continue; // the document and the export print no constraint, the export no way of dealing
    if (!pdf.includes(plain(line))) wrong.push(`PDF ${key}: ${line}`);
    if (key !== 'dealing' && !journal.includes(plain(line))) wrong.push(`export ${key}: ${line}`);
  }
  const name = plain(cardOf(print, id).name);
  for (const p of composeTonightSheet(print, { audience: 'owner' }).people) {
    if (plain(p.name) !== name) continue;
    const told = /** @type {Record<string, unknown>} */ ({ secret: p.secret, long: p.life, hook: p.hook, ...(p.says === 'secret' ? { secret: p.line } : {}) });
    for (const [key, now] of Object.entries(told)) if (now && words[key] && plain(now).toLowerCase() !== plain(words[key]).toLowerCase()) wrong.push(`session sheet ${key}: ${plain(now)} [${words[key]}]`);
  }
  return wrong;
}

/** Every kind of line chosen from the list for one person. @param {Rec} s @param {string} id @param {number} [turn] @returns {{ s: Rec, words: Record<string, string> }} */
export function chooseAll(s, id, turn = 0) {
  /** @type {Record<string, string>} */ const words = {};
  for (const [i, { key, change }] of KINDS.entries()) {
    const listed = /** @type {any} */ (personAttributeOptions(s, id, change.attribute, change.part ? { part: change.part } : {}));
    if (!listed.ok || !listed.options.length) continue;
    const family = (/** @type {string} */ v) => cardOf(/** @type {any} */ (stepOf(s, { kind: 'set-person-attribute', id, ...change, value: v })).s, id).goal.intent;
    // a want for life of another family than the want for now, as the forge deals them
    const value = key === 'long' ? listed.options.find((/** @type {string} */ v) => { const it = family(v); return it.short?.family !== it.long?.family; }) : listed.options[(turn * 7 + i * 5) % listed.options.length];
    const done = value && stepOf(s, { kind: 'set-person-attribute', id, ...change, value });
    if (!done) continue;
    s = done.s;
    const card = cardOf(s, id);
    words[key] = { secret: card.secret?.what, short: card.goal?.short, long: card.goal?.long, dealing: card.presentation?.behaviour, hook: card.plotHooks?.[0], constraint: card.activeConstraint }[key];
  }
  return { s, words };
}
/** The same, typed. @param {Rec} s @param {string} id */
export function typeAll(s, id) {
  /** @type {Record<string, string>} */ const words = {};
  for (const { key, change, typed } of KINDS) {
    if (key === 'constraint' && !cardOf(s, id).activeConstraint) continue;
    const done = stepOf(s, { kind: 'set-person-attribute', id, ...change, typed });
    if (done) { s = done.s; words[key] = typed; }
  }
  return { s, words };
}

/** Two people of the settlement for the walk, neither of a house that keeps order. @param {Rec} s @returns {string[]} */
export const twoOf = (s) => { const all = s.npcs.filter((/** @type {Rec} */ n) => n.category && n.goal?.short && n.activeConstraint && !FORCE.test(n.institution?.key ?? '')); return [all[0], all.at(-1)].map((n) => String(n.id)); };

const FORCE = /watch|garrison|barracks|militia|guard|mercenar|free compan|hired|citadel|patrol/i;
/**
 * The chain: what happens to the place, to its people and to these two, each step read of the settlement as it stands.
 * @type {ReadonlyArray<readonly [string, (s: Rec, who: { chose: string, typed: string, lines: string }) => Rec[]]>}
 */
export const CHAIN = Object.freeze([
  ['the watch gone', (s) => s.institutions.filter((/** @type {Rec} */ i) => FORCE.test(i.name)).map((/** @type {Rec} */ i) => ({ kind: 'remove-institution', name: i.name }))],
  ['a siege laid', () => [{ kind: 'add-crisis', type: 'under_siege' }]],
  ['the siege lifted', () => [{ kind: 'remove-crisis', type: 'under_siege' }]],
  ['the roads cut', () => [{ kind: 'change-place', route: 'isolated' }]],
  ['a house gone', (s, { chose, typed, lines }) => {
    const theirs = [chose, typed].map((id) => cardOf(s, id).institution?.key);
    return s.institutions.filter((/** @type {Rec} */ i) => !theirs.includes(i.name) && !lines.toLowerCase().includes(String(i.name).toLowerCase())).slice(-1).map((/** @type {Rec} */ i) => ({ kind: 'remove-institution', name: i.name }));
  }],
  ['a person gone', (s, { chose, typed, lines }) => s.npcs.filter((/** @type {Rec} */ n) => ![chose, typed].includes(String(n.id)) && !lines.includes(n.name)).slice(0, 1).map((/** @type {Rec} */ n) => ({ kind: 'remove-person', id: n.id }))],
  ['a person called otherwise', (s, { chose, typed, lines }) => s.npcs.filter((/** @type {Rec} */ n) => ![chose, typed].includes(String(n.id)) && !lines.includes(n.name)).slice(0, 1).map((/** @type {Rec} */ n) => ({ kind: 'set-person-attribute', id: n.id, attribute: 'name', value: 'Ottoline Quill' }))],
  ['another temper', (_s, { chose, typed }) => [chose, typed].map((id) => ({ kind: 'set-person-attribute', id, attribute: 'temperament', part: 'temperament', ask: 1 }))],
  ['another flaw', (_s, { chose, typed }) => [chose, typed].map((id) => ({ kind: 'set-person-attribute', id, attribute: 'temperament', part: 'flaw', ask: 2 }))],
  ['another tie', (_s, { chose, typed }) => [chose, typed].map((id) => ({ kind: 'set-person-attribute', id, attribute: 'tie', ask: 0 }))],
  ['a famine laid', () => [{ kind: 'add-crisis', type: 'famine' }]],
]);
