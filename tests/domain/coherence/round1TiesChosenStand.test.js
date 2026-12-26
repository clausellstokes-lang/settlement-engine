/**
 * round1TiesChosenStand.test.js: EVERY STEP THAT WOULD DEAL A WANT AGAIN ASKS WHETHER ITS MAKER CHOSE IT (`personAttribute.js`, mayDealAgain). One they
 * picked goes only where its own words name a person, a house or a power that is gone; one they typed never goes; and where a chosen want
 * stands though it fits its person no more, the maker is told.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { GOAL_FAMILY_LINES } from '../../../src/data/people/goalFamilies.js';
import { applyEditNpcFacet } from '../../../src/domain/npc/npcOps.js';
import { isChosen } from '../../../src/domain/people/chosenLines.js';
import { isLineOfIntent } from '../../../src/domain/people/wantsThatFit.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { quarrelIdOf } from '../../../src/domain/townEdit/peaceEnds.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { CARD_KINDS } from '../../../src/domain/display/cardKinds.js';
import { isWantOfCrisis, mayDealAgain, personAttributeOptions, typedWant } from '../../../src/domain/townEdit/personAttribute.js';
import { applyNpcOp } from '../../../src/store/settlementPendingEditWriters.js';
import { leftPlace } from '../../../src/copy/townPages.js';
import { bornAs, bornUnder, loadGenerationLawPayloads } from '../../helpers/round1Births.js';

/** @type {any[]} */ let towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = Array.from({ length: 8 }, (_, i) => bornAs('town', `chosen-stand-${i + 1}`));
}, 90000);

const cardOf = (/** @type {any} */ s, /** @type {string} */ id) => s.npcs.find((/** @type {any} */ n) => n.id === id);
const change = (/** @type {any} */ s, /** @type {any} */ asked) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, asked)); expect(r.ok, JSON.stringify(asked) + r.code).toBe(true); return { ...r, s: r.town.settlement }; };
const setGoal = (/** @type {any} */ s, /** @type {string} */ id, /** @type {'short' | 'long'} */ part, /** @type {Record<string, string>} */ to) => change(s, { kind: 'set-person-attribute', id, attribute: 'goal', part, ...to }).s;
const offered = (/** @type {any} */ s, /** @type {string} */ id, /** @type {'short' | 'long'} */ part) => /** @type {string[]} */ (/** @type {any} */ (personAttributeOptions(s, id, 'goal', { part })).options ?? []);
/** The kind of a family this line is of, or none. @param {string} line @param {'short' | 'long'} part @param {string} family */
const kindIn = (line, part, family) => Object.keys(/** @type {any} */ (GOAL_FAMILY_LINES)[family]).find((kind) => isLineOfIntent(line, { family, kind }, part));
const people = () => towns.flatMap((s) => s.npcs.map((/** @type {any} */ n) => ({ s, n })));
const unfit = (/** @type {any} */ r, /** @type {string} */ id, /** @type {string} */ part) => r.left.some((/** @type {any} */ l) => l.cause === 'goal_unfit' && l.thing.id === id && l.where === `goal.${part}`);

describe('the person\'s own page', () => {
  test('a chosen want in life stands when a want of now of its own family is chosen after it', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const long = read < 3 && offered(s, n.id, 'long').find((o) => kindIn(o, 'long', 'PERSONALITY'));
      if (!long) continue;
      const mine = setGoal(s, n.id, 'long', { value: long });
      const short = offered(mine, n.id, 'short').find((o) => kindIn(o, 'short', 'PERSONALITY'));
      if (!short) continue;
      read += 1;
      const now = cardOf(setGoal(mine, n.id, 'short', { value: short }), n.id);
      expect([now.goal.short, now.goal.long]).toEqual([short, long]);
      expect(isChosen(now, 'goal.long') && isChosen(now, 'goal.short')).toBe(true);
      // one the forge dealt gives way, as before
      const { _userEdits: _own, _authored: _by, ...dealt } = cardOf(mine, n.id);
      expect(cardOf(setGoal({ ...mine, npcs: mine.npcs.map((/** @type {any} */ x) => (x.id === n.id ? dealt : x)) }, n.id, 'short', { value: short }), n.id).goal.long).not.toBe(long);
    }
    expect(read).toBeGreaterThan(1);
  });

  test('a chosen want of their nature stands when their temperament and their flaw become others, and the maker is told', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const long = read < 3 && offered(s, n.id, 'long').find((o) => kindIn(o, 'long', 'PERSONALITY'));
      if (!long) continue;
      let r = /** @type {any} */ ({ s: setGoal(s, n.id, 'long', { value: long }), left: [] });
      let told = false;
      for (const part of ['temperament', 'flaw']) for (const value of /** @type {any} */ (personAttributeOptions(s, n.id, 'temperament', { part })).options.slice(0, 3)) {
        const next = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: r.s }, { kind: 'set-person-attribute', id: n.id, attribute: 'temperament', part, value }));
        if (!next.ok) continue;
        r = { ...next, s: next.town.settlement };
        told ||= unfit(r, n.id, 'long');
        expect(cardOf(r.s, n.id).goal.long).toBe(long);
        expect(isChosen(cardOf(r.s, n.id), 'goal.long')).toBe(true);
      }
      if (told) read += 1;
    }
    expect(read).toBeGreaterThan(1);
  });

  test('a chosen want of a tie stands at both of its ends when the tie goes, and the maker is told', () => {
    let read = 0;
    const ends = new Set();
    for (const { s, n } of people()) for (const t of s.relationships.filter((/** @type {any} */ x) => read < 6 && x.covert !== true && (x.from === n.id || x.to === n.id))) {
      const other = cardOf(s, t.from === n.id ? t.to : t.from);
      const alone = other && s.relationships.filter((/** @type {any} */ x) => [x.from, x.to].includes(n.id) && [x.from, x.to].includes(other.id)).length === 1;
      const picked = alone && !ends.has(t.from === n.id ? `from${read > 3}` : `to${read > 3}`) && offered(s, n.id, 'short').find((o) => o.includes(other.name) && kindIn(o, 'short', 'TIES'));
      if (!picked) continue;
      read += 1; ends.add(t.from === n.id ? 'from' : 'to');
      const r = change(setGoal(s, n.id, 'short', { value: picked }), { kind: 'remove-tie', id: String(CARD_KINDS.relationship.idOf(t)) });
      expect(cardOf(r.s, n.id).goal.short).toBe(picked);
      expect(unfit(r, n.id, 'short')).toBe(true);
    }
    expect([...ends].sort()).toEqual(['from', 'to']);
  });

  test('a chosen want stands beside a secret that the forge would not deal it with, and the maker is told', () => {
    let read = 0;
    for (const { s, n } of people()) {
      if (read > 1) break;
      const longs = offered(s, n.id, 'long').filter((o) => kindIn(o, 'long', 'PERSONALITY'));
      if (!longs.length) continue;
      const mine = setGoal(s, n.id, 'long', { value: longs[0] });
      for (const value of /** @type {any} */ (personAttributeOptions(mine, n.id, 'secret')).options.slice(0, 25)) {
        const r = change(mine, { kind: 'set-person-attribute', id: n.id, attribute: 'secret', value });
        expect(cardOf(r.s, n.id).goal.long).toBe(longs[0]);
        if (unfit(r, n.id, 'long')) { read += 1; break; }
      }
    }
    expect(read).toBeGreaterThan(0);
  });

  test('what the maker is told of it is a line of the page', () => {
    expect(leftPlace('goal_unfit', 'Ann Reed', 'Ashford', 'goal.short')).toEqual({ left: 'Ann Reed, with the want you chose' });
    expect(leftPlace('goal_unfit', 'Ann Reed', 'Ashford')).toBe(null);
  });
});

describe('a crisis lifted', () => {
  test('a chosen want of a crisis stands, told where it is the one that is lifted and silent where it is the other', () => {
    let read = 0;
    for (let i = 1; i < 4; i += 1) {
      const s = change(bornUnder('town', `chosen-two-${i}`, 'wartime'), { kind: 'add-crisis', type: 'plague_onset' }).s;
      for (const n of s.npcs) {
        const picked = read < 4 && offered(s, n.id, 'short').find((o) => isWantOfCrisis(o, 'wartime'));
        if (!picked) continue;
        read += 1;
        const mine = setGoal(s, n.id, 'short', { value: picked });
        const [war, plague] = ['wartime', 'plague_onset'].map((type) => change(mine, { kind: 'remove-crisis', type }));
        expect([war, plague].map((r) => cardOf(r.s, n.id)?.goal.short)).toEqual([picked, picked]);
        expect([war, plague].map((r) => unfit(r, n.id, 'short'))).toEqual([true, false]);
      }
    }
    expect(read).toBeGreaterThan(1);
  });

  test('it stands with its person when their house is put back once the crisis is over', () => {
    let read = 0;
    for (let i = 1; i < 4; i += 1) {
      const s = bornUnder('town', `chosen-two-${i}`, 'wartime');
      for (const n of s.npcs.filter((/** @type {any} */ p) => p.institution?.kind === 'house')) {
        const picked = read < 2 && offered(s, n.id, 'short').find((o) => isWantOfCrisis(o, 'wartime'));
        if (!picked) continue;
        let r = /** @type {any} */ ({ s: setGoal(s, n.id, 'short', { value: picked }) });
        for (const asked of [{ kind: 'remove-institution', name: n.institution.key }, { kind: 'remove-crisis', type: 'wartime' }, { kind: 'add-institution', name: n.institution.key }]) { const next = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: r.s }, asked)); r = next.ok ? { s: next.town.settlement } : r; if (!next.ok) break; }
        const back = cardOf(r.s, n.id);
        if (!back || JSON.stringify(r.s.stress ?? null).includes('"wartime"')) continue;
        read += 1;
        expect(back.goal.short).toBe(picked);
        expect(isChosen(back, 'goal.short')).toBe(true);
      }
    }
    expect(read).toBeGreaterThan(0);
  });
});

describe('a settlement saved before the mark was kept', () => {
  test('words with no want of the forge\'s beside them are the maker\'s, and stand with the other want where one they name is gone', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const target = n.goal.intent.short.target;
      if (target?.kind !== 'npc' || target.id === n.id || read > 3) continue;
      read += 1;
      const words = `Sing for ${cardOf(s, target.id).name} at the feast`;
      const older = { ...n, goal: { short: words, long: n.goal.long, intent: { long: n.goal.intent.long } } };
      expect(typedWant(older, 'short')).toBe(true);
      expect(mayDealAgain(older, 'short', () => true)).toBe(false);
      const r = change({ ...s, npcs: s.npcs.map((/** @type {any} */ x) => (x.id === n.id ? older : x)) }, { kind: 'remove-person', id: target.id });
      expect(cardOf(r.s, n.id).goal.short).toBe(words);
      expect(cardOf(r.s, n.id).goal.long === n.goal.long).toBe(!n.goal.long.includes(cardOf(s, target.id).name));
      expect(r.left.some((/** @type {any} */ l) => l.thing.id === n.id && ['still_names', 'makers_words_name_removed'].includes(l.cause))).toBe(true);
    }
    expect(read).toBeGreaterThan(1);
  });
});

describe('a house put back', () => {
  test('gives a want back with its mark, and never the mark without the want', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const gone = read < 3 && s.npcs.find((/** @type {any} */ p) => p.id !== n.id && p.institution?.kind === 'house' && p.institution.key !== n.institution?.key && s.institutions.some((/** @type {any} */ i) => i.name === p.institution.key && !i.required));
      const picked = gone && s.npcs.filter((/** @type {any} */ p) => p.institution?.key !== n.institution?.key && p.institution?.kind === 'house').flatMap((/** @type {any} */ p) => offered(s, n.id, 'short').filter((o) => o.includes(p.name)).slice(0, 1).map((o) => ({ p, o })))[0];
      if (!picked) continue;
      const house = picked.p.institution.key;
      const out = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: setGoal(s, n.id, 'short', { value: picked.o }) }, { kind: 'remove-institution', name: house }));
      if (!out.ok || cardOf(out.town.settlement, picked.p.id)) continue;
      const without = out.town.settlement;
      expect(cardOf(without, n.id).goal.short).not.toBe(picked.o);
      expect(isChosen(cardOf(without, n.id), 'goal.short')).toBe(false);
      const put = (/** @type {any} */ t) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: t }, { kind: 'add-institution', name: house })); return r.ok && cardOf(r.town.settlement, picked.p.id) ? cardOf(r.town.settlement, n.id) : null; };
      // another line of theirs set meanwhile, so that the ledger is not the one the leaving left
      const hooked = change(without, { kind: 'set-person-attribute', id: n.id, attribute: 'hook', typed: 'Keeps a locked box' }).s;
      const back = put(hooked);
      if (!back) continue;
      read += 1;
      expect(back.goal.short).toBe(picked.o);
      expect([isChosen(back, 'goal.short'), isChosen(back, 'plotHooks.0'), back.plotHooks[0]]).toEqual([true, true, 'Keeps a locked box']);
      expect(isChosen(put(without), 'goal.short')).toBe(true);
      // the want has been dealt again since: it stays, and no mark comes back onto it (what a step's end remembers of a line, linesToday.js, is set aside: the house's own memory is asked)
      const since = { ...without, townPlaces: { ...without.townPlaces, lines: [] }, npcs: without.npcs.map((/** @type {any} */ x) => (x.id === n.id ? { ...x, goal: { ...x.goal, short: 'Be paid what the work is worth.' } } : x)) };
      const other = put(since);
      expect(other.goal.short).not.toBe(picked.o);
      expect(isChosen(other, 'goal.short')).toBe(false);
    }
    expect(read).toBeGreaterThan(0);
  });
});

describe('a conflict given another matter', () => {
  test('a chosen want that speaks of it stands word for word, and the maker is told', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const quarrel = read < 3 && s.conflicts?.find((/** @type {any} */ c) => c.parties.some((/** @type {string} */ p) => n.memberships?.some((/** @type {any} */ m) => m.power === p)));
      const picked = quarrel && offered(s, n.id, 'short').find((o) => o.toLowerCase().includes(String(quarrel.issue).toLowerCase()));
      if (!picked) continue;
      const mine = setGoal(s, n.id, 'short', { value: picked });
      if (cardOf(mine, n.id).goal.intent.short.family !== 'POWER') continue;
      const may = /** @type {any} */ (quarrelChoices(mine, quarrelIdOf(quarrel)));
      const about = may?.kinds?.find((/** @type {any} */ k) => k.fits && k.key !== may.about)?.key;
      if (!about) continue;
      const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: mine }, { kind: 'set-quarrel', id: quarrelIdOf(quarrel), from: may.from, to: may.to, about }));
      if (!r.ok) continue;
      read += 1;
      if (r.town.settlement.powerStructure.factions.length < mine.powerStructure.factions.length) { expect(unfit(r, n.id, 'short')).toBe(isChosen(cardOf(r.town.settlement, n.id), 'goal.short')); read -= 1; continue; } // a power it names has left with it
      expect(cardOf(r.town.settlement, n.id).goal.short).toBe(picked);
      expect(unfit(r, n.id, 'short')).toBe(true);
    }
    expect(read).toBeGreaterThan(0);
  });
});

describe('the list of wants on People', () => {
  test('writes a want as the page of one person does: marked, with no want of the forge\'s left beside it', () => {
    const s = structuredClone(towns[1]); const n = s.npcs[2]; const was = structuredClone(n);
    const state = { settlement: s };
    applyNpcOp(() => state, (/** @type {(x: any) => void} */ write) => write(state), { kind: 'edit-npc', payload: { npcId: n.id, facetKind: 'goal', value: 'settle_rivalry' } });
    expect([n.goal.short, n.goal.intent.short, n.goal.long]).toEqual(['settle_rivalry', undefined, was.goal.long]);
    expect(isChosen(n, 'goal.short')).toBe(true);
    expect(n._userEdits['goal.short'].originalValue).toBe(was.goal.short);
    expect(mayDealAgain(n, 'short', () => true)).toBe(false);
    const pure = applyEditNpcFacet(was, 'goal', 'settle_rivalry').npc;
    expect(pure.goal).toEqual(n.goal);
    expect(isChosen(pure, 'goal.short') && !isChosen(was, 'goal.short')).toBe(true);
  });
});
