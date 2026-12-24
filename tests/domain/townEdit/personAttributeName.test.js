/**
 * (P3) A PERSON'S NAME, ANOTHER OPTION (TOWN PEOPLE 6): `personAttributeOptions(settlement, id, 'name')` lists the names
 * the simulator draws a person's from (`npcGenerator.js :: pickFirst`: the culture's given names for the person's gender
 * with the culture's family names as the town's size slices them), none another person carries, the person's own left
 * out; a typed name is taken under A4's bound and the civility guard (`addPerson.js`). A change renames the person BY
 * THE SITE'S OWN RENAME (`factionRename.js :: applyPersonRename`, its guard refusing a shielded collision by its kind),
 * so the town after equals that writer's on the same town; what still names the old name (the history, the receipts,
 * the assistant's copy, a line the writer's shields hold) is listed by code, never written; the hides keyed by the
 * person's id are untouched. On the fourteen towns, every fifth person: listed drawing nothing (twice the same); the born
 * name is of the pool; a chosen option, an ask and a typed name: R1; the same ask twice the same.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions, drawNameOption, isNameOption } = await import('../../../src/domain/townEdit/personAttribute.js');
const { isPoolName } = await import('../../../src/domain/townEdit/typedWords.js');
const { wholeNameTest } = await import('../../../src/domain/townEdit/removePerson.js');
const { TYPED_NAME_MAX } = await import('../../../src/domain/townEdit/addPerson.js');
const { applyPersonRename } = await import('../../../src/domain/factionRename.js');

const bare = (/** @type {unknown} */ n) => String(n ?? '').replace(/\s*\(.*\)$/, '').trim();
/** Every string under a value, with its path. @param {unknown} v @param {string} at @param {Array<[string, string]>} out */
const strings = (v, at, out) => { if (typeof v === 'string') out.push([at, v]); else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${at}[${i}]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, at ? `${at}.${k}` : k, out); return out; };

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: a person\'s name, another option', () => {
  test('a typed name is held to A4 and the civility guard; another person\'s name is taken', () => {
    const save = frozenSave(towns[4].settlement);
    const s = save.settlement;
    const [card, other] = s.npcs;
    const set = (/** @type {unknown} */ value) => applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', value });
    expect(set('Ada\nMiller').code).toBe('bad_name');
    expect(set('Ada\u200bMiller').code).toBe('bad_name');
    expect(set('x'.repeat(TYPED_NAME_MAX + 1))).toEqual({ ok: false, code: 'name_too_long', detail: TYPED_NAME_MAX });
    expect(set(bare(other.name)).code).toBe('name_taken');
    expect(set('   ').code).toBe('name_empty');
    const power = s.powerStructure?.factions?.find((/** @type {any} */ f) => typeof f.faction === 'string' && f.faction.trim());
    expect(set(power.faction).code, 'a power\'s name: the guard\'s shield').toBe('name_held_power');
    const typed = set('  Wendel   Okafor ');
    expect(typed.ok, typed.code).toBe(true);
    expect(typed.town.settlement.npcs[0].name).toBe('Wendel Okafor');
  });

  test('A RECORD MADE FOR IT: the history, the receipt and the assistant\'s copies are held and listed; the id-keyed hides untouched', () => {
    const town = structuredClone(towns[4].settlement);
    const card = town.npcs[0];
    const name = bare(card.name);
    town.history = { ...(town.history || {}), historicalEvents: [...((town.history || {}).historicalEvents || []), `${name} once held the bridge.`] };
    town.aiOverlays = { note: `A tale of ${name}.` };
    town.generationCoherenceReceipt = { ...(town.generationCoherenceReceipt || {}), judgments: [`${name} was checked.`] };
    const save = frozenSave(town, { aiData: { aiSettlement: { summary: `${name} keeps the ford.` } }, gallery_member_overrides: { [card.id]: { hidden: true } } });
    const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', value: 'Quill Ashgrove' });
    expect(out.ok, out.code).toBe(true);
    const a = out.town.settlement;
    expect(a.history).toEqual(save.settlement.history);
    expect(a.aiOverlays).toEqual(save.settlement.aiOverlays);
    // the row's hides are keyed by the person's id, which a rename never moves: untouched, nothing to follow
    expect(out.town.gallery_member_overrides).toBe(save.gallery_member_overrides);
    expect(out.town.aiData).toBe(save.aiData);
    expect(a.generationCoherenceReceipt).toEqual(save.settlement.generationCoherenceReceipt);
    const causes = out.left.map((/** @type {any} */ l) => l.cause);
    for (const c of ['history_names_old', 'ai_copy_name_old', 'receipt_names_old']) expect(causes, c).toContain(c);
    expect(out.left).toContainEqual({ thing: { kind: 'person', id: card.id }, cause: 'ai_copy_name_old', where: 'aiData.aiSettlement.summary' });
    expect(unlistedDifferences(save.settlement, a, out.delta)).toEqual([]);
  });

  test('every born name of the fourteen towns lies inside what the editor offers for that person', () => {
    let named = 0; let described = 0;
    for (const town of towns) {
      for (const card of town.settlement.npcs) {
        // a stand-in whose name is a description ("The Veteran Soldier") bears no name the rules make
        if (/^The\s/.test(bare(card.name))) { described += 1; continue; }
        // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the twenty-fifth chair, 23:04 UTC): the rule asked, no list built
        expect(isPoolName(town.settlement, card, bare(card.name)), `${town.label} ${card.id}`).toBe(true);
        named += 1;
      }
    }
    // 2026-12-24 (RANKS B): a power whose members lead others gets its stand-in in a settlement of the older law, so the count is the cast's own
    expect([named + described, described > 0]).toEqual([towns.reduce((n, t) => n + t.settlement.npcs.length, 0), true]);
  }, 600_000);

  test('listed drawing nothing; a chosen option, an ask and a typed name rename the person and every present line', () => {
    let renamed = 0; let followed = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        const label = `${town.label} ${card.id}`;
        const first = personAttributeOptions(s, card.id, 'name');
        expect(first.ok, `${label}: ${first.code}`).toBe(true);
        expect(personAttributeOptions(s, card.id, 'name'), label).toEqual(first);
        expect(first.current, label).toBe(bare(card.name));
        expect(isPoolName(s, card, bare(card.name)), `${label}: the born name is of the pool`).toBe(true);
        const carried = new Set(s.npcs.map((/** @type {any} */ p) => bare(p.name)));
        // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the twenty-fifth chair, 23:04 UTC): the options are drawn one at a time, never listed; twelve presses
        /** @type {Set<string>} */ const options = new Set();
        for (let press = 0; press < 12; press += 1) options.add(String(drawNameOption(s, card.id, press, options)));
        expect(options.size, `${label}: no name shown twice`).toBe(12);
        expect([...options].filter((o) => !isNameOption(s, card.id, o)), `${label}: each is an option`).toEqual([]);
        expect([...carried].filter((/** @type {string} */ o) => isNameOption(s, card.id, o)), `${label}: a carried name offered`).toEqual([]);
        const old = wholeNameTest(bare(card.name));
        for (const change of [{ value: [...options][options.size - 1] }, { ask: 2 }, { value: `Quill${k} Ashgrove` }]) {
          const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', ...change });
          expect(out.ok, `${label}: ${out.code}`).toBe(true);
          const a = out.town.settlement;
          const after = a.npcs.find((/** @type {any} */ p) => p.id === card.id);
          if ('value' in change) expect(after.name, label).toBe(change.value);
          else expect(isNameOption(s, card.id, after.name), label).toBe(true);
          expect(after.id, label).toBe(card.id);
          expect(out.delta[0], label).toEqual({ op: 'change', thing: { kind: 'person', id: card.id }, field: 'name', cause: 'attribute_set' });
          // ONE WRITER: the town after is the site's own rename's on the same town
          const expected = structuredClone(s);
          const by = applyPersonRename(expected, card.name, after.name, null, card.id);
          expect(by.refused, label).toBeFalsy();
          expect(a, `${label}: the site's rename`).toEqual(expected);
          followed += out.delta.filter((/** @type {any} */ l) => l.cause === 'name_followed').length;
          // whatever still names the old name is listed by its address, never silent
          const listed = new Set(out.left.map((/** @type {any} */ l) => l.where));
          for (const [path, str] of strings(a, '', [])) if (old.test(str)) expect(listed.has(path), `${label}: ${path} still names the old name, unlisted`).toBe(true);
          expect(a.history, `${label}: history held`).toEqual(s.history);
          expect(unlistedDifferences(s, a, out.delta), label).toEqual([]);
          renamed += 1;
        }
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', ask: 2 }), label)
          .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', ask: 2 }));
      });
    }
    expect(renamed, 'some person is renamed').toBeGreaterThan(100);
    expect(followed, 'some line follows a new name').toBeGreaterThan(300);
  }, 600_000);
});
