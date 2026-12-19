/**
 * pricing/PricingTierCards.jsx - the pricing page's plan pieces, composed in the site grammar
 * (SITE-PAGE PRICING, seventeenth chair; sample 2). The two tier cards are GONE: each plan is a
 * column of the plan table (pricing/PricingBands.jsx ComparisonTable), and its card's lines went
 * with the card EXCEPT the lines no row or line of the page states (the chair's Q1 answer (a)):
 * those stay, in the plan's own column (`PlanLines`), until the chair rules them. The credit packs
 * are rows of a ruled table (`PackRow`). Statically imported by the lazy PricingPage chunk.
 *
 * What each control DOES is unchanged: the launch lock (lib/launchGate.js), the pill and the launch
 * skin are the product Button's, drawn as before; numbers come from config/pricing.js and the copy.
 */

import { isConfigured } from '../../lib/supabase.js';
import { launchControlsShown, purchasesOpen } from '../../lib/launchGate.js';
import { t, tx } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill, { AVAILABLE_AT_LAUNCH } from '../primitives/AvailableAtLaunchPill.jsx';
// THE DOORS (lib/underDevelopment.js, the owner's order of 2026-12-06): a selling line that
// names a closed thing wears the two words beside it while its door is closed.
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { closedDoorsOf } from './closedLines.js';

/** The mark beside a selling line that names a closed thing (pricing/closedLines.js). */
function LineMark({ line }) {
  const doors = closedDoorsOf(line);
  return doors ? <UnderDevelopmentMark doors={doors} /> : null;
}

/**
 * The card lines (by their index in the copy's feature list) whose fact another row or line of the
 * page now states, so they went with the cards. Every other line stays in its plan's column.
 * STATE (site-pages/pricing) table 3(a) names, for each, the row or line that states it.
 */
export const STATED_ELSEWHERE = Object.freeze({
  base: Object.freeze({ wanderer: [0, 1, 3, 4], cartographer: [0, 3, 5, 6, 7] }),
  variant: Object.freeze({ wanderer: [0, 1, 3, 4], cartographer: [0, 5, 7, 8, 9] }),
});

/** A plan's card lines that nothing else on the page states (variant-aware, as the cards read them). */
export function unstatedLines(tierKey, simulationVariant) {
  const variantFeatures = simulationVariant ? tx(`pricing.variant.tiers.${tierKey}.features`) : null;
  const useVariant = Array.isArray(variantFeatures) && variantFeatures.length > 0;
  const features = useVariant ? variantFeatures : (tx(`pricing.tiers.${tierKey}.features`) || []);
  const stated = STATED_ELSEWHERE[useVariant ? 'variant' : 'base'][tierKey] || [];
  return features.filter((_, i) => !stated.includes(i));
}

/**
 * One plan's tagline, under its name in the plan table's head (the chair's ruling on 3(a)): for a visitor of a
 * known kind the audience line stands in its place, exactly as the card read it.
 */
export function PlanTagline({ tierKey, audienceLine, simulationVariant }) {
  const variantTagline = simulationVariant ? t(`pricing.variant.tiers.${tierKey}.tagline`) : null;
  const tagline = audienceLine || variantTagline || t(`pricing.tiers.${tierKey}.tagline`);
  return <span className="pr-standing">{tagline}<LineMark line={tagline} /></span>;
}

/** A line that quotes money, as the plan table's cells judge it (pricing/PricingBands.jsx). */
const LINE_QUOTES_MONEY = /[$£€]/;

/**
 * One plan's card lines that nothing else on the page states, in its column (the chair's ruling on 3(a)).
 * N-110 point 5 (c), carried from the join's tier cards at the merge (SITE-PAGE PRICING 9): a line that
 * quotes a price wears the launch mark while purchases are closed.
 */
export function PlanLines({ tierKey, simulationVariant }) {
  const lines = unstatedLines(tierKey, simulationVariant);
  if (lines.length === 0) return null;
  const purchasesAreOpen = purchasesOpen();
  return (
    <ul className="pr-also">
      {lines.map((line) => (
        <li key={line}>
          {line}<LineMark line={line} />
          {!purchasesAreOpen && LINE_QUOTES_MONEY.test(line) && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
        </li>
      ))}
    </ul>
  );
}

/** One credit pack as a row of the packs' ruled table: the pack, its per-credit price, its buy button. */
export function PackRow({ pack, onBuy, loading }) {
  const purchasesAreOpen = purchasesOpen();
  const packLabel = t('pricing.creditPacks.pack', { credits: pack.credits });
  // The button names its act beside the price (the strict pass, unit B, row 113).
  const packName = `Buy ${packLabel} for ${pack.price}`;
  return (
    <tr>
      <th scope="row">{packLabel}</th>
      <td className="sg-num">{t('pricing.creditPacks.perEach', { price: pack.perCredit })}</td>
      {/* THE OWNER (2026-12-18): while the launch controls are hidden (lib/launchGate.js :: launchControlsShown) the buy cell,
          whose one control is launch-locked, is not drawn; its column head goes with it (the chair's ruling, row 12). */}
      {launchControlsShown() && (
        <td className="pr-buy">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            onClick={onBuy}
            disabled={!purchasesAreOpen || loading || !isConfigured}
            // The button's words are the price; name the affordance "<N credits>, <price>", and while
            // purchases are closed add the launch pill's words, which the label would otherwise hide.
            aria-label={purchasesAreOpen ? packName : `${packName}, ${AVAILABLE_AT_LAUNCH}`}
            style={{ minHeight: 44, ...(purchasesAreOpen ? null : { flexWrap: 'wrap' }) }}
          >
            {`Buy for ${pack.price}`}
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </td>
      )}
    </tr>
  );
}
