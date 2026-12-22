/** @vitest-environment jsdom */
/**
 * newlyFoundedAge.test.jsx: row 356 of the second pass. A settlement forged as "Newly founded" (age 0) says so by the
 * choice's own name wherever its age is printed, on the History tab, on the Overview and in the print; never "0 years old" and never a dash.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { HistoryFounding } from '../../src/pdf/sections/HistoryFounding.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

function collectText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) collectText(n, out); return out; }
  if (typeof node.type === 'function') return collectText(node.type(node.props), out);
  return collectText(node.props?.children, out);
}
const town = (mode) => generateSettlementPipeline({ settType: 'village', settlementAgeMode: mode }, null, { seed: 'newly-founded', customContent: {} });
const printed = (settlement) => collectText(HistoryFounding({ settlement, vm: buildViewModel({ settlement }) })).join('|');

describe('a settlement forged as newly founded says so', () => {
  it('on the History tab', () => {
    const settlement = town('new');
    expect(settlement.history.age).toBe(0);
    const { container } = render(<HistoryTab settlement={settlement} />);
    expect(container.textContent).toContain('Newly founded');
    expect(container.textContent).not.toContain('0 years old');
  });

  it('on the Overview, whose head left the age out', () => {
    const { container } = render(<OverviewTab settlement={town('new')} />);
    expect(container.querySelector('.lk-page').textContent).toContain('Newly founded');
    expect(container.textContent).not.toContain('0 years old');
  });

  it('in the print, under the chapter band and in the age box', () => {
    const words = printed(town('new')).split('|');
    expect(words.filter((w) => w === 'Newly founded').length).toBe(2);
    expect(words).toContain('Settlement age');
    expect(words).not.toContain('–');
  });

  it('an older settlement keeps its figure', () => {
    const settlement = town('auto');
    const { container } = render(<HistoryTab settlement={settlement} />);
    expect(container.textContent).toContain(`${settlement.history.age} years old`);
  });
});
