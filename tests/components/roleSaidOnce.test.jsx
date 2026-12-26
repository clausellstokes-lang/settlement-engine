/** @vitest-environment jsdom */
/**
 * roleSaidOnce.test.jsx: THE ROLE OF SOMEBODY WHO BELONGS TO NO HOUSE STANDS ONCE BESIDE THEIR NAME (the chair's word of 2026-12-26, on "Hilde Brook Keeper of
 * the eel weir · Keeper of the eel weir"): on the NPCs page, on the shared page and in the print's two lists of people. The second place is the house's;
 * where there is none, nothing stands in it.
 */
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { NotableNPCs } from '../../src/pdf/sections/NotableNPCs.jsx';
import { NPCQuickRef } from '../../src/pdf/sections/NPCQuickRef.jsx';
import { forgeTowns, frozenSave } from '../domain/townEdit/townEditTowns.js';

afterEach(cleanup);
/** @type {any} */
let town;
beforeAll(() => { town = forgeTowns()[5].settlement; }, 120_000);

/** The words a printed section holds, in their order. @param {any} node @param {string[]} [out] @returns {string[]} */
const leaves = (node, out = []) => {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, out); return out; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), out);
  return leaves(node.props?.children, out);
};
const times = (/** @type {string} */ text, /** @type {string} */ words) => text.toLowerCase().split(words.toLowerCase()).length - 1;
const added = (/** @type {any} */ change) => { const done = /** @type {any} */ (applyTownChange(frozenSave(town), { kind: 'add-person', name: 'Hilde Brook', ...change })); expect(done.ok, done.code).toBe(true); return done.town.settlement; };
/** The line of one person's card. @param {any} s @param {any} [props] */
const lineOf = (s, props = {}) => { const { container } = render(<NPCsTab npcs={s.npcs} settlement={s} {...props} />); const line = [...container.querySelectorAll('.lk-people-line')].map((p) => p.textContent || '').find((t) => t.includes('Hilde Brook')) || ''; cleanup(); return line; };

test.each([['Keeper of the eel weir', { role: 'Keeper of the eel weir', roleTyped: true, institution: null }], ['the fishmonger', { role: 'the fishmonger', institution: null }]])('%s, of no house: once on the page, once on the shared page, once in each list of the print', (words, change) => {
  const s = added(change);
  expect(times(lineOf(s), words), lineOf(s)).toBe(1);
  expect(lineOf(s), 'and no dot leads to nothing').not.toMatch(/·\s*$/);
  const shared = /** @type {any} */ (toPublicSafe(s));
  expect(times(lineOf(shared, { publicDossier: true }), words)).toBe(1);
  const vm = /** @type {any} */ (buildViewModel({ settlement: s }));
  const row = vm.npcs.sorted.find((/** @type {any} */ n) => n.name === 'Hilde Brook');
  expect([row.title, row.house, row.powerLine]).toEqual([words, null, null]);
  const alone = { ...vm, npcs: { ...vm.npcs, all: [{ ...row, power: 100 }], sorted: [{ ...row, power: 100 }] } };
  for (const Section of [NotableNPCs, NPCQuickRef]) {
    const said = leaves(Section(/** @type {any} */ ({ vm: alone, settlement: s }))).join(' ');
    expect(said).toContain('Hilde Brook');
    // the chapter's opening sentence may name them too: what is counted is their row of the list, the last place they stand
    expect(times(said.slice(said.lastIndexOf('Hilde Brook')), words), said).toBe(1);
  }
});

test('somebody of a house keeps it after their name, and a role that says something else than the title stands', () => {
  const house = town.institutions.find((/** @type {any} */ i) => i.name);
  const line = lineOf(added({ role: 'Counter of eels', roleTyped: true, institution: house.name }));
  expect(line.length).toBeGreaterThan('Hilde Brook'.length);
  const s = added({ role: 'the fishmonger', institution: null });
  const own = { ...s, npcs: s.npcs.map((/** @type {any} */ n) => (n.name === 'Hilde Brook' ? { ...n, title: 'Mother of the Quay' } : n)) };
  expect([times(lineOf(own), 'Mother of the Quay'), times(lineOf(own), 'fishmonger')]).toEqual([1, 1]);
});
