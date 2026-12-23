import { test, expect } from '@playwright/test';
import { DOOR, openDoors } from './support/openDoors.js';

/**
 * The map toolbar's overlay-layers control.
 *
 * ⚠ IT IS NO LONGER `getByTitle('Toggle layer visibility')`. The map-title
 * tranche dropped the native `title=` from the toolbar's view-utility trio;
 * WorldMapToolbar.jsx now renders it as a plain labelled `IconButton`
 * (`<Layers/> Layers`), so its accessible NAME is the control's own word and
 * the old tooltip string exists nowhere in the product. `exact` keeps it off
 * the Layers PANEL's own headings once the panel is open.
 */
const LAYERS_BUTTON = (page) => page.getByRole('button', { name: 'Layers', exact: true });

/**
 * ⛔ THE FIRST WAIT OF A SIGNED-IN JOURNEY IS NOT AN ASSERTION'S JOB (CURE-P, 2026-09-20).
 *
 * At PR #53's tip this file's first test was the one red in a browser job that passed
 * whole on the other CI run of the SAME commit: `getByText('Trade Belt', { exact: true })`
 * not visible within the default 5,000 ms, on both attempts, immediately after
 * `goto('/settlements')`. Reproduced in this lane at CDP CPU throttling rate 5 and
 * above, every run, with CI's error text to the character.
 *
 * It is not a product defect and the bound is not too small. The bound is being spent on
 * the wrong thing: playwright.config.js records that a signed-in route costs about 780
 * on-demand module transforms on a cold dev server, so the heaviest first paint in the
 * suite was being asked to finish inside the budget meant for an assertion. The fix is
 * to spend the wait on the conditions the page ALREADY DECLARES, and only then to assert
 * at the unchanged default bound:
 *
 *   1. `[data-sf-route-loading]` gone — AppViews.jsx's `Loading` fallback, whose own
 *      comment names this use, and the same hook `arrow-header`, `pinned-footer`,
 *      `visual-polish` and `realm-herald-gate` already wait on.
 *   2. the panel's own `<h1>Library</h1>` visible (SettlementsPanel.jsx's PageHeader) —
 *      a POSITIVE anchor, because between `load` and React's first commit neither of the
 *      negative conditions is on the page and a bare absence check would pass on a blank
 *      document.
 *   3. `role="status" aria-label="Loading saves"` gone — the skeleton SettlementsPanel.jsx
 *      draws while `savesLoading` is true. useOwnerScopedSaves.js initialises that to
 *      `true`, so it IS on the page at the panel's first paint: waiting for it to leave is
 *      waiting for the saves and the campaign folders, which is what 'Trade Belt' is.
 *
 * ⛔ NO BOUND IS RAISED ANYWHERE IN THIS FILE, and no retry is added. Every assertion below
 * keeps the suite's default 5,000 ms; this helper simply starts them from the moment the
 * page says it is ready instead of from the moment the navigation returned.
 */
async function settleRoute(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
}

async function settleLibrary(page) {
  await settleRoute(page);
  await expect(page.getByRole('heading', { name: 'Library', exact: true })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Opening the Library…' })).toHaveCount(0);
}

function settlementSave(id, name) {
  return {
    id,
    name,
    tier: 'town',
    timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id,
      name,
      tier: 'town',
      population: 1500,
      config: { tradeRouteAccess: 'road' },
      institutions: [],
      powerStructure: { factions: [], conflicts: [] },
      npcs: [],
      economicState: {
        primaryExports: id === 'supplier' ? ['Bulk grain and foodstuffs'] : [],
        primaryImports: id === 'buyer' ? ['Grain and malt'] : [],
        activeChains: [],
      },
      activeConditions: [],
      neighbourNetwork: [],
    },
    campaignState: {
      phase: 'canon',
      eventLog: [],
      systemState: null,
      locks: {},
      generatedAt: '2026-01-01T00:00:00.000Z',
      editedAt: '2026-01-01T00:00:00.000Z',
      canonizedAt: '2026-01-01T00:00:00.000Z',
      lastExportAt: null,
      narrativeDrift: null,
      exportState: null,
    },
  };
}

/**
 * The vanilla content binding, exactly as e2e/realm-herald-gate.spec.js seeds it and for its
 * measured reason: without it, pinLegacyCampaignContentBindings pins a legacy binding on load
 * whose environment lands as a revoked Immer draft and the Realm's first advance fails
 * ("Cannot perform 'getPrototypeOf' on a proxy that has been revoked"; a product defect
 * recorded there, not fixed here). LIBRARY-SIMPLE needs it because this file's queued-impact
 * journey now matures its delayed impact through the Realm's advance (see that test).
 */
const VANILLA_BINDING = Object.freeze({
  schemaVersion: 1,
  source: 'legacy-inferred',
  environment: {
    schemaVersion: 1,
    environmentId: 'system:vanilla',
    environmentRevisionId: 'system:vanilla:v1',
    revisionNumber: 1,
    source: 'vanilla',
    packVersions: [],
    directDefinitions: [],
    tunables: {},
    visualSelection: {},
    environmentHash: 'aeb02a6f73cd182b45498535f24b7d7cc509799add744ce436d87a65f6c73bb3',
    createdAt: null
  },
  resolvedDefinitions: [],
  bindingHash: '9b58eb4b79284c5e56c8afddd99c656bd6ffb95b3357ab3ff0807a7283fd1a69'
});

function seededCampaign() {
  return {
    id: 'camp-regional',
    name: 'Trade Belt',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    settlementIds: ['supplier', 'buyer'],
    collapsed: false,
    mapState: null,
    contentBinding: VANILLA_BINDING,
    contentBindingHistory: [],
    contentBindingStatus: 'pinned',
    // THE HERALD WAITS FOR THE FIRST ADVANCE (owner order 2026-09-17): the Wizard News
    // arm below opens the Herald, so this realm's clock has moved (tick 2, the news
    // feed's own tick). Without it the toolbar offers no Herald toggle at all.
    worldState: { tick: 2, calendar: { elapsedWeeks: 2 } },
    wizardNews: {
      schemaVersion: 1,
      currentTick: 2,
      entries: [{
        schemaVersion: 1,
        id: 'wizard_news.2.queued.regional_impact.e2e',
        createdAt: '2026-01-02T00:00:00.000Z',
        tick: 2,
        scope: 'regional',
        significance: 'major',
        score: 121,
        headline: 'Millcross faces import shortage',
        summary: 'Queued via trade dependency around Grain: Granary Ford can no longer reliably supply grain.',
        kind: 'queued',
        impactKind: 'import_shortage',
        channelType: 'trade_dependency',
        severity: 0.75,
        settlementIds: ['supplier', 'buyer'],
        impactIds: ['regional_impact.e2e'],
        channelIds: ['channel.trade_dependency.supplier.buyer.grain'],
        sourceEventId: 'evt_e2e',
        tags: ['queued', 'import_shortage', 'trade_dependency', 'grain'],
        reasons: ['high severity', 'critical impact type', 'critical goods involved'],
      }, {
        schemaVersion: 1,
        id: 'wizard_news.2.ready.regional_impact.delayed',
        createdAt: '2026-01-02T01:00:00.000Z',
        tick: 2,
        scope: 'regional',
        significance: 'notable',
        score: 56,
        headline: 'Route disruption reaches Millcross',
        summary: 'Ready via trade dependency around Grain: Regional trade access is expected to tighten soon.',
        kind: 'ready',
        impactKind: 'route_disruption',
        channelType: 'trade_dependency',
        severity: 0.35,
        settlementIds: ['supplier', 'buyer'],
        impactIds: ['regional_impact.delayed'],
        channelIds: ['channel.trade_dependency.supplier.buyer.grain'],
        sourceEventId: 'evt_e2e',
        tags: ['ready', 'route_disruption', 'trade_dependency', 'grain'],
        reasons: ['critical impact type', 'delayed effect matured'],
      }],
      updatedAt: '2026-01-02T01:00:00.000Z',
    },
    regionalGraph: {
      schemaVersion: 2,
      nodes: [
        { id: 'supplier', name: 'Granary Ford', settlementId: 'supplier' },
        { id: 'buyer', name: 'Millcross', settlementId: 'buyer' },
      ],
      edges: [],
      channels: [{
        id: 'channel.trade_dependency.supplier.buyer.grain',
        type: 'trade_dependency',
        from: 'supplier',
        to: 'buyer',
        status: 'confirmed',
        visibility: 'public',
        strength: 0.9,
        confidence: 0.9,
        goods: [{ id: 'grain', label: 'Grain', category: 'food', criticality: 0.9 }],
      }],
      queuedImpacts: [{
        id: 'regional_impact.e2e',
        kind: 'import_shortage',
        sourceSettlementId: 'supplier',
        sourceSettlementName: 'Granary Ford',
        targetSettlementId: 'buyer',
        channelId: 'channel.trade_dependency.supplier.buyer.grain',
        channelType: 'trade_dependency',
        goods: [{ id: 'grain', label: 'Grain', category: 'food', criticality: 0.9 }],
        severity: 0.75,
        confidence: 0.9,
        status: 'queued',
        delayTicks: 0,
        ageTicks: 0,
        maxAgeTicks: 12,
        waveDepth: 0,
        sourceChange: { kind: 'export_lost' },
        explanation: 'Granary Ford can no longer reliably supply grain.',
        createdAt: '2026-01-01T00:00:00.000Z',
      }, {
        id: 'regional_impact.delayed',
        kind: 'route_disruption',
        sourceSettlementId: 'supplier',
        sourceSettlementName: 'Granary Ford',
        targetSettlementId: 'buyer',
        channelId: 'channel.trade_dependency.supplier.buyer.grain',
        channelType: 'trade_dependency',
        goods: [{ id: 'grain', label: 'Grain', category: 'food', criticality: 0.9 }],
        severity: 0.35,
        confidence: 0.8,
        status: 'queued',
        delayTicks: 1,
        ageTicks: 0,
        maxAgeTicks: 12,
        waveDepth: 0,
        sourceChange: { kind: 'route_cut' },
        explanation: 'Regional trade access is expected to tighten soon.',
        createdAt: '2026-01-01T00:00:00.000Z',
      }],
      eventLog: [{
        id: 'regional_event.e2e',
        sourceSettlementId: 'supplier',
        sourceSettlementName: 'Granary Ford',
        sourceEvent: { id: 'evt_e2e', type: 'DEPLETE_RESOURCE', targetId: 'grain_fields' },
        impactIds: ['regional_impact.e2e', 'regional_impact.delayed'],
        recordedAt: '2026-01-01T00:00:00.000Z',
      }],
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  };
}

function supabaseRowsFromSaves(saves) {
  return saves.map(save => ({
    id: save.id,
    name: save.name,
    tier: save.tier,
    data: save.settlement,
    config: save.config || null,
    toggles: null,
    seed: save.seed || null,
    neighbour_links: save.settlement?.neighbourNetwork || null,
    ai_data: save.aiData || {},
    campaign_state: save.campaignState || null,
    created_at: save.timestamp,
    updated_at: save.timestamp,
  }));
}

test.describe('regional causality campaign UI', () => {
  test.beforeEach(async ({ page }) => {
    const saves = [settlementSave('supplier', 'Granary Ford'), settlementSave('buyer', 'Millcross')];
    const campaigns = [seededCampaign()];
    await page.route(/\/rest\/v1\/settlements/i, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(supabaseRowsFromSaves(saves)),
      });
    });
    await page.addInitScript(({ saves, campaigns }) => {
      try {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
        localStorage.setItem('sf_campaigns', JSON.stringify(campaigns));
        localStorage.setItem('sf_campaigns:mock-e2e', JSON.stringify(campaigns));
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'user',
          displayName: 'DM',
          isFounder: false,
          needsVerification: false,
        }));
      } catch { /* storage unavailable */ }
    }, { saves, campaigns });
  });

  test('applies and resolves a queued regional impact from the campaign folder', async ({ page }) => {
    // The Realm's advance (one pulse on a cold dev server) is the slow step of this journey.
    test.setTimeout(120_000);
    // The journey ends on the Realm, behind its door (src/lib/underDevelopment.js): this page
    // opens that one door (e2e/support/openDoors.js); every other door stays closed.
    await openDoors(page, [DOOR.REALM]);
    await page.goto('/settlements');
    await settleLibrary(page);

    // `exact` because the campaign name now also appears INSIDE longer strings on
    // this page (a table <caption> "Settlements in Trade Belt" and two "· Trade
    // Belt" settlement subtitles), which red the bare match on strict mode. The
    // subject is the campaign-folder heading itself — the same idiom the
    // 'Millcross' assertion below already uses.
    await expect(page.getByText('Trade Belt', { exact: true })).toBeVisible();
    // Legibility wave (2026-07-22): "Regional graph" -> "Between Your Towns";
    // the settlement badge "N queued" -> "N changes queued".
    // RE-AIMED (CURES BROWSER 3) to the words STRICT K 1 ruled for the regional system (its table,
    // `docs/chair/2026-12-14/twentieth/strict/K/TABLE.md`): row 138 the heading "Between your settlements";
    // row 152 "All changes"; row 139 the "{a}/{q} ready" fraction gone, the ready count said by the glance
    // (row 137, "{n} change(s) ready to apply.") and the rest as "{w} waiting"; row 158 the details' control
    // "Show details"; rows 159 and 161 the details' "Cause" and "Condition" (the condition's id gone, its
    // archetype printed).
    await expect(page.getByText('Between your settlements', { exact: true })).toBeVisible();
    await expect(page.getByText('All changes', { exact: true })).toBeVisible();
    await expect(page.getByText('Millcross', { exact: true })).toBeVisible();
    // RE-AIMED (e411303572, rows 835 to 882): old, "2 changes queued"; new, the row's own words, "2 changes waiting"
    await expect(page.getByText('2 changes waiting')).toBeVisible();
    await expect(page.getByText(/1 change ready to apply\./)).toBeVisible();
    await expect(page.getByText(/· 1 waiting ·/)).toBeVisible();

    await page.getByRole('button', { name: 'Show details', exact: true }).first().click();
    await expect(page.getByText('Cause', { exact: true })).toBeVisible();
    await expect(page.getByText('Condition', { exact: true })).toBeVisible();
    await expect(page.getByText('regional import shortage', { exact: true })).toBeVisible();
    await expect(page.getByText(/condition\.regional_import_shortage/), 'the condition\'s id is not printed (row 161)').toHaveCount(0);

    // RE-KEYED BY IDENTITY (LIBRARY-SIMPLE, 2026-11-10). The delayed impact used to mature
    // through the Library folder's "Advance regional impacts 1 tick". The owner removed every
    // advance from the Library ("I now want to simplify the library page. No longer does it
    // advance time. That will only be accessible in isolated (not in campaign settlements) or
    // the realm page."), so the same act — one tick of this campaign's clock — is taken where
    // it now lives: the Realm's own Advance Realm at one week (one kernel tick), whose pulse
    // matures queued regional impacts every tick. Then back to the folder for the same
    // assertion, at the same strength, and the same apply/resolve that follow it.
    await page.goto('/realm');
    await settleRoute(page);
    const realmCampaign = page.locator('select').filter({
      has: page.locator('option', { hasText: 'Trade Belt' }),
    });
    await expect(realmCampaign).toBeVisible({ timeout: 20_000 });
    await realmCampaign.selectOption(
      await realmCampaign.locator('option', { hasText: 'Trade Belt' }).getAttribute('value'),
    );
    await page.getByRole('combobox', { name: 'Realm advancement interval' }).selectOption('one_week');
    await page.getByRole('button', { name: /Advance Realm/ }).click();
    const advanceDialog = page.getByRole('dialog', { name: 'Advance the realm?' });
    // This seed's world has never had its clock started (no canonizedAt), so the dialog
    // offers "Start the World Clock" first, exactly as in e2e/realm-herald-gate.spec.js.
    const startClock = advanceDialog.getByRole('button', { name: /Start the World Clock/i });
    await startClock.click();
    await expect(startClock).toHaveCount(0, { timeout: 20_000 });
    await advanceDialog.getByRole('button', { name: 'Advance Realm', exact: true }).click();
    // The advance has committed when the toolbar offers "Undo Advance". On this path (the
    // clock started from the dialog) the confirm stays open after the pulse commits, at the
    // base as here (measured, 2026-11-10; not this lane's), so it is closed by its own Cancel.
    await expect(page.getByRole('button', { name: /Undo Advance/ })).toBeVisible({ timeout: 90_000 });
    await advanceDialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(advanceDialog).toHaveCount(0);

    // Back by the app's own Library link, NOT a page load: this file's beforeEach init script
    // re-seeds storage on every document load, which would put the pre-advance world back.
    await page.getByRole('button', { name: 'Library', exact: true }).first().click();
    await settleLibrary(page);
    await expect(page.getByText(/2 changes ready to apply\./)).toBeVisible();
    await expect(page.getByText(/· 0 waiting ·/)).toBeVisible();

    // STRICT K rows 149 and 158: "Apply change", "Resolve change"
    await page.getByRole('button', { name: 'Apply change', exact: true }).first().click();
    await expect(page.getByText(/1 applied/).first()).toBeVisible();

    await page.getByRole('button', { name: 'Resolve change', exact: true }).first().click();
    await expect(page.getByText(/1 resolved/).first()).toBeVisible();
  });

  test('discovers and confirms suggested regional channels', async ({ page }) => {
    // RE-AIMED (977be5c3ef, MEND 1 (J)): what lies between settlements is drawn in the Library only while the Realm's page is open, so with every
    // door closed, as a visitor meets the site, the folder holds none of it; the journey then opens that one door
    await page.goto('/settlements');
    await settleLibrary(page);
    await expect(page.getByText('Trade Belt', { exact: true }), 'positive control: the folder stands').toBeVisible();
    await expect(page.getByRole('button', { name: 'Suggest links', exact: true }), 'no links while the Realm is closed').toHaveCount(0);
    await openDoors(page, [DOOR.REALM]);
    await page.goto('/settlements');
    await settleLibrary(page);

    // RE-AIMED (CURES BROWSER 3) to STRICT K 1's ruled words: row 142 the control "Suggest links" (its hover
    // note "Discover regional channels" gone, row 143); row 146 "Confirm link"; rows 135 and 136 the glance's
    // "{n} confirmed link(s) between your settlements."
    await page.getByRole('button', { name: 'Suggest links', exact: true }).click();
    await expect(page.getByText(/suggested/).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Confirm link', exact: true }).first()).toBeVisible();

    await page.getByRole('button', { name: 'Confirm link', exact: true }).first().click();
    await expect(page.getByText(/(2|3) confirmed links between your settlements\./).first()).toBeVisible();
  });

  test('world map campaign workspace can switch to Wizard News', async ({ page }) => {
    await openDoors(page, [DOOR.REALM]);
    await page.goto('/map');
    // The map is the other signed-in route this file loads cold; its own first wait is the
    // campaign `select`, and it is the same shape as the library's. Only the chunk condition
    // applies here: the map reads its campaigns from localStorage, so it has no loading
    // skeleton of its own to wait out.
    await settleRoute(page);

    const campaignSelect = page.locator('select').filter({
      has: page.locator('option', { hasText: 'Trade Belt' }),
    });
    await expect(campaignSelect).toBeVisible();
    const campaignValue = await campaignSelect.locator('option', { hasText: 'Trade Belt' }).getAttribute('value');
    await campaignSelect.selectOption(campaignValue);

    // THE ROUTE TO THE NEWS FEED, THIRD SPELLING. P4/P5 retired the standalone
    // "Show Wizard News" view into a Chronicle tab of the Realm Inspector; THE
    // HERALD CONSOLIDATION HAS SINCE RETIRED THAT TAB TOO. RealmInspector.jsx's
    // own header states the landing: "THE PAPER (seven news doors): Dashboard
    // (front page + prose session-prep) · War · Faith · Trade · Events ·
    // Divination · Adjudication … The old eleven doors consolidate here: Letter
    // -> Dashboard prose mode … Chronicle CONTENT distributes into the topical
    // doors via the routing table". `WizardNewsPanel` now mounts in exactly one
    // place on this surface — HeraldBody.jsx's `prose &&` branch — so the live
    // route is: open the inspector, stand on Dashboard, turn to prose.
    //
    // ⚠ THE TOGGLE IS BY ROLE+NAME, NOT BY TITLE. The map-title tranche migrated
    // this control's native `title=` to an `aria-label=` (WorldMapToolbar.jsx
    // says so at the callsite: "the native title migrated to aria-label rather
    // than dropping, preserving the announcement"), so getByTitle stopped
    // resolving a control that never moved. PREFIX match, because the same label
    // appends an unreviewed-proposal count when one is pending.
    await page.getByRole('button', { name: /^Toggle the Realm Inspector/ }).click();
    await page.getByRole('button', { name: 'Dashboard' }).click();
    await page.getByRole('button', { name: 'Prose session-prep' }).click();

    // Prose session-prep renders the WizardNewsPanel with the seeded entries.
    //
    // ⚠ THE PANEL'S TWO SECTION HEADINGS WERE RENAMED by the same legibility wave
    // this file already records at "Regional graph" -> "Between Your Towns":
    // 'Most Significant News' -> 'Your Settlements' and 'Realm Notables' ->
    // 'Elsewhere in the Realm' (WizardNewsPanel.jsx:518, :527). Neither old
    // string survives anywhere under src/.
    //
    // ⚠ AND THESE ARE BY ROLE, NOT getByText, FOR A REASON THAT WOULD OTHERWISE
    // RED THEM: the Chronicler's Letter now shares this page and repeats both
    // headlines in its own prose (plus a "Needs attention" strip), so a bare text
    // match resolves to three elements. The article HEADING is the subject.
    await expect(page.getByRole('heading', { name: 'Wizard News' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Your Settlements' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Millcross faces import shortage' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Elsewhere in the Realm' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Route disruption reaches Millcross' })).toBeVisible();

    // Close the inspector to return to the map workspace. (`Close inspector`
    // still carries BOTH title and aria-label — RealmInspector.jsx — so it needs
    // no change; only the toolbar controls dropped their titles.)
    await page.getByTitle('Close inspector').click();
    await expect(LAYERS_BUTTON(page)).toBeVisible();
  });

  test('map Layers panel exposes regional overlay toggles and filters', async ({ page }) => {
    await openDoors(page, [DOOR.REALM]);
    await page.goto('/map');
    await settleRoute(page);

    await LAYERS_BUTTON(page).click();
    await expect(page.getByText('Regional channels', { exact: true })).toBeVisible();
    await expect(page.getByText('Regional impacts')).toBeVisible();
    await expect(page.getByText('GM regional channels')).toBeVisible();
    await expect(page.getByRole('button', { name: /trade dependency/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /queued/i })).toBeVisible();

    await page.getByLabel('Regional impacts').uncheck();
    await expect(page.getByLabel('Regional impacts')).not.toBeChecked();
    await page.getByLabel('Regional impacts').check();
    await expect(page.getByLabel('Regional impacts')).toBeChecked();
  });
});
