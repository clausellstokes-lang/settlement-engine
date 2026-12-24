/** @vitest-environment jsdom */
/**
 * HOW A SETTLEMENT STANDS AFTER "CHANGE SETTLEMENT", "CHANGE RESOURCES" AND THE PAGE OF WHO AN INSTITUTION BACKS: one settlement_measured at each Save, of the settlement as it was
 * saved, beside the one place_changed; none at Cancel, none while Save has not succeeded, and an event that cannot be sent holds back no Save.
 */
import React from 'react';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const sent = vi.hoisted(() => ({ events: /** @type {any[]} */ ([]), fails: false }));
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (/** @type {string} */ name, /** @type {any} */ props) => {
  if (name !== 'settlement_measured' && name !== 'place_changed') return;
  if (sent.fails) throw new Error('no way out');
  sent.events.push([name, props]);
} }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
const saving = vi.hoisted(() => ({ lands: true }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => saving.lands }));

import { useStore } from '../../src/store/index.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { offeredPointsOf } from '../../src/domain/townEdit/pushedPowers.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { balanceOf } from '../../src/lib/balanceCodes.js';
import { actOf, atWidth, closed, forged, laySaved, named, openPage, row, saveReady } from './placePagesSupport.jsx';

const TOWN = forged();
beforeEach(() => { atWidth(1440); sent.events.length = 0; sent.fails = false; saving.lands = true; laySaved(JSON.parse(JSON.stringify(TOWN))); });
afterEach(() => { cleanup(); act(() => { useStore.setState(/** @type {any} */ ({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null })); }); });
const told = (/** @type {string} */ name) => sent.events.filter(([n]) => n === name).map(([, props]) => props);
const once = () => vi.waitFor(() => expect(told('settlement_measured')).toHaveLength(1), { timeout: 20_000 });

describe('one event at a Save', () => {
  test('of "Change settlement": the settlement at its new size', async () => {
    const { container, page } = await openPage('overview', 'Change settlement');
    fireEvent.click(named(page, 'size:city'));
    await saveReady(container);
    fireEvent.click(actOf(container, 'Save'));
    await closed(container);
    await once();
    expect(told('place_changed')).toHaveLength(1);
    expect(told('settlement_measured')[0]).toMatchObject({ moment: 'changed', size: 'city', terrain: 'forest', trade_route: 'road', ...balanceOf(row().settlement) });
  }, 60_000);

  test('of "Change resources": the settlement as it now stands', async () => {
    const { container, page } = await openPage('resources', 'Change resources');
    fireEvent.click(named(page, TOWN.config.nearbyResources[0]));
    await saveReady(container);
    fireEvent.click(actOf(container, 'Save'));
    await closed(container);
    await once();
    expect(told('settlement_measured')[0]).toMatchObject({ moment: 'changed', size: 'town', ...balanceOf(row().settlement) });
  }, 60_000);

  test('of who an institution backs: the settlement with the push in it', async () => {
    const house = liveInstitutions(row().settlement).map((/** @type {any} */ i) => i.name).find((name) => (offeredPointsOf(row().settlement, name)?.listed.length ?? 0) > 1);
    const onClose = vi.fn();
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Institutions" settlement={row().settlement}><TownAddingPage kind={`backs:${house}`} saveId="s1" onClose={onClose} /></DossierRail>
      </EditKitContext.Provider>);
    const slider = await vi.waitFor(() => { const at = within(container).getAllByRole('slider').find((s) => /** @type {any} */ (s).value === '0'); if (!at) throw new Error('not drawn yet'); return at; });
    fireEvent.change(slider, { target: { value: '40' } });
    expect(sent.events).toEqual([]);
    await saveReady(container);
    fireEvent.click(actOf(container, 'Save'));
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1), { timeout: 20_000 });
    await once();
    expect(told('settlement_measured')[0]).toMatchObject({ moment: 'changed', size: 'town', ...balanceOf(row().settlement) });
  }, 60_000);

  test('none where the page is cancelled', async () => {
    const { container } = await openPage('resources', 'Change resources');
    fireEvent.click(actOf(container, 'Cancel'));
    await closed(container);
    await new Promise((done) => { setTimeout(done, 50); });
    expect(sent.events).toEqual([]);
  }, 60_000);

  test('none where the Save does not land', async () => {
    saving.lands = false;
    const { container, page } = await openPage('resources', 'Change resources');
    fireEvent.click(named(page, TOWN.config.nearbyResources[0]));
    await saveReady(container);
    fireEvent.click(actOf(container, 'Save'));
    await vi.waitFor(() => expect(page.querySelector('[role="alert"]')).not.toBeNull(), { timeout: 20_000 });
    expect(sent.events).toEqual([]);
  }, 60_000);

  test('an event that cannot be sent holds back no Save', async () => {
    sent.fails = true;
    const { container, page } = await openPage('overview', 'Change settlement');
    fireEvent.click(named(page, 'threat:plagued'));
    await saveReady(container);
    fireEvent.click(actOf(container, 'Save'));
    await closed(container);
    expect(row().settlement.config.monsterThreat).toBe('plagued');
  }, 60_000);
});
