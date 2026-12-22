/** @vitest-environment jsdom */
/**
 * STYLE-2 SW-12 (ledger D·85, 2026-11-09): the docket's footnote says when an entry can
 * still be cancelled in the realm's words — "the next advance", never "the tick".
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector({ cancelQueuedEvent: () => {}, savedSettlements: [], canUseCustomContent: () => false }),
}));
vi.mock('../../src/components/map/RealmForecast.jsx', () => ({ default: () => null }));

import RealmDocket from '../../src/components/map/RealmDocket.jsx';

afterEach(cleanup);

describe('RealmDocket — a queued decree by its own name', () => {
  test('the entry prints the name the decree carries where it is made, never the stored key', () => {
    const { container } = render(<RealmDocket campaign={{ id: 'c1', settlementIds: [], worldState: { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 3, pendingEvents: [{ queueId: 'q1', saveId: 's1', event: { type: 'IMPAIR_INSTITUTION' } }] } }} />);
    expect(container.textContent).toContain('Hamper institution');
    expect(container.textContent).not.toContain('impair institution'); // anchored: the named entry was read above
  });
});

describe('RealmDocket — the footnote in the reader\'s words', () => {
  test('an entry can be cancelled until the next advance carries it out', () => {
    const { container } = render(<RealmDocket campaign={{ id: 'c1', settlementIds: [], worldState: { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 3 } }} />);
    expect(container.textContent).toMatch(/Until the next advance you can change a decree on its settlement’s page, or cancel it here\. Decrees for the\s+whole realm wait under Decisions\./);
    // anchored: the same live container matched the new footnote on the line above
    expect(container.textContent).not.toMatch(/the tick consumes it|queue separately as pending proposals/);
  });
});
