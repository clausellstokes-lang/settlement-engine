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
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { useStore } from '../../store/index.js';
import { flag } from '../../lib/flags.js';
import { useReturnVisit } from '../../hooks/useReturnVisit.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import { t } from '../../copy/index.js';
import { isGuidanceDismissed, markGuidanceDismissed } from '../../lib/guidance.js';
import { INK, BODY, BORDER, sans, serif_, FS, SP, R, GOLD_DEEP } from '../theme.js';
import Button from '../primitives/Button.jsx';

// content-immersion-r2-3: the registered home_welcome_back whisper — the return-
// visit card now honors (and offers) the unified sf:guidance dismissal.
const WHISPER_ID = 'home_welcome_back';

export default function WelcomeBackCard({ onOpen, onForge }) {
  // ABOVE the five early returns below — a hook after one of them is a hook-order bug
  // the first dismissal would trip.
  const mobile = useIsMobile();
  const tier = useStore(s => s.auth.tier);
  const displayName = useStore(s => s.auth.displayName);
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

  const handleForge = () => {
    if (typeof onForge === 'function') onForge();
  };

  const name = displayName || 'there';
  const days = Math.max(1, daysSinceLastVisit);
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
          aria-label="Dismiss the welcome-back card"
          onClick={() => { markGuidanceDismissed(WHISPER_ID); setDismissed(true); }}
          style={{ position: 'absolute', top: SP.sm, right: SP.sm }}
        />
        <div style={{
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, letterSpacing: '0.12em',
          textTransform: 'uppercase', color: GOLD_DEEP,
        }}>
          {t('hero.welcomeBack.eyebrow') || 'Welcome back'}
        </div>
        <h2 style={{
          margin: '6px 0 0', fontFamily: serif_, fontWeight: 600,
          fontSize: FS.xxl, color: INK,
        }}>
          {t('hero.welcomeBack.titleTpl', { days: String(days), name }) ||
            `It's been ${days} days, ${name}.`}
        </h2>
        <p style={{
          margin: `${SP.sm}px 0 0`, fontSize: FS.sm, color: BODY,
          lineHeight: 1.55, fontFamily: serif_, fontStyle: 'italic',
        }}>
          {t('hero.welcomeBack.bodyTpl', { settlementName }) ||
            `How did your session in ${settlementName} go?`}
        </p>
        <div style={{ display: 'flex', gap: SP.sm, marginTop: SP.md, flexWrap: 'wrap' }}>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleOpen}
          >
            {t('hero.welcomeBack.openCta', { settlementName }) || `Open ${settlementName}`}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={handleForge}
          >
            {t('hero.welcomeBack.followUp') || 'Forge a follow-up'}
          </Button>
        </div>
      </div>
    </div>
  );
}
