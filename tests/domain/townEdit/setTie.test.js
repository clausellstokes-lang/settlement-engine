/**
 * A TIE'S TWO PEOPLE AND ITS KIND, CHOSEN BY THE MAKER (R115; the owner's word of about 16:01 UTC on 2026-12-22: "they want to edit which NPCs
 * have what kind of relationship with who"), on settlements of every size: who may be chosen and which kinds the forge would make; the row as
 * the tie writer writes it, with words that are true of the two; what rests on a tie follows, every difference is told and nothing else moves.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { tieChoices } from '../../../src/domain/townEdit/setTie.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { addressesGone } from '../../../src/domain/townEdit/removalStep.js';
import { CARD_KINDS } from '../../../src/domain/display/galleryVeil.js';
import { cardPartAddress, partAt } from '../../../src/domain/editKit/partFields.js';
import { readyTexts } from '../../../src/domain/editKit/ready/index.js';
import { HANDLER_TIE_ARCHETYPES, STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { RELATIONSHIP_STRENGTHS } from '../../../src/generators/people/ties.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crisis) => copy(generateSettlementPipeline({ ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crisis ? [crisis] : [] }), _seatLawVersion: 3 }, null, { seed, customContent: {} }));
/** @type {any[]} */ let settlements;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  settlements = SIZES.flatMap((size) => ['under_siege', 'infiltrated', null].map((crisis, k) => forge(size, `tie-${size}-${k}`, crisis)));
}, 120_000);

const idOf = (tie) => CARD_KINDS.relationship.idOf(tie);
const person = (s, id) => s.npcs.find((p) => String(p.id) === String(id));
const bare = (name) => String(name).replace(/\s*\(.*\)$/, '');
/** The change through the one door, held to the door's proof. */
function changed(s, change) {
  const before = JSON.stringify(s);
  const done = applyTownChange({ id: 's', name: s.name, settlement: s }, { kind: 'set-tie', ...change });
  expect(done.ok, `${s.name}, ${JSON.stringify(change)}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  expect(unlistedDifferences(s, done.town.settlement, done.delta)).toEqual([]);
  expect(JSON.stringify(s), 'the record handed in stands').toBe(before);
  return { after: done.town.settlement, done };
}
/** Every tie a maker may choose for, with its choices. */
const openTies = () => settlements.flatMap((s) => s.relationships.map((tie) => ({ s, tie, open: tieChoices(s, idOf(tie)) }))).filter((row) => row.open);

describe('what may be chosen', () => {
  test('every kind the engine has, the forge\'s own choice among those it would make; nobody the first already holds another tie to', () => {
    const met = { ties: 0, red: 0, back: 0 };
    for (const { s, tie, open } of openTies()) {
      expect(open.kinds.map((k) => k.key)).toEqual(Object.keys(STRESS_ECONOMIC_EFFECTS));
      expect([open.from, open.to, open.tie]).toEqual([String(tie.from), String(tie.to), tie.archetypeKey]);
      expect(open.kinds.find((k) => k.key === tie.archetypeKey).fits, `${s.name}: ${tie.archetypeKey}, ${tie.from} > ${tie.to}`).toBe(true);
      expect(open.first, 'who stands there now may stand there').toContain(String(tie.from));
      expect(open.second).toContain(String(tie.to));
      const others = s.relationships.filter((t) => t !== tie);
      for (const id of open.first) expect(others.some((t) => String(t.from) === id && t.to === tie.to) && id !== String(tie.to)).toBe(false);
      for (const id of open.second) expect(others.some((t) => t.from === tie.from && String(t.to) === id) && id !== String(tie.from)).toBe(false);
      const back = others.some((t) => t.from === tie.to && t.to === tie.from);
      expect(open.first.includes(String(tie.to)), 'the two change places where no tie runs back').toBe(!back);
      met.ties += 1;
      met.back += back ? 1 : 0;
      met.red += open.kinds.filter((k) => !k.fits).length;
    }
    expect([met.ties > 100, met.red > 100, met.back > 0], JSON.stringify(met)).toEqual([true, true, true]);
  }, 120_000);

  test('a tie that answers to somebody in secret, and the tie of a power\'s own face, offer nothing and are refused', () => {
    const met = { secret: 0, face: 0 };
    for (const s of settlements) {
      for (const tie of s.relationships) {
        const secret = tie.covert === true || Object.hasOwn(HANDLER_TIE_ARCHETYPES, String(tie.archetypeKey));
        const face = person(s, tie.from).institution?.kind === 'power';
        if (!secret && !face) continue;
        expect(tieChoices(s, idOf(tie))).toBeNull();
        const other = s.npcs.find((p) => p.id !== tie.from && p.id !== tie.to);
        if (other) expect(applyTownChange({ settlement: s }, { kind: 'set-tie', id: idOf(tie), from: tie.from, to: other.id, tie: 'genuine_respect' })).toEqual({ ok: false, code: 'not_an_option' });
        met[secret ? 'secret' : 'face'] += 1;
      }
    }
    expect([met.secret > 0, met.face > 0], JSON.stringify(met)).toEqual([true, true]);
  });

  test('refused: no such tie, one person twice, a kind the engine does not have, a second tie from one to the same other, no change at all', () => {
    const { s, tie, open } = openTies().find((row) => row.s.relationships.filter((t) => t.from === row.tie.to).length && row.s.npcs.length > 5);
    const row = (over) => applyTownChange({ settlement: s }, { kind: 'set-tie', id: idOf(tie), from: tie.from, to: tie.to, tie: tie.archetypeKey, ...over });
    expect(row({ id: 'tie_nobody', tie: 'wary_alliance' })).toEqual({ ok: false, code: 'unknown_entry' });
    expect(row({ to: tie.from })).toEqual({ ok: false, code: 'not_an_option' });
    expect(row({ to: 'npc_nobody' })).toEqual({ ok: false, code: 'not_an_option' });
    expect(row({ tie: 'handler_cause' })).toEqual({ ok: false, code: 'not_an_option' });
    expect(row({ tie: 'toString' })).toEqual({ ok: false, code: 'not_an_option' });
    expect(row({})).toEqual({ ok: false, code: 'not_an_option' });
    const held = s.relationships.find((t) => t !== tie && tieChoices(s, idOf(t)));
    expect(row({ from: held.from, to: held.to })).toEqual({ ok: false, code: 'not_an_option' });
    expect(tieChoices(s, 'tie_nobody')).toBeNull();
    expect(open.kinds).toHaveLength(27);
  });
});

describe('what a choice writes', () => {
  /** One row held to the tie writer's own form. */
  const held = (s, row, from, to, key) => {
    const kind = STRESS_ECONOMIC_EFFECTS[key];
    expect([row.from, row.to, row.type, row.typeName, row.archetypeKey]).toEqual([from, to, kind.type, kind.label, key]);
    expect([row.npc1Name, row.npc2Name]).toEqual([person(s, from).name, person(s, to).name]);
    expect(RELATIONSHIP_STRENGTHS[kind.type]).toContain(row.strength);
    expect(row.description && row.tension).toBeTruthy();
    expect(Object.keys(row).sort()).toEqual(['archetypeKey', 'description', 'flagDriven', 'from', 'id', 'npc1Name', 'npc1Role', 'npc2Name', 'npc2Role', 'proseVariant', 'strength', 'tension', 'to', 'type', 'typeName']);
  };

  test('another kind: the same row and id, its own words, and no other tie of the kind says them', () => {
    let read = 0;
    for (const [n, { s, tie, open }] of openTies().entries()) {
      const key = open.kinds.filter((k) => k.key !== tie.archetypeKey)[n % 26].key;
      const { after } = changed(s, { id: idOf(tie), from: tie.from, to: tie.to, tie: key });
      const at = s.relationships.indexOf(tie);
      const row = after.relationships[at];
      held(after, row, tie.from, tie.to, key);
      expect(row.id).toBe(tie.id);
      expect(after.relationships.map((t) => t.id)).toEqual(s.relationships.map((t) => t.id));
      expect([after.prominentRelationship, after.pressureSentence].some((v) => v && JSON.stringify(v).includes(JSON.stringify(tie.description).slice(1, -1))), 'the Overview says the old words no more').toBe(false);
      const twins = after.relationships.filter((t) => t !== row && t.archetypeKey === key && t.proseVariant % 65536 === row.proseVariant % 65536);
      if (after.relationships.filter((t) => t.archetypeKey === key).length < 5) expect(twins.map((t) => t.description), `${s.name}: ${key}`).toEqual([]);
      read += 1;
    }
    expect(read).toBeGreaterThan(100);
  }, 120_000);

  test('another NPC at either end: the row names them, and a goal aimed as the old tie\'s goal is not left standing', () => {
    let first = 0;
    let goals = 0;
    for (const [n, { s, tie, open }] of openTies().entries()) {
      const ends = [open.first.filter((id) => id !== String(tie.from) && id !== String(tie.to)), open.second.filter((id) => id !== String(tie.from) && id !== String(tie.to))];
      if (ends[1].length) {
        const to = person(s, ends[1][n % ends[1].length]).id;
        const { after } = changed(s, { id: idOf(tie), from: tie.from, to, tie: tie.archetypeKey });
        const row = after.relationships[s.relationships.indexOf(tie)];
        held(after, row, tie.from, to, tie.archetypeKey);
        expect(row.id).toBe(tie.id);
        if (![tie.from, to].some((id) => bare(person(s, id).name) === bare(tie.npc2Name))) expect(`${row.description} ${row.tension}`).not.toContain(bare(tie.npc2Name)); // anchored: the same description and tension are found to hold words by held() on the row above
        goals += JSON.stringify(person(after, tie.from).goal) !== JSON.stringify(person(s, tie.from).goal) ? 1 : 0;
      }
      if (ends[0].length) {
        const from = person(s, ends[0][n % ends[0].length]).id;
        const { after, done } = changed(s, { id: idOf(tie), from, to: tie.to, tie: tie.archetypeKey });
        const row = after.relationships[s.relationships.indexOf(tie)];
        held(after, row, from, tie.to, tie.archetypeKey);
        expect(row.id, 'an id of a count of its own').toBe('tie_made_1');
        // SET TO THE NEW TRUTH (the owner's word of 2026-12-25, peace ends a conflict): where the two who were at odds no longer are, and nobody else is across
        // their powers, the conflict's address goes with the tie's (it held the tie's address alone)
        const atPeace = s.conflicts.filter((c) => !after.conflicts.some((x) => cardPartAddress('conflict', x) === cardPartAddress('conflict', c))).map((c) => cardPartAddress('conflict', c));
        expect(addressesGone(done.delta).sort()).toEqual([cardPartAddress('relationship', tie), ...atPeace].sort());
        for (const address of atPeace) expect(done.delta.some((l) => l.op === 'remove' && l.thing.kind === 'quarrel' && `card:conflict:${l.thing.id}` === address && l.cause === 'peace_made')).toBe(true);
        expect(after.townEditCounters.tie).toBe(2);
        first += 1;
      }
    }
    expect([first > 100, goals > 0], JSON.stringify({ first, goals })).toEqual([true, true]);
  }, 120_000);

  test('the two change places, and back again', () => {
    const { s, tie } = openTies().find((row) => row.open.first.includes(String(row.tie.to)));
    const turned = changed(s, { id: idOf(tie), from: tie.to, to: tie.from, tie: tie.archetypeKey }).after;
    const made = turned.relationships.find((t) => t.id === 'tie_made_1');
    held(turned, made, tie.to, tie.from, tie.archetypeKey);
    const again = changed(turned, { id: 'tie_made_1', from: tie.from, to: tie.to, tie: tie.archetypeKey }).after;
    expect(again.relationships.find((t) => t.id === 'tie_made_1').from, 'such an id stays').toBe(tie.from);
    expect(again.townEditCounters).toEqual(turned.townEditCounters);
  });

  test('a tie back of the same kind keeps the order of the two names, and what it says of their trust is not belied', () => {
    let read = 0;
    for (const { s, tie } of openTies()) {
      const back = s.relationships.find((t) => t.from === tie.to && t.to === tie.from && Object.hasOwn(STRESS_ECONOMIC_EFFECTS, t.archetypeKey));
      if (!back || back.archetypeKey === tie.archetypeKey) continue;
      const { after } = changed(s, { id: idOf(tie), from: tie.from, to: tie.to, tie: back.archetypeKey });
      const row = after.relationships[s.relationships.indexOf(tie)];
      expect(row.proseVariant >= 65536).toBe(!(back.proseVariant >= 65536));
      read += 1;
    }
    expect(read).toBeGreaterThan(0);
  }, 120_000);
});

describe('what stands on it afterwards', () => {
  test('the page of the changed tie finds it by its new address, with ready texts for the new two and the new kind', async () => {
    const { s, tie, open } = openTies().find((row) => row.s.tier === 'city');
    const from = person(s, open.first.find((id) => id !== String(tie.from) && id !== String(tie.to))).id;
    const { after } = changed(s, { id: idOf(tie), from, to: tie.to, tie: 'old_debt' });
    const row = after.relationships.find((t) => t.id === 'tie_made_1');
    const address = cardPartAddress('relationship', row);
    expect(partAt(after, address).part).toBe(row);
    const { texts } = await readyTexts({ settlement: after, address, field: ['description'], turn: 0, said: () => null, own: [] });
    expect(texts.length).toBeGreaterThan(2);
  });

  test('an NPC\'s own page shows the tie a maker gave them, and changes that one; a removal draws no second own tie', () => {
    const { s, tie, open } = openTies().find((row) => row.open.first.some((id) => !row.s.relationships.some((t) => String(t.from) === id)) || row.s.npcs.length > 8);
    // the first person's own tie goes to another, who had one: the first holds none, the other two
    const from = person(s, open.first.find((id) => id !== String(tie.from) && id !== String(tie.to) && s.relationships.some((t) => t.id === `tie_${id}` && t.covert !== true))).id;
    const { after } = changed(s, { id: idOf(tie), from, to: tie.to, tie: tie.archetypeKey });
    expect(personAttributeOptions(after, tie.from, 'tie').current).toBeNull();
    expect(personAttributeOptions(after, from, 'tie').current).toBe(String(s.relationships.find((t) => t.id === `tie_${from}`).to));
    expect(personAttributeOptions(after, from, 'tie').options.length).toBeGreaterThan(0);
    expect(personAttributeOptions(after, from, 'tie').options, 'whom they are tied to twice is offered no third time').not.toContain(String(tie.to)); // anchored: the same options are found to offer others on the line above
    // where the made one is all they have, it is theirs
    const bareOf = { ...after, relationships: after.relationships.filter((t) => t.id !== `tie_${from}`) };
    expect(personAttributeOptions(bareOf, from, 'tie').current).toBe(String(tie.to));
    const elsewhere = personAttributeOptions(bareOf, from, 'tie').options[0];
    const moved = applyTownChange({ settlement: bareOf }, { kind: 'set-person-attribute', id: from, attribute: 'tie', value: elsewhere });
    expect(moved.ok).toBe(true);
    expect(moved.town.settlement.relationships.filter((t) => t.from === from).map((t) => [t.id, String(t.to)])).toEqual([['tie_made_1', elsewhere]]);
    // the person their made tie runs to is removed: the other tie stands, and no id is held twice
    const gone = applyTownChange({ settlement: after }, { kind: 'remove-person', id: String(tie.to) });
    expect(gone.ok, JSON.stringify(gone.code)).toBe(true);
    const ids = gone.town.settlement.relationships.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
