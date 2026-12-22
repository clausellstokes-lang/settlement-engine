/** @vitest-environment jsdom */
/**
 * forcedHouseHelp.test.jsx — FORCED-A (3) (the chair's ruling of 2026-12-05 on the owner's question): what a force does
 * and does not promise is said once. Since the nineteenth chair's row D13 (N-96 point 6, ruling (n)) it is said in the
 * Guide's institutions section, not beside the picker (components/InstitutionalGrid.jsx, inside
 * generate/LayeredConfigurationPanel.jsx): instruction has two homes, the Guide and the pills (N-90 point 1 (b)).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import InstitutionalGrid from '../../src/components/InstitutionalGrid.jsx';
import { useStore } from '../../src/store/index.js';

afterEach(() => cleanup());

// STRICT I 1 (2026-12-16): the line moved with the strict pass (its table, row 42), one point a sentence.
// FIXES 2, census row iv-32 (the twenty-third chair, Z-24 point 7): the apostrophe in its curly form, the site's one form.
// RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): the line as the long page says it, and beside it what overrules a force.
const GUIDE_OVERRULED = 'Two things overrule you. A shipyard needs the sea, and no magical institution is placed while ';
const GUIDE_LINE = 'A forced institution is placed whatever the size, even beside one it usually rules out. In a settlement too small for it, the rest of the dossier may not mention it.';

describe('FORCED-A (3): what a forced institution does is said once, in the Guide', () => {
  it('the picker prints no help line of its own', () => {
    useStore.setState({ config: { ...useStore.getState().config, settType: 'town' }, institutionToggles: {}, categoryToggles: {} });
    const { queryAllByTestId, container } = render(<InstitutionalGrid />);
    expect(queryAllByTestId('institutions-force-help').length).toBe(0);
    expect(container.textContent.includes('placed unless the world')).toBe(false);
    expect(container.textContent.includes('Force all'), 'anti-vacuity: the picker itself rendered').toBe(true);
  }, 120000);

  it("the Guide's institutions section says it, word for word, once", () => {
    const guide = readFileSync(resolve(process.cwd(), 'src/components/HowToUse.jsx'), 'utf8');
    expect(guide.split(GUIDE_LINE).length - 1).toBe(1);
    expect(guide.split(GUIDE_OVERRULED).length - 1).toBe(1);
  });
});
