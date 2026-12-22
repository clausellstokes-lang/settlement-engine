/**
 * ResetConstraintsButton — the one control that clears every hard constraint.
 *
 * Each Deep-constraints grid (Institutions / Services / Trade) carries its own
 * "Reset", and each clears only its own bag. Nothing cleared all of them at once,
 * so a GM who had forced choices spread across three collapsed disclosures had to
 * open each one to get back to a clean roll. `resetAllToggles` has done exactly
 * that in the store since the toggle slice was written; this is its surface.
 *
 * It is its own component, not an inline block in LayeredConfigurationPanel, so
 * the four-bag subscription re-renders one button instead of the whole Create
 * console on every card click inside the grids. It is a leaf: it pulls in nothing
 * the panel does not already hold, so it re-parents no chunk.
 */

import { useStore } from '../../store/index.js';
import { resolveDisplayTier } from '../../store/selectors.js';
import Button from '../primitives/Button.jsx';
import { goodsCounts } from './goodsStanding.js';
import { standingCounts } from './institutionStanding.js';
import { countConstraints } from './WizardCloseout.jsx';
import { crInkChip } from './crChip.js';

export default function ResetConstraintsButton() {
  const resetAllToggles = useStore(s => s.resetAllToggles);
  // Scalar selectors: each is a primitive, so this subscription re-renders only when one of them changes. The count
  // says what stands, as "Your choices" does (row 315): a row pressed round to allowed is neither forced nor excluded.
  const setCount = useStore(s => {
    const counts = [standingCounts(s.institutionToggles, resolveDisplayTier(s.config || {})),
      goodsCounts(s.goodsToggles, resolveDisplayTier(s.config || {})), countConstraints(s.servicesToggles, 'force')];
    return counts.reduce((n, c) => n + c.forced + c.excluded, 0)
      + Object.values(s.categoryToggles || {}).filter(on => on === false).length;
  });
  // Whether there is a choice to clear, one pressed round to allowed included.
  const anyKept = useStore(s => [s.institutionToggles, s.categoryToggles, s.goodsToggles, s.servicesToggles]
    .some(bag => Object.keys(bag || {}).length > 0));

  return (
    // On the sheet (SITE-PAGE CREATE H, 2026-12-09; its one caller is the constraints' section of Create's Advanced at
    // a desk): the count in the help line's voice, Clear all as the page's square chip (crChip.js), no size under 14 px.
    <span className="cr-clear">
      <span className="sg-help-line">
        {setCount === 0 ? 'Nothing forced or excluded' : `${setCount} forced or excluded`}
      </span>
      {/* No native title= tooltip (shrink-only census, guidanceRegistry
          walker): the count line beside the button already says what is set,
          and the grid headers name the three bags it clears. */}
      <Button
        disabled={!anyKept}
        onClick={() => resetAllToggles?.()}
        {...crInkChip(false)}
      >
        Clear all
      </Button>
    </span>
  );
}
