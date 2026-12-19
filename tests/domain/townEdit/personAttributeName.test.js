/**
 * (P3) A PERSON'S NAME, ANOTHER OPTION (TOWN PEOPLE 6): `personAttributeOptions(settlement, id, 'name')` lists the names
 * the simulator draws a person's from (`npcGenerator.js :: pickFirst`: the culture's given names for the person's gender
 * with the culture's family names as the town's size slices them), none another person carries, the person's own left
 * out; a typed name is taken under A4's bound and the civility guard (`addPerson.js`). A change renames the person, and
 * every stored line of the present that names them by whole name (the removal's walk, `wholeNameTest`) follows the new
 * name; the history, the forge's receipt, the assistant's and the maker's words are held and listed by code. On the
 * fourteen towns, every fifth person: listed drawing nothing (twice the same); the born name is of the pool; a chosen
 * option, an ask and a typed name: R1, no present line names the old name after, every line naming the new name in the
 * places the old one stood; the same ask twice the same.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions, namePoolOf } = await import('../../../src/domain/townEdit/personAttribute.js');
const { wholeNameTest } = await import('../../../src/domain/townEdit/removePerson.js');
const { TYPED_NAME_MAX } = await import('../../../src/domain/townEdit/addPerson.js');

const bare = (/** @type {unknown} */ n) => String(n ?? '').replace(/\s*\(.*\)$/, '').trim();
/** Every string under a value, with its path. @param {unknown} v @param {string} at @param {Array<[string, string]>} out */
const strings = (v, at, out) => { if (typeof v === 'string') out.push([at, v]); else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${at}[${i}]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, at ? `${at}.${k}` : k, out); return out; };
const HELD = /^(?:history|generationCoherenceReceipt|simulationTrace|config|aiOverlays|userCanon)\b|\._userEdits\./;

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
    expect(set('   ').code).toBe('not_an_option');
    const typed = set('  Wendel   Okafor ');
    expect(typed.ok, typed.code).toBe(true);
    expect(typed.town.settlement.npcs[0].name).toBe('Wendel Okafor');
  });

  test('A RECORD MADE FOR IT: the history, the receipt, the assistant\'s and the maker\'s words are held and listed', () => {
    const town = structuredClone(towns[4].settlement);
    const card = town.npcs[0];
    const name = bare(card.name);
    town.history = { ...(town.history || {}), historicalEvents: [...((town.history || {}).historicalEvents || []), `${name} once held the bridge.`] };
    town.aiOverlays = { note: `A tale of ${name}.` };
    town.npcs[1]._userEdits = { notes: { value: `Owes ${name} a debt.` } };
    town.generationCoherenceReceipt = { ...(town.generationCoherenceReceipt || {}), judgments: [`${name} was checked.`] };
    const save = frozenSave(town);
    const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', value: 'Quill Ashgrove' });
    expect(out.ok, out.code).toBe(true);
    const a = out.town.settlement;
    expect(a.history).toEqual(save.settlement.history);
    expect(a.aiOverlays).toEqual(save.settlement.aiOverlays);
    expect(a.npcs[1]._userEdits).toEqual(save.settlement.npcs[1]._userEdits);
    expect(a.generationCoherenceReceipt).toEqual(save.settlement.generationCoherenceReceipt);
    const causes = out.left.map((/** @type {any} */ l) => l.cause);
    for (const c of ['history_names_old', 'words_name_old', 'makers_words_name_old', 'receipt_names_old']) expect(causes, c).toContain(c);
    expect(out.left.find((/** @type {any} */ l) => l.cause === 'makers_words_name_old')).toEqual({ thing: { kind: 'person', id: town.npcs[1].id }, cause: 'makers_words_name_old', where: 'npcs[1]._userEdits.notes.value' });
    expect(unlistedDifferences(save.settlement, a, out.delta)).toEqual([]);
  });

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
        expect(namePoolOf(s, card), `${label}: the born name is of the pool`).toContain(bare(card.name));
        const carried = new Set(s.npcs.map((/** @type {any} */ p) => bare(p.name)));
        expect(first.options.filter((/** @type {string} */ o) => carried.has(o)), `${label}: a carried name offered`).toEqual([]);
        const old = wholeNameTest(bare(card.name));
        const heldBefore = strings(s, '', []).filter(([path, str]) => HELD.test(path) && old.test(str)).length;
        for (const change of [{ value: first.options[first.options.length - 1] }, { ask: 2 }, { value: `Quill${k} Ashgrove` }]) {
          const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', ...change });
          expect(out.ok, `${label}: ${out.code}`).toBe(true);
          const a = out.town.settlement;
          const after = a.npcs.find((/** @type {any} */ p) => p.id === card.id);
          if ('value' in change) expect(after.name, label).toBe(change.value);
          else expect(first.options, label).toContain(after.name);
          expect(after.id, label).toBe(card.id);
          expect(out.delta[0], label).toEqual({ op: 'change', thing: { kind: 'person', id: card.id }, field: 'name', cause: 'attribute_set' });
          // no present line names the old name; the history and the rest held, each listed
          const lines = strings(a, '', []);
          for (const [path, str] of lines) if (!HELD.test(path)) expect(old.test(str), `${label}: ${path} still names the old name`).toBe(false);
          expect(out.left.filter((/** @type {any} */ l) => /_names_old$/.test(l.cause)).length, `${label}: held lines listed`).toBe(heldBefore);
          // every line that named the old name now names the new one in its place
          const now = wholeNameTest(after.name);
          for (const [path, str] of strings(s, '', [])) {
            if (HELD.test(path) || !old.test(str)) continue;
            const there = lines.find(([p]) => p === path);
            expect(there && now.test(there[1]), `${label}: ${path} follows`).toBe(true);
            followed += 1;
          }
          expect(a.history, `${label}: history held`).toEqual(s.history);
          expect(unlistedDifferences(s, a, out.delta), label).toEqual([]);
          renamed += 1;
        }
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', ask: 2 }), label)
          .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'name', ask: 2 }));
      });
    }
    expect(renamed, 'some person is renamed').toBeGreaterThan(100);
    expect(followed, 'some line follows a new name').toBeGreaterThan(500);
  }, 600_000);
});
