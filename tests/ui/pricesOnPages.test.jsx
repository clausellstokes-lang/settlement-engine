/** @vitest-environment jsdom */
/**
 * tests/ui/pricesOnPages.test.jsx: A PRICE ON EVERY ENTRY OF SERVICES (the owner's orders 103 and 109 to 118 of 2026-12-24).
 *
 * THIS FILE REDS WHEN an entry of Services, of the search results or of a reader's page with a price doesn't end with its line, or one
 * without a price has a line; when a print writes a usual price, leaves out one that isn't, or loses its line under the title; when "What
 * changes" draws its two lines anywhere but last; or when a settlement of an earlier law prints a letter of any of it.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { ServicesTab, Service, serviceEntriesOf } from '../../src/components/new/tabs/ServicesTab.jsx';
import WhatChanges from '../../src/components/townPages/WhatChanges.jsx';
import { USUAL_UNLESS_GIVEN, pricesSaidOf } from '../../src/domain/display/priceShown.js';
import { PRICE_STEPS, PRICE_WORDS } from '../../src/domain/display/priceWords.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { pricedTown } from '../helpers/pricedTown.js';
import { forgedTown, ofTheLawBefore, storedRows } from '../helpers/forgedForPrices.js';

window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const GIVEN = {
  services: [{ name: 'Fresh bread', step: 'double', why: 'short:grain' }, { name: 'Wound treatment', step: 'half_more', why: 'few:healing' }, { name: 'Stabling', step: 'half', why: 'many:stabling' }, { name: 'Accommodation', step: 'quarter_more', why: 'want:mass_migration' }],
  offers: [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'triple', why: 'outside:reagents' }],
};
let plain; let town; let siege;
beforeAll(async () => {
  plain = await forgedTown();
  plain.economicState.primaryImports = [...plain.economicState.primaryImports, 'Alchemical reagents']; // a reason names a ware from outside where an import does (the slips list, 49)
  town = pricedTown(plain, GIVEN);
  // RE-KEYED 2026-12-25: Fresh bread -> Grain grinding for what the siege curtails, and Accommodation -> Fresh bread for what is stopped: by the account of goods (order of 2026-12-24) the bakers
  // of each besieged town of the first 200 have nothing left to bake with, and the inns' beds are curtailed
  siege = pricedTown(await forgedTown('goods3-town-0', { selectedStresses: ['under_siege'] }), { services: [{ name: 'Grain grinding', step: 'quarter_more', why: 'want:under_siege' }, { name: 'Fresh bread', step: 'triple' }] });
}, 60_000);
afterEach(cleanup);

/** The settlement without a price or a reason on it. @param {any} t */
const bare = (t) => { const s = structuredClone(t); for (const row of storedRows(s)) { delete row.price; delete row.why; } delete s.economicState.priceSteps; delete s.economicState.offerSteps; return s; };
const LINE = /Price: /;
/** Every entry as the search results draw it: the row, and its element. @param {any} record @param {'owner' | 'player'} audience */
function entriesOf(record, audience) {
  const { services, b } = serviceEntriesOf(record, audience);
  return Object.entries(services).flatMap(([kind, rows]) => rows.map((row) => {
    const { container } = render(<Service svc={b.shown(row)} sets={b} settlement={record} kind={kind} />);
    return { row, el: container.querySelector('.lk-services-entry') };
  }));
}

describe('the entries of Services', () => {
  for (const [who, audience, read] of /** @type {const} */ ([['the maker', 'owner', (t) => t], ['a reader', 'player', playersRecordAtRest]])) {
    test(`${who}: an entry with a price ends with its line, and no other has one`, () => {
      for (const record of [town, siege].map(read)) {
        const priceOf = pricesSaidOf(record);
        const entries = entriesOf(record, audience);
        const priced = entries.filter(({ row }) => priceOf(row));
        expect([priced.length > 10, entries.length > priced.length]).toEqual([true, true]);
        for (const { row, el } of entries) {
          const said = priceOf(row);
          const lines = [...el.querySelectorAll('p')].filter((p) => LINE.test(p.textContent));
          expect(lines.map((p) => p.textContent), row.name).toEqual(said ? [said.line] : []);
          if (!said) continue;
          // a usual price has no reason after it, any other has one, and no entry says one thing twice
          expect(/^Price: [a-z ]+\. [A-Z].*\.$/.test(said.line), said.line).toBe(said.step !== 'usual');
          const reason = said.line.split('. ')[1];
          if (reason) expect(el.textContent.split(reason).length, `${row.name}: ${reason}`).toBe(2);
          expect(el.textContent.endsWith(said.line), `${row.name}: the last words of the entry`).toBe(true);
          expect([lines[0].getAttribute('style'), lines[0].children.length], `${row.name}: plain text`).toEqual([null, 0]);
        }
      }
    });
  }

  test('the page itself draws the lines, in the seven words and no others, each but the usual one with its reason', () => {
    const { container } = render(<ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />);
    const lines = [...container.querySelectorAll('p')].map((p) => p.textContent).filter((l) => LINE.test(l));
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((l) => !PRICE_STEPS.some((step) => (step === 'usual' ? l === 'Price: usual' : l.startsWith(`Price: ${PRICE_WORDS[step]}. `))))).toEqual([]);
  });

  test('a settlement of an earlier law draws the page letter for letter as without the steps', () => {
    const html = [bare(plain), town].map(ofTheLawBefore).map((t) => { const { container } = render(<ServicesTab services={t.availableServices} settlement={t} narrativeNote={null} />); const out = container.innerHTML; cleanup(); return out.replace(/«r\w+»|:r\w+:|_r_\w+_/g, 'ID'); });
    expect(html[1]).toBe(html[0]);
    expect(html[0]).not.toMatch(LINE); // anchored: the same page draws its entries, held equal above
  });
});

/** Every string leaf under a react element. @param {any} node @param {string[]} out */
function leaves(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, out); return out; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), out);
  return leaves(node.props?.children, out);
}
const PRINTS = {
  'the PDF': (s) => leaves(Services({ settlement: s, narrativeMode: false, vm: buildViewModel({ settlement: s }), stateProse: null })).join('\n'),
  'the journal': (s) => buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }).find((p) => p.name === 'Services').markdown.replace(/\\([\\`*_{}[\]()#+\-.!|>~<])/g, '$1'),
};

/** How each print sets a price beside its name: the journal in brackets, the PDF in smaller letters after it, no brackets (2026-12-26). */
const priced = (print, name, words) => (print === 'the PDF' ? `${name}\n  ${words}` : `${name} (${words})`);

describe('the prints', () => {
  for (const [print, of] of Object.entries(PRINTS)) {
    test(`${print}: a price follows the name only where it isn't the usual one, after the entry's mark`, () => {
      const text = of(town);
      expect(text.split(USUAL_UNLESS_GIVEN).length, 'said once').toBe(2);
      for (const [name, words] of [['Fresh bread', 'double, short of grain'], ['Stabling', 'half, more room for animals than needed'], ['Spell scrolls', 'triple, needs reagents from outside'], ['Wound treatment', 'one and a half times the usual, short of healers'], ['Accommodation', 'a quarter more, the migration raises demand']]) expect(text).toContain(priced(print, name, words));
      expect(text).toContain('Fresh meat');
      expect(text).not.toMatch(/Fresh meat(?: \(|\n {2}\S)|[(\n] *usual|Price: /); // anchored: toContain('Fresh meat') on the same text
      const besieged = of(siege);
      expect(besieged).toContain(priced(print, 'Grain grinding', 'curtailed, a quarter more, the siege raises demand'));
      expect(besieged).toContain(priced(print, 'Fresh bread', 'stopped')); // a stopped entry has no price, whatever its row stores
    });
    test(`${print}: a settlement of an earlier law prints letter for letter as without the steps`, () => {
      const early = of(ofTheLawBefore(town));
      expect(early).toBe(of(ofTheLawBefore(bare(plain))));
      expect(early).toContain('Fresh bread');
      expect(early).not.toContain(USUAL_UNLESS_GIVEN); // anchored: toContain('Fresh bread') on the same text
    });
  }
});

test('the page, the search, the prints and every shared copy give one reason for one price', () => {
  for (const [door, read] of Object.entries({ 'the readers\' record': playersRecordAtRest, 'the shared copy': toPublicSafe })) {
    const copy = read(town);
    const [mine, theirs] = [[town, 'owner'], [copy, 'player']].map(([record, audience]) => new Map(entriesOf(record, audience).map(({ row, el }) => [`${row.storedName ?? row.name}|${row.institution}`, el.querySelector('.lk-services-price')?.textContent ?? null])));
    expect(theirs.size, door).toBeGreaterThan(10);
    expect([...theirs].filter(([key, line]) => mine.get(key) !== line), door).toEqual([]);
    for (const reason of ['Short of grain.', 'Short of healers.', 'Needs reagents from outside.']) expect([...theirs.values()].some((line) => line?.endsWith(reason)), `${door}: ${reason}`).toBe(true);
    for (const [print, of] of Object.entries(PRINTS)) expect(of(copy), `${door}, ${print}`).toContain(priced(print, 'Fresh bread', 'double, short of grain'));
    cleanup();
  }
});

test('"What changes" draws what costs more and what costs less as two parts of their own, with no list of pages, and no part where no price moved', () => {
  const told = { added: ['A mill'], changed: ['Services'], removed: [], left: ['A line.'], warn: [], rulers: [], prices: [['Costs more', 'Bread, flour'], ['Costs less', 'Ale']] };
  const { container, rerender } = render(<WhatChanges told={told} />);
  const parts = [...container.querySelector('.tp-changes').children].map((part) => [...part.querySelectorAll('p')].map((p) => p.textContent));
  expect(parts).toEqual([['Also added', 'A mill'], ['Costs more', 'Bread, flour'], ['Costs less', 'Ale'], ['What is left', 'A line.']]);
  rerender(<WhatChanges told={{ ...told, prices: [] }} />);
  expect([container.querySelector('[data-town-prices]'), container.querySelector('[data-town-left]') !== null]).toEqual([null, true]);
});
