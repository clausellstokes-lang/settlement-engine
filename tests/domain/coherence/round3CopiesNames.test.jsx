/** @vitest-environment jsdom */
/**
 * tests/domain/coherence/round3CopiesNames.test.jsx: A NAME ITS MAKER GAVE IS THE NAME EVERYWHERE (docs/chair/2026-12-26/round-3/copies.md, 1, 3 and 4).
 * Settlements of every size as the button sends them, each with one power, one person or one past event named anew.
 */
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { EditKitContext, INERT_KIT } from '../../../src/components/editKit/EditKitContext.jsx';
import PlotHooksTab from '../../../src/components/new/tabs/PlotHooksTab.jsx';
import { DailyLifeTab } from '../../../src/components/new/tabs/DailyLifeTab.jsx';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { cardPartAddress, partAt } from '../../../src/domain/editKit/partFields.js';
import { applyFactionRenameToSettlement, applyPersonRename } from '../../../src/domain/factionRename.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button, SIZES } from '../../helpers/round2Trade.js';

const EACH = 8;
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @type {Array<{ at: string, s: any }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SIZES.flatMap((size) => Array.from({ length: EACH }, (_, i) => ({ at: `${size} ${i}`, s: copy({ ...generateSettlementPipeline(birthConfig(button(size)), null, { seed: `r3names-${size}-${i}`, customContent: {} }), id: 'save-1' }) })));
}, 120000);
afterEach(cleanup);

/** Every line of a record that a page may print: no settings, no ledger. @param {any} s @returns {string[]} */
function linesOf(s) {
  /** @type {string[]} */
  const out = [];
  const walk = (/** @type {any} */ v, /** @type {string} */ key) => {
    if (['config', '_config', 'simulationTrace', 'generationCoherenceReceipt', 'townPlaces'].includes(key)) return;
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(s, '');
  return out;
}
const whole = (/** @type {string} */ name) => new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u');

describe('a name given anew is the name everywhere', () => {
  test('1 a past event stands under its maker\'s name over its hooks and in the daily life', () => {
    const NEW = 'The Night of Lanterns';
    /** @type {string[]} */
    const wrong = []; let read = 0;
    for (const { at, s } of TOWNS) {
      const drawn = (/** @type {any} */ kit) => { const text = [<PlotHooksTab key="h" settlement={s} />, <DailyLifeTab key="d" settlement={s} aiSettlement={null} />].map((page) => { const { container } = render(<EditKitContext.Provider value={kit}>{page}</EditKitContext.Provider>); const said = container.textContent || ''; cleanup(); return said; }); return text.join('\n'); };
      const before = drawn(INERT_KIT), event = (s.history?.historicalEvents || []).find((/** @type {any} */ e) => e.name && before.includes(e.name));
      if (!event) continue;
      const part = cardPartAddress('event', event);
      const after = drawn({ ...INERT_KIT, owner: true, record: s, hasPart: (/** @type {string} */ a) => partAt(s, a) !== null, editOf: (/** @type {string} */ a, /** @type {string[]} */ field) => (a === part && field.join('.') === 'name' ? { part, field: ['name'], html: NEW } : null) });
      read += 1;
      if (after.includes(event.name) || !after.includes(NEW)) wrong.push(`${at}: ${event.name}`);
    }
    expect(read).toBeGreaterThan(5);
    expect(wrong).toEqual([]);
  }, 60000);

  test('3 a power named anew leaves alone the power whose name holds the old one', () => {
    /** @type {string[]} */
    const wrong = []; let read = 0;
    for (const { at, s } of TOWNS) {
      const [one, two] = s.powerStructure.factions.filter((/** @type {any} */ f) => !f.isGoverning).map((/** @type {any} */ f) => f.faction);
      if (!two) continue;
      const bare = one.replace(/^The /, ''), longer = `${bare} Circle`, after = copy(s);
      if (!applyFactionRenameToSettlement(after, two, longer).changed) continue;
      const held = linesOf(after).filter((line) => line.includes(longer)).length;
      if (!applyFactionRenameToSettlement(after, one, 'The Quiet Hands').changed) continue;
      read += 1;
      const lines = linesOf(after);
      if (lines.some((line) => /Quiet Hands Circle/.test(line)) || lines.filter((line) => line.includes(longer)).length < held) wrong.push(`${at}: ${longer}`);
    }
    expect(read).toBeGreaterThan(15);
    expect(wrong).toEqual([]);
  }, 60000);

  test('4 a person named anew is not called by the old short name in the same sentence', () => {
    /** @type {string[]} */
    const wrong = []; let read = 0;
    for (const { at, s } of TOWNS) {
      const people = s.npcs.map((/** @type {any} */ n) => String(n.name));
      const words = linesOf(s);
      for (const name of people) {
        const short = name.split(' ')[0];
        // a short name that is this person's alone, in a sentence that has named them in full
        if (short === name || short.length < 3 || people.some((/** @type {string} */ other) => other !== name && whole(short).test(other))) continue;
        const twice = (/** @type {string} */ line) => { const from = line.indexOf(name); return from >= 0 && whole(short).test(line.slice(from + name.length).split(/(?<=[.!?])\s/)[0]) && !line.slice(from + name.length).includes(name); };
        if (!words.some(twice)) continue;
        const after = copy(s);
        if (!applyPersonRename(after, name, 'Odalric Venn').changed) continue;
        read += 1;
        const left = linesOf(after).filter((line) => line.includes('Odalric Venn') && whole(short).test(line) && !whole(`the ${short}`).test(line));
        if (left.length) wrong.push(`${at}: ${left[0]}`);
      }
    }
    expect(read).toBeGreaterThan(4);
    expect(wrong).toEqual([]);
  }, 60000);
});
