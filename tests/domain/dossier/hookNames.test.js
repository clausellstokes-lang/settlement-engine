/**
 * tests/domain/dossier/hookNames.test.js: THE HOOK THAT NAMES SOMEONE OF THE TOWN (the owner, 2026-12-21: "Some but not
 * all"; HOOKS 2). The name is drawn and never stored: `hookNames.js :: hookNamesOf` reads the maker's own whole record and
 * answers, for a person and the line they hold, the named form or null. These cases pin the lane's rules on the 24 towns.
 *
 * @enforced-by npx vitest run tests/domain/dossier/hookNames.test.js
 */
import { describe, expect, test } from 'vitest';
import { hookNamesOf, NAMED_HOOK_FORMS, NAME_SLOT } from '../../../src/domain/dossier/hookNames.js';
import { NPC_FACTION_LOYALTY } from '../../../src/data/npcData.js';
import { birthOnTheButtonsRoad, forgeConfigFor } from '../../../scripts/generate-landing-fixture.mjs';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const SEEDS = TIERS.flatMap((tier) => [1, 2, 3, 4].map((i) => `owner-typical-${tier}-${i}`));
/** @type {Map<string, any>} */ const towns = new Map();
const townOf = (/** @type {string} */ seed) => { if (!towns.has(seed)) towns.set(seed, birthOnTheButtonsRoad(forgeConfigFor(seed.split('-')[2]), seed)); return towns.get(seed); };
/** every named hook of a town: [holder, stored line, named form] @param {any} town */
const namedOf = (town) => {
  const name = hookNamesOf(town);
  return (town.npcs || []).flatMap((/** @type {any} */ n) => { const line = n.plotHooks?.[0]; const named = typeof line === 'string' ? name(n.id, line) : null; return named === null ? [] : [[n, line, named]]; });
};
const stored = new Set(Object.values(NPC_FACTION_LOYALTY).flat().map((l) => (typeof l === 'string' ? l : l.text)));

describe('the named forms', () => {
  test('each stands for a line a store holds, has one place for the name, British and with no long dash', () => {
    const forms = Object.entries(NAMED_HOOK_FORMS);
    expect(forms.length).toBeGreaterThan(20);
    for (const [line, form] of forms) {
      expect(stored.has(line), line).toBe(true);
      expect(form.named.split(NAME_SLOT).length, line).toBe(2);
      expect(form.named, line).not.toMatch(/[\u2013\u2014]/);
      expect(form.named, line).not.toMatch(/\b(neighbor|favor|honor|color|rumor)\b/i);
      expect(form.named, line).not.toBe(line);
    }
  });
});

describe('the draw on the 24 towns', () => {
  test('some hooks are named and not all; a named form holds another person of the town by their own name', () => {
    let people = 0; let named = 0;
    for (const seed of SEEDS) {
      const town = townOf(seed);
      people += town.npcs.filter((/** @type {any} */ n) => (n.plotHooks || []).length).length;
      for (const [holder, line, form] of namedOf(town)) {
        named += 1;
        const target = town.npcs.find((/** @type {any} */ n) => n.id !== holder.id && form === NAMED_HOOK_FORMS[line].named.replace(NAME_SLOT, n.name));
        expect(target, `${seed}: ${form}`).toBeTruthy();
        expect(form.includes(holder.name), `${seed}: a person named in their own hook`).toBe(false);
      }
    }
    expect(named).toBeGreaterThan(0);
    expect(named).toBeLessThan(people / 4);
  }, 300000);

  test('no person is named by two hooks of one town', () => {
    for (const seed of SEEDS) {
      const town = townOf(seed);
      const names = namedOf(town).map(([, line, form]) => town.npcs.find((/** @type {any} */ n) => form === NAMED_HOOK_FORMS[line].named.replace(NAME_SLOT, n.name)).id);
      expect(new Set(names).size, seed).toBe(names.length);
    }
  }, 300000);

  test('the same town gives the same names at every draw, and the record is not written', () => {
    for (const seed of ['owner-typical-city-1', 'owner-typical-metropolis-2']) {
      const town = townOf(seed);
      const before = JSON.stringify(town);
      const first = namedOf(town).map(([h, , f]) => `${h.id}:${f}`);
      expect(first.length).toBeGreaterThan(0);
      expect(namedOf(JSON.parse(before)).map(([h, , f]) => `${h.id}:${f}`)).toEqual(first);
      expect(JSON.stringify(town)).toBe(before);
    }
  }, 300000);

  test('a rename reaches the named form; when the named person leaves, that hook alone is drawn again or loses its name', () => {
    const town = townOf('owner-typical-metropolis-2');
    const all = namedOf(town);
    const [holder, line, form] = all[0];
    const target = town.npcs.find((/** @type {any} */ n) => form === NAMED_HOOK_FORMS[line].named.replace(NAME_SLOT, n.name));
    const renamed = { ...town, npcs: town.npcs.map((/** @type {any} */ n) => (n.id === target.id ? { ...n, name: 'Wynfrith Oakhollow' } : n)) };
    expect(hookNamesOf(renamed)(holder.id, line)).toBe(NAMED_HOOK_FORMS[line].named.replace(NAME_SLOT, 'Wynfrith Oakhollow'));
    const left = { ...town, npcs: town.npcs.filter((/** @type {any} */ n) => n.id !== target.id) };
    const after = hookNamesOf(left)(holder.id, line);
    expect(after === null || !after.includes(target.name)).toBe(true);
    const kept = new Map(namedOf(left).map(([h, , f]) => [h.id, f]));
    for (const [h, , f] of all) if (h.id !== holder.id && h.id !== target.id && kept.has(h.id)) expect(kept.get(h.id), h.id).toBe(f);
  }, 300000);

  test('a line the maker wrote, a line with no form and a person who is not of the town take no name', () => {
    const town = townOf('owner-typical-city-1');
    const name = hookNamesOf(town);
    expect(name(town.npcs[0].id, 'A line the maker wrote themselves.')).toBe(null);
    expect(name('npc_of_no_town', Object.keys(NAMED_HOOK_FORMS)[0])).toBe(null);
    expect(hookNamesOf(null)('x', Object.keys(NAMED_HOOK_FORMS)[0])).toBe(null);
  }, 300000);
});
