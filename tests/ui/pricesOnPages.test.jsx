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
import { USUAL_UNLESS_GIVEN, priceLine, pricesShownOf } from '../../src/domain/display/priceShown.js';
import { PRICE_STEPS } from '../../src/domain/display/priceWords.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { pricedTown } from '../helpers/pricedTown.js';
import { forgedTown } from '../helpers/forgedForPrices.js';

window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const GIVEN = {
  services: [{ name: 'Fresh bread', step: 'double' }, { name: 'Wound treatment', step: 'half_more' }, { name: 'Stabling', step: 'half' }, { name: 'Accommodation', step: 'quarter_more' }],
  offers: [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'triple' }],
};
let plain; let town; let siege;
beforeAll(async () => {
  plain = await forgedTown();
  town = pricedTown(plain, GIVEN);
  siege = pricedTown(await forgedTown('goods3-town-0', { selectedStresses: ['under_siege'] }), { services: [{ name: 'Fresh bread', step: 'quarter_more' }, { name: 'Accommodation', step: 'triple' }] });
}, 60_000);
afterEach(cleanup);

const LINE = /Price: /;
/** Every entry as search and the change log draw it: the row, and its element. @param {any} record @param {'owner' | 'player'} audience */
function entriesOf(record, audience) {
  const { services, b, sets } = serviceEntriesOf(record, audience);
  return Object.entries(services).flatMap(([kind, rows]) => rows.map((row) => {
    const { container } = render(<Service svc={b.shown(row)} sets={sets} settlement={record} impactShown={false} kind={kind} />);
    return { row, el: container.querySelector('.lk-services-entry') };
  }));
}

describe('the entries of Services', () => {
  for (const [who, audience, read] of /** @type {const} */ ([['the maker', 'owner', (t) => t], ['a reader', 'player', playersRecordAtRest]])) {
    test(`${who}: an entry with a price ends with its line, and no other has one`, () => {
      for (const record of [town, siege].map(read)) {
        const priceOf = pricesShownOf(record);
        const entries = entriesOf(record, audience);
        const priced = entries.filter(({ row }) => priceOf(row));
        expect([priced.length > 10, entries.length > priced.length]).toEqual([true, true]);
        for (const { row, el } of entries) {
          const step = priceOf(row);
          const lines = [...el.querySelectorAll('p')].filter((p) => LINE.test(p.textContent));
          expect(lines.map((p) => p.textContent), row.name).toEqual(step ? [priceLine(step)] : []);
          if (!step) continue;
          expect(el.textContent.endsWith(priceLine(step)), `${row.name}: the last words of the entry`).toBe(true);
          expect([lines[0].getAttribute('style'), lines[0].children.length], `${row.name}: plain text`).toEqual([null, 0]);
        }
      }
    });
  }

  test('the page itself draws the lines, in the seven words and no others', () => {
    const { container } = render(<ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />);
    const lines = [...container.querySelectorAll('p')].map((p) => p.textContent).filter((l) => LINE.test(l));
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((l) => !PRICE_STEPS.map(priceLine).includes(l))).toEqual([]);
  });

  test('a settlement of an earlier law draws the page letter for letter as without the steps', () => {
    const early = { ...town, config: plain.config, _config: plain._config };
    const html = [plain, early].map((t) => { const { container } = render(<ServicesTab services={t.availableServices} settlement={t} narrativeNote={null} />); const out = container.innerHTML; cleanup(); return out.replace(/«r\w+»|:r\w+:|_r_\w+_/g, 'ID'); });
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

describe('the prints', () => {
  for (const [print, of] of Object.entries(PRINTS)) {
    test(`${print}: a price follows the name only where it isn't the usual one, after the entry's mark`, () => {
      const text = of(town);
      expect(text.split(USUAL_UNLESS_GIVEN).length, 'said once').toBe(2);
      for (const words of ['Fresh bread (double)', 'Stabling (half)', 'Spell scrolls (triple)', 'Wound treatment (one and a half times the usual)', 'Accommodation (a quarter more)']) expect(text).toContain(words);
      expect(text).toContain('Fresh meat');
      expect(text).not.toMatch(/Fresh meat \(|\(usual|Price: /); // anchored: toContain('Fresh meat') on the same text
      const besieged = of(siege);
      expect(besieged).toContain('Fresh bread (curtailed, a quarter more)');
      expect(besieged).toContain('Accommodation (stopped)'); // a stopped entry has no price, whatever its row stores
    });
    test(`${print}: a settlement of an earlier law prints letter for letter as without the steps`, () => {
      const early = of({ ...town, config: plain.config, _config: plain._config });
      expect(early).toBe(of(plain));
      expect(early).toContain('Fresh bread');
      expect(early).not.toContain(USUAL_UNLESS_GIVEN); // anchored: toContain('Fresh bread') on the same text
    });
  }
});

test('"What changes" draws the two lines last, each a paragraph, and no part where no price moved', () => {
  const told = { added: ['A mill'], changed: ['Services'], removed: [], left: ['A line.'], warn: [], rulers: [], prices: ['Costs more: bread, flour.', 'Costs less: ale.'] };
  const { container, rerender } = render(<WhatChanges told={told} />);
  const part = container.querySelector('.tp-changes').lastElementChild;
  expect([part.matches('[data-town-prices]'), [...part.querySelectorAll('p')].map((p) => p.textContent)]).toEqual([true, told.prices]);
  rerender(<WhatChanges told={{ ...told, prices: [] }} />);
  expect([container.querySelector('[data-town-prices]'), container.querySelector('[data-town-left]') !== null]).toEqual([null, true]);
});
