/**
 * REMOVE A PERSON through the one door (TOWN PEOPLE 2): src/domain/townEdit/removePerson.js, the chair's rules R-1 to
 * R-10 of 21:02 UTC on 2026-12-18 (R-7 as ruled at 21:36 UTC; R-9's pin of 21:32 UTC).
 * T1 (R1) and T4 on every person of the fourteen towns: nothing changes that the delta does not list, and afterwards no
 * id and no stored line names the person. The chain (the smallest town emptied one by one). The seat (R-7). The pin of
 * R-9 (no person ever answers to a removed person's key; the share's hides listed, never moved). The record's battery.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import removeKind from '../../../src/domain/townEdit/removePerson.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { seatCandidatesOf } from '../../../src/domain/dossier/seatHolder.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';
import { butFigures, placeFaults } from '../../helpers/placesHold.js';
import { placesAnew, withoutUnity } from '../../../src/domain/townEdit/placesAnew.js';
import { linesToday } from '../../../src/domain/townEdit/linesToday.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

const bare = (n) => String(n || '').replace(/\s*\(.*\)$/, '').trim();
const wholeName = (name) => new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u');
/** Every place a record still names a person, by id or by name as whole words (the receipts and the request aside). */
function stillNaming(settlement, person, others) {
  const name = bare(person.name);
  const byName = others.some((q) => q.id !== person.id && bare(q.name) === name) ? null : wholeName(name);
  const out = [];
  const walk = (v, at) => {
    if (typeof v === 'string') { if (v === person.id || (byName && byName.test(v))) out.push(at); return; }
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, at ? `${at}.${k}` : k);
  };
  for (const [k, v] of Object.entries(settlement)) if (!['simulationTrace', 'generationCoherenceReceipt', 'config'].includes(k)) walk(v, k);
  return out;
}
const CAUSES = new Set(['removed', 'tie_of_removed', 'tie_redrawn', 'rank_closed', 'handler_of_removed', 'goal_named_removed', 'secret_named_removed', 'line_named_removed', 'cast_of_removed', 'cast_drawn', 'crown_passed', 'tie_followed', 'people_of_power']);
const remove = (s, id, over) => applyTownChange(frozenSave(s, over), { kind: 'remove-person', id });

describe('town editor: remove a person', () => {
  test('T1, T4: on every person of the fourteen towns, the removal changes only what its delta lists, and nothing still names them but what `left` lists', () => {
    let removals = 0;
    let stillListed = 0;
    for (const town of towns) {
      const s = town.settlement;
      for (const person of s.npcs) {
        const result = remove(s, person.id);
        expect(result.ok, `${town.label} ${person.id}: ${result.code}`).toBe(true);
        const after = result.town.settlement;
        expect(unlistedDifferences(s, after, result.delta), `${town.label} ${person.id}`).toEqual([]);
        expect(after.npcs.some((n) => n.id === person.id)).toBe(false);
        const still = stillNaming(after, person, s.npcs);
        const listed = new Set(result.left.filter((l) => l.cause === 'still_names').map((l) => l.where));
        stillListed += listed.size;
        expect(still.filter((at) => !listed.has(at)), `${town.label} ${person.id}`).toEqual([]);
        for (const line of result.delta) expect(CAUSES.has(line.cause), line.cause).toBe(true);
        // Q-1 (the chair, 23:45 UTC): only a quarrel naming the person is touched; the dealer names powers alone, so
        // every quarrel stays letter for letter and none names the person
        expect(after.conflicts).toEqual(s.conflicts);
        expect(JSON.stringify(after.conflicts ?? [])).not.toContain(person.id); // anchored: the same conflicts are held equal to the stored ones on the line above
        // R-6 (RE-AIMED 2026-12-24, RANKS B): everybody's place by the one sum; a power whose every member leads another has no first
        expect(placeFaults(after), `${town.label} ${person.id}`).toEqual([]);
        for (const m of person.memberships || []) {
          const ranks = after.npcs.flatMap((n) => (n.memberships || []).filter((x) => x.power === m.power && typeof x.rank === 'number').map((x) => x.rank)).sort();
          expect(ranks, `${town.label} ${person.id} ${m.power}`).toEqual(ranks.map((_, i) => i + (ranks[0] === 2 ? 2 : 1)));
        }
        removals += 1;
      }
    }
    expect(removals).toBe(towns.reduce((n, t) => n + t.settlement.npcs.length, 0));
    // T4 MADE STRICT (the chair, 22:42 UTC): over them all, no line still names a removed person, listed or not
    expect(stillListed).toBe(0);
  }, 300_000);

  test('T2: a deep-frozen town is never changed, and the same removal gives the same town twice', () => {
    const s = towns[7].settlement;
    const save = frozenSave(s);
    const before = JSON.stringify(save);
    const id = s.npcs[3].id;
    const one = applyTownChange(save, { kind: 'remove-person', id });
    const two = applyTownChange(save, { kind: 'remove-person', id });
    expect(JSON.stringify(save)).toBe(before);
    expect(JSON.stringify(two)).toBe(JSON.stringify(one));
  });

  test('the chain: the smallest town emptied one person at a time, each step through the door, R1 and T4 at each', () => {
    let s = structuredClone(towns[0].settlement);
    const all = [...s.npcs];
    while (s.npcs.length) {
      const person = s.npcs[0];
      const result = remove(s, person.id);
      expect(result.ok, result.code).toBe(true);
      expect(unlistedDifferences(s, result.town.settlement, result.delta)).toEqual([]);
      expect(stillNaming(result.town.settlement, person, all)).toEqual([]);
      s = structuredClone(result.town.settlement);
    }
    expect(s.relationships).toEqual([]);
  }, 60_000);

  test('a crisis cast: a role or lever the person held is cast again on the town now, or dropped and listed', () => {
    let seen = 0;
    for (const town of towns) {
      const s = town.settlement;
      const entries = Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : [];
      for (const e of entries) {
        for (const row of (e.cast?.roles || []).filter((r) => r.kind === 'npc' && s.npcs.some((n) => n.id === r.id))) {
          const result = remove(s, row.id);
          const after = Array.isArray(result.town.settlement.stress) ? result.town.settlement.stress : [result.town.settlement.stress];
          const cast = after.find((x) => x.type === e.type).cast;
          expect(cast.roles.some((r) => r.id === row.id)).toBe(false);
          const filled = cast.roles.some((r) => r.role === row.role);
          const dropped = result.left.some((l) => l.cause === 'role_empty' && l.where === `${e.type}:${row.role}`);
          expect(filled || dropped, `${town.label} ${e.type} ${row.role}`).toBe(true);
          if (Object.hasOwn(result.town.settlement, 'stressors')) expectAbsentWithAnchor(JSON.stringify(result.town.settlement.stressors), `"${row.id}"`, `"${e.type}"`);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, 120_000);

  test('R-7: the seat passes to whoever its reader now reads, or stands empty with no holder and no mark', () => {
    for (const [i, cause] of [[0, 'seat_empty'], [1, 'seat_empty'], [2, 'seat_passed'], [4, 'seat_passed']]) {
      const s = towns[i].settlement;
      const holder = seatCandidatesOf(s)[0];
      const result = remove(s, holder.id);
      const seat = result.left.filter((l) => l.cause.startsWith('seat_'));
      expect(seat.map((l) => l.cause), towns[i].label).toEqual([cause]);
      const after = result.town.settlement;
      const next = seatCandidatesOf(after)[0];
      if (cause === 'seat_passed') expect(seat[0].where).toBe(`${holder.id} > ${next.id}`);
      else expect(next).toBeUndefined();
      // never the succession crisis's mark
      // the powers stand as they did, but for what the unity of their people moves (RANKS D)
      expect(butFigures(after)).toEqual(butFigures(s));
    }
  });

  test('R-7, A3: after the seat stands empty, a person added into the governing power\'s house holds the seat again', () => {
    const s = towns[0].settlement;
    const holder = seatCandidatesOf(s)[0];
    const emptied = remove(s, holder.id).town.settlement;
    const result = applyTownChange(frozenSave(emptied), { kind: 'add-person', role: holder.institution.title, institution: holder.institution.key });
    expect(result.ok, result.code).toBe(true);
    // A3: the governing power has no member left, so the newcomer takes its rank 1 and holds the seat again
    expect(seatCandidatesOf(result.town.settlement)[0]?.id ?? null).toBe(result.delta[0].thing.id);
  });

  test('R-9\'s pin: no person ever answers to a removed person\'s key; the maker\'s words and the share\'s hides on them are listed and left as they are', () => {
    const s = structuredClone(towns[2].settlement);
    const gone = s.npcs[1];
    const other = s.npcs.find((n) => n.id !== gone.id);
    gone._userEdits = { 'secret.what': { value: 'maker words on the removed' } };
    other._userEdits = { 'goal.short': { value: `Watch ${bare(gone.name)} closely` } };
    const tie = s.relationships.find((t) => t.from === gone.id || t.to === gone.id);
    const overrides = { [gone.id]: { revealDm: false }, $veil: { v: 1, deltas: [{ address: `field:npc:${gone.id}:secret`, hidden: true }, { address: `card:relationship:${tie.id}`, hidden: true }, { address: `field:npc:${other.id}:secret`, hidden: true }] } };
    const result = remove(s, gone.id, { gallery_member_overrides: overrides });
    expect(result.ok, result.code).toBe(true);
    // the row's hides are carried as they were
    expect(result.town.gallery_member_overrides).toEqual(overrides);
    const hides = result.left.filter((l) => l.cause === 'hide_on_removed').map((l) => l.where);
    expect(hides).toEqual([gone.id, `field:npc:${gone.id}:secret`, `card:relationship:${tie.id}`]);
    expect(result.left).toContainEqual({ thing: { kind: 'person', id: gone.id }, cause: 'makers_words_on_removed', where: 'secret.what' });
    expect(result.left).toContainEqual({ thing: { kind: 'person', id: other.id }, cause: 'makers_words_name_removed', where: 'goal.short' });
    // the other person's own words are untouched
    expect(result.town.settlement.npcs.find((n) => n.id === other.id)._userEdits).toEqual(other._userEdits);
    // a later add takes a new key: nothing addressed to the removed person lands on it
    const added = applyTownChange(frozenSave(result.town.settlement), { kind: 'add-person', role: 'the fishmonger', institution: null });
    const newId = added.delta[0].thing.id;
    expect(newId).not.toBe(gone.id);
    expect(added.town.settlement.npcs.filter((n) => n.id === gone.id)).toEqual([]);
    // an added person removed: the counter has moved on, so the next added person takes another key
    const again = remove(added.town.settlement, newId);
    const third = applyTownChange(frozenSave(again.town.settlement), { kind: 'add-person', role: 'the fishmonger', institution: null });
    expect(third.delta[0].thing.id).not.toBe(newId);
  });

  test('another kind may call the removal\'s apply alone, on a record it holds, and gets the record, the delta and `left`', () => {
    const s = structuredClone(towns[3].settlement);
    const id = s.npcs[2].id;
    const alone = removeKind.apply(structuredClone(s), { kind: 'remove-person', id });
    const door = remove(s, id);
    expect(alone.ok).toBe(true);
    // RE-AIMED 2026-12-24 (RANKS B): the door then puts everybody in their place, once, whatever the change was (placesAnew.js)
    const bare = withoutUnity(s);
    // round 2: and then asks the lines of the others again (linesToday.js)
    expect(JSON.stringify(linesToday(s, placesAnew(bare, removeKind.apply(structuredClone(bare), { kind: 'remove-person', id }).settlement, { stream: 'remove-person', laid: bare !== s }), { change: { kind: 'remove-person', id } }))).toBe(JSON.stringify(door.town.settlement));
    expect(door.delta.slice(0, alone.delta.length)).toEqual(alone.delta);
    expect(alone.left).toEqual(door.left);
  });

  test('the rare road: a rare secret that names the removed person names, by its own row, a person who stands in the town now', async () => {
    const { rareSecretRows, rareRowOf } = await import('../../../src/generators/people/rareSecrets.js');
    const s = structuredClone(towns[4].settlement);
    const { row } = rareSecretRows().find((r) => r.row.key === 'hired');
    const [holder, named] = s.npcs.filter((n) => !n.temporary).slice(2, 4);
    holder.secret = { what: row.what.replaceAll('{target}', named.name), stakes: row.stakes.replaceAll('{target}', named.name) };
    expect(rareRowOf(holder.secret)?.name).toBe(named.name);
    const result = remove(s, named.id);
    expect(result.ok, result.code).toBe(true);
    const after = result.town.settlement;
    expect(unlistedDifferences(s, after, result.delta)).toEqual([]);
    expect(stillNaming(after, named, s.npcs)).toEqual([]);
    const now = rareRowOf(after.npcs.find((n) => n.id === holder.id).secret);
    expect(now?.row.key).toBe('hired');
    expect(after.npcs.map((n) => n.name)).toContain(now.name);
    expect(result.delta).toContainEqual({ op: 'change', thing: { kind: 'person', id: holder.id }, field: 'secret', cause: 'secret_named_removed' });
  });

  test('the handler rule: an agent whose handler still stands, or who has none, is not moved by the removal of another agent\'s handler', () => {
    const town = towns.find((t) => t.settlement.npcs.some((n) => n.allegiance?.handler && t.settlement.npcs.some((h) => h.id === n.allegiance.handler)));
    const s = structuredClone(town.settlement);
    const agent = s.npcs.find((n) => n.allegiance?.handler && s.npcs.some((h) => h.id === n.allegiance.handler));
    const handler = agent.allegiance.handler;
    // another person given an allegiance to the same power with no handler: the rule would deal them one now
    const other = s.npcs.find((n) => n.id !== agent.id && n.id !== handler && !n.allegiance && !(n.memberships || []).some((m) => m.power === agent.allegiance.power));
    other.allegiance = { ...agent.allegiance, handler: null };
    const result = remove(s, handler);
    expect(result.ok, result.code).toBe(true);
    expect(unlistedDifferences(s, result.town.settlement, result.delta)).toEqual([]);
    expect(result.town.settlement.npcs.find((n) => n.id === other.id).allegiance).toEqual(other.allegiance);
  });

  test('refusals: an unknown person, no id; a canon town', () => {
    const s = towns[5].settlement;
    expect(remove(s, 'npc_nobody').code).toBe('unknown_person');
    expect(applyTownChange(frozenSave(s), { kind: 'remove-person' }).code).toBe('unknown_person');
    expect(remove(s, s.npcs[0].id, { phase: 'canon' }).code).toBe('canon_locked');
  });

  test('the record\'s battery: nothing new after an add or a removal, but what is named', () => {
    const key = (f) => `${f.path}|${f.evidence || ''}`;
    const named = [];
    for (const town of towns.slice(0, 5)) {
      const s = town.settlement;
      const was = recordBatteryFindings(s);
      const before = new Set(was.map(key));
      const add = applyTownChange(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null });
      expect(recordBatteryFindings(add.town.settlement).filter((f) => !before.has(key(f))), town.label).toEqual([]);
      for (const person of s.npcs) {
        const result = remove(s, person.id);
        for (const f of recordBatteryFindings(result.town.settlement).filter((x) => !before.has(key(x)))) {
          // NAMED FOR THE CHAIR (a STOP sent): the seat left empty by R-7 is the battery's `seat_unfilled`
          if (f.path === 'battery.seat-holder' && result.left.some((l) => l.cause === 'seat_empty')) { named.push(`${town.label} seat`); continue; }
          // the forge's own class: a line about a person the battery already judged at the town's birth
          if (f.path === 'battery.defense-words' && was.some((w) => w.path === f.path && w.evidence && f.evidence.includes(w.evidence))) continue;
          // the battery names one role-only person at most: with the first one removed, it names the next
          if (f.path === 'battery.unnamed' && was.some((w) => w.path === f.path && w.evidence === bare(person.name))) continue;
          throw new Error(`${town.label} ${person.id}: a new finding ${key(f)}`);
        }
      }
    }
    expect(named).toEqual(['thorp/plains/road seat', 'hamlet/forest/isolated seat']);
  }, 300_000);
});
