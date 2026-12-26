/**
 * round1TiesChosenStand.test.js: EVERY STEP THAT WOULD DEAL A WANT AGAIN ASKS WHETHER ITS MAKER CHOSE IT (`personAttribute.js`, mayDealAgain). One they
 * picked goes only where its own words name a person, a house or a power that is gone; one they typed never goes; and where a chosen want
 * stands though it fits its person no more, the maker is told.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { GOAL_FAMILY_LINES } from '../../../src/data/people/goalFamilies.js';
import { applyEditNpcFacet } from '../../../src/domain/npc/npcOps.js';
import { isChosen } from '../../../src/domain/people/chosenLines.js';
import { isLineOfIntent } from '../../../src/domain/people/wantsThatFit.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { endAtPeace, quarrelIdOf } from '../../../src/domain/townEdit/peaceEnds.js';
import { pairsAtOdds } from '../../../src/domain/people/pointPeople.js';
import { replaceOustedNpcs } from '../../../src/domain/worldPulse/successorNpc.js';
import { houseFill } from '../../../src/generators/people/goals.js';
import { createPRNG } from '../../../src/kernel/prng.js';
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

vi.setConfig({ testTimeout: 90000 }); // each case takes many settlements through the door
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

  test('a want in life picked from the siege\'s own stands when the siege is lifted, and is told by its own part', () => {
    let read = 0;
    for (const [i, long] of ['Come through the siege alive', 'End this siege in a way the settlement can recover from'].entries()) {
      const s = bornUnder('town', `chosen-siege-${i + 1}`, 'under_siege');
      const n = s.npcs.find((/** @type {any} */ p) => p.institution?.kind === 'house');
      const card = { ...n, goal: { ...n.goal, long, intent: { ...n.goal.intent, long: { family: 'CRISIS', kind: `siege_${i * 2}`, key: 'survive_crisis', target: null } } }, _userEdits: { 'goal.long': { value: long } }, _authored: true };
      const r = change({ ...s, npcs: s.npcs.map((/** @type {any} */ p) => (p.id === n.id ? card : p)) }, { kind: 'remove-crisis', type: 'under_siege' });
      read += 1;
      expect(cardOf(r.s, n.id).goal.long).toBe(long);
      expect([unfit(r, n.id, 'long'), unfit(r, n.id, 'short')]).toEqual([true, false]);
    }
    expect(read).toBe(2);
  });

  test('it stands with its person when their house is put back once the crisis is over, and is told', () => {
    let read = 0;
    for (let i = 1; i < 4; i += 1) {
      const s = bornUnder('town', `chosen-two-${i}`, 'wartime');
      for (const n of s.npcs.filter((/** @type {any} */ p) => p.institution?.kind === 'house')) {
        const picked = read < 2 && offered(s, n.id, 'short').find((o) => isWantOfCrisis(o, 'wartime'));
        if (!picked) continue;
        let r = /** @type {any} */ ({ s: setGoal(s, n.id, 'short', { value: picked }) });
        for (const asked of [{ kind: 'remove-institution', name: n.institution.key }, { kind: 'remove-crisis', type: 'wartime' }, { kind: 'add-institution', name: n.institution.key }]) { const next = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: r.s }, asked)); r = next.ok ? { s: next.town.settlement, left: next.left } : r; if (!next.ok) break; }
        const back = cardOf(r.s, n.id);
        if (!back || JSON.stringify(r.s.stress ?? null).includes('"wartime"')) continue;
        read += 1;
        expect(back.goal.short).toBe(picked);
        expect(isChosen(back, 'goal.short')).toBe(true);
        expect(unfit(r, n.id, 'short')).toBe(true);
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

describe('a dispute is one of the things that can be gone', () => {
  /** Who picks a want of a conflict their power is in, with the conflict. @returns {Array<{ s: any, mine: any, id: string, picked: string, quarrel: any }>} */
  const inDispute = () => towns.flatMap((s) => s.npcs.flatMap((/** @type {any} */ n) => {
    const quarrel = s.conflicts?.find((/** @type {any} */ c) => c.parties.some((/** @type {string} */ p) => n.memberships?.some((/** @type {any} */ m) => m.power === p)));
    const picked = quarrel && offered(s, n.id, 'short').find((o) => o.toLowerCase().includes(String(quarrel.issue).toLowerCase()));
    return picked ? [{ s, id: n.id, picked, quarrel }] : [];
  }).slice(0, 2)).map((/** @type {any} */ x) => ({ ...x, mine: setGoal(x.s, x.id, 'short', { value: x.picked }) })).filter((/** @type {any} */ x) => cardOf(x.mine, x.id).goal.intent.short.kind === 'conflict');
  const typedOver = (/** @type {any} */ mine, /** @type {string} */ id, /** @type {any} */ quarrel) => setGoal(mine, id, 'short', { typed: `Hear no more of ${quarrel.issue}` });
  const lower = (/** @type {string} */ w) => w.charAt(0).toLowerCase() + w.slice(1);

  // set to the chair's ruling of 2026-12-26: a picked want whose dispute is fought over another matter is dealt again, the same line first
  test('fought over another matter: a picked want is the same line of the new one and loses its mark; a typed one stands and is told', () => {
    let read = 0;
    for (const { s, mine, id, picked, quarrel } of inDispute()) {
      const may = /** @type {any} */ (quarrelChoices(mine, quarrelIdOf(quarrel)));
      const about = may?.kinds?.find((/** @type {any} */ k) => k.fits && k.key !== may.about)?.key;
      const asked = { kind: 'set-quarrel', id: quarrelIdOf(quarrel), from: may?.from, to: may?.to, about };
      const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: mine }, asked));
      if (!about || !r.ok || r.town.settlement.powerStructure.factions.length < mine.powerStructure.factions.length) continue; // a power that left with it has a case of its own
      read += 1;
      const now = r.town.settlement.conflicts.find((/** @type {any} */ c) => c.parties.includes(may.from) && c.parties.includes(may.to));
      expect(cardOf(r.town.settlement, id).goal.short).toBe(picked.replace(lower(quarrel.issue), () => lower(now.issue)));
      expect(isChosen(cardOf(r.town.settlement, id), 'goal.short')).toBe(false);
      const typed = typedOver(s, id, quarrel);
      const t = change(typed, asked);
      if (t.s.powerStructure.factions.length < s.powerStructure.factions.length) continue;
      expect(cardOf(t.s, id).goal.short).toBe(cardOf(typed, id).goal.short);
      expect(t.left.some((/** @type {any} */ l) => l.cause === 'words_name_gone' && l.thing.id === id)).toBe(true);
    }
    expect(read).toBeGreaterThan(0);
  });

  test('where the two only change places, a picked want stands with its mark and nobody is told of a misfit', () => {
    let read = 0;
    for (const { mine, id, picked, quarrel } of inDispute()) {
      const may = /** @type {any} */ (quarrelChoices(mine, quarrelIdOf(quarrel)));
      const asked = { kind: 'set-quarrel', id: quarrelIdOf(quarrel), from: may.to, to: may.from, about: may.about };
      const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: mine }, asked));
      const same = r.ok && r.town.settlement.conflicts.some((/** @type {any} */ c) => c.issue === quarrel.issue);
      if (!same || r.town.settlement.powerStructure.factions.length < mine.powerStructure.factions.length) continue;
      read += 1;
      expect(cardOf(r.town.settlement, id).goal.short).toBe(picked);
      expect(isChosen(cardOf(r.town.settlement, id), 'goal.short')).toBe(true);
      expect(r.left.filter((/** @type {any} */ l) => l.thing.id === id && ['goal_unfit', 'words_name_gone'].includes(l.cause))).toEqual([]);
    }
    expect(read).toBeGreaterThan(0);
  });

  test('given to another power: a typed want that names the dispute and the old rival stands and is told, and one that names the dispute alone is not', () => {
    let read = 0;
    for (const { s, id, quarrel } of inDispute()) {
      const may = /** @type {any} */ (quarrelChoices(s, quarrelIdOf(quarrel)));
      const mine = quarrel.parties.find((/** @type {string} */ p) => cardOf(s, id).memberships.some((/** @type {any} */ m) => m.power === p));
      const rival = quarrel.parties.find((/** @type {string} */ p) => p !== mine);
      for (const other of s.powerStructure.factions.map((/** @type {any} */ f) => f.faction).filter((/** @type {string} */ p) => !quarrel.parties.includes(p))) {
        const asked = { kind: 'set-quarrel', id: quarrelIdOf(quarrel), from: may?.from === rival ? other : may?.from, to: may?.to === rival ? other : may?.to, about: may?.about };
        const [named, alone] = [`Beat ${rival} over ${quarrel.issue}`, `Hear no more of ${quarrel.issue}`].map((typed) => {
          const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: setGoal(s, id, 'short', { typed }) }, asked));
          return r.ok && r.town.settlement.conflicts.some((/** @type {any} */ c) => c.issue === quarrel.issue && c.parties.includes(other)) ? { typed, r } : null;
        });
        if (!named || !alone) continue;
        read += 1;
        for (const { typed, r } of [named, alone]) expect(cardOf(r.town.settlement, id).goal.short).toBe(typed);
        const told = (/** @type {any} */ x) => x.r.left.some((/** @type {any} */ l) => l.cause === 'words_name_gone' && l.thing.id === id);
        expect([told(named), told(alone)]).toEqual([true, false]);
        break;
      }
    }
    expect(read).toBeGreaterThan(0);
  });

  test('taken out by its maker: a picked want is dealt again, a typed one stands and is told', () => {
    let read = 0;
    for (const { s, mine, id, picked, quarrel } of inDispute()) {
      const asked = { kind: 'remove-quarrel', id: quarrelIdOf(quarrel) };
      const r = change(mine, asked);
      read += 1;
      expect(cardOf(r.s, id).goal.short).not.toBe(picked);
      expect(isChosen(cardOf(r.s, id), 'goal.short')).toBe(false);
      const typed = typedOver(s, id, quarrel);
      const t = change(typed, asked);
      expect(cardOf(t.s, id).goal.short).toBe(cardOf(typed, id).goal.short);
      expect(t.left.filter((/** @type {any} */ l) => l.cause === 'words_name_gone' && l.thing.id === id)).toHaveLength(1);
    }
    expect(read).toBeGreaterThan(1);
  });

  test('ended in peace: a picked want is dealt again, a typed one stands and is told', () => {
    let read = 0;
    const atPeace = (/** @type {any} */ s, /** @type {any} */ quarrel) => {
      const odds = pairsAtOdds(s.npcs, s.relationships, quarrel.parties[0], quarrel.parties[1]).map((/** @type {any} */ p) => [String(p.a.id), String(p.b.id)].sort().join());
      const after = structuredClone({ ...s, relationships: s.relationships.filter((/** @type {any} */ t) => !odds.includes([String(t.from), String(t.to)].sort().join())) });
      const done = endAtPeace(s, after, { settle: () => new Set() });
      return done.ended.some((/** @type {any} */ c) => quarrelIdOf(c) === quarrelIdOf(quarrel)) ? { s: after, left: done.left } : null;
    };
    for (const { s, mine, id, picked, quarrel } of inDispute()) {
      const r = atPeace(mine, quarrel);
      if (!r) continue;
      read += 1;
      expect(cardOf(r.s, id).goal.short).not.toBe(picked);
      expect(isChosen(cardOf(r.s, id), 'goal.short')).toBe(false);
      const typed = typedOver(s, id, quarrel);
      const t = /** @type {any} */ (atPeace(typed, quarrel));
      expect(cardOf(t.s, id).goal.short).toBe(cardOf(typed, id).goal.short);
      expect(t.left).toContainEqual({ thing: { kind: 'person', id }, cause: 'words_name_ended' });
    }
    expect(read).toBeGreaterThan(0);
  });
});

describe('a successor whom the world\'s own working made', () => {
  test('wants in life what the ousted did, and a step that takes that out of the settlement deals it again, for one of an older save too', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const target = n.goal.intent.long.target;
      if (read > 2 || target?.kind !== 'npc' || target.id === n.id || !n.goal.long.includes(cardOf(s, target.id)?.name)) continue;
      read += 1;
      const made = replaceOustedNpcs(s, [n.name], createPRNG('succession').fork(n.id));
      const heir = made.npcs.find((/** @type {any} */ x) => x.replacedNpc === n.name);
      expect(heir.goal.intent.long).toEqual(n.goal.intent.long);
      expect(typedWant(heir, 'short') || typedWant(heir, 'long')).toBe(false);
      const { intent: _none, ...bare } = heir.goal;
      const older = { ...made, npcs: made.npcs.map((/** @type {any} */ x) => (x.id === heir.id ? { ...heir, goal: bare } : x)) };
      for (const town of [made, older]) {
        const after = cardOf(change(town, { kind: 'remove-person', id: target.id }).s, heir.id);
        expect(after.goal.long).not.toBe(heir.goal.long);
        expect(after.goal.long).not.toContain(cardOf(s, target.id).name);
      }
      // one their maker sets on them is their maker's
      expect(typedWant(cardOf(setGoal(made, heir.id, 'long', { typed: 'Plant an orchard' }), heir.id), 'long')).toBe(true);
    }
    expect(read).toBeGreaterThan(0);
  });
});

describe('what passes to a successor', () => {
  /** The successor of this person, in the settlement they come into. @param {any} s @param {any} n */
  const heirOf = (s, n) => { const made = replaceOustedNpcs(s, [n.name], createPRNG('succession').fork(n.id)); return { made, heir: made.npcs.find((/** @type {any} */ x) => x.replacedNpc === n.name) }; };

  test('a want in life that a maker typed passes with its mark, stands when the one it names leaves, and is told; one typed before the mark was kept too', () => {
    let read = 0;
    for (const { s, n } of people()) {
      const named = s.npcs.find((/** @type {any} */ x) => x.id !== n.id);
      if (read > 3 || !named) continue;
      read += 1;
      const words = `Repay ${named.name} for the winter they shared`;
      const typed = setGoal(s, n.id, 'long', { typed: words });
      const { _userEdits: _marks, _authored: _by, ...bare } = cardOf(typed, n.id);
      const older = { ...typed, npcs: typed.npcs.map((/** @type {any} */ x) => (x.id === n.id ? bare : x)) };
      for (const town of [typed, older]) {
        const { made, heir } = heirOf(town, cardOf(town, n.id));
        expect([heir.goal.long, isChosen(heir, 'goal.long'), typedWant(heir, 'long')]).toEqual([words, true, true]);
        expect(typedWant(heir, 'short')).toBe(false);
        const r = change(made, { kind: 'remove-person', id: named.id });
        expect(cardOf(r.s, heir.id).goal.long).toBe(words);
        expect(r.left.some((/** @type {any} */ l) => l.thing.id === heir.id)).toBe(true);
        // and it passes once more with its mark
        expect(typedWant(heirOf(made, heir).heir, 'long')).toBe(true);
      }
    }
    expect(read).toBeGreaterThan(2);
  });

  test('a want that only one of the ring has goes with the one who is ousted; one its maker picked passes', () => {
    const s = towns[0]; const n = s.npcs[1];
    const line = GOAL_FAMILY_LINES.ALLEGIANCE.serve_fear.long.map((/** @type {any} */ r) => (typeof r === 'string' ? r : r.line)).find((/** @type {string} */ x) => x.includes('{guild}')).replaceAll('{guild}', 'Organized Crime');
    const goal = { ...n.goal, long: line, intent: { ...n.goal.intent, long: { family: 'ALLEGIANCE', kind: 'serve_fear', key: 'survive_crisis', target: { kind: 'power', id: 'Organized Crime' } } } };
    const ofRing = heirOf({ ...s, npcs: s.npcs.map((/** @type {any} */ x) => (x.id === n.id ? { ...n, goal } : x)) }, n).heir;
    expect([ofRing.goal.long, ofRing.goal.intent.long]).toEqual(['', undefined]);
    const picked = heirOf({ ...s, npcs: s.npcs.map((/** @type {any} */ x) => (x.id === n.id ? { ...n, goal, _authored: true, _userEdits: { 'goal.long': { value: line, picked: true } } } : x)) }, n).heir;
    expect([picked.goal.long, isChosen(picked, 'goal.long')]).toEqual([line, true]);
  });
});

describe('a house taken out', () => {
  test('a picked want that leans on it and does not name it stands; one that names it, in the forge\'s own words for it too, goes; a dealt one goes by its aim', () => {
    let [leans, names] = [0, 0];
    for (const s of towns) for (const house of ['Charcoal burner', 'Tanner (established)', 'Cooper', 'Potter', 'Dyer']) {
      if (!s.institutions.some((/** @type {any} */ i) => i.name === house)) continue;
      const n = s.npcs.find((/** @type {any} */ p) => p.institution?.kind === 'house' && p.institution.key !== house);
      const target = { kind: 'house', id: house };
      const lean = 'Buy timber at the market in bulk this season, while the price is still fair.';
      const named = `Take on more hands at ${houseFill(house)}, and keep them busy all season.`;
      const laid = (/** @type {string} */ short, /** @type {any} */ intent, /** @type {boolean} */ mark) => ({ ...s, npcs: s.npcs.map((/** @type {any} */ p) => (p.id === n.id ? { ...n, goal: { ...n.goal, short, intent: { ...n.goal.intent, short: intent } }, ...(mark ? { _userEdits: { 'goal.short': { value: short } }, _authored: true } : {}) } : p)) });
      const supply = Object.keys(GOAL_FAMILY_LINES.SUPPLY).find((kind) => isLineOfIntent(lean, { family: 'SUPPLY', kind }, 'short'));
      const work = Object.keys(GOAL_FAMILY_LINES.INSTITUTION).concat(Object.keys(GOAL_FAMILY_LINES.SUPPLY)).flatMap((kind) => ['INSTITUTION', 'SUPPLY'].map((family) => ({ family, kind }))).find((i) => isLineOfIntent(named, i, 'short'));
      expect([supply, work].every(Boolean), 'both are lines of the forge').toBe(true);
      const without = (/** @type {any} */ t) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: t }, { kind: 'remove-institution', name: house })); return r.ok ? cardOf(r.town.settlement, n.id) : null; };
      const [stood, gone, dealt] = [laid(lean, { family: 'SUPPLY', kind: supply, key: 'control_institution', target }, true), laid(named, { ...work, key: 'control_institution', target }, true), laid(lean, { family: 'SUPPLY', kind: supply, key: 'control_institution', target }, false)].map(without);
      if (!stood || !gone || !dealt) continue;
      leans += 1; names += 1;
      expect(stood.goal.short).toBe(lean);
      expect(isChosen(stood, 'goal.short')).toBe(true);
      expect(gone.goal.short).not.toBe(named);
      expect(isChosen(gone, 'goal.short')).toBe(false);
      expect(dealt.goal.short).not.toBe(lean);
    }
    expect(Math.min(leans, names)).toBeGreaterThan(1);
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
