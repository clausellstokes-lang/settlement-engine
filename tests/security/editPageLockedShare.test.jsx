/** @vitest-environment jsdom */
/**
 * editPageLockedShare.test.jsx: A SHARE CAN ALWAYS BE ENDED, AND HAS A DOOR ON THE PAGE (EDIT PAGE 2; the chair's ruling (4a) and
 * (4b) of 21:36 UTC on 2026-12-18; SECURITY CLASS BY GUARANTEE). The server's cases pin that a town the plan has locked begins no
 * share and changes no way of sharing, and that a share can always be ended. On the page: the town's own page does not open for a
 * locked save, so the Library's card of a town locked AND shared carries one press, "Stop sharing", asking its question in place
 * (the Sharing form's own component, words and failure line), which calls the server's ending of a share once; nothing on any
 * surface offers a locked town a way to begin a share or change its way; and the Gallery card's "Sharing" press on a locked town
 * lands on the Library with no ask in the address.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';
const used = vi.hoisted(() => vi.fn()); // one press, one count
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: used }));
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const sent = [];
const held = vi.hoisted(() => ({ next: null }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert', 'maybeSingle', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: () => builder(),
      rpc: (name) => { sent.push(name); if (held.next) { const p = held.next; held.next = null; return p; } return Promise.resolve({ data: null, error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import SharingPress from '../../src/components/gallery/SharingPress.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
beforeEach(() => { sent.length = 0; held.next = null; window.history.replaceState(null, '', '/gallery?slug=zq'); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const props = {
  allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(),
  addToCampaign: vi.fn(), removeFromCampaign: vi.fn(), onCanonize: vi.fn(), campaigns: [],
};
const town = (over) => ({
  id: 'zq-save', name: 'Zq Town', tier: 'town', timestamp: Date.now(), campaignState: { phase: 'draft' },
  settlement: { economicState: { prosperity: 'Comfortable' }, config: {}, powerStructure: { factions: [{ faction: 'Council', power: 100 }] } },
  ...over,
});
const LOCKED_LINK = town({ access_state: 'inactive_plan', unlisted_slug: 'zq-link', is_public: false });
const LOCKED_LISTED = town({ access_state: 'inactive_plan', is_public: true, public_slug: 'zq-slug' });
const LOCKED_NONE = town({ access_state: 'inactive_plan' });
const ACTIVE_LISTED = town({ is_public: true, public_slug: 'zq-slug' });

const card = async (s) => { await act(async () => { render(<SettlementCard s={s} {...props} />); }); };
const stopPresses = () => screen.queryAllByRole('button', { name: SHARE_SETTINGS.applyStop });
const press = async (el) => { await act(async () => { fireEvent.click(el); }); };
// let the call settle
const settle = () => act(async () => { await new Promise((r) => { setTimeout(r, 60); }); });

describe('the door on a locked, shared town\'s card', () => {
  for (const s of [LOCKED_LINK, LOCKED_LISTED]) {
    test(`${s.unlisted_slug ? 'by link' : 'listed'}: one press asks and calls nothing; the question's act ends it once; then no press`, async () => {
      await card(s);
      expect(stopPresses()).toHaveLength(1);
      await press(stopPresses()[0]);
      expect(sent, 'no call before the question\'s own press').toEqual([]);
      const ask = document.querySelector('[data-sharing-ask="stop"]');
      expect(ask, 'the question in place').toBeTruthy();
      expect(ask.querySelector('[data-sharing-ask-question]').textContent).toBe(SHARE_SETTINGS.stopQuestion);
      // RE-AIMED by the chair's word of 00:14 UTC on 2026-12-22 (NEW WORDS 4, row 270): the two lines are one
      expect(ask.querySelector('[data-sharing-ask-note]').textContent).toBe(`${s.unlisted_slug ? 'Its private link ends for good. ' : ''}Until you reactivate it, nobody can open it and it cannot be shared again.`);
      expect(ask.querySelector('[data-sharing-ask-more]'), 'no second line').toBeNull();
      // the chair's cure (ii): the question stands in a row of the card's full width, under the card's row
      const cell = ask.closest('td');
      expect(cell.colSpan).toBe(cell.closest('table, tbody, body').querySelector('tr').children.length);
      expect(cell.closest('tr').previousElementSibling.contains(screen.getAllByText(/^Frozen/)[0])).toBe(true);
      expect(document.activeElement.textContent).toBe(SHARE_SETTINGS.cancel);
      await press(stopPresses()[0]);
      await settle();
      expect(sent).toEqual(['stop_sharing_settlement']);
      expect(stopPresses(), 'the card then shows no press').toHaveLength(0);
      expect(document.querySelector('[data-sharing-ask]')).toBeNull();
    });
  }

  test('Cancel and Escape call nothing and put the press back; a failure keeps the question with the form\'s own line', async () => {
    await card(LOCKED_LINK);
    await press(stopPresses()[0]);
    await press(screen.getByRole('button', { name: SHARE_SETTINGS.cancel }));
    expect(sent).toEqual([]);
    expect(document.activeElement).toBe(stopPresses()[0]);
    await press(stopPresses()[0]);
    await act(async () => { fireEvent.keyDown(document.querySelector('[data-sharing-ask] button'), { key: 'Escape' }); });
    expect(sent).toEqual([]);
    expect(document.querySelector('[data-sharing-ask]')).toBeNull();
    await press(stopPresses()[0]);
    held.next = Promise.resolve({ data: null, error: { message: 'zq refused' } });
    used.mockClear();
    await press(stopPresses()[0]);
    await settle();
    expect(used.mock.calls).toEqual([['shared_page', 'failed']]);
    expect(document.querySelector('[data-sharing-ask] [role="alert"]').textContent).toBe(SHARE_SETTINGS.stopFailed);
  });

  test('a locked town not shared shows no press; an active town\'s card is no door (its own page is)', async () => {
    await card(LOCKED_NONE);
    expect(document.body.textContent, 'anchored: the locked card\'s own line').toContain('Frozen');
    expect(stopPresses()).toHaveLength(0);
    cleanup();
    await card(ACTIVE_LISTED);
    expect(stopPresses()).toHaveLength(0);
  });
});

describe('no surface offers a locked town a way to begin a share or change its way (the surfaces of the measure)', () => {
  const BEGIN_OR_CHANGE = [SHARE_SETTINGS.applyShare, 'Public', 'Private', 'Update shared page', 'Sharing', SHARE_SETTINGS.newLink,
    SHARE_SETTINGS.applyToPublic, SHARE_SETTINGS.applyToLink, SHARE_SETTINGS.choiceLink];
  test('the Library card of a locked town, shared or not, open question or not', async () => {
    for (const s of [LOCKED_LINK, LOCKED_LISTED, LOCKED_NONE]) {
      await card(s);
      if (stopPresses().length) await press(stopPresses()[0]);
      const names = screen.queryAllByRole('button').map((b) => b.textContent.trim());
      for (const w of BEGIN_OR_CHANGE) expectAbsentWithAnchor(names, w, 'Delete', `${w} on ${s.id}`);
      cleanup();
    }
  });

  test('the town\'s own page (and so its Sharing form) opens only for an active save', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/SettlementsPanel.jsx'), 'utf8');
    const route = src.slice(src.indexOf('route → detail'));
    expect(route).toMatch(/if \(match && isSaveActive\(match\)\) setDetail\(/);
  });

  test('the Gallery card\'s "Sharing" on a locked town lands on the Library with no ask; on an active town, as built', async () => {
    useStore.setState({ savedSettlements: [LOCKED_LISTED] });
    await act(async () => { render(<SharingPress saveId="zq-save" />); });
    await press(screen.getByRole('button', { name: 'Sharing' }));
    expect(window.location.pathname + window.location.search).toBe('/settlements');
    cleanup();
    useStore.setState({ savedSettlements: [ACTIVE_LISTED] });
    await act(async () => { render(<SharingPress saveId="zq-save" />); });
    await press(screen.getByRole('button', { name: 'Sharing' }));
    expect(window.location.pathname + window.location.search).toBe('/settlements/zq-save?share=open');
  });

  test('the Account page\'s take-down and the made page\'s band offer no settlement a share', () => {
    const account = readFileSync(join(process.cwd(), 'src/components/account/AccountShareTakeDown.jsx'), 'utf8');
    expect(account).toMatch(/export /);
    expect(account).not.toMatch(/publish_settlement|share_settlement_unlisted|publishSettlement|shareSettlementUnlisted/); // anchored: the same source is found to hold an export on the line above
    const band = readFileSync(join(process.cwd(), 'src/components/dossier/DossierActionBand.jsx'), 'utf8');
    expect(band).toMatch(/export /);
    expect(band).not.toMatch(/publishSettlement|shareSettlementUnlisted|MakerSharing/); // anchored: the same source is found to hold an export on the line above
  });
});
