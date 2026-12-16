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
import { BORDER, sans, SP, R } from '../theme.js';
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
      background: `linear-gradient(180deg, #FBF5E6 0%, #F4EAD0 100%)`,
      border: `1px solid ${BORDER}`,
      borderRadius: R.lg, overflow: 'hidden', // no lift: Home draws no shadow (CURES REDS 2, unit 5; the kill list's count of shadows)
      fontFamily: sans,
    }}>
      <div style={{ padding: SP.lg, position: 'relative' }}>
        <Button
          variant="ghost" size="sm"
          onClick={() => { markGuidanceDismissed(WHISPER_ID); setDismissed(true); }}
          style={{ position: 'absolute', top: SP.sm, right: SP.sm }}
        >
          Close
        </Button>
        <div style={{ display: 'flex', gap: SP.sm, marginTop: SP.md, flexWrap: 'wrap' }}>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleOpen}
          >
            {t('hero.welcomeBack.openCta', { settlementName }) || `Open ${settlementName}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
