/** @vitest-environment jsdom */
/**
 * tests/ui/compendiumOneOrder.test.jsx: C3, ONE ORDER ON EVERY SECTION PAGE (the chair's order, part two, the build;
 * CURES AFTER 14). On a Compendium section page the parts stand in one order, each only where the page has it: the
 * head (no line under the title), the opening lines in the body's size and face, the count line, the index by class,
 * the filter directly above its list (no figure in a filter), the list. Held here on the four pages that broke it
 * (C3 part one's table): Economy and Institutions (the line in the head), Institutions and Living world (the filter
 * before the index), Operations (the figures in its filter, the filter and the legend before the index).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import { render, cleanup } from '@testing-library/react';

const { default: CompendiumPanel } = await import('../../src/components/CompendiumPanel.jsx');

afterEach(() => cleanup());

const page = (slug) => render(<CompendiumPanel standalone routeSection={slug} />).container;
/** The body's own parts, in their order, each named by what it is. */
const parts = (c) => [...c.querySelector('[data-compendium-filter-root]').children].map((el) => {
  if (el.matches('.cx-note')) return 'note';
  if (el.matches('.cx-lead')) return 'count';
  if (el.matches('nav.sg-jump')) return 'index'; // RE-AIMED (2026-12-25): the index is the row "Jump to" (nav/JumpTo.jsx)
  if (el.matches('.cx-filters')) return 'filter';
  if (el.matches('section')) return 'list';
  if (el.matches('.cx-anchor, [id]') && !el.children.length) return null;
  return el.tagName.toLowerCase();
}).filter(Boolean);
/** Collapse runs of the same part (several notes, several sections, two filters) into one. */
const runs = (list) => list.filter((p, i) => p !== list[i - 1]);

describe('C3: one order on every section page', () => {
  it('Economy: its line leaves the head and stands first among the opening lines, every letter kept', () => {
    const c = page('economy');
    expect(c.querySelector('.sg-head .sg-deck')).toBeNull();
    const first = c.querySelector('[data-compendium-filter-root] > .cx-note');
    expect(first?.textContent).toBe('How a settlement makes its living, feeds itself, and trades.');
    expect(runs(parts(c))).toEqual(['note', 'index', 'list']);
  });

  it('Institutions: the line, then the opening line, then the count, the index, the filter directly above the list', () => {
    const c = page('institutions');
    expect(c.querySelector('.sg-head .sg-deck')).toBeNull();
    const notes = [...c.querySelectorAll('[data-compendium-filter-root] > .cx-note')].map((n) => n.textContent);
    expect(notes).toEqual([
      'Every institution a settlement can hold, with the powers it backs, the services it can offer, and what it needs and makes.',
      'A Core institution stands in almost every settlement of its size. Only a mill can be missing, where people live on fish, game, their herds or maize. Where a priority is named, raising it makes the institution likelier.',
    ]);
    expect(c.querySelector('.cx-lead').textContent).toBe('282 institutions');
    expect(runs(parts(c))).toEqual(['note', 'count', 'index', 'filter', 'list']);
  });

  it('Living world: the index stands directly above the list, with no keys\' toggle (row 1327)', () => {
    const c = page('living-world');
    expect(runs(parts(c))).toEqual(['note', 'index', 'list']);
  });

  it('Operations: the opening lines, the count, the index, then the filters with no figure in them, then the list', () => {
    const c = page('operations');
    expect(runs(parts(c))).toEqual(['note', 'count', 'index', 'filter', 'list']);
    const words = [...c.querySelectorAll('.cx-filters button')].map((b) => b.textContent);
    expect(words).toEqual(['All', 'Canon', 'Macro', 'Mechanical', 'Show keys']);
  });
});

describe('C3: one heading for a section\'s heading', () => {
  it('Size and region heads its sections with the bare h2 every other section page uses', () => {
    const c = page('tiers');
    const heads = [...c.querySelectorAll('[data-compendium-filter-root] h2')];
    expect(heads.map((h) => [h.id, h.textContent, h.className])).toEqual([
      ['sizes', 'Sizes', ''], ['trade-routes', 'Trade routes', ''], ['threat', 'Regional threat', ''], ['terrain', 'Terrain', ''],
    ]);
  });
});
