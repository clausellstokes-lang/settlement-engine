/** @vitest-environment jsdom */

/**
 * tests/ui/pendingNoticeOnPaper.test.jsx: CARDS 2, STEP 3 (d), THE NOTICES. Edit mode's notice of unsaved changes
 * (`PendingChangesBar.jsx`, role status) is written on the paper in the notice's form (the chair's ruling of 06:56 UTC):
 * one line in the second ink by the kit's hairline, which stands at its FOOT (it stands right under the dark bar's torn edge;
 * AA-12 point 8 (e)); no ground, no box, no side bar. Its words keep their place (the old
 * border's and bar's width join the padding). Its role, live region, words, actions and their order stay. STATE FORCED
 * here (the store mocked); the browser walk is the edit-mode walk's.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const model = vi.hoisted(() => ({ state: {} }));
vi.mock('../../src/store/index.js', () => ({ useStore: selector => selector(model.state) }));
vi.mock('../../src/lib/flags.js', () => ({ flag: () => true }));
vi.mock('../../src/lib/analytics.js', () => ({ Funnel: { track: vi.fn() }, EVENTS: {} }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/dossier/CascadePreviewPanel.jsx', () => ({ default: () => null }));

import PendingChangesBar from '../../src/components/dossier/PendingChangesBar.jsx';
import { SECOND } from '../../src/components/theme.js';
import { dayOf } from '../helpers/dayColour.js';

afterEach(() => cleanup());

describe('the notice of unsaved changes is written on the paper', () => {
  test('no ground, no box, no side bar; the kit\'s hairline at its foot; its lead in the second ink', () => {
    model.state = {
      settlement: { id: 'town-b', npcs: [{ id: 'npc.ada', name: 'Ada' }] },
      activeSaveId: 'save-b',
      pendingEditsQueue: [{ id: 'i-1', kind: 'rename-npc', ownerRef: { id: 'save:save-b' }, payload: { npcId: 'npc.ada', newName: 'Bea' }, status: 'staged', reverted: false }],
      commitPendingEdits: vi.fn(), revertPendingEdits: vi.fn(), refreshPendingEdits: vi.fn(),
    };
    render(<PendingChangesBar />);
    const lead = screen.getByText('1 unsaved change');
    const bar = lead.closest('[role="status"]');
    const s = bar.style;
    expect(s.background || s.backgroundColor || '', 'no ground').toBe('');
    expect(s.borderLeft || '', 'no side bar').toBe('');
    expect(s.border || '', 'no box').toBe('');
    // MOVED (AA-12 point 8 (e), the chair's order of 08:55 UTC, for the owner's striking): this notice stands right under the
    // dark bar's torn edge, so its hairline stands at its FOOT, not its head; the words keep their place.
    expect(s.borderTop || '', 'no hairline at its head').toBe('');
    expect(s.borderBottom, 'the kit\'s hairline at its foot').toMatch(/^1px solid/);
    expect(s.paddingTop, 'the words keep their place (the old 1 px top border joins the padding)').toBe('9px');
    expect(s.paddingLeft, 'the words keep their place (the old 3 px bar stood in place of the left border, so SP.md + 3)').toBe('15px');
    const toRgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(dayOf(hex).slice(i, i + 2), 16)).join(', ')})`;
    expect(lead.style.color, 'its lead in the second ink').toBe(toRgb(SECOND));
  });
});
