/**
 * pricing/PricingTierCards.jsx - the pricing page's plan pieces, composed in the site grammar
 * (SITE-PAGE PRICING, seventeenth chair; sample 2). The two tier cards are GONE: each plan is a
 * column of the plan table (pricing/PricingBands.jsx ComparisonTable), and its card's lines went
 * with the card: every fact of theirs that stands is a row of that table (sheet 7, rows 746, 747).
 * The credit packs are rows of a ruled table (`PackRow`). Statically imported by the lazy PricingPage chunk.
 *
 * What each control DOES is unchanged: the launch lock (lib/launchGate.js), the pill and the launch
 * skin are the product Button's, drawn as before; numbers come from config/pricing.js and the copy.
 */

import { isConfigured } from '../../lib/supabase.js';
import { launchControlsShown, purchasesOpen } from '../../lib/launchGate.js';
import { t } from '../../copy/index.js';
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
 * One plan's tagline, under its name in the plan table's head (the chair's ruling on 3(a)): for a visitor of a
 * known kind the audience line stands in its place, exactly as the card read it.
 */
export function PlanTagline({ tierKey, audienceLine, simulationVariant }) {
  const variantTagline = simulationVariant ? t(`pricing.variant.tiers.${tierKey}.tagline`) : null;
  const tagline = audienceLine || variantTagline || t(`pricing.tiers.${tierKey}.tagline`);
  return <span className="pr-standing">{tagline}<LineMark line={tagline} /></span>;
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
