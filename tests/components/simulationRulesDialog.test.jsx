/** @vitest-environment jsdom */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import SimulationRulesDialog from '../../src/components/map/SimulationRulesDialog.jsx';
import { AXES, DomainRows } from '../../src/components/map/SimulationRulesAxes.jsx';

const actions = {
  previewCampaignWorldPulse: vi.fn(),
  updateCampaignSimulationRules: vi.fn(),
  // Which campaigns have an advance in flight. The dialog subscribes to this LIST
  // (not the isAdvanceInFlight fn) and does the membership test itself, so tests
  // drive the blocked state by mutating this array. Empty = nothing advancing.
  advanceInFlight: [],
};

vi.mock('../../src/store/index.js', () => ({
  useStore: selector => selector(actions),
}));

describe('SimulationRulesDialog', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    actions.advanceInFlight = [];
  });

  test('previews and saves a selected preset without mutating first', async () => {
    actions.previewCampaignWorldPulse.mockReturnValue({
      pulseRecord: {
        candidateCount: 3,
        selectedCount: 1,
        autoAppliedCount: 1,
        proposalCount: 0,
        selectedOutcomes: [{
          id: 'outcome-1',
          ruleFamily: 'relationship',
          headline: 'Major pressure event',
        }],
      },
    });
    actions.updateCampaignSimulationRules.mockResolvedValue({ presetId: 'full_simulation' });
    const onClose = vi.fn();

    render(<SimulationRulesDialog
      open
      campaign={{ id: 'camp-1', name: 'Realm', worldState: { simulationRules: { propagationMode: 'local' } } }}
      onClose={onClose}
    />);

    // CL-0 dialog v2: the grid carries the four §11 presets (the legacy trio
    // stays resolvable in the catalog but off the grid).
    fireEvent.click(screen.getByText('Full Simulation'));
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));

    await waitFor(() => {
      expect(actions.previewCampaignWorldPulse).toHaveBeenCalledWith('camp-1', 'one_month', {
        simulationRules: expect.objectContaining({
          presetId: 'full_simulation',
          propagationMode: 'full',
          majorChangesRequireProposal: false,
          politicalAutonomy: 'full',
          warLayerEnabled: true,
        }),
      });
    });
    expect(screen.getByText('Major pressure event')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(actions.updateCampaignSimulationRules).toHaveBeenCalledWith('camp-1', expect.objectContaining({
        presetId: 'full_simulation',
      }));
      expect(onClose).toHaveBeenCalled();
    });
  });

  test('rows 1688 and 1689: the preview prints the lists\' own words and no stored one', async () => {
    actions.previewCampaignWorldPulse.mockReturnValue({
      candidates: [], autoApplied: [], proposals: [],
      selected: [{ id: 'o1', headline: 'The guilds quarrel', ruleFamily: 'faction_competition' }],
    });
    render(<SimulationRulesDialog
      open
      campaign={{ id: 'camp-1', name: 'Realm', worldState: { simulationRules: { propagationMode: 'first_order', intensity: 'normal', migrationMode: 'roll' } } }}
      onClose={vi.fn()}
    />);
    expect(screen.getByText('First order · Normal · Roll outcome')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    const line = await screen.findByText('The guilds quarrel');
    expect(line.parentElement.textContent).toBe('The guilds quarrel');
  });

  test('preview metric fallbacks exclude hidden record-mode outcomes', async () => {
    actions.previewCampaignWorldPulse.mockReturnValue({
      candidates: [
        { id: 'public-candidate' },
        { id: 'mechanical-candidate', recordMode: 'state_only' },
        { id: 'suppressor-candidate', recordMode: 'suppression_only' },
      ],
      selected: [{ id: 'public-selected', headline: 'A public change' }],
      autoApplied: [
        { id: 'public-applied' },
        { id: 'mechanical-applied', recordMode: 'state_only' },
      ],
      proposals: [],
    });

    render(<SimulationRulesDialog
      open
      campaign={{ id: 'camp-1', name: 'Realm', worldState: { simulationRules: {} } }}
      onClose={vi.fn()}
    />);
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));

    await waitFor(() => {
      expect(screen.getByText('A public change')).toBeTruthy();
    });
    expect(screen.getByText('Candidates').parentElement?.textContent).toBe('Candidates1');
    expect(screen.getByText('Applied').parentElement?.textContent).toBe('Applied1');
  });

  // LINEAGE NOTE (master merge W6): master placed the three living-world gates
  // (war / strategy / religion) INSIDE this dialog under an auto-opened "Engine
  // gates (advanced)" group. This lineage deliberately surfaces them as
  // LivingWorldGates on the Realm dashboard (src/components/settlements/
  // LivingWorldGates.jsx, mounted in RealmDashboard.jsx:375 — covered by
  // campaignWorldPulseControlLayer + warFaithSurfacing, 27 green). The two
  // in-dialog gate tests were removed; the dialog's own coupling logic
  // (war→strategy, faithSpread↔religionDynamics twin-write) stays exercised
  // through the save path below.

  test('blocks the rules edit while this campaign is advancing', async () => {
    actions.updateCampaignSimulationRules.mockResolvedValue({});
    actions.advanceInFlight = ['camp-1'];
    const onClose = vi.fn();

    render(<SimulationRulesDialog
      open
      // camp-1 present in advanceInFlight → every rules write is a store no-op.
      campaign={{ id: 'camp-1', name: 'Realm', worldState: { simulationRules: {} } }}
      onClose={onClose}
    />);

    // The "the realm is advancing…" affordance is shown, the write control is
    // disabled, and the living-world gates carry the brief in-flight hint.
    expect(screen.getByTestId('rules-advance-blocked')).toBeTruthy();
    const saveBtn = screen.getByRole('button', { name: 'Save' });
    expect(saveBtn.disabled).toBe(true);
    // (master's in-dialog gate checkboxes are not rendered here — see the
    // LINEAGE NOTE above; the banner + disabled Save + refused write are the
    // shared substance.)

    // Even if Save is fired (defensively), no store write goes out — the guard
    // refuses so no false-success path exists.
    fireEvent.click(saveBtn);
    await Promise.resolve();
    expect(actions.updateCampaignSimulationRules).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  // W-R2-LIGHT: the Engine Waves section exposes the nine engine-wave gates
  // individually. Picking a world-alive preset lights them; a custom/default config
  // reads them all off; and the war-coupled waves lock until War is lit (the
  // axes-lock idiom — closing sim-cohesion-counterparts-4's "switch that no surface
  // renders" half, so the realmManifest refusal prose now points at a real control).
  const WAVE_LABELS = [
    'Momentum', 'Sea lanes', 'Intervention', 'New & lost steadings',
    'Causes of war and peace', 'Supply-line war', 'Recovery and boom',
    'Resource discovery', 'Aid and generosity',
  ];

  test('the Engine Waves section lights all nine when Full Simulation is picked', () => {
    render(<SimulationRulesDialog
      open
      campaign={{ id: 'camp-1', name: 'Realm', worldState: { simulationRules: {} } }}
      onClose={vi.fn()}
    />);
    // A default (realistic_regional) config carries no wave flags ⇒ every toggle off.
    expect(screen.getByRole('checkbox', { name: 'Momentum' }).checked).toBe(false);
    // Full Simulation lights all nine (warLayer is lit too, so the war-coupled ones unlock).
    fireEvent.click(screen.getByText('Full Simulation'));
    for (const label of WAVE_LABELS) {
      const box = screen.getByRole('checkbox', { name: label });
      expect(box.checked, `${label} lit`).toBe(true);
      expect(box.disabled, `${label} enabled`).toBe(false);
    }
  });

  test('war-coupled waves lock until War is lit (honest axes-lock)', () => {
    render(<SimulationRulesDialog
      open
      campaign={{ id: 'camp-1', name: 'Realm', worldState: { simulationRules: {} } }}
      onClose={vi.fn()}
    />);
    // warLayer is off in the default config ⇒ the three AND-gated waves are locked…
    for (const label of ['Intervention', 'Causes of war and peace', 'Supply-line war']) {
      expect(screen.getByRole('checkbox', { name: label }).disabled, `${label} locked`).toBe(true);
    }
    // …while a non-coupled wave stays freely togglable.
    expect(screen.getByRole('checkbox', { name: 'Momentum' }).disabled).toBe(false);
  });

  test('does not block the rules edit for a DIFFERENT campaign advancing', async () => {
    actions.updateCampaignSimulationRules.mockResolvedValue({});
    actions.advanceInFlight = ['camp-other'];
    const onClose = vi.fn();

    render(<SimulationRulesDialog
      open
      // The advance is on camp-other, not this dialog's camp-2, so editing is free.
      campaign={{ id: 'camp-2', name: 'Realm Two', worldState: { simulationRules: {} } }}
      onClose={onClose}
    />);

    expect(screen.queryByTestId('rules-advance-blocked')).toBeNull();
    const saveBtn = screen.getByRole('button', { name: 'Save' });
    expect(saveBtn.disabled).toBe(false);

    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(actions.updateCampaignSimulationRules).toHaveBeenCalledWith('camp-2', expect.anything());
      expect(onClose).toHaveBeenCalled();
    });
  });
});

describe('STYLE-2 SW-12 — the world-law axes speak in the reader\'s words (ledger D·60–63)', () => {
  test('"Your word only" says the world works out what follows, never that it "computes" (D·63)', () => {
    const autonomy = AXES.find((axis) => axis.options.some(([value]) => value === 'dm_only'));
    const [, , description] = autonomy.options.find(([value]) => value === 'dm_only');
    expect(description).toBe('The world works out what follows; every new move awaits your word.');
  });

  test('the domain rows\' reasons name no engine, rework or frozen web (D·60–62)', () => {
    const { unmount } = render(<DomainRows draft={{ relationshipDynamicsEnabled: false }} advanceBlocked={false} onSetDomain={() => {}} />);
    expect(screen.getByTestId('domain-war-off').title)
      .toBe('Needs Diplomacy: wars start from the ties between settlements, and with Diplomacy off those ties never change.');
    expect(screen.getByTestId('domain-war-dm').title)
      .toBe('To be asked about everything, set “Who decides” to “Your word only” or “Proposes to you”.');
    expect(screen.getByTestId('domain-seasons-dm').title)
      .toBe('The seasons turn on their own; they cannot wait for your leave.');
    unmount();
  });

  test('the dialog\'s preset line, detail summary and switch labels name no engine or subsystem (D·65–67)', () => {
    render(<SimulationRulesDialog open campaign={{ id: 'camp-style', name: 'Realm', worldState: { simulationRules: {} } }} onClose={() => {}} />);
    expect(screen.getByText('The whole living world: war, faith, trade, and politics act on their own.')).toBeTruthy();
    expect(screen.getByText('How far events spread, how eventful the realm is, migration, and eight finer switches.')).toBeTruthy();
    fireEvent.click(screen.getByText('Detail toggles'));
    expect(screen.getByText('Surprise events')).toBeTruthy();
    expect(screen.getByText('Lasting troubles')).toBeTruthy();
    expect(screen.getByText('Towns rise and fall in size')).toBeTruthy();
    expect(screen.queryByText(/^(Emergents|Stressors|Promotion\/demotion)$|The whole engine|subsystem switches/)).toBeNull();
  });
});
