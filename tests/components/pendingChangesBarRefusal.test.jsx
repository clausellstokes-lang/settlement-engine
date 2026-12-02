/** @vitest-environment jsdom */
/**
 * POINT 124e, the fourteenth chair's ruling 124e-24 (READER 124e-2's F7): the review bar prints a change's refusal in its own
 * words. A change the queue refused before apply carries the guard's sentence (`availability.note`); the bar prints it beside
 * the change, not only "1 change needs attention".
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const model = vi.hoisted(() => ({ state: {} }));
vi.mock('../../src/store/index.js', () => ({ useStore: (/** @type {any} */ selector) => selector(model.state) }));
vi.mock('../../src/lib/flags.js', () => ({ flag: () => true }));
vi.mock('../../src/lib/analytics.js', () => ({ Funnel: { track: vi.fn() }, EVENTS: {} }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/dossier/CascadePreviewPanel.jsx', () => ({ default: () => <div /> }));

import PendingChangesBar from '../../src/components/dossier/PendingChangesBar.jsx';

const SAID = 'Another power here is already called “Zyx Quorum”. Choose a different name: powers that share one name would be merged into one.';
afterEach(() => cleanup());

describe('124e-24 F7: the bar says why a change was refused', () => {
  test('a refused power rename prints the guard\'s sentence beside it', () => {
    model.state = {
      settlement: { id: 't', powerStructure: { factions: [{ faction: 'Town Mayor' }, { faction: 'Zyx Quorum' }] } },
      activeSaveId: 'save-1',
      pendingEditsQueue: [{ id: 'i1', kind: 'rename-faction', ownerRef: { id: 'save:save-1' }, payload: { factionIndex: 0, newName: 'Zyx Quorum' },
        status: 'failed', failureReason: 'name_held_by_power', availability: { status: 'unavailable', reason: 'name_held_by_power', note: SAID }, reverted: false }],
      commitPendingEdits: vi.fn(), revertPendingEdits: vi.fn(), refreshPendingEdits: vi.fn(),
    };
    render(<PendingChangesBar />);
    expect(screen.getByText(SAID)).toBeTruthy();
  });
});
