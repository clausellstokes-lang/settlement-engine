/**
 * FoundingWorlds.jsx — CURATED FIRST SAMPLES: the create-landing surface.
 *
 * A small strip of hand-curated example settlements offered on the create flow so
 * a new DM witnesses depth in their first ten minutes. The trio is the SAME
 * Mossgate / Black Crag / Cnocby samples the Library's saves empty-state shows
 * (imported from src/data/sampleSettlements.js — single source, zero string
 * duplication); 'Visit <name>' (the owner's copy, 2026-10-30; was 'Fork this sample') drives the SAME fork wiring as the Library
 * (SettlementsPanel.forkSample): load the sample's config with a user-suffixed
 * seed, generate, and open the dossier. (Walk W1, owner order 2026-07-21, ledger
 * 13da1e95.)
 *
 * The older editorial FOUNDING_SEEDS registry (src/data/foundingSeeds.js) is no
 * longer rendered here; the data and its claims-parity probe
 * (tests/data/foundingSeeds.probe.test.js) remain in the repo, unrendered.
 *
 * Rule-framed plate idiom (no radius, no tint fills) so the deep-craft kill-list
 * stays tolerance-0.
 *
 * ⛔ A FORK IS A CURATED SEED, NOT A FREE GENERATION (owner ruling, ODQ §934.24(b)).
 * It passes `intent: 'sampleFork'`, which the generation lane reads to skip the
 * anonymous daily cap AND to leave the day's allowance unspent. The TIER gate still
 * applies — a City sample is still beyond an account-less visit — and every real
 * generation still spends and is still bound by the cap.
 *
 * ⛔ AND NO REFUSAL IS SILENT (ODQ §934.24(c)). This action had THREE silent exits and
 * the 2026-09-19 walk found all of them at once: the cap check called
 * `onNavigate('generate')`, which on /create — where this strip renders — is a
 * navigation to the page the reader is already looking at; the null return from a
 * tier-gated generation was DISCARDED and it navigated anyway, with nothing forged;
 * and a throw had no catch at all, escaping as an unhandled rejection while `finally`
 * cleared the spinner as if the work had finished. Every one of them now raises the
 * lane's registered reason through primitives/RefusalNotice.jsx, above the cards,
 * and a refusal NEVER navigates.
 */
import { useState } from 'react';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { INK, BODY, MUTED, BORDER, CARD, CARD_ALT, CARD_HDR, sans, serif_, FS, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { useStore } from '../../store/index.js';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import { GENERATION_INTENT_SAMPLE_FORK } from '../../lib/generationIntent.js';
import { raisedHere, REFUSAL_SURFACES } from '../../lib/refusalReasons.js';
import { forkIdentity } from '../../lib/anonForkSalt.js';
import { SAMPLE_SETTLEMENTS, forkConfigFor, forkSeedFor } from '../../data/sampleSettlements.js';
import { tierStockImage } from '../../domain/display/tierStockImage.js';

/**
 * ⛔ THE CURATED CARDS HAD NO PICTURE AT ALL (owner order ODQ §934.32: the stock
 * tier images "should be the default image ... until an owner replaces that
 * image"). Three text plates were the first thing a visitor was offered on
 * /create and in the landing's commons fallback, on a page whose claim is depth.
 *
 * FIXED HEIGHT, DELIBERATELY. This strip's footprint is RESERVED by
 * home/LandingBelowFold.jsx (SAMPLE_PLATE_H) while its lazy chunk is in flight,
 * and a plate whose height depends on an image's aspect ratio would make that
 * reserve unknowable and reintroduce the layout jump the reserve exists to stop.
 * 120px + the card's SP.sm gap is exactly what the reserve there was raised by.
 */
const SAMPLE_PLATE_IMAGE_H = 120;

// MG-3f (leak L8): this file used to INLINE the Library's migrateConfig verbatim, for a
// real reason it recorded — importing settlements/helpers.js dragged the whole saves-panel
// helper set into this lazy create-surface chunk and pushed bytes toward the first-paint
// closure (the recorded shared-chunk hazard). The rule now lives in a dependency-free leaf
// that carries NOTHING else, so the import costs two statements instead of a helper set
// and the fork's justification is dissolved rather than tolerated.
import { migrateSettlementConfig as normalizeConfig } from '../../lib/settlementConfigMigration.js';

// `face`: 'create' (the default, /create to the pixel) or 'landing'. On the landing each "Visit"
// button takes the plain face, so its screen holds one gold action (site-page landing step 4, 2026-12-08).
export default function FoundingWorlds({ onNavigate, face = 'create' }) {
  const onLanding = face === 'landing';
  // On the landing the pale notes take the house's secondary ink (site-page landing step 5).
  const noteInk = onLanding ? 'var(--oc-ink-secondary)' : MUTED;
  // On the landing nothing is under 14 px (desk only; site-page landing step 6). /create keeps its sizes.
  const desk14 = (size) => (onLanding ? FS['14'] : size);
  const deskType = onLanding ? { fontSize: FS['14'] } : null;
  const mobile = useIsMobile();
  const generate = useStore((s) => s.generateSettlement);
  const updateConfig = useStore((s) => s.updateConfig);
  const authUserId = useStore((s) => s.auth.user?.id);
  // The lane records WHY it refused; this surface only renders it.
  const lastRefusal = useStore((s) => s.lastRefusal);
  const clearRefusal = useStore((s) => s.clearRefusal);
  const [busyId, setBusyId] = useState(null);

  // 'Visit <name>' — identical wiring to the Library's SettlementsPanel.forkSample:
  // load the sample's config minus its seed (forkConfigFor), run the engine with a
  // seed suffixed by WHO IS FORKING (so two people forking the same sample get
  // mechanically-different towns), and reveal the dossier.
  // ⛔ THE SUFFIX GOES THROUGH forkIdentity, AND A BARE auth id IS THE BUG IT CURES.
  // A signed-out reader has no id, and this door used to let forkSeedFor fall back to
  // the constant 'anon' — one constant in every browser on earth, so two anonymous
  // visitors forking Cnocby were handed the same seed and byte-identically the same
  // town, while the lead-in below promised "no two the same" (REVIEW-P F1; the claim was cut, RULED-1 L10).
  // The auto-save-to-Library and purchase-modal branches are Library-dashboard concerns
  // and do not apply on the create-landing strip; a tier-gated null result still routes
  // to the wizard where the existing upgrade path lives.
  const forkSample = (sample) => async () => {
    if (busyId) return;
    clearRefusal?.();
    setBusyId(sample.id);
    try {
      const seed = forkSeedFor(sample, forkIdentity(authUserId));
      // The seed is the generation argument, never a config key (forkConfigFor); the
      // INTENT is an argument for the same reason — the config is persisted, so an
      // exemption stamped there would outlive the fork that earned it.
      updateConfig({ ...normalizeConfig(forkConfigFor(sample)), _forkedFromSample: sample.id });
      // `at` names WHERE the reader clicked (REVIEW-P F12): this strip renders beside
      // the hero on /create and beside the hero AND §02 on /home, and all three used to
      // paint the same record. The gate stamps it; only this surface says it.
      const forged = await generate(seed, { intent: GENERATION_INTENT_SAMPLE_FORK, at: REFUSAL_SURFACES.FOUNDING_WORLDS });
      // A refusal is already recorded by the gate that made it; rendering it is all
      // that is left, and NAVIGATING AWAY FROM IT is what left the reader with nothing.
      if (!forged) return;
      onNavigate?.('generate');
    } catch {
      // The lane records the reason before it re-throws; the notice below renders it.
    } finally {
      setBusyId(null);
    }
  };

  if (!SAMPLE_SETTLEMENTS.length) return null;

  // The strip's name on the landing is the one list's word for the thing (the strict pass, unit A, ruled line 31);
  // /create keeps its own until that page's unit rules it.
  const stripName = onLanding ? 'Founding settlements' : 'Founding Worlds';

  return (
    <section aria-label={onLanding ? stripName : 'Founding worlds'}
      style={{ maxWidth: 960, margin: '0 auto', width: '100%', padding: `${SP.lg}px ${SP.md}px` }}>
      {/* ⛔ THE HEADING AND ITS LEAD STAND ON A PLATE (the owner, 2026-11-10: the Create
          page's headers "are hard to read"). They sat bare on the painted page, 8–11:1 for
          the title and 5.1–7.3:1 for the lead over a busy texture. The card-header surface
          with the cards' own hairline; the cards below keep their own borders.
          @enforced-by tests/components/createHeadersOnPlates.test.jsx */}
      <div data-testid="founding-worlds-plate" style={{ background: CARD_HDR, border: `1px solid ${BORDER}`, padding: `${SP.sm}px ${SP.md}px`, marginBottom: SP.md }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, marginBottom: SP.xs }}>
          <h2 style={{ margin: 0, color: INK, fontFamily: serif_, fontSize: FS.lg, fontWeight: 900 }}>{stripName}</h2>
        </div>
      </div>
      {/* The refusal sits directly under the lead-in, above the cards the reader
          clicked, announced as well as shown (role=alert inside the notice). */}
      <RefusalNotice refusal={raisedHere(lastRefusal, REFUSAL_SURFACES.FOUNDING_WORLDS) ? lastRefusal : null} style={{ marginBottom: SP.md }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: SP.md }}>
        {SAMPLE_SETTLEMENTS.map((sample) => (
          <article key={sample.id}
            style={{ border: `1px solid ${BORDER}`, background: CARD_ALT, padding: SP.md, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
            {tierStockImage(sample.tier) && (
              <img
                src={tierStockImage(sample.tier)}
                /* The painting stands for the TIER, and says so: it is not a
                   picture of this settlement, and the alt text must not pretend
                   it is (the same rule the gallery card follows). */
                alt={`A ${sample.tier} of the kind ${sample.name} is`}
                loading="lazy"
                style={{ width: '100%', height: SAMPLE_PLATE_IMAGE_H, objectFit: 'cover', display: 'block' }}
              />
            )}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: SP.sm, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, color: INK, fontFamily: serif_, fontSize: desk14(FS.md), fontWeight: 900 }}>{sample.name}</h3>
              <span style={{ color: noteInk, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), textTransform: 'capitalize', ...deskType }}>{sample.tier} · {sample.terrain}</span>
            </div>
            <p style={{ margin: 0, color: BODY, fontFamily: serif_, fontStyle: 'italic', fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.5, ...deskType }}>{sample.teaser}</p>
            <ul style={{
              margin: 0, padding: `0 0 0 ${SP.md}px`, color: noteInk, fontFamily: sans,
              // phone-floor: the tags are two- and three-word CHIPS glanced at beside the teaser, not a passage — chrome, though the 1.5 line-height reads as prose to the census's shape heuristic.
              fontSize: chromeFontSize(FS.xxs, mobile), lineHeight: 1.5, ...deskType,
            }}>
              {sample.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <div style={{ flex: 1 }} />
            <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: SP.sm, background: CARD }}>
              <Button variant={onLanding ? 'secondary' : 'primary'} size="sm" style={deskType || undefined} busy={busyId === sample.id} onClick={forkSample(sample)}>
                {/* THE CONTROL NAMES ITS ACT (the chair's ruling on the strict pass's unit A, row 33, 2026-12-15): it
                    forges a new draft from the sample's settings under the presser's own seed, named as the sample. One
                    word on both faces. Was "Visit <name>". */}
                {busyId === sample.id ? 'Forging…' : `Forge your own ${sample.name}`}
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
