/**
 * PrivacySettings.jsx: the three switches of the Account page (lib/consent.js, model v4).
 *
 * essential: "Product analytics". Cookieless, pseudonymous usage events.
 * research:  "Forge research". The structure of settlements and their seeds, no names, prose or secrets.
 * market:    "Market research". The account's usage in totals across many people, which may be shared or licensed.
 * Each is on until it is turned off (the owner's word of 2026-12-25). An account opened before migration 267 was told
 * "off until you turn it on" of the last two: its row says so, consentSync reads it, and the switches here show it.
 * "Do Not Track" has all three off. tests/components/privacyPolicyParity.test.js holds the policy to this roster.
 *
 * The reserved fourth, `ai_prose`, left the page (row 988, 2026-12-22): it gated nothing. What an account
 * chose before stays in its stored record (lib/consent.js) and no page reads it.
 *
 * Writes through consent.js, then mirrors through the server's compliance-record
 * RPC. Consent changes deliberately do NOT emit product analytics: the durable
 * prior/new service record is the audit trail. Stamp-at-write downgrades apply going
 * forward; full erasure goes through the account-deletion path.
 *
 * The mirror (consentSync.js) carries the choice to the account's other devices and to the
 * server's clamp. Fire-and-forget by design: localStorage is written first and
 * remains the offline source of truth, so a failed mirror surfaces as a live-region notice
 * under the toggles and NOTHING reverts. A toggle that silently sprang back would be a
 * worse answer than a stale mirror.
 *
 * There is no pop-up and no first-run notice: the sign-up form says it in one sentence, and this
 * section and the Privacy policy are the disclosure.
 *
 * ⛔ THE WORDS FOLLOW THE STORED DEFAULT (P9, 2026-12-06): tests/ui/privacyDefaultWordsContract.test.jsx.
 */
import { useEffect, useRef, useState } from 'react';
import { consentShown, heldOff, setConsent, onConsentChange, dntEnabled } from '../lib/consent.js';
import { pushTelemetryConsent } from '../lib/consentSync.js';
import { authSessionIdentity, captureAuthSessionFence, isAuthSessionFenceCurrent } from '../lib/authSessionFence.js';
import { useStore } from '../store/index.js';
import { GOLD, INK, BODY, MUTED, BORDER, CARD, sans, serif_, FS, SP } from './theme.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize, PHONE_PROSE_FLOOR, PRESSED_FLOOR } from '../design/proseScale.js';

// THE NOTES STAND AT THE WORDS' FLOOR FOR BODY TEXT, 14 PX, AT THE DESK AS ON A PHONE (CURES LOOK 3; the chair's ruling of
// 04:10 UTC on 2026-12-16): size only, every word, control and behaviour unchanged.
const NOTE_SIZE = PHONE_PROSE_FLOOR;
// EACH TITLE IS ITS SWITCH'S NAME, AT THE FLOOR FOR A PRESSED WORD, 14 PX (CURES LOOK 3, unit 2d; the chair's ruling of 05:51 UTC on
// 2026-12-16), so no title stands smaller than its note: size only, weight and ink kept.
const TITLE_SIZE = PRESSED_FLOOR;

function Toggle({ on, disabled, onClick, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        flexShrink: 0, width: 42, height: 24, position: 'relative',
        border: `1px solid ${on ? GOLD : BORDER}`, background: on ? GOLD : '#e8dcc8',
        cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1, transition: 'background 120ms',
      }}
    >
      <span style={{
        position: 'absolute', top: 2, left: on ? 20 : 2, width: 18, height: 18,
        background: CARD, transition: 'left 120ms',
      }} />
    </button>
  );
}

// Rows group by vertical padding alone — the per-row borderBottom drew a false
// floor on every row (including the last), the same anti-pattern the sibling
// AccountPreferencesSection's PrefRow already removed. Matching it keeps the two
// on-page toggle lists consistent (P5).
function Row({ id, title, desc, on, disabled, note, onToggle }) {
  const mobile = useIsMobile();
  return (
    <div style={{ display: 'flex', gap: SP.md, alignItems: 'flex-start', padding: `${SP.md}px 0` }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: TITLE_SIZE, fontWeight: 700, color: INK }}>{title}</div>
        <div style={{ fontSize: NOTE_SIZE, color: BODY, marginTop: 2, lineHeight: 1.45 }}>{desc}</div>
        {note && <div style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, marginTop: 2, fontStyle: 'italic' }}>{note}</div>}
      </div>
      <Toggle on={on} disabled={disabled} onClick={() => onToggle(id, !on)} label={title} />
    </div>
  );
}

/**
 * @param {object} props
 * @param {boolean} [props.bare] When true (embedded inside an Account Section),
 *   render as a borderless sub-group: no concentric card chrome, and the title
 *   demoted to the same inline keyword-row the sibling sub-groups use, so the
 *   parent Section's border is the only boundary and spacing carries the
 *   grouping (P5 anti-box-soup). Defaults to false for standalone callers
 *   (onboarding/consent) that still want the self-contained card.
 */
export default function PrivacySettings({ bare = false }) {
  const auth = useStore(state => state.auth);
  const ownerId = auth?.user?.id || null;
  const sessionIdentity = authSessionIdentity(auth);
  const [consent, setLocal] = useState(consentShown);
  const [syncError, setSyncError] = useState(false);
  const syncQueue = useRef(Promise.resolve());
  const syncRevision = useRef(0);
  const pendingSyncs = useRef(0);
  const previousOwner = useRef(ownerId);
  // The switches moved here, sent word for word; the others are held to what the account has off (consentSync.js).
  // Each goes once a push has taken it: from then on what another device turned off counts here too.
  const moved = useRef(new Map());
  const dnt = dntEnabled();

  // The account's own "off" arrives after the sign-in, and may arrive after this page has opened.
  useEffect(() => {
    const read = () => setLocal(consentShown());
    read();
    return onConsentChange(read);
  }, [ownerId]);

  useEffect(() => {
    if (previousOwner.current !== ownerId) moved.current = new Map();
    // Invalidate UI callbacks for an account that has just signed out or been
    // replaced. Already-issued RPCs remain scoped by their captured JWT.
    syncRevision.current += 1;
    if (pendingSyncs.current > 0 && previousOwner.current === ownerId && ownerId) {
      setSyncError(true);
    } else if (previousOwner.current !== ownerId) {
      setSyncError(false);
    }
    previousOwner.current = ownerId;
  }, [ownerId, sessionIdentity]);

  const update = (key, value) => {
    const sessionFence = captureAuthSessionFence(useStore.getState().auth);
    const mine = moved.current;
    const next = setConsent({ [key]: value });
    setLocal(next);
    // Mirror to the account in click order. The choice is already stored locally
    // and in force, but an older opt-in must not arrive after a newer opt-out.
    const revision = ++syncRevision.current;
    mine.set(key, revision);
    setSyncError(false);
    const write = syncQueue.current.catch(() => {}).then(() => {
      if (!isAuthSessionFenceCurrent(sessionFence, useStore.getState().auth)) {
        return { ok: true, skipped: true, staleSession: true };
      }
      return pushTelemetryConsent(next, sessionFence.ownerId, mine);
    });
    pendingSyncs.current += 1;
    syncQueue.current = write;
    write
      .then((result) => {
        if (result?.ok && !result.skipped) for (const [tier, at] of mine) if (at <= revision) mine.delete(tier);
        if (isAuthSessionFenceCurrent(sessionFence, useStore.getState().auth)
          && syncRevision.current === revision) setSyncError(!result?.ok);
      })
      .catch(() => {
        if (isAuthSessionFenceCurrent(sessionFence, useStore.getState().auth)
          && syncRevision.current === revision) setSyncError(true);
      })
      .finally(() => { pendingSyncs.current = Math.max(0, pendingSyncs.current - 1); });
  };

  // Where the browser sends "Do Not Track" the switches are off, so the last sentence is left out (NEW WORDS 13, row 985).
  // Nor does it stand beside a switch that the row of an account opened before migration 267 has off: that one is not on.
  const held = heldOff();
  const onUntil = (tier) => (dnt || held.includes(tier) ? '' : ' It is on until you turn it off.');

  const sectionStyle = bare
    ? { marginTop: 0 }
    : {
        border: `1px solid ${BORDER}`, background: CARD,
        padding: `${SP.md}px ${SP.lg}px`, marginTop: SP.lg,
      };

  return (
    <section aria-label="Privacy and analytics" style={sectionStyle}>
      {bare ? (
        // Inline keyword-row title — sits level with the sibling sub-group
        // headers ("Delete content" and the like) in
        // AccountDataPrivacySection so the embedded instance reads as one more
        // sub-group, not a second concentric card (P5 anti-box-soup).
        <div style={{ fontSize: TITLE_SIZE, fontWeight: 700, color: INK }}>
          Privacy and analytics
        </div>
      ) : (
        <h3 style={{ fontFamily: serif_, fontSize: FS.lg, fontWeight: 600, color: INK, margin: 0 }}>
          Privacy &amp; data
        </h3>
      )}
      <p style={{ fontSize: NOTE_SIZE, color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
        Whatever you choose here, usage and research data hold none of your campaign text or notes. You can change these settings at any time.
      </p>
      <p style={{ fontSize: NOTE_SIZE, color: BODY, margin: `0 0 ${SP.sm}px`, lineHeight: 1.5 }}>
        The <a href="/privacy#privacy-consent" style={{ color: 'inherit', textDecoration: 'underline' }}>Privacy policy</a> lists what each switch records, and what is recorded with all three off.
      </p>

      {dnt && (
        <p style={{ fontSize: NOTE_SIZE, color: MUTED, margin: `0 0 ${SP.sm}px`, fontStyle: 'italic' }}>
          Your browser sends “Do Not Track”, so these switches are off and no usage or research data is sent.
        </p>
      )}

      <Row
        id="essential" title="Product analytics"
        desc={`Which features and settings are used, which kinds of settlement are made, and where people get stuck, under a pseudonym and without cookies.${onUntil('essential')}`}
        on={consent.essential} disabled={dnt}
        onToggle={update}
      />
      <Row
        id="research" title="Forge research"
        desc={`SettlementForge studies the structure of settlements (sizes, counts, conditions) and their seeds, under a pseudonym, to make the forge better. It does not copy the names or text you write.${onUntil('research')}`}
        on={consent.research} disabled={dnt}
        onToggle={update}
      />
      <Row
        id="market" title="Market research"
        desc={`Include your usage in market research: which kinds of settlement you make, and which settings you choose. It may be shared with the worldbuilding market or licensed to it, only as totals across many people.${onUntil('market')}`}
        on={consent.market} disabled={dnt}
        onToggle={update}
      />

      {syncError && (
        <p role="status" style={{ fontSize: NOTE_SIZE, color: BODY, margin: `${SP.xs}px 0 0`, lineHeight: 1.45, fontFamily: sans }}>
          Saved on this device only: your account was not reached. It saves to your account the next
          time you change it.
        </p>
      )}
    </section>
  );
}
