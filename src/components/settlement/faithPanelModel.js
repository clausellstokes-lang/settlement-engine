/**
 * faithPanelModel.js — the pure, player-safe read-model for the dossier FAITH
 * surface (Phase 4 W-F6). Turns a settlement's LANDED faith outputs
 * (config.primaryDeitySnapshot / cultDeitySnapshots + the pulse-projected
 * config.faithProfile) into a display model the FaithSection renders — including
 * THE CAUSE CHAINS AS SENTENCES (the legibility law: every faith mechanism
 * explains itself in plain prose).
 *
 * Reads ONLY the settlement's own config + powerStructure — no worldState, no
 * store — so it works standalone (the "alive on day one" static state, embeds
 * only) AND live (post-pulse, with ranks / piety / legitimacy / the unaffiliated
 * sink). It NEVER reads config.latentPantheon: the unrevealed seed is private
 * (stripped by publicSafe.js / migration 128) and this model is what a FREE or
 * shared render consumes, so by construction it can never name a latent deity.
 *
 * Pure; no rng; no mutation.
 */

import { describeDeityEffects } from '../../domain/display/deityEffects.js'; import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { divineMandateStatus } from '../../domain/worldPulse/religionState.js';
// W-FAITH F7c — the deepening read-model (top-3 character, boon/bane, the
// cumulative field in band words). Computed HERE, from the records this model
// has already read off config, so the observed-shape inventory gains no new
// row anywhere: the component consumes `model.deepening` and reads nothing.
import { faithDeepeningOf } from '../../domain/display/faithDeepening.js';
// LANE FAITH (2026-11-03) — ONE FAITH READING: the church generation wrote (houses, the
// religious faction, the senior cleric, the tithe, the dial), derived once in the domain leaf
// and carried on this model, so every faith surface reads the same record.
import { faithHintOf, faithLinesOf, faithReadingOf } from '../../domain/dossier/faithReading.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';

/** @param {unknown} x @param {number} [fallback] @returns {number} */
function num(x, fallback = 0) {
  return Number.isFinite(x) ? Number(x) : fallback;
}
/** @param {number} x @returns {number} */
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/**
 * A 0..1 legitimacy (a faith's rightful claim) → a band label + a tone key the
 * component maps to a theme colour. Matches the WarFaithSection bands.
 * @param {number} v @returns {{ label: string, tone: 'good'|'gold'|'bad' }}
 */
export function legitimacyBand(v) {
  if (v >= 0.75) return { label: 'secure', tone: 'good' };
  if (v >= 0.5) return { label: 'established', tone: 'gold' };
  if (v >= 0.25) return { label: 'tenuous', tone: 'gold' };
  return { label: 'contested', tone: 'bad' };
}

/**
 * A 0..100 adherent share → HOW MUCH OF THE TOWN, in words. The third band in
 * this file's family, and it exists for the reason the other two do: a creed's
 * following is a thing a reader understands as a proportion of the people they
 * can see, not as an engine percentage. Closed vocabulary, six rungs, boundaries
 * chosen so each word means something a DM can act on at the table — "about
 * half" is a contested town, "a handful" is a cult with a door and no street.
 *
 * ⚠ FaithSection renders the raw `{d.share}%` beside a bar, and that row is
 * BANKED prose-numerics debt (tests/lint/.prose-numerics-baseline.json), not a
 * sanctioned idiom to copy. A NEW surface humanizes; only the old debt waits for
 * its wave.
 * @param {number} share0to100 @returns {string}
 */
export function shareBandLabel(share0to100) {
  const s = num(share0to100);
  if (s >= 75) return 'nearly the whole town';
  if (s >= 50) return 'most of the town';
  if (s >= 35) return 'about half the town';
  if (s >= 15) return 'a large minority';
  if (s >= 5) return 'a small following';
  return 'a handful';
}

/** A 0..1 lagged piety reading → a devotion band label. @param {number} local01 @returns {string} */
export function pietyBandLabel(local01) {
  if (local01 >= 0.75) return 'devout';
  if (local01 >= 0.55) return 'faithful';
  if (local01 >= 0.38) return 'observant';
  if (local01 >= 0.2) return 'lukewarm';
  return 'secular';
}

/** The piety ARC: where the lagged reading is HEADING (structuralTarget vs local01).
 *  @param {number} local01 @param {number} target @returns {'rising'|'falling'|'steady'} */
export function pietyTrend(local01, target) {
  const d = target - local01;
  if (d > 0.02) return 'rising';
  if (d < -0.02) return 'falling';
  return 'steady';
}

// ── THE CAUSE CHAINS AS SENTENCES (the legibility law) ────────────────────────
// The faithProfile.piety.causes[] name the drivers; W-F6 renders them as prose.
// The three STRUCTURAL inputs (authority / institutions / devotion) render as
// bars, not sentences; these are the ARC drivers — why devotion is moving.
export const CAUSE_SENTENCE = Object.freeze({
  conduct_drift: 'The town no longer lives like its god. Devotion is ebbing.',
  conduct_alignment: 'The town lives by its god’s creed. Devotion runs deep.',
  clergy_distortion: 'A compromised priesthood distorts the faith’s reach. The god arrives through bad priests.',
  opposed_rivals: 'The patron’s word is muted. An opposed rival presses close behind the seat.',
});
const STRUCTURAL_SOURCES = new Set(['religious_authority', 'institutions', 'devotion']);
export const STRUCTURAL_LABEL = Object.freeze({
  religious_authority: 'Religious authority',
  institutions: 'Temples & orders',
  devotion: 'Patron devotion',
});

// WF-1E: THE TYPED PATRON FALL AS ONE SENTENCE. Keys are exactly PATRON_FALL_CAUSES
// (patronFall.js's frozen four-token vocabulary) — the acceptance battery asserts the two
// key sets EQUAL, so a fifth cause or a renamed token reds there rather than rendering
// nothing. ⛔ THE DEITY DOCTRINE: every clause names a BELIEVER-SIDE or POLITICAL act —
// a creed losing its claim, a town's devotion drifting, a ruler's decree, rites driven
// out. None says a god fell, failed, died or departed; no deity axis is read and no deity
// name is printed. An unknown cause renders NOTHING (total, never throws).
export const FALL_SENTENCE = Object.freeze({
  discredited: 'The patron fell. Discredited: the creed lost its rightful claim, and the town let another take the seat.',
  displaced: 'The patron fell. Displaced: the town’s devotion drifted to another creed until the seat changed hands.',
  imposed: 'The patron fell. Imposed: the seat changed hands by decree of those who rule, not by the drift of belief.',
  suppressed: 'The patron fell. Suppressed: the creed was driven from its seat by force, its rites pushed out of the light.',
});

/**
 * WHERE the amplification comes from, in words. The composite is localMult ×
 * realmMult; naming the two factors as bare coefficients is exactly what the
 * legibility law forbids, so the split reads as a sentence instead. Only built
 * when the realm term is live — otherwise the whole of it is local by
 * construction and the receipt sentence already says so.
 * @param {number} localMult @param {number} realmMult @returns {string}
 */
function amplifierSource(localMult, realmMult) {
  const local = Math.abs(localMult - 1);
  const realm = Math.abs(realmMult - 1);
  if ((localMult - 1) * (realmMult - 1) < 0) {
    return local >= realm
      ? 'The town’s own devotion carries it. The wider realm pulls the other way.'
      : 'The wider realm carries it. The town’s own devotion pulls the other way.';
  }
  if (local > realm * 1.5) return 'Mostly the town’s own devotion.';
  if (realm > local * 1.5) return 'Mostly the faith of the wider realm.';
  return 'The town’s own devotion and the wider realm alike.';
}

/**
 * The piety sub-model: the lagged reading + its arc, the amplifier receipt (owner:
 * "name both multipliers with causes"), the structural cause bars, and the cause
 * SENTENCES. Null when the settlement carries no projected piety record.
 * @param {any} piety a faithProfile.piety record @returns {object|null}
 */
function pietyModel(piety) {
  if (!piety || typeof piety !== 'object') return null;
  const local01 = clamp01(num(piety.local01));
  const target = clamp01(num(piety.structuralTarget, local01));
  const composite = num(piety.composite, 1);
  const localMult = num(piety.localMult, 1);
  const realmMult = num(piety.realmMult, 1);
  const causes = Array.isArray(piety.causes) ? piety.causes : [];
  const realmActive = Math.abs(realmMult - 1) > 0.001;
  // The amplifier RECEIPT: name the composite multiplier and, when the realm
  // term is live, which of the two factors is carrying it — as prose, never as
  // a second pair of coefficients.
  const source = realmActive ? amplifierSource(localMult, realmMult) : null;
  let amplifier = null;
  if (composite > 1.05) {
    amplifier = { dir: 'up', mult: composite, source, sentence: `Faith runs strong here. The gods’ influence is amplified ×${composite.toFixed(2)}.` };
  } else if (composite < 0.95) {
    amplifier = { dir: 'down', mult: composite, source, sentence: `Faith is thin here. The gods’ influence is dampened ×${composite.toFixed(2)}.` };
  }
  const bars = causes
    .filter((c) => STRUCTURAL_SOURCES.has(c?.source))
    .map((c) => ({ source: c.source, label: STRUCTURAL_LABEL[c.source] || c.source, value: clamp01(num(c.value)) }));
  const sentences = causes
    .filter((c) => CAUSE_SENTENCE[c?.source] && num(c.value) > 0.04)
    .map((c) => CAUSE_SENTENCE[c.source]);
  return {
    local01, target, trend: pietyTrend(local01, target), band: pietyBandLabel(local01),
    localMult, realmMult, composite, realmActive,
    amplifier, bars, sentences,
  };
}

/**
 * Build the faith display model for a settlement. Returns `{ hasEmbed: false, reading, line, hint }`
 * when the settlement carries no active patron (the deity-free case, which is every generated
 * settlement: the gods are the DM's custom content). `reading` is the ONE FAITH READING
 * (domain/dossier/faithReading.js :: faithReadingOf) and `line` is what the page says about the
 * faith that exists (faithLinesOf): the church beside a church, the walk to the neighbour's
 * church where there is only access, the quiet observances where there is nothing; `hint` is the
 * DM's note that the god and the church's name are theirs to set (faithHintOf), printed UNDER the
 * line by every reader, never joined into it (SW-6, R5), and null where there is no church. Otherwise a
 * full model: the patron + cults (static, always), plus the LIVE fields (ranks, piety,
 * unaffiliated, legitimacy, mandate) when a faithProfile has been projected, and the same
 * `reading` with the embed as its deity.
 * @param {any} settlement
 * @returns {any}
 */
export function faithPanelModel(settlement) {
  const config = settlement?.config || {};
  const patronSnap = config.primaryDeitySnapshot || null;
  if (!patronSnap || typeof patronSnap !== 'object') {
    const reading = faithReadingOf(settlement);
    return { hasEmbed: false, reading, line: faithLinesOf(reading, { tierNoun: tierNounFor(settlement?.tier) }).map((l) => thorpePrinted(churchLineShown(l, settlement))), hint: faithHintOf(reading) };
  }

  const cultsSnap = Array.isArray(config.cultDeitySnapshots) ? config.cultDeitySnapshots : [];
  const profile = config.faithProfile && typeof config.faithProfile === 'object' ? config.faithProfile : null;
  const live = !!(profile && Array.isArray(profile.deities) && profile.deities.length);

  const ranks = live
    ? profile.deities.map((d) => {
        const legitimacy = clamp01(num(d.legitimacy));
        return {
          name: d.name, share: Math.round(num(d.share)), standing: d.standing,
          legitimacy, isPatron: !!d.isPatron, band: legitimacyBand(legitimacy),
          // §805 — the NICHE the deity occupies (temperament:alignment, the
          // religionState `nicheOf` token, projected verbatim by the pulse).
          // Null for a profile minted before the niche projection existed.
          niche: typeof d.niche === 'string' && d.niche ? d.niche : null,
        };
      })
    : [];
  const unaffiliated = live && Number.isFinite(profile.unaffiliated) ? Math.round(profile.unaffiliated) : null;
  const contested = !!(profile && profile.contested);
  const patronSecurity = profile && Number.isFinite(profile.patronSecurity) ? clamp01(profile.patronSecurity) : null;
  const piety = pietyModel(profile && profile.piety);
  const mandate = divineMandateStatus(settlement);
  const effects = describeDeityEffects(patronSnap);

  // SECULARIZATION / REVIVAL: the unaffiliated sink, read through the piety arc
  // (the engine does not project the sink's own direction, so the piety trend is
  // the legible proxy — comfort drains, crisis reclaims). Owner's named phrases.
  let sinkSentence = null;
  if (unaffiliated != null && unaffiliated > 0 && piety) {
    if (piety.trend === 'falling') sinkSentence = `Comfort drains the pews: ${unaffiliated}% of the town keeps no god now.`;
    else if (piety.trend === 'rising') sinkSentence = `Crisis calls the faithful home: the unaffiliated (${unaffiliated}%) drift back to the temples.`;
  }

  // WF-1E: the cause-chain line for a seat that CHANGED HANDS. profile.patronFall is the
  // ring's newest record verbatim ({ ref, cause, atTick }) and only materializes behind the
  // faithUnseatingEnabled fence, so a dark world derives nothing. The CAUSE alone renders:
  // the raw ref is a slug, and un-slugifying it is the display-resolver estate rather than
  // this panel's, which deliberately reads only its own settlement.
  const patronFallSentence = (profile && FALL_SENTENCE[profile.patronFall?.cause]) || null;

  // W-FAITH F7c — the deepening rows, from the SAME records read above (the
  // embed snapshots and the projected profile); nothing authored ⇒ empty maps.
  const deepening = faithDeepeningOf({
    patron: patronSnap,
    cults: cultsSnap,
    field: profile && profile.field && typeof profile.field === 'object' ? profile.field : null,
  });

  return {
    hasEmbed: true, live, deepening,
    reading: faithReadingOf(settlement, { deity: patronSnap }),
    patron: {
      name: patronSnap.name,
      rankAxis: patronSnap.rankAxis || null,
      lawAxis: patronSnap.lawAxis && patronSnap.lawAxis !== 'neutral' ? patronSnap.lawAxis : null,
      domain: patronSnap.domain || patronSnap.portfolio || null,
      alignmentAxis: patronSnap.alignmentAxis || null,
    },
    cults: cultsSnap.map((c) => ({ name: c?.name, rankAxis: c?.rankAxis || null, domain: c?.domain || c?.portfolio || null })),
    effects, ranks, unaffiliated, contested, patronSecurity, piety, mandate, sinkSentence, patronFallSentence,
  };
}

/**
 * THE DESK LENSES THE PANEL ALREADY STATES (chair rulings F2 and F4, 2026-10-30). FaithSection's
 * ACTIVE panel prints the patron's rank, the cults, the devotion band and its arc, the creed
 * standings, the sink sentence, the mandate and the patron's fall as datum rows; a DS-FTH-1 /
 * DS-FTH-3 lens that restates one of those rows is not drawn. Each lens returns when its datum
 * row is absent (no embed, or a record that lacks it). ONE rule for the screen (FaithTab) and
 * the print (printProse.js's faith position), so the two can never trim differently.
 * The rungs come back in their OWN type (VERIFIER F2): the lenses are only nulled, never
 * reshaped, so a caller keeps the desk's rung types rather than reading `unknown`.
 * @template {object} T
 * @param {T} rungs the warFaith desk's rungs
 * @param {ReturnType<typeof faithPanelModel>} model
 * @returns {T} the same rungs, the restating lenses nulled
 */
export function trimFaithDeskToPanel(rungs, model) {
  const m = /** @type {any} */ (model) || {};
  const active = !!m.hasEmbed;
  const r = /** @type {any} */ (rungs) || {};
  return {
    ...r,
    patronRank: active && m.patron?.rankAxis ? null : r.patronRank,
    patronCults: active && m.cults?.length > 0 ? null : r.patronCults,
    devotion: active && m.piety ? null : r.devotion,
    pietyArc: active && m.piety ? null : r.pietyArc,
    standings: active && m.ranks?.length > 0 ? null : r.standings,
    sink: active && m.sinkSentence ? null : r.sink,
    mandate: active && m.mandate ? null : r.mandate,
    creedFall: active && m.patronFallSentence ? null : r.creedFall,
    // LANE FAITH (2026-11-03): DS-FTH-2 is the patron-less town's lens. Its first pool denied
    // an organised faith in every variant, so on a patron-less town the screen and the print
    // draw the LINE and not the lens. Lane FAITH-POOLS (2026-11-04) re-authored the pool to
    // read the one faith reading (no denial; tests/lint/faithTeaserLicence.test.js), but each
    // of its variants states a fact the LINE already prints, so drawing both would say it
    // twice (X-50). Whether the lens speaks again, and in place of which line, is the chair's.
    faithTeaser: !active && m.line ? null : r.faithTeaser,
  };
}
import { thorpePrinted } from '../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
