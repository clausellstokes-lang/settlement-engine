/**
 * WelcomeBackCard.jsx — P115 / X-9 return-visit personalization.
 *
 * Surfaces above the (signed-in) HomeHero when the user returns 24h+
 * after their last visit. Reads the most-recent saved settlement from
 * the store and offers a two-click resume.
 *
 * Self-gates on:
 *   - flag('welcomeBack')           (default off; flip per phase plan)
 *   - useReturnVisit().isReturn     (24h+ since last visit)
 *   - auth.tier !== 'anon'          (anons have no saved settlement context)
 *   - lastSettlement present        (no point greeting an empty library)
 *
 * Renders nothing otherwise.
 */

import { useState } from 'react';
import { useStore } from '../../store/index.js';
import { flag } from '../../lib/flags.js';
import { useReturnVisit } from '../../hooks/useReturnVisit.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import { t } from '../../copy/index.js';
import { isGuidanceDismissed, markGuidanceDismissed } from '../../lib/guidance.js';
import { sans, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';

// content-immersion-r2-3: the registered home_welcome_back whisper — the return-
// visit card now honors (and offers) the unified sf:guidance dismissal.
const WHISPER_ID = 'home_welcome_back';

export default function WelcomeBackCard({ onOpen }) {
  const tier = useStore(s => s.auth.tier);
  const { isReturn, daysSinceLastVisit, lastSettlement } = useReturnVisit();
  const [dismissed, setDismissed] = useState(() => isGuidanceDismissed(WHISPER_ID));

  if (!flag('welcomeBack')) return null;
  if (tier === 'anon') return null;
  if (!isReturn) return null;
  if (!lastSettlement) return null;
  if (dismissed) return null;

  const handleOpen = () => {
    Funnel.track(EVENTS.WELCOME_BACK_OPEN_CLICKED, {
      settlementId: lastSettlement.id,
      daysSince: daysSinceLastVisit,
    });
    if (typeof onOpen === 'function') onOpen(lastSettlement);
  };

  const settlementName = lastSettlement.name || 'your last settlement';

  return (
    <div style={{
      maxWidth: 520, margin: `${SP.lg}px auto`,
      fontFamily: sans,
    }}>
      {/* The two controls stand on the paper in one line, Open first and Close at its far end (NEW WORDS 2, row 10):
          Close hung in the corner of the box that went, and on a phone it lay under Open. */}
      <div style={{ padding: SP.lg, display: 'flex', gap: SP.sm, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={handleOpen}
        >
          {t('hero.welcomeBack.openCta', { settlementName }) || `Visit ${settlementName}`}
        </Button>
        <Button
          variant="ghost" size="sm"
          onClick={() => { markGuidanceDismissed(WHISPER_ID); setDismissed(true); }}
        >
          Close
        </Button>
      </div>
    </div>
  );
}
