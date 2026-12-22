/** @vitest-environment jsdom */
/**
 * LISTS 3, parts 29 and 30: the footer's links, the account's sections, the comparison's areas, the tasks by price and the roadmap
 * in the order printed.
 */
import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ACCOUNT_SECTIONS } from '../../src/components/account/AccountNav.jsx';
import { footerLinks } from '../../src/components/footer/LegalRibbonRow.jsx';
import { TaskMenu } from '../../src/components/pricing/PricingBands.jsx';
import { orderedRoadmap } from '../../src/data/roadmapLedger.js';
import { t } from '../../src/copy/index.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';

afterEach(cleanup);

test('the account: Profile first, then A to Z', () => {
  expect(ACCOUNT_SECTIONS.map((s) => s.label)).toEqual(['Profile', 'AI provider and keys', 'Data and privacy', 'Messages', 'Preferences', 'Security', 'Subscription', 'Support']);
});

test('the footer: A to Z by the words printed', () => {
  const words = footerLinks(false).map((row) => t(row.key));
  expect(words.length).toBeGreaterThan(3);
  expect(words).toEqual([...words].sort(compareNames));
});

test('the task menu: fewest credits first, equal prices A to Z', () => {
  const { container } = render(<TaskMenu />);
  const rows = [...container.querySelectorAll('table.pr-tasks tbody')][0].querySelectorAll('tr');
  const read = [...rows].map((r) => [Number(r.querySelector('td').textContent), r.querySelector('th').firstChild.textContent]);
  expect(read.length).toBeGreaterThan(3);
  expect(read).toEqual([...read].sort((a, b) => a[0] - b[0] || compareNames(a[1], b[1])));
});

test('the roadmap: the steps stay, the titles A to Z in each', () => {
  const by = new Map();
  for (const e of orderedRoadmap()) by.set(e.status, [...(by.get(e.status) || []), e.title]);
  expect([...by.keys()][0]).toBe('available');
  for (const titles of by.values()) expect(titles).toEqual([...titles].sort(compareNames));
});
