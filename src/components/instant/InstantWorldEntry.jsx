/**
 * InstantWorldEntry.jsx — the premium-gated "Instant World" entry, shown beside
 * the Basic/Advanced mode picker on the Create landing (W-R2 INSTANT WORLD).
 *
 * ONE CLICK + BASIC CONFIG → a coherent staged realm. This component is the
 * INTERFACE GATE (the only gate): a non-premium reach fires the pricing moment
 * and opens the purchase modal; a premium reach expands the config card and
 * calls the tier-blind store action. Tier never reaches the composer.
 *
 * THE ONE QUESTION (MG-1, docs/DESIGN_REALM_MAGIC_TOGGLE §4). Three knobs are
 * chips in the card; the fourth — does magic exist in these lands? — is a modal
 * interposed between the Generate CTA and the store action. It is asked rather
 * than defaulted because it is the only knob that cannot be nudged after the
 * fact: every member is minted under it. Dismissing the question cancels the
 * generation; the last answer is remembered per device and echoed in the card.
 *
 * Lazy-loaded by WizardEmptyState (never in first paint); the heavy composer +
 * generator load only when the user actually presses Generate (the store
 * action's dynamic import).
 */
import { useState } from 'react';
import { useStore } from '../../store/index.js';
import { t } from '../../copy/index.js';
import { triggerPricingMoment } from '../../lib/pricingMoments.js';
import { navigate } from '../../hooks/useRoute.js';
import { REALM_SIZES, TONES, MAP_KINDS, MAGIC_CHOICES, DEFAULT_REALM_SIZE, DEFAULT_TONE, DEFAULT_MAP_KIND, DEFAULT_MAGIC, isMagicChoice } from '../../domain/instantWorld/worldPlan.js';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { INSTANT_WORLD_ABSENT, engineServiceBuild } from '../../lib/engineAbsentPaths.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import Segmented from '../primitives/Segmented.jsx';
import { ChoiceDialog } from '../primitives/Dialog.jsx';
import { INK, BODY, MUTED, BORDER, BORDER2, CARD, CARD_HDR, GOLD, GOLD_TXT, sans, serif_, FS, SP, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const REALM_OPTIONS = Object.values(REALM_SIZES).map(s => ({ id: s.id, label: s.label }));
const TONE_OPTIONS = TONES.map(t => ({ id: t.id, label: t.label }));
// The modal's choice rows (MG-1). Authored from the knob vocabulary so the
// question and the plan can never disagree about what the answers are.
const MAGIC_OPTIONS = MAGIC_CHOICES.map(m => ({ id: m.id, label: m.label, description: m.blurb }));

export default function InstantWorldEntry({ isMobile, onNavigate }) {
  const mobile = useIsMobile();
  const tier = useStore(s => s.auth?.tier);
  const isElevated = useStore(s => (typeof s.isElevated === 'function' ? s.isElevated() : false));
  const instantWorld = useStore(s => s.instantWorld);
  const busy = useStore(s => s.instantWorldBusy);
  const setActivePricingMoment = useStore(s => s.setActivePricingMoment);
  // The remembered answer to the magic question (device-scoped, MG-1). Clamped
  // HERE rather than in the slice: the vocabulary lives in the lazy composer
  // lane, so the store holds an opaque string and this reader owns the clamp.
  const rememberedMagic = useStore(s => (isMagicChoice(s.displayPrefs?.realmMagicChoice)
    ? s.displayPrefs.realmMagicChoice
    : DEFAULT_MAGIC));
  const setRealmMagicChoice = useStore(s => s.setRealmMagicChoice);
  // VAR-3 — the per-knob pins (device-scoped; all-unpinned for a bag from
  // before the key existed, via the displayPrefs merge).
  const knobPins = useStore(s => s.displayPrefs?.instantKnobPins) || {};
  const setInstantKnobPin = useStore(s => s.setInstantKnobPin);

  const canGenerate = tier === 'premium' || isElevated;
  // Purchases stay closed until launch (lib/launchGate.js). Only the non-premium
  // "See Premium" reach is a purchase control: it is disabled and wears the
  // Available at launch pill. The premium open/hide toggle is untouched.
  const purchasesAreOpen = purchasesOpen();
  const premiumReachClosed = !canGenerate && !purchasesAreOpen;
  // The composer is synchronous and runs the whole pipeline once per member, so a build that
  // carries no engine cannot build a realm (ENGINE-5 unit 2, path b): a non-staff viewer meets
  // the launch teaser on the Generate control, staff the path's plain sentence.
  const engineAbsent = engineServiceBuild();
  const generateGated = engineAbsent && !isElevated;

  const [open, setOpen] = useState(false);
  const [realmSize, setRealmSize] = useState(DEFAULT_REALM_SIZE);
  const [tone, setTone] = useState(DEFAULT_TONE);
  const [mapKind, setMapKind] = useState(DEFAULT_MAP_KIND);
  const [error, setError] = useState(null);
  // The pre-generation question (MG-1). Interposed between the Generate CTA and
  // the store action: the realm's magic stance is the one knob that cannot be
  // nudged after the fact, so it is ASKED rather than defaulted, every time.
  const [askMagic, setAskMagic] = useState(false);

  const handleLockedReach = () => {
    // G1 (POP-UPS 10): a buy press, class (1): the moment where it shows, else the pricing page (inside its cooldown, or with no storage).
    if (!triggerPricingMoment('map_realm_teaser', setActivePricingMoment, { tier })) navigate('pricing');
  };

  const handleEntry = () => {
    if (!canGenerate) { handleLockedReach(); return; }
    setOpen(o => !o);
  };

  // The CTA no longer generates: it asks. Nothing is composed until the DM has
  // answered the magic question for THIS realm (Esc / dismiss cancels outright —
  // never a silent default, MG-1).
  const handleGenerate = () => {
    if (!canGenerate) { handleLockedReach(); return; }
    if (busy) return;
    if (engineAbsent) { setError(INSTANT_WORLD_ABSENT); return; }
    setError(null);
    setAskMagic(true);
  };

  // VAR-3 — Surprise me rerolls every UNPINNED knob; a kept knob holds ("keep
  // my tone, surprise me otherwise"). Plain Math.random: this rewrites FORM state
  // the DM still confirms by generating. The form holds no seed (point 129): the
  // realm mints its own inside the action, as every untyped realm does.
  const surpriseMe = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    if (!knobPins.realmSize) setRealmSize(pick(Object.keys(REALM_SIZES)));
    if (!knobPins.tone) setTone(pick(TONES.map(x => x.id)));
    if (!knobPins.mapKind) setMapKind(pick(MAP_KINDS.map(x => x.id)));
  };

  const handleMagicAnswer = async (magic) => {
    setAskMagic(false);
    if (!isMagicChoice(magic)) return;
    // Remember the answer for this machine BEFORE the long compose, so a
    // navigation away mid-build still pre-selects what the DM last chose.
    setRealmMagicChoice?.(magic);
    const result = await instantWorld?.({ realmSize, tone, mapKind, magic });
    if (result?.ok) {
      // Land the user in the freshly staged realm (canonize is their next act).
      onNavigate?.('realm');
    } else if (result?.reason === 'not_enough_slots') {
      setError(t('errors.realmSlots'));
    } else if (result && result.ok === false && result.reason !== 'in_flight') {
      setError(result.message || t('errors.realmBuild'));
    }
  };

  return (
    <div
      data-testid="instant-world-entry"
      style={{ border: `2px solid ${GOLD}`, overflow: 'hidden', background: CARD }}
    >
      {/* ── Header / entry CTA ─────────────────────────────────────────── */}
      <div style={{ padding: `${SP.md}px ${SP.lg}px`, background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`, display: 'flex', alignItems: 'center', gap: SP.md, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: SP.xs }}>
            <span style={{ fontFamily: serif_, fontSize: FS.lg, fontWeight: 700, color: INK }}>Instant World</span>
            <span style={{
              fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 900, letterSpacing: 0.4, textTransform: 'uppercase',
              color: swatch.white, background: GOLD, padding: '2px 6px',
            }}>
              Cartographer
            </span>
          </div>
          <p style={{ margin: `${SP.xs}px 0 0`, fontFamily: sans, fontSize: FS.sm, color: BODY, lineHeight: 1.45 }}>
            One click and a little configuration builds a whole coherent realm: a map, a mix of settlements, and the ties between them, all staged and ready for you to shape. The advanced wizard stays here for full control.
          </p>
        </div>
        <Button
          variant={canGenerate ? 'gold' : 'secondary'}
          size="md"
          onClick={handleEntry}
          aria-expanded={open}
          disabled={premiumReachClosed}
          data-testid="instant-world-open"
          // The pill may wrap below the locked reach while purchases are closed: this card
          // sits in the Realm's 240px sidebar, where label and pill are wider than the
          // button, and without the wrap both spilled out and the card clipped them
          // (the label read "ee Premium" then, before the tier rename; owner orders
          // 2026-09-17). The subscriber toggle is untouched.
          style={premiumReachClosed ? { flexWrap: 'wrap' } : undefined}
        >
          {canGenerate ? (open ? 'Hide options' : 'Build a realm') : 'See Cartographer'}
          {premiumReachClosed && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
        </Button>
      </div>

      {/* ── Basic config (premium, expanded) ───────────────────────────── */}
      {open && canGenerate && (
        <div style={{ padding: SP.lg, display: 'grid', gap: SP.lg }}>
          <Knob label="Realm size" hint={REALM_SIZES[realmSize]?.blurb} action={<KnobPin knob="realmSize" pins={knobPins} setPin={setInstantKnobPin} />}>
            <Segmented options={REALM_OPTIONS} value={realmSize} onChange={setRealmSize} size="sm" ariaLabel="Realm size" />
          </Knob>

          <Knob label="Tone" hint={TONES.find(t => t.id === tone)?.blurb} action={<KnobPin knob="tone" pins={knobPins} setPin={setInstantKnobPin} />}>
            <Segmented options={TONE_OPTIONS} value={tone} onChange={setTone} size="sm" ariaLabel="Tone" />
          </Knob>

          <Knob label="Map kind" action={<KnobPin knob="mapKind" pins={knobPins} setPin={setInstantKnobPin} />}>
            <select
              aria-label="Map kind"
              value={mapKind}
              onChange={(e) => setMapKind(e.target.value)}
              style={{
                fontFamily: sans, fontSize: FS.sm, color: INK, background: CARD,
                border: `1px solid ${BORDER}`, padding: `${SP.xs}px ${SP.sm}px`, minHeight: 34,
              }}
            >
              {MAP_KINDS.map(k => <option key={k.id || 'random'} value={k.id}>{k.label}</option>)}
            </select>
          </Knob>

          <Knob hint="Surprise me rerolls every unpinned knob. Kept knobs hold.">
            <div style={{ display: 'flex', gap: SP.sm, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button variant="ghost" size="sm" onClick={surpriseMe} data-testid="instant-world-surprise">
                Surprise me
              </Button>
            </div>
          </Knob>

          {/* The magic question is asked in a modal at Generate, not answered
              here — but the remembered answer is shown so the modal never
              surprises (MG-1: "a read-only echo chip of the remembered choice"). */}
          <Knob label="Magic" hint="Asked once before the realm is built. It shapes every settlement in it.">
            <span
              data-testid="instant-world-magic-echo"
              style={{
                justifySelf: 'start', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700,
                color: BODY, background: CARD_HDR, border: `1px solid ${BORDER2}`,
                padding: `${SP.xs}px ${SP.sm}px`,
              }}
            >
              {MAGIC_CHOICES.find(m => m.id === rememberedMagic)?.label}
            </span>
          </Knob>

          {error && (
            <div role="alert" style={{ fontFamily: sans, fontSize: FS.sm, color: swatch.danger }}>{error}</div>
          )}

          <LaunchGatedExport gated={generateGated} block sentence={INSTANT_WORLD_ABSENT}>
          <Button
            variant="primary"
            fullWidth
            busy={busy}
            onClick={handleGenerate}
            data-testid="instant-world-generate"
            style={{
              // THE INK BLOTS (U7): the shared gold blot (its gradient, white words and borderless box given up)
              padding: isMobile ? `${SP.lg}px 0` : `${SP.md}px 0`,
              fontFamily: serif_, fontSize: isMobile ? 20 : FS.xl, fontWeight: 600,
            }}
          >
            {busy ? 'Building your realm…' : 'Generate Instant World'}
          </Button>
          </LaunchGatedExport>
          <p style={{ margin: 0, textAlign: 'center', fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), color: MUTED }}>
            It places everything and canonizes nothing. You can move, edit, or regenerate before mapping the geography.
          </p>
        </div>
      )}

      {/* ── The one question asked before the world exists (MG-1) ────────── */}
      <ChoiceDialog
        open={askMagic}
        tone="default"
        title="Does magic exist in these lands?"
        body="This shapes every settlement in the realm: its mages and arcane orders, its magical events, its enchanted trade. Gods and temples remain either way. Belief is not a spell."
        choices={MAGIC_OPTIONS}
        defaultChoiceId={rememberedMagic}
        cancelLabel="Not yet"
        onChoose={handleMagicAnswer}
        onCancel={() => setAskMagic(false)}
      />
    </div>
  );
}

function Knob({ label, hint, children, action = null }) {
  const mobile = useIsMobile();
  return (
    <div style={{ display: 'grid', gap: SP.xs }}>
      {(label || action) && (
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900, letterSpacing: 0.4, textTransform: 'uppercase', color: MUTED }}>
          {label}
          {action}
        </span>
      )}
      {children}
      {hint && <span style={{ fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), color: BODY, lineHeight: 1.4 }}>{hint}</span>}
    </div>
  );
}

/** VAR-3 — the per-knob "keep this" pin: pinned knobs are HELD when Surprise me
 *  rerolls the rest ("keep my tone, surprise me otherwise"). Device-scoped
 *  (displayPrefs), never generator input on its own. */
function KnobPin({ knob, pins, setPin }) {
  const mobile = useIsMobile();
  const pinned = !!pins?.[knob];
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={pinned}
      data-testid={`knob-pin-${knob}`}
      onClick={() => setPin?.(knob, !pinned)}
      style={{ marginLeft: 'auto', padding: '0 6px', minHeight: 22, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: pinned ? GOLD_TXT : MUTED, letterSpacing: 0 }}
    >
      {pinned ? '✦ kept' : 'keep this'}
    </Button>
  );
}
