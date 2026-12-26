/**
 * @vitest-environment jsdom
 *
 * settlementCardSignals.test.jsx — the Library card's living-world signal row +
 * health pip + select-mode (UX Phase 3).
 *
 * Pins the SELF-GATING invariant at the component layer: a peaceful, non-campaign,
 * deity-free card renders NO living-world signal row (looks as today), while a
 * war/deity campaign card renders it. Also pins the select-mode checkbox.
 */

import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true })); // the launch-locked controls drawn (the owner's word of 2026-12-18; CURES AFTER 17, (33))

// SettlementCard reads campaign actions (getSettlementDeletionBlock,
// getCampaignMutationBlock, getCampaignMembershipBlock) DURING RENDER. Since the
// cold-slice split at 6e7acc4d those names are always present as stable delegates
// that THROW CampaignRuntimeNotReadyError until the runtime chunk preloads — so
// the defensive `state.getX?.(…)` at the call site no longer short-circuits.
// Production never renders this card cold: every campaign-capable route is behind
// AppViews' `campaignLazy` gate, which awaits exactly this preload before it will
// import the view (both facts pinned by tests/store/campaignRuntimeRouteGate.test.js).
// Satisfying the same precondition here renders the card the way production does,
// rather than outside its gate. Every assertion below is unchanged.
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });

afterEach(cleanup);

const baseProps = {
  allModifiers: new Map(),
  onView: vi.fn(),
  deleteId: null,
  setDeleteId: vi.fn(),
  deleteConfirmed: vi.fn(),
  removeFromCampaign: vi.fn(),
  onCanonize: vi.fn(),
};

const peacefulSave = {
  id: 's-peace', name: 'Greenhollow', tier: 'town', timestamp: Date.now(),
  campaignState: { phase: 'draft' },
  settlement: {
    economicState: { prosperity: 'Comfortable' },
    config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] },
  },
};

describe('SettlementCard — living-world self-gating', () => {
  it('a peaceful, non-campaign, deity-free card renders NO signal row', () => {
    render(<SettlementCard s={peacefulSave} {...baseProps} currentCampaignId={null} />);
    // The card mounts...
    expect(screen.getByText('Greenhollow')).toBeTruthy();
    // ...but the living-world row is absent (byte-identical to today).
    expect(screen.queryByTestId('living-world-signal-row')).toBeNull();
  });

  it('a deity-bearing card renders the signal row with the faith pip', () => {
    const deitySave = {
      ...peacefulSave, id: 's-faith',
      settlement: {
        ...peacefulSave.settlement,
        config: { ...peacefulSave.settlement.config, primaryDeitySnapshot: { name: 'Sol', rankAxis: 'major', alignmentAxis: 'good' } },
      },
    };
    render(<SettlementCard s={deitySave} {...baseProps} currentCampaignId={null} />);
    const row = screen.getByTestId('living-world-signal-row');
    expect(within(row).getByText(/Sol/)).toBeTruthy();
  });

  it('a campaign card under siege renders the at-war/siege badge', () => {
    render(
      <SettlementCard
        s={{ ...peacefulSave, id: 's-warzone' }}
        {...baseProps}
        currentCampaignId="camp-1"
        worldState={{ deployments: { enemy: { targetId: 's-warzone' } } }}
        regionalGraph={null}
        nameFor={(id) => (id === 'enemy' ? 'Ironhold' : String(id))}
      />,
    );
    const row = screen.getByTestId('living-world-signal-row');
    expect(within(row).getByText(/siege/i)).toBeTruthy();
  });

  it('always shows a health pip (derived, like ReadSystemStateBar)', () => {
    render(<SettlementCard s={peacefulSave} {...baseProps} currentCampaignId={null} />);
    expect(screen.getByTestId('health-pip')).toBeTruthy();
  });
});

describe('SettlementCard — select mode', () => {
  it('renders a checkbox in select mode and toggles selection', () => {
    const onToggleSelect = vi.fn();
    render(
      <SettlementCard
        s={peacefulSave}
        {...baseProps}
        currentCampaignId={null}
        selectMode
        selected={false}
        onToggleSelect={onToggleSelect}
      />,
    );
    const box = screen.getByLabelText('Select Greenhollow');
    fireEvent.click(box);
    expect(onToggleSelect).toHaveBeenCalledWith('s-peace');
  });

  it('no checkbox when select mode is off', () => {
    render(<SettlementCard s={peacefulSave} {...baseProps} currentCampaignId={null} selectMode={false} />);
    expect(screen.queryByLabelText('Select Greenhollow')).toBeNull();
  });
});

describe('SettlementCard — AUDIT-2.2 frozen-card read-only export', () => {
  // A retention-frozen (plan-lapsed) save: the paid-rights floor says the owner
  // can always extract what they made.
  const frozenSave = {
    id: 's-frozen', name: 'Ashfen', tier: 'town', timestamp: Date.now(),
    accessState: 'inactive_plan',
    settlement: { economicState: { prosperity: 'Comfortable' }, config: {} },
  };

  // RE-AIMED 2026-12-26 (the owner: no "Export" but on the page Exports): the frozen card keeps Reactivate alone; what stood behind the line is held, with
  // the line open, by exportLaunchTeaser.test.jsx and frozenExportReadsItsRow.test.jsx.
  it('offers Reactivate and no export on a frozen card', () => {
    render(<SettlementCard s={frozenSave} {...baseProps} currentCampaignId={null} canReactivate={false} />);
    expect(screen.getByRole('button', { name: /reactivate/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /export pdf/i })).toBeNull();
    // The frozen export is NOT the simulation-resuming Visit action (the word was Open until LAST LOOKS; neither stands here).
    expect(screen.queryByRole('button', { name: /(open|visit) ashfen/i })).toBeNull();
  });

  it('an active card shows Visit, never the frozen Export affordance', () => {
    const activeSave = { ...frozenSave, id: 's-active', accessState: 'active' };
    render(<SettlementCard s={activeSave} {...baseProps} currentCampaignId={null} />);
    expect(screen.getAllByRole('button', { name: /visit ashfen/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /export pdf/i })).toBeNull();
  });
});

// RE-KEYED (LIBRARY-SIMPLE). This block pinned the card menu's "Advance Time" item.
// The owner removed the Library's advance (2026-11-10, verbatim): "I now want to
// simplify the library page. No longer does it advance time. That will only be
// accessible in isolated (not in campaign settlements) or the realm page." The same
// two cards — standalone and in a campaign — now pin that the menu offers NO advance,
// while the membership rows it keeps (add / remove) are pinned present. (The old
// standalone arm clicked a DISABLED item and passed on the Add row beneath it.)
// RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box"): the menu is gone. A campaign's member
// keeps its way out of it as a press of the line; into one it goes by "Select" and "Add to campaign"
// (tests/components/libraryUnfolds.test.jsx). Neither line offers an advance.
describe('SettlementCard — the line offers no Advance Time (owner, 2026-11-10)', () => {
  const presses = () => [...document.querySelectorAll('[data-card-actions] button')].map((b) => b.textContent.trim());
  it('standalone card: Visit and Delete, no advance', () => {
    const { container } = render(<SettlementCard s={peacefulSave} {...baseProps} currentCampaignId={null} />);
    expect(presses()).toEqual(['Visit', 'Delete']);
    expect(screen.queryByText(/advance/i)).toBeNull();
    expect(container.querySelector('[aria-label*="dvance"]')).toBeNull();
  });

  it('campaign card: the line keeps Remove-from-campaign and offers no advance', () => {
    const { container } = render(<SettlementCard s={peacefulSave} {...baseProps} currentCampaignId="camp-1" />);
    expect(presses()).toEqual(['Remove from campaign', 'Visit', 'Delete']);
    expect(screen.queryByText(/advance/i)).toBeNull();
    expect(container.querySelector('[aria-label*="dvance"]')).toBeNull();
  });
});

describe('SettlementCard — saved-on date (defect 7b: never "Invalid Date")', () => {
  // Local/anon saves stamp only the numeric `savedAt`, never a top-level
  // `timestamp` (saves.js localSaveEntry), so a fresh draft used to render the
  // literal "Invalid Date". The card must fall back to `savedAt` and never render
  // an unparseable date.
  it('falls back to savedAt when timestamp is absent — real date, no "Invalid Date"', () => {
    const draftNoTimestamp = {
      id: 's-draft', name: 'Draftholm', tier: 'village',
      savedAt: Date.parse('2026-07-01T10:00:00Z'), // valid epoch, no `timestamp`
      settlement: { economicState: { prosperity: 'Comfortable' }, config: {} },
    };
    render(<SettlementCard s={draftNoTimestamp} {...baseProps} currentCampaignId={null} />);
    expect(screen.queryByText(/Invalid Date/i)).toBeNull();
    // A real formatted date line renders from the savedAt fallback (day mon yy).
    // §69.2 / J-TC21-4 (DA-A3): this card was one of three `en-GB` outliers against
    // 24 explicit `en-US` renders, so the FIELD ORDER moved with the locale —
    // `1 Jan 26` became `Jan 1, 26`. The pin's subject is unchanged: a real date
    // rendered rather than the literal "Invalid Date" this suite exists to forbid.
    expect(screen.getByText(/\d{1,2}\s+\w{3}\s+\d{4}/)).toBeTruthy();
  });

  it('drops the date line entirely when neither timestamp nor savedAt is parseable', () => {
    const noDates = {
      id: 's-nodate', name: 'Nowhen', tier: 'hamlet',
      settlement: { economicState: { prosperity: 'Comfortable' }, config: {} },
    };
    render(<SettlementCard s={noDates} {...baseProps} currentCampaignId={null} />);
    expect(screen.getByText('Nowhen')).toBeTruthy();
    expect(screen.queryByText(/Invalid Date/i)).toBeNull();
  });
});

/**
 * A DESTROYED ROW DOES NOT PRINT A LIVE HEALTH BAND. DestroySettlementControl.jsx
 * documented this as deliberately deferred: "the Health column still reads the band
 * derived from the settlement blob, so a destroyed town can show 'Stable' beside its
 * Destroyed mark". Cured at the derivation (livingWorldSignals.healthPip), so the
 * Health column falls back to the dash it ALREADY renders when no system state can
 * be derived — the column's existing null grammar, not a new one, and no second
 * lifecycle encoding beside the Phase column's Destroyed rubric.
 */
describe('SettlementCard — a destroyed row carries no live health band', () => {
  const destroyedSave = {
    ...peacefulSave,
    id: 's-gone',
    settlement: { ...peacefulSave.settlement, status: 'destroyed' },
  };

  it('a standing row DOES paint its health pip (the control)', () => {
    render(<SettlementCard s={peacefulSave} {...baseProps} currentCampaignId={null} />);
    expect(screen.getByTestId('health-pip')).toBeTruthy();
  });

  it('a destroyed row paints its Destroyed rubric and NO health band word', () => {
    render(<SettlementCard s={destroyedSave} {...baseProps} currentCampaignId={null} />);
    // anchored: the row demonstrably rendered, and its lifecycle mark is present —
    // so the pip's absence is a suppression, not an unmounted card.
    expect(screen.getByText('Greenhollow')).toBeTruthy();
    expect(screen.getByText('Destroyed')).toBeTruthy();
    expect(screen.queryByTestId('health-pip')).toBeNull();
  });
});
