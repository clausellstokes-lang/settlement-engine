/**
 * SaveQuotaMeter — the Library save-quota meter + premium funnel header (UX
 * overhaul Phase 3, plan §4.2 / §3.3).
 *
 * NOT A SIZE GATE. Free accounts generate up to metropolis; the ONLY free limit
 * is the save COUNT (3 active slots). This header therefore references the save
 * count and pitches the SIMULATION (advance time / campaigns / custom content) as
 * the premium product — never settlement size, never "more saves" alone.
 *
 *   - anon    → "Sign in free to save up to N settlements" (anon has 0 slots; N is
 *               the FREE tier's derived cap, since the line is a promise about the
 *               account this visitor does not have yet, not about their own quota).
 *   - free    → "N of 3 saves" meter + the upgrade card naming the real product.
 *   - premium → "Unlimited saves" + a quiet "living world unlocked" line; no meter.
 *               The clause is WITHHELD while the Realm's door is closed (lib/underDevelopment.js):
 *               "Unlimited saves" stays.
 *
 * Pure presentational. Receives the resolved counts/tier + an onUpgrade callback
 * (routes to the canonical premium-value surface). No
 * store reads, no rng. The cap (`max`) is passed in by the parent from the store's
 * maxSaves() — the free floor of 3 is never hardcoded here.
 */

import Button from '../primitives/Button.jsx';
import { GOLD, GOLD_BG, INK, BODY, GOLD_TXT, FS, sans, swatch } from '../theme.js';
import { getTierDisplayName } from '../../config/pricing.js';
import { t } from '../../copy/index.js';
import { FREE_SAVE_LIMIT } from '../../config/tierFacts.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
// THE DOORS (lib/underDevelopment.js, the owner's order of 2026-12-06).
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';

// The premium pitch — names the SIMULATION, not size or saves. Single source so
// the test can assert the copy references the simulation and never a size cap.
export const PREMIUM_PITCH = 'Unlock the simulation: advance time, run campaigns, create your own gods.';

/**
 * @param {{
 *   tier: 'anon'|'free'|'premium',
 *   used: number,
 *   max: number,
 *   onUpgrade?: () => void,
 *   planUnread?: boolean,   the account's record did not load: the line says so, and names no plan and no room (row 950)
 * }} props
 */
// THE COUNT IN WORDS (STRICT F 1, rows 14 and 16): what is left, said once, with a form of its own at the limit; the
// bar speaks the same line word for word. `bold` wraps the figure's words.
export function roomLine(used, max, tier, bold) {
  const left = Math.max(0, max - used);
  const plan = getTierDisplayName(tier);
  return left > 0
    ? [bold(`Room for ${left} more`), ` saved settlement${left === 1 ? '' : 's'} on ${plan}.`]
    : [bold('No room'), ` for more saved settlements on ${plan}.`];
}

export default function SaveQuotaMeter({ tier, used, max, onUpgrade, planUnread = false }) {
  const mobile = useIsMobile();
  const isPremium = tier === 'premium' || max === Infinity;
  const isAnon = tier === 'anon';
  // Pre-launch lockout (lib/launchGate.js): Upgrade is a purchase control; until purchases open it is not shown
  // (CURES LOOK B 3, unit (61)).
  const purchasesAreOpen = purchasesOpen();
  // The pitch sells the Realm (advance time) and custom content (your own gods): it is
  // WITHHELD while either door is closed. The meter, its quota words and Upgrade stay:
  // the count of saves left is Upgrade's own reason (Cartographer's saves are unlimited).
  const pitchWithheld = doorClosed(DOOR.REALM) || doorClosed(DOOR.CUSTOM_CONTENT);
  // The Cartographer's clause says the living world (the Realm) is unlocked: WITHHELD while
  // the Realm's door is closed; "Unlimited saves" stays.
  const livingWorldWithheld = doorClosed(DOOR.REALM);

  return (
    <div
      data-testid="save-quota-meter"
      data-tier={tier}
      style={{
        // Borderless tinted strip — demoted so this monetization frame doesn't
        // add to the list's box-soup or out-rank the page header above it.
        display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
        // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L7): a quiet line under the head, on the paper, no ground of its own.
        padding: '2px 0',
        fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200 }}>
        {planUnread ? (
          <span data-testid="quota-label" role="alert" style={{ color: swatch.danger, fontSize: FS['14'] }}>{t('account.planUnread')}</span>
        ) : isAnon ? (
          // The anon line used to say only "Sign in to save … keep your
          // settlements across sessions": true, but silent about the two facts
          // that decide whether a visitor bothers — that the account is FREE and
          // that it holds a bounded number of settlements. Both are named here,
          // and the number is the DERIVED free-tier cap (config/tierFacts.js,
          // pinned to TIER_GATE.free.maxSaves by the contract test), never a
          // hand-typed 3. `max` is this viewer's own cap and is 0 for anon, so it
          // cannot be the source of the promise being made about an account.
          // THE LIBRARY'S LETTERS (the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): the sentence at 14 px at every width.
          <span data-testid="quota-label" style={{ color: BODY, fontSize: FS['14'] }}>
            Save up to {FREE_SAVE_LIMIT} settlements with <strong style={{ color: INK }}>a free account</strong>.
          </span>
        ) : isPremium ? (
          <span data-testid="quota-label" style={{ color: BODY, fontSize: FS['14'] }}>
            <strong style={{ color: INK }}>Unlimited saved settlements</strong>{!livingWorldWithheld && ' · the living world is unlocked.'}
          </span>
        ) : (
          <span data-testid="quota-label" style={{ color: BODY, fontSize: FS['14'] }}>
            {roomLine(used, max, tier, (w) => <strong key="room" style={{ color: INK }}>{w}</strong>)}
          </span>
        )}
      </div>

      {/* Meter (free only) — the COUNT limit, never a size cap. role=progressbar
          + aria-value* give the fill a non-visual channel; the 'at cap' state is
          also carried in text by the count above the bar ("0 of 3 saves left",
          which the bar's aria-valuetext speaks word for word: T-40), plus a
          hatch/border cue on the fill, so it is never color-alone. */}
      {!planUnread && !isAnon && !isPremium && (
        <div
          data-testid="quota-bar"
          role="progressbar"
          aria-label="Saved settlements used"
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuetext={roomLine(used, max, tier, (w) => w).join('')}
          style={{ flex: '0 1 140px', minWidth: 100, height: 7, background: swatch['#E8D9B0'], overflow: 'hidden' }}
        >
          <div style={{
            width: `${Math.min(100, max > 0 ? (used / max) * 100 : 0)}%`, height: '100%',
            // At-cap rides a second visual channel beyond the red/gold hue swap:
            // a diagonal hatch + high-contrast inset border so a near-full gold
            // fill and the at-cap fill are distinguishable without color alone.
            background: used >= max
              ? `repeating-linear-gradient(45deg, ${swatch['#8B1A1A']}, ${swatch['#8B1A1A']} 4px, ${swatch.danger} 4px, ${swatch.danger} 8px)`
              : GOLD,
            boxShadow: used >= max ? `inset 0 0 0 1px ${INK}` : 'none',
            transition: 'width 200ms',
          }}/>
        </div>
      )}

      {/* Funnel CTA: free upgrades. The pitch names the SIMULATION. A visitor with no account is shown the line above
          alone: the Library's own "Sign in" went by the owner's word of 2026-12-16 (LINK REACH 1, unit (35)), the
          header's SIGN IN standing at the top at every width. */}
      {!planUnread && !isAnon && !isPremium ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {!pitchWithheld && <span data-testid="premium-pitch" style={{
            // Tint-only token-pill (no border): a bordered chip inside the
            // borderless meter strip re-introduced a box-on-tint and undercut the
            // strip's demotion (P5). GOLD_BG fill + bold GOLD_TXT carry it,
            // matching the card pips' tint-only pattern.
            display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: chromeFontSize(FS.xs, mobile), color: GOLD_TXT,
            fontWeight: 700, background: GOLD_BG, padding: '2px 8px',
          }}>
            {PREMIUM_PITCH}
          </span>}
          {/* NOT SHOWN BEFORE LAUNCH (CURES LOOK B 3, unit (61); the chair's order of 11:18 UTC on 2026-12-16): while purchases
              are closed the Upgrade wore the launch skin and its "Available at launch" mark; it is not drawn then. The room
              line and its bar above stay. Once purchases open it stands as before. */}
          {purchasesAreOpen && (
            <Button variant="gold" size="sm" onClick={() => onUpgrade?.()}>
              Upgrade
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
