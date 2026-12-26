/**
 * A CONFLICT'S TWO POWERS AND WHAT THEY FIGHT OVER, CHOSEN BY THE MAKER (R121; the owner's word of about 18:10 UTC on 2026-12-22: "Can you apply that
 * tie design to active conflicts between powers where appropriate?"), on settlements of every size: which powers and which kinds may be chosen;
 * the conflict as the forge writes it, in both its homes; the note between the two and an NPC's goal follow, every difference is told and
 * nothing else moves.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { addressesGone } from '../../../src/domain/townEdit/removalStep.js';
import { CARD_KINDS } from '../../../src/domain/display/galleryVeil.js';
import { cardPartAddress, partAt } from '../../../src/domain/editKit/partFields.js';
import { partWordsShown } from '../../../src/domain/editKit/partWordsShown.js';
import { readyTexts } from '../../../src/domain/editKit/ready/index.js';
import { QUARREL_KINDS, quarrelKindOf } from '../../../src/data/readyLines/quarrels.js';
import { powerNameWithArticle } from '../../../src/data/people/powerSentenceName.js';
import { BASE_ISSUES, STRESS_ISSUES } from '../../../src/generators/power/conflictIssues.js';
import { curly } from '../../../src/domain/display/townText.js';
import { withQuarrel } from '../../../src/generators/factionDynamics.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const SIZES = ['village', 'town', 'city', 'metropolis', 'hamlet', 'town'];
const CRISES = [null, null, 'under_siege', 'famine', 'occupied', 'plague_onset', 'wartime', 'insurgency'];
const FORGED = [...BASE_ISSUES, ...Object.values(STRESS_ISSUES).flat()].map((row) => row.issue);
const copy = (x) => JSON.parse(JSON.stringify(x));
const small = (words) => words.charAt(0).toLowerCase() + words.slice(1);
/** @type {any[]} */ let settlements;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  settlements = Array.from({ length: 20 }, (_, i) => {
    const crisis = CRISES[i % CRISES.length];
    return copy(generateSettlementPipeline({ ...birthConfig({ settType: SIZES[i % 6], selectedStressesRandom: false, selectedStresses: crisis ? [crisis] : [] }), _seatLawVersion: 3 }, null, { seed: `pool-${i}`, customContent: {} }));
  });
  // an NPC whose goal is aimed at the other side of a conflict is rare, and since 2026-12-23 (81215189b0, R126) pool-3 holds none; the first of
  // k-0 on that holds one, in a city whose crises are dealt: k-13 until what stands where was set again (3d53e4737e), k-69 since (RUN 21)
  // RE-KEYED 2026-12-25: k-69 -> k-436, the first city of k-0 on that holds one now (one in some hundreds holds any, as before)
  settlements.push(copy(generateSettlementPipeline({ ...birthConfig({ settType: 'city' }), _seatLawVersion: 3 }, null, { seed: 'k-436', customContent: {} })));
}, 120_000);

const idOf = (quarrel) => CARD_KINDS.conflict.idOf(quarrel);
/** Every conflict, with what may be chosen for it. */
const open = () => settlements.flatMap((s) => s.conflicts.map((quarrel, at) => ({ s, quarrel, at, may: quarrelChoices(s, idOf(quarrel)) })));
/** The change through the one door, held to the door's proof. */
function changed(s, change) {
  const before = JSON.stringify(s);
  const done = applyTownChange({ id: 's', name: s.name, settlement: s }, { kind: 'set-quarrel', ...change });
  expect(done.ok, `${s.name}, ${JSON.stringify(change)}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  expect(unlistedDifferences(s, done.town.settlement, done.delta)).toEqual([]);
  expect(JSON.stringify(s), 'the record handed in stands').toBe(before);
  return { after: done.town.settlement, done };
}
/** One conflict held to the forge's own form, in both its homes. */
function held(s, after, at, old, [a, b], about) {
  const row = after.conflicts[at];
  expect(after.powerStructure.conflicts[at], 'its other home').toEqual(row);
  expect(Object.keys(row)).toEqual(Object.keys(old));
  expect([row.parties, row.intensity, quarrelKindOf(row.issue)]).toEqual([[a, b], old.intensity, about]);
  expect(row.desc.startsWith(`${powerNameWithArticle(a, true)} and ${powerNameWithArticle(b)} are in ${old.intensity} conflict over ${row.issue.toLowerCase()}. The stakes are ${row.stakes.toLowerCase()}.`), row.desc).toBe(true);
  expect(row.plotHooks.length > 0 && row.plotHooks.every((hook) => typeof hook === 'string' && hook.trim() !== '')).toBe(true);
  expect(after.conflicts.filter((c, i) => i !== at)).toEqual(s.conflicts.filter((c, i) => i !== at));
  expect(new Set(after.conflicts.map((c) => c.issue)).size, 'no issue twice').toBe(after.conflicts.length);
  return row;
}

describe('the kinds', () => {
  test('every issue of the forge is of exactly one kind; each kind has six conflicts of its own, none of them the forge\'s', () => {
    const filed = Object.values(QUARREL_KINDS).flatMap((kind) => kind.issues);
    expect([...filed].sort()).toEqual([...FORGED].sort());
    const own = Object.values(QUARREL_KINDS).flatMap((kind) => kind.lines);
    expect(own).toHaveLength(6 * Object.keys(QUARREL_KINDS).length);
    expect(new Set([...FORGED, ...own.map((line) => line.issue)]).size).toBe(FORGED.length + own.length);
    for (const line of own) for (const words of Object.values(line)) expect(words, words).toMatch(/^[A-Z][^0-9\u2013\u2014]+$/);
    for (const line of own) expect([/[.!?]$/.test(line.issue), /[.!?]$/.test(line.stakes), line.hook.endsWith('.')], line.issue).toEqual([false, false, true]);
  });
});

describe('what may be chosen', () => {
  test('all twelve kinds, the forge\'s own among those it would make; a power that is in a conflict with the other already is not offered', () => {
    const met = { conflicts: 0, red: 0, left: 0 };
    for (const { s, quarrel, may } of open()) {
      expect(may.kinds.map((k) => k.key)).toEqual(Object.keys(QUARREL_KINDS));
      expect([may.from, may.to, may.about, may.take]).toEqual([...quarrel.parties, quarrelKindOf(quarrel.issue), quarrel.issue]);
      expect(may.kinds.find((k) => k.key === may.about).fits, `${s.name}: ${quarrel.issue}`).toBe(true);
      const names = s.powerStructure.factions.map((f) => f.faction || f.name);
      for (const [mine, theirs, side] of [[may.from, may.to, may.first], [may.to, may.from, may.second]]) {
        expect(side).toEqual(expect.arrayContaining([mine, theirs]));
        for (const name of side) expect(names).toContain(name);
        const others = s.conflicts.filter((c) => c !== quarrel && c.parties.includes(theirs)).flatMap((c) => c.parties).filter((name) => name !== theirs);
        for (const name of others) expect(side).not.toContain(name); // anchored: the same side is found to hold both parties above
        met.left += others.length;
      }
      met.conflicts += 1;
      met.red += may.kinds.filter((k) => !k.fits).length;
    }
    expect([met.conflicts > 12, met.red > 12, met.left > 0], JSON.stringify(met)).toEqual([true, true, true]);
  });

  test('a power the settlement keeps from its readers is offered to nobody', () => {
    const { s, quarrel, may } = open().find((row) => row.may.second.length > 2);
    const name = may.second.find((n) => !quarrel.parties.includes(n));
    const kept = { ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((f) => ((f.faction || f.name) === name ? { ...f, hidden: true } : f)) } };
    expect(quarrelChoices(kept, idOf(quarrel)).second).toEqual(may.second.filter((n) => n !== name));
  });

  test('refused: no such conflict, one power twice, a power or a kind that is none, a pair that stands in another conflict, no change at all', () => {
    const { s, quarrel, may } = open().find((row) => row.s.conflicts.length > 1);
    const row = (over) => applyTownChange({ settlement: s }, { kind: 'set-quarrel', id: idOf(quarrel), from: may.from, to: may.to, about: may.about, ...over });
    expect(row({ id: 'conflict.nobody', about: 'magic' })).toEqual({ ok: false, code: 'unknown_entry' });
    const other = s.conflicts.find((c) => c !== quarrel);
    for (const over of [{ to: may.from }, { to: 'The Peerless' }, { about: 'weather' }, { about: 'toString' }, { about: null }, { from: other.parties[0], to: other.parties[1] }, {}, { take: quarrel.issue }]) {
      expect(row(over), JSON.stringify(over)).toEqual({ ok: false, code: 'not_an_option' });
    }
    expect(quarrelChoices(s, 'conflict.nobody')).toBeNull();
  });
});

describe('what a choice writes', () => {
  test('another kind: an issue of that kind the forge could have given these two, or where it has none one of the house\'s own', () => {
    let house = 0;
    for (const { s, quarrel, at, may } of open()) {
      for (const { key, fits } of may.kinds) {
        if (key === may.about) continue;
        const { after, done } = changed(s, { id: idOf(quarrel), from: may.from, to: may.to, about: key });
        const row = held(s, after, at, quarrel, [may.from, may.to], key);
        expect(FORGED.includes(row.issue), `${key}: ${row.issue}`).toBe(fits);
        house += fits ? 0 : 1;
        expect(addressesGone(done.delta)).toEqual([cardPartAddress('conflict', quarrel)]);
        expect(partAt(after, cardPartAddress('conflict', row)).part).toEqual(row);
      }
    }
    expect(house).toBeGreaterThan(12);
  }, 120_000);

  test('another power at either end: the words stay where the issue is still open to the two; the same choice twice is the same conflict', () => {
    const met = { stays: 0, moves: 0 };
    for (const { s, quarrel, at, may } of open()) {
      const ends = [...may.first.filter((n) => !quarrel.parties.includes(n)).map((from) => [from, may.to]), ...may.second.filter((n) => !quarrel.parties.includes(n)).map((to) => [may.from, to])];
      for (const [from, to] of ends) {
        const change = { id: idOf(quarrel), from, to, about: may.about };
        const { after } = changed(s, change);
        const row = held(s, after, at, quarrel, [from, to], may.about);
        if (row.issue === quarrel.issue) expect([row.stakes, row.plotHooks]).toEqual([quarrel.stakes, quarrel.plotHooks]);
        met[row.issue === quarrel.issue ? 'stays' : 'moves'] += 1;
        expect(changed(s, change).after).toEqual(after);
      }
    }
    expect([met.stays > 20, met.moves > 0], JSON.stringify(met)).toEqual([true, true]);
  }, 120_000);

  test('the two change places, and back again', () => {
    const { s, quarrel, at, may } = open()[0];
    const turned = changed(s, { id: idOf(quarrel), from: may.to, to: may.from, about: may.about }).after;
    const row = held(s, turned, at, quarrel, [may.to, may.from], may.about);
    expect([row.issue, row.stakes, row.plotHooks]).toEqual([quarrel.issue, quarrel.stakes, quarrel.plotHooks]);
    // SET TO THE NEW TRUTH 2026-12-25 (CONFLICT PEOPLE, the chair's ruling): the record remembers that its maker chose the conflict, and nothing else is other
    const back = changed(turned, { id: idOf(row), from: may.from, to: may.to, about: may.about }).after;
    // SET TO THE NEW TRUTH 2026-12-26: the mark is known by its two powers and its issue, for a crisis may bring two others a conflict over the same
    expect(back.townPlaces.madeQuarrels).toEqual([{ parties: [may.from, may.to], issue: quarrel.issue }]);
    const { madeQuarrels: _mark, ...places } = back.townPlaces;
    const { townPlaces: _places, ...rest } = back;
    expect(Object.keys(places).length ? { ...rest, townPlaces: places } : rest).toEqual(s);
  });

  test('a ready conflict that is pressed is the conflict: its words stand on the page letter for letter as they were offered', async () => {
    const { s, quarrel, at, may } = open().find((row) => row.s.tier === 'town');
    const address = cardPartAddress('conflict', quarrel);
    const { texts } = await readyTexts({ settlement: s, address, field: ['issue'] });
    expect(texts).toHaveLength(5);
    for (const text of texts) {
      expect(text.choice.about).toBe(may.about);
      const { after } = changed(s, { id: idOf(quarrel), from: may.from, to: may.to, ...text.choice });
      const row = held(s, after, at, quarrel, [may.from, may.to], may.about);
      const where = cardPartAddress('conflict', row);
      // the tests' common set-up hands a record's words back as they are stored; the pages print them with curly marks
      const shown = (l) => curly(partWordsShown(after, where, l.field, l.field.reduce((v, k) => v[k], row)));
      expect(text.lay.filter((l) => l.words).map(shown)).toEqual(text.lay.filter((l) => l.words).map((l) => l.words));
    }
  }, 60_000);

  test('every kind has five for each field, the ones the forge has none for among them', async () => {
    const { s, quarrel, at, may } = open().find((row) => row.may.kinds.some((k) => !k.fits));
    for (const { key } of may.kinds) {
      const after = key === may.about ? s : changed(s, { id: idOf(quarrel), from: may.from, to: may.to, about: key }).after;
      const address = cardPartAddress('conflict', after.conflicts[at]);
      for (const field of [['issue'], ['stakes'], ['plotHooks', 0]]) {
        const { texts } = await readyTexts({ settlement: after, address, field });
        expect(texts, `${key}: ${field[0]}`).toHaveLength(5);
        if (field[0] !== 'plotHooks') expect(texts.map((text) => text.choice.about)).toEqual(Array(5).fill(key));
      }
    }
  }, 120_000);

  test('an older conflict whose issue is of no kind: no kind stands chosen, its words stay with another power, and a kind may be given it', () => {
    const { s, quarrel, at, may } = open().find((row) => row.may.second.length > 2);
    const issue = 'A quarrel nobody can put a name to';
    const older = copy(s);
    for (const home of [older.conflicts, older.powerStructure.conflicts]) home[at] = { ...home[at], issue };
    const id = idOf(older.conflicts[at]);
    expect(quarrelChoices(older, id).about).toBeNull();
    const to = may.second.find((n) => !quarrel.parties.includes(n));
    expect(changed(older, { id, from: may.from, to, about: null }).after.conflicts[at]).toMatchObject({ parties: [may.from, to], issue, stakes: quarrel.stakes });
    expect(quarrelKindOf(changed(older, { id, from: may.from, to: may.to, about: 'honour' }).after.conflicts[at].issue)).toBe('honour');
  });
});

describe('what stands on it afterwards', () => {
  const noteOf = (s, a, b) => (s.powerStructure.factionRelationships ?? []).find((row) => [row.pair, row.parties].some((two) => two?.includes(a) && two.includes(b)));

  test('the note between the two powers names the conflict as it is; the pair that made peace has its own note back', () => {
    const met = { kept: 0, left: 0 };
    for (const { s, quarrel, may } of open()) {
      const note = noteOf(s, may.from, may.to);
      if (!note?.narrative.includes(small(quarrel.issue))) continue;
      const other = changed(s, { id: idOf(quarrel), from: may.from, to: may.to, about: may.kinds.find((k) => k.key !== may.about && k.fits).key }).after;
      const said = noteOf(other, may.from, may.to).narrative;
      const now = other.conflicts.find((c) => c.parties[0] === may.from && c.parties[1] === may.to);
      expect(said, said).toBe(note.narrative.replace(small(quarrel.issue), small(now.issue)));
      met.kept += 1;
      const to = may.second.find((n) => !quarrel.parties.includes(n));
      if (!to) continue;
      const gone = noteOf(changed(s, { id: idOf(quarrel), from: may.from, to, about: may.about }).after, may.from, may.to).narrative;
      expect(gone).toMatch(/\S/);
      expect(gone).not.toContain(small(quarrel.issue)); // anchored: the same narrative is found to hold words on the line above
      expect(gone).not.toMatch(/at odds over/); // anchored: the same narrative is found to hold words above
      met.left += 1;
    }
    expect([met.kept > 3, met.left > 3], JSON.stringify(met)).toEqual([true, true]);
  }, 60_000);

  test('a note is laid for the gravest of a pair\'s conflicts, once, whatever it named before', () => {
    const pair = ['Religion', 'Merchants'];
    const bare = { factionRelationships: [{ pair, type: 'symbiotic', direction: 'stable', narrative: 'The two need each other.' }, { pair: ['Military', 'Nobility'], type: 'dependent', direction: 'stable', narrative: 'The two are close.' }] };
    const one = { parties: pair, issue: 'Tithes owed on trade', intensity: 'moderate' };
    const two = { parties: pair, issue: 'Trading on holy days', intensity: 'high' };
    const laid = withQuarrel(bare, one, [one]);
    expect(laid.factionRelationships[0].narrative).toBe('The two need each other. Even so, the two are now at odds over tithes owed on trade.');
    expect(laid.factionRelationships[1]).toBe(bare.factionRelationships[1]);
    expect(withQuarrel(laid, one, [one])).toEqual(laid);
    expect(withQuarrel(laid, two, [one, two]).factionRelationships[0]).toMatchObject({ direction: 'escalating', narrative: 'The two need each other. Even so, the two are now at odds over trading on holy days.' });
    expect(withQuarrel(bare, { parties: ['Arcane', 'Religion'], issue: 'x' }, [])).toBe(bare);
  });

  test('a goal aimed at the other side follows the conflict; one whose power is out of it is dealt again', () => {
    const met = { follows: 0, dealt: 0 };
    for (const { s, quarrel, at, may } of open()) {
      const said = small(quarrel.issue);
      const theirs = s.npcs.filter((p) => ['short', 'long'].some((part) => p.goal?.intent?.[part]?.kind === 'conflict' && p.goal[part].includes(said)));
      if (!theirs.length) continue;
      const kind = changed(s, { id: idOf(quarrel), from: may.from, to: may.to, about: may.kinds.find((k) => k.key !== may.about && k.fits).key });
      for (const old of theirs) {
        const part = ['short', 'long'].find((p) => old.goal.intent[p]?.kind === 'conflict' && old.goal[p].includes(said));
        const now = kind.after.npcs.find((p) => p.id === old.id);
        expect(now.goal[part]).toBe(old.goal[part].replace(said, small(kind.after.conflicts[at].issue)));
        expect(kind.done.delta).toContainEqual({ op: 'change', thing: { kind: 'person', id: old.id }, field: 'goal', cause: 'quarrel_goal_follows' });
        met.follows += 1;
        const rival = old.goal.intent[part].target.id;
        const mine = quarrel.parties.find((name) => name !== rival);
        // the rival is another power now: the goal is aimed at the one who came
        const came = (mine === may.from ? may.second : may.first).find((n) => !quarrel.parties.includes(n));
        const other = changed(s, { id: idOf(quarrel), from: mine === may.from ? may.from : came, to: mine === may.from ? came : may.to, about: may.about }).after;
        const aimed = other.npcs.find((p) => p.id === old.id).goal;
        expect(aimed.intent[part].target.id).toBe(came);
        expect(aimed[part]).toContain(powerNameWithArticle(came));
        // their own power is out of it: the goal speaks of it no more
        const third = (mine === may.from ? may.first : may.second).find((n) => !quarrel.parties.includes(n));
        const out = changed(s, { id: idOf(quarrel), from: mine === may.from ? third : may.from, to: mine === may.from ? may.to : third, about: may.about }).after;
        expect(out.npcs.find((p) => p.id === old.id).goal[part]).toMatch(/\S/);
        expect(out.npcs.find((p) => p.id === old.id).goal[part]).not.toContain(small(out.conflicts[at].issue)); // anchored: the same goal is found to hold words on the line above
        met.dealt += 1;
      }
    }
    expect([met.follows > 0, met.dealt > 0], JSON.stringify(met)).toEqual([true, true]);
  }, 120_000);

  test('a goal in the maker\'s own words is left as it is, and told', () => {
    const { s, quarrel, may } = open().find((row) => row.s.npcs.length > 3);
    const own = copy(s);
    own.npcs[0].goal = { short: `Put an end to ${small(quarrel.issue)}.`, long: 'Live to be old.' };
    const { after, done } = changed(own, { id: idOf(quarrel), from: may.from, to: may.to, about: may.kinds.find((k) => k.key !== may.about).key });
    expect(after.npcs[0].goal).toEqual(own.npcs[0].goal);
    expect(done.left).toContainEqual({ thing: { kind: 'person', id: own.npcs[0].id }, cause: 'words_name_gone' });
  });
});
