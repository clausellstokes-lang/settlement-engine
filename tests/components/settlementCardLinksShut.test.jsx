/** @vitest-environment jsdom */
/**
 * settlementCardLinksShut.test.jsx: THE LIBRARY'S CARD SAYS NOTHING OF LINKS THE SITE DOES NOT SHOW (MEND 1, unit (J); the
 * twenty-fifth chair's message of 23:55 UTC on 2026-12-21, by the owner's word "No green words"). While DOOR.REALM is closed neither
 * what a link does to the settlement nor the counts of changes is drawn; opened, both as before. No comma stands before the
 * campaign's name (its own pin: settlementCardRealmName.test.jsx). Unit (M), the message of 00:04 UTC on 2026-12-22: opened, they stand in
 * the ink of the card's own line, with no ground.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const M = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, doorClosed: (name) => (name === actual.DOOR.REALM && M.open ? false : actual.doorClosed(name)) };
});
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { EFFECT_CATEGORIES } from '../../src/lib/relationshipGraph.js';
import { SECOND } from '../../src/components/theme.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(() => { cleanup(); M.open = false; });

const [A, B] = EFFECT_CATEGORIES;
const modifiers = new Map([['s1', { sources: [{ id: 'x' }], totals: { ...Object.fromEntries(EFFECT_CATEGORIES.map((c) => [c.key, 0])), [A.key]: 0.4, [B.key]: -0.4 } }]]);
const said = (props) => {
  const { container } = render(<table><tbody><SettlementCard s={{ id: 's1', name: 'Zq Ford', tier: 'town', timestamp: '2026-01-01T00:00:00Z', settlement: { neighbourNetwork: [] } }}
    allModifiers={new Map()} campaigns={[{ id: 'c1', name: 'The Reach', settlementIds: ['s1'] }]} currentCampaignId="c1" onView={() => {}} deleteId={null} setDeleteId={() => {}}
    deleteConfirmed={() => {}} addToCampaign={() => {}} removeFromCampaign={() => {}} onCanonize={() => {}} {...props} /></tbody></table>);
  expect(container.querySelector('h3').textContent).toBe('Zq Ford');
  return container.textContent;
};
const EFFECTS = [`${A.label}: helped`, `${B.label}: hurt`];
const COUNTS = ['2 changes waiting', '1 change applied', '3 changes resolved']; // RE-AIMED 2026-12-22 (RUN 2, row 835)

describe('the card and the Realm\'s door', () => {
  it.each([['what a link does to it', { allModifiers: modifiers }, EFFECTS], ['the counts of changes', { regionalCounts: { queued: 2, applied: 1, resolved: 3 } }, COUNTS]])(
    '%s: not drawn while the door is closed, drawn as before when it is opened', (_n, props, words) => {
      const shut = said(props);
      expect(words.filter((w) => shut.includes(w))).toEqual([]);
      cleanup(); M.open = true;
      const open = said(props);
      expect(words.filter((w) => open.includes(w))).toEqual(words);
    });
  it.each([['what a link does to it', { allModifiers: modifiers }, EFFECTS], ['the counts of changes', { regionalCounts: { queued: 2, applied: 1, resolved: 3 } }, COUNTS]])(
    '%s: the ink of the card\'s own line, no ground', (_n, props, words) => {
      M.open = true;
      said(props);
      // RE-AIMED 2026-12-22 (RUN 2, row 789): the campaign's name left the card; and in the Library every row is saved, so no word says it:
      // the ink is the card's second ink by its own token
      const ink = render(<i style={{ color: SECOND }}>the ink</i>).container.firstChild.style.color;
      expect(ink).toBeTruthy();
      const marks = words.map((w) => screen.getByText((_t, el) => el.tagName === 'SPAN' && el.textContent.trim() === w));
      expect(marks.map((m) => [m.style.color, m.style.background])).toEqual(words.map(() => [ink, '']));
    });
});
