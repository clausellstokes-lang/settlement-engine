/** @vitest-environment jsdom */
/**
 * launchControlsHidden.test.jsx - THE LAUNCH SKIN IS DRAWN NOWHERE WHILE THE SWITCH IS OFF (the owner, 2026-12-18: "For now
 * we can hide the purple buttons because that's for launch"; the chair's ruling of 00:08 UTC on 2026-12-19). The build under
 * test carries neither VITE_PURCHASES_OPEN nor VITE_LAUNCH_CONTROLS_SHOWN: the site as it ships.
 *   (A) a control that only launch opens is not drawn at all (the shared Button carrying the pill; a launch teaser whose
 *       control is a Button, or marks itself `launchSkinned`);
 *   (B) a thing that works and wore the skin stays, in its own kind (the AI pass as "ai", the launch dialog's button as
 *       "primary"), and takes the skin back when the switch is on;
 *   (C) a thing that is not purple stays as it reads (a launch teaser drawn as a plain line).
 * Each absence is anchored on a thing drawn beside it. The switch-on half sets the one value, as the pill's own cases do.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const store = vi.hoisted(() => ({ state: /** @type {Record<string, any>} */ ({}) }));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(store.state); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => store.state;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: false,
  withTimeout: (p) => p,
  supabase: { rpc: async () => ({ data: null, error: null }) },
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/account/OperatorMessagesProvider.jsx', () => ({
  useOperatorMessages: () => ({ unreadCount: 0, refresh: async () => [] }),
}));

import Button from '../../src/components/primitives/Button.jsx';
import AvailableAtLaunchPill from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import LaunchGatedExport from '../../src/components/primitives/LaunchGatedExport.jsx';
import AvailableAtLaunchDialog from '../../src/components/primitives/AvailableAtLaunchDialog.jsx';
import DossierNarrativeButtons from '../../src/components/dossier/DossierNarrativeButtons.jsx';
import WelcomeCreditCard from '../../src/components/dossier/WelcomeCreditCard.jsx';
import AccountMenu from '../../src/components/AccountMenu.jsx';
import { layoutArrow } from '../../src/components/nav/arrowGeometry.js';
import { launchControlsShown, purchasesOpen } from '../../src/lib/launchGate.js';

beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});
afterEach(() => {
  cleanup();
  delete import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN;
  window.localStorage.clear();
});
const switchOn = () => { import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; };
const skinned = () => document.querySelectorAll('[data-skin="launch"]').length;

/** A teaser drawn as a plain line (the dossier's Actions box draws its export so): no skin of its own. */
function PlainLine({ launch = false, ...rest }) {
  return <button type="button" data-plain-line="" data-launch={launch ? '' : undefined} {...rest}>Export dossier</button>;
}
/** A control that draws the launch skin itself when handed `launch` (the campaign menu's export row marks itself so). */
function SkinnedRow({ launch = false }) {
  return <Button variant={launch ? 'launch' : 'ghost'}>World book</Button>;
}
SkinnedRow.launchSkinned = true;

describe('the switch is off in this build, purchases closed', () => {
  test('neither value is carried', () => {
    expect(purchasesOpen()).toBe(false);
    expect(launchControlsShown()).toBe(false);
  });
});

describe('(A) the shared Button: a control carrying the pill is not drawn', () => {
  test('off: the locked control draws nothing; the plain button beside it is drawn', () => {
    render(<div><Button>Plain</Button><Button disabled>Upgrade<AvailableAtLaunchPill /></Button></div>);
    expect(screen.getByRole('button', { name: 'Plain' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Upgrade/ })).toBeNull();
    expect(document.querySelector('[data-launch-pill]')).toBeNull();
    expect(skinned()).toBe(0);
  });

  test('on: the locked control is drawn in the launch skin, as before', () => {
    switchOn();
    render(<Button disabled>Upgrade<AvailableAtLaunchPill /></Button>);
    expect(screen.getByRole('button', { name: /Upgrade/ }).getAttribute('data-skin')).toBe('launch');
  });

  test('row 10, off: the header menu has no Upgrade row; "Plan and credits" stands', () => {
    render(<AccountMenu layout={layoutArrow({ clientWidth: 1440, full: true })} isAnon={false} displayName="Alice" creditBalance={7}
      unreadCount={0} showUpgrade upgradeLocked onAccount={vi.fn()} onMessages={vi.fn()} onManageSubscription={vi.fn()}
      onUpgrade={vi.fn()} onAdmin={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /(^|, )Account menu/ }));
    expect(screen.getByRole('menuitem', { name: /Plan and credits/ })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: /Upgrade/ })).toBeNull();
  });
});

describe('(A) and (C) the launch teaser', () => {
  test('off: a teaser whose control is a Button is not drawn; the plain button beside it is', () => {
    render(<div><Button>Delete</Button><LaunchGatedExport gated><Button>Export PDF</Button></LaunchGatedExport></div>);
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Export PDF/ })).toBeNull();
    expect(document.querySelector('[data-launch-gate]')).toBeNull();
  });

  test('off: a teaser whose control marks itself launchSkinned is not drawn', () => {
    render(<div><Button>Import notes</Button><LaunchGatedExport gated block><SkinnedRow /></LaunchGatedExport></div>);
    expect(screen.getByRole('button', { name: 'Import notes' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /World book/ })).toBeNull();
  });

  test('(C) off: a teaser drawn as a plain line stays, its press opens the launch dialog, whose button is the primary kind', () => {
    render(<LaunchGatedExport gated block><PlainLine /></LaunchGatedExport>);
    const line = screen.getByRole('button', { name: 'Export dossier' });
    expect(line.hasAttribute('data-launch')).toBe(true);
    fireEvent.click(line);
    const ok = screen.getByRole('button', { name: 'OK' });
    expect(ok.getAttribute('data-skin')).toBeNull();
    expect(skinned()).toBe(0);
  });

  test('on: the Button teaser is drawn in the launch skin, as before', () => {
    switchOn();
    render(<LaunchGatedExport gated><Button>Export PDF</Button></LaunchGatedExport>);
    expect(screen.getByRole('button', { name: /Export PDF/ }).getAttribute('data-skin')).toBe('launch');
  });
});

describe('(B) row 39: the launch dialog keeps its button, in the primary kind while the switch is off', () => {
  test('off: OK is drawn with no skin', () => {
    render(<AvailableAtLaunchDialog open onClose={() => {}} />);
    expect(screen.getByRole('button', { name: 'OK' }).getAttribute('data-skin')).toBeNull();
  });
  test('on: OK wears the launch skin, as before', () => {
    switchOn();
    render(<AvailableAtLaunchDialog open onClose={() => {}} />);
    expect(screen.getByRole('button', { name: 'OK' }).getAttribute('data-skin')).toBe('launch');
  });
});

const NARRATIVE = {
  narrativeEnabled: true, isConfigured: true, getCost: () => 5, aiLoading: false, aiRegenerating: false, displayProgress: '',
  storeShowNarrative: false, setShowNarrative: () => {}, runNarrativeLayer: vi.fn(),
};

describe('(B) rows 21 and 22: the AI pass works, so it stays, in the AI kind while the switch is off', () => {
  test('off: "Generate Narrative" is drawn with no skin, and a press runs it', () => {
    const run = vi.fn();
    render(<DossierNarrativeButtons {...NARRATIVE} runNarrativeLayer={run} aiSettlement={null} />);
    const generate = screen.getByRole('button', { name: /Generate Narrative \(5 credits\)/ });
    expect(generate.getAttribute('data-skin')).toBeNull();
    fireEvent.click(generate);
    expect(run).toHaveBeenCalledTimes(1);
  });
  test('off: "Regenerate" is drawn with no skin beside the free toggle', () => {
    render(<DossierNarrativeButtons {...NARRATIVE} aiSettlement={{}} />);
    expect(screen.getByRole('button', { name: 'View Narrative' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Regenerate \(5 credits\)/ }).getAttribute('data-skin')).toBeNull();
  });
  test('on: both wear the launch skin, as before', () => {
    switchOn();
    const { unmount } = render(<DossierNarrativeButtons {...NARRATIVE} aiSettlement={null} />);
    expect(screen.getByRole('button', { name: /Generate Narrative/ }).getAttribute('data-skin')).toBe('launch');
    unmount();
    render(<DossierNarrativeButtons {...NARRATIVE} aiSettlement={{}} />);
    expect(screen.getByRole('button', { name: /Regenerate/ }).getAttribute('data-skin')).toBe('launch');
  });

  const WELCOME = () => {
    store.state = { auth: { tier: 'free', user: { id: 'u1' } }, savedSettlements: [{}], requestNarrative: vi.fn(), settlement: { tier: 'town' } };
  };
  test('row 22, off: the welcome card stands whole and its "Narrate this town" has no skin', async () => {
    WELCOME();
    render(<WelcomeCreditCard saveId="s1" />);
    const narrate = await screen.findByRole('button', { name: /^Narrate this / });
    expect(screen.getByText('One free narrative')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Maybe later' })).toBeTruthy();
    expect(narrate.getAttribute('data-skin')).toBeNull();
  });
  test('row 22, on: its button wears the launch skin, as before', async () => {
    switchOn();
    WELCOME();
    render(<WelcomeCreditCard saveId="s1" />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^Narrate this / }).getAttribute('data-skin')).toBe('launch'));
  });
});
