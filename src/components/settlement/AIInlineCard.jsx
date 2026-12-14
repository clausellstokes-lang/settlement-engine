/**
 * AIInlineCard — Contextual AI affordance, mounted right below the
 * dossier title.
 *
 * The audit's framing: AI should not be the first thing the product
 * asks users to trust. The deterministic core renders first, then a
 * gentle inline card offers polish. This replaces "AI = top-level
 * button" with "AI = appears once you have a draft worth polishing".
 *
 * Hidden when:
 *   - the settlement is already narrated (job done)
 *   - the user dismisses it (one click; persists for the session)
 *   - there's no settlement to polish
 *
 * The CTA wires to the existing AI invocation flow — this is purely
 * about presentation, not a new code path.
 */

import { useState } from 'react';
import { FS, swatch } from '../theme.js';
import { Sparkles, X } from 'lucide-react';
import { useStore } from '../../store/index.js';
import Card from '../primitives/Card.jsx';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import { t } from '../../copy/index.js';

/**
 * @param {Object} props
 * @param {Object} props.settlement
 * @param {() => void} props.onPolish        invoked on CTA click — wired by the parent
 *   to the appropriate AI handler (typically `requestNarrative(saveId)` from
 *   the AI slice). The card stays handler-agnostic so callers can route to
 *   different flows (raw narrative, progression, daily life) without
 *   changing this component.
 * @param {string=} [props.creditCost]   the price, as a string, where the caller holds it.
 *   A SENTENCE THAT STATES A PRICE IS TRUE OR IS NOT PRINTED (site defects J, 2026-12-14):
 *   the card printed "Costs 1 credit" by its own default while its caller handed no price,
 *   so where it is handed none it states none.
 */
export default function AIInlineCard({ settlement, onPolish, creditCost }) {
  const aiSettlement = useStore(s => s.aiSettlement);
  const [dismissed, setDismissed] = useState(false);
  const narrated = !!aiSettlement;
  if (!settlement) return null;
  if (narrated) return null;
  if (dismissed) return null;

  return (
    <Card
      variant="suggestion"
      kicker={t('ai.inlineHook')}
      actions={
        <IconButton
          Icon={X}
          label="Dismiss this suggestion for the session"
          tone="ghost" size="sm"
          onClick={() => setDismissed(true)}
        />
      }
    >
      {/* THE CARD KEEPS ITS LABEL, ITS ACTION AND THE PRICE IT IS HANDED (PLAIN LAST 1, 2026-12-14, row 2 (c)): the
          lines on how a narration arrives (a forecast and the machinery's work) and the reassurance after them are
          gone; handed no price, no paragraph is drawn. */}
      {creditCost && (
        <p style={{
          margin: '0 0 8px',
          fontSize: FS.sm, lineHeight: 1.5,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: swatch.inkMag,
        }}>
          {`Costs ${creditCost} credit${creditCost === '1' ? '' : 's'}.`}
        </p>
      )}
      <Button
        type="button"
        variant="primary"
        size="md"
        icon={<Sparkles size={12} aria-hidden="true" />}
        onClick={onPolish}
      >
        {t('ai.polishCta')}
      </Button>
    </Card>
  );
}
