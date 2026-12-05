/** @vitest-environment jsdom */
/**
 * forcedHouseHelp.test.jsx — FORCED-A (3) (the chair's ruling of 2026-12-05 on the owner's question): the create flow's
 * institution picker (components/InstitutionalGrid.jsx, inside generate/LayeredConfigurationPanel.jsx) says once, beside
 * the control that forces a house, what a force does and does not promise.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import InstitutionalGrid, { FORCED_HOUSE_HELP } from '../../src/components/InstitutionalGrid.jsx';
import { useStore } from '../../src/store/index.js';

afterEach(() => cleanup());

describe('FORCED-A (3): the picker says what a forced house does', () => {
  it('the help line prints once, above the categories, word for word', () => {
    useStore.setState({ config: { ...useStore.getState().config, settType: 'town' }, institutionToggles: {}, categoryToggles: {} });
    const { getAllByTestId, container } = render(<InstitutionalGrid />);
    const help = getAllByTestId('institutions-force-help');
    expect(help.length).toBe(1);
    expect(help[0].textContent).toBe(FORCED_HOUSE_HELP);
    expect(FORCED_HOUSE_HELP).toBe("A house you require is placed as asked, unless the world's rules refuse it (the Institutions tab then says so). A required house stands even if you also exclude it. The town's other text may not mention it, a house forced below its usual size keeps its own description, and two houses that normally exclude each other both stay.");
    expect(container.textContent.includes('Search institutions') || container.querySelector('input') !== null, 'anti-vacuity: the picker itself rendered').toBe(true);
  }, 120000);
});
