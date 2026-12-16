/**
 * home/LandingArtifacts.jsx — the landing page's DERIVED artifacts (owner
 * amendment W-L2/1): the §02 mini-dossier, §03 RAW/NARRATED voice cards, and
 * §04 why-trace + realm-map cards, all rendering FROZEN REAL ENGINE OUTPUT from
 * ./landingFixture.js (seed lf-010 — the provenance the mono seed tags stamp on
 * each artifact; determinism is the moat, said quietly).
 *
 * Deliberately incomplete by design ("they should forge their own — for trust"):
 * two hooks with an honest "+N more in the dossier" count, the Summary tab
 * active with the other tabs present but inert, a CSS fade on the brief's final
 * line (.sf-landing-prose-fade).
 *
 * ONE interactive artifact control (owner addition W-L2/5): the §02 "Forge this
 * exact town" button replays the fixture's recorded { seed, config } through the
 * SAME store forge action as every other generation, AS A CURATED FORK (the
 * chair's ruling of 2026-12-14), as its sister on the Guide does
 * (howto/ForgeExactDemo.jsx): it asks the sample fork's intent and says, from the
 * fixture's own recorded mode, that the frozen birth rolled its priorities, so
 * every reader, with an account or without, is handed the town the page shows.
 * Like every sample fork it is exempt from the daily count and passes the floor,
 * never the ceiling; a refusal is said under the button. All other chips remain
 * decorative spans (§3.8).
 *
 * Lives in the SAME lazy chunk as LandingBelowFold (its only importer) — the
 * store/gallery/fixture imports here never touch first paint.
 */

// NOTE: this surface now carries NO lucide at all (lane LU-2 — the icons-off
// law suppressed its ArrowRight/Sparkles anyway, so the imports were pure first-
// paint cost for glyphs nobody could see). The old rule here was "only icons
// ALREADY in the vendor-icons chunk may be used", because manualChunks routes
// every non-map lucide icon into the EAGER vendor-icons chunk regardless of
// importer laziness — a new icon on this lazy surface still grows first paint
// (measured: the forge button's Hammer cost +324 B against a sub-100 B margin).
// That rule still holds for anyone tempted to add one; the icons-off gate is
// now the first reason not to, and this cost is the second.
import '../../styles/siteLate.css'; // the lazy pages' shell rules, loaded with their pages (CURES REDS 2)
import { useState } from 'react';
import Button from '../primitives/Button.jsx';
import { tx } from '../../copy/index.js';
// The shared StateBadge and Badge are rounded; the landing draws their words as square labels (StateLabel, below).
import { fontFamily, radius } from '../../design/tokens.js';
import {
  INK, SECOND, BODY, GOLD, GOLD_DEEP, GOLD_TXT,
  PARCH, PARCH_100, BORDER, CARD, CARD_ALT,
  SLATE, SLATE_BG, SLATE_DEEP, RED, RED_BG, GREEN, GREEN_BG, AMBER, AMBER_BG, AMBER_DEEP,
  FS, SP, sans, serif_,
} from '../theme.js';
import { useStore } from '../../store/index.js';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import { raisedHere, REFUSAL_REASONS, REFUSAL_SURFACES, refusalOf } from '../../lib/refusalReasons.js';
import { FORK_PRIORITIES_ROLLED, GENERATION_INTENT_SAMPLE_FORK } from '../../lib/generationIntent.js';
import { trackLandingFixtureForge } from '../../lib/landingFunnelAnalytics.js';
import { tl } from '../../copy/landing.js';
import { fixture } from './landingFixture.js';
import { preferredImageExt } from '../../config/pageBackgrounds.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';

const MONO = fontFamily.mono;
export const SCENE = (name) => `url('/backgrounds/landing/${name}-1400.jpg')`;

// Walk W1, item 8 (owner order 2026-07-21, ledger 4f71743a): the §04 Realm map preview.
// The painted world-map/crossroads placeholder is REPLACED by W7's generated realm-map
// preview (settlements, deterministic seed, house style), folded onto the composite tip
// at d18768fa. This is the SINGLE swap site. Manager pick (vetoable): fallowmere /
// parchment. NOTE: the SVG lives on the composite TIP, not this branch's base — it
// arrives when W1 folds onto the tip, so this references the path as a string (a
// worktree-local load 404s until the fold; that is expected).
// ⛔ IT IS A PHOTOGRAPH OF THE PRODUCT NOW (owner order ODQ §934.30 item 5: "the
// realm clock map should actually be made and a screenshot of Cnocby in a drawn
// out map made in the realm with other generated settlements … with the realm
// clock advance time box over that"). The plate above is real generated output,
// but it is a DIFFERENT renderer at a DIFFERENT seed: a visitor met Cnocby in
// four artifacts and then looked at a map of Fallowmere, somewhere else entirely.
// realm-cnocby.png is the running app's own Realm view of the fixture's five
// settlements, cut in Chromium by scripts/capture-landing-realm.mjs and recorded
// in realm-cnocby.provenance.json (seed, tip, what was in frame).
//
// TWO LAYERS, AND THE ORDER IS THE FALLBACK. CSS paints the FIRST background
// image on top and simply skips one that fails to load, so the parchment plate
// shows through for anyone served the page before the capture lands — a missing
// photograph degrades to the old map rather than to a grey box. The "Realm clock
// / Advance time" block is positioned over this box unchanged (RealmMapCard).
export const REALM_MAP_BASE = '/landing-maps/realm-cnocby';
export const REALM_MAP_PLATE = '/landing-maps/realm-preview.fallowmere.parchment.svg';

/**
 * The realm card's backdrop: the photograph in the ONE format this engine can
 * decode, with the parchment plate beneath it.
 *
 * ⚠ THE TWO LAYERS ARE NOT A FORMAT FALLBACK — the twin selection above already
 * settled the format, and CSS would fetch both if asked. The plate is a
 * DIFFERENT kind of fallback: it paints if the photograph has not been cut yet
 * (a worktree before `node scripts/capture-landing-realm.mjs` runs), so a
 * missing capture degrades to the old map rather than to a grey box.
 *
 * Exported and parameterised so it is testable: the WebP probe answers 'png' in
 * jsdom (no canvas encoder), which would make a rendered assertion about WebP
 * vacuous. @enforced-by tests/ui/landingRealmTwins.test.js
 *
 * @param {string} [ext] the chosen extension; defaults to the engine's own
 */
export function realmMapPreview(ext = preferredImageExt('png')) {
  return `url('${REALM_MAP_BASE}.${ext}'), url('${REALM_MAP_PLATE}')`;
}

// Status-tint chip palette — all from tokens. `faith` reuses the app's
// faith-event convention (semantic violet), the one §9-sanctioned violet
// outside §03; it is NOT a second violet — it is the same violet token family.
const CHIP = {
  neutral:  { bg: PARCH_100, fg: BODY,        border: BORDER },
  warning:  { bg: AMBER_BG,  fg: AMBER_DEEP,  border: AMBER },
  success:  { bg: GREEN_BG,  fg: GREEN,       border: GREEN },
  danger:   { bg: RED_BG,    fg: RED,         border: RED },
  war:      { bg: RED_BG,    fg: RED,         border: RED },
  faith:    { bg: SLATE_BG, fg: SLATE_DEEP, border: SLATE },
  economic: { bg: PARCH_100, fg: GOLD_TXT,    border: BORDER },
};
const dotColor = { danger: RED, success: GREEN, gold: GOLD, warning: AMBER };

export const cardStyle = { background: CARD, border: `1px solid ${BORDER}` };
const eyebrowGold = { fontFamily: sans, fontSize: FS['14'], fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: GOLD_DEEP };
// The pale notes on the cards' paper: the house's secondary ink (#6B5340), not MUTED (step 5).
const NOTE_INK = 'var(--oc-ink-secondary)';
const monoTag = { fontFamily: MONO, fontSize: FS['14'], color: NOTE_INK };
// The span is named once, in the advance card's head ("The first 12 weeks"); the quiet stamp "12 weeks in" said it
// again and left (the strict pass, part two, row R3). No seed is printed (point 129).
/** The sample's own size word, as the size ladder spells it ("village"): ruled lines 14 and 16 name it. */
export const SAMPLE_SIZE_WORD = String(SIZE_LABEL[fixture.town.tier] || fixture.town.tier).toLowerCase();

// A small status chip (band label). Square (LOOK SITE 1, unit 4).
export function Chip({ tone, children, style }) {
  const c = CHIP[tone] || CHIP.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      fontFamily: sans, fontSize: FS['14'], fontWeight: 800, letterSpacing: '0.04em',
      textTransform: 'uppercase', color: c.fg, background: c.bg,
      border: `1px solid ${c.border}`, padding: '1px 7px',
      whiteSpace: 'nowrap', ...style,
    }}>
      {children}
    </span>
  );
}

// ── The one interactive artifact control: Forge this exact town ─────────────
// Replays fixture.forge.config + fixture.seed through the store's ONE forge
// entry point, as a curated fork (the chair's ruling of 2026-12-14): the lane's
// sample fork exemptions apply (no daily count, the floor passed, the ceiling
// held), and the frozen birth's rolled priorities are rolled again, so the
// output is the frozen artifact or the lane's refusal, said under the button.
function ForgeExactButton({ onNavigate }) {
  const generate = useStore(s => s.generateSettlement);
  const updateConfig = useStore(s => s.updateConfig);
  const setWizardMode = useStore(s => s.setWizardMode);
  const setRandomSliderMode = useStore(s => s.setRandomSliderMode);
  const clearNeighbour = useStore(s => s.clearNeighbour);
  // ⛔ THE LANE REFUSES AND SAYS WHY (ODQ §934.24(c)). The hand-rolled cap pre-flight
  // that used to sit in this handler navigated to /create with NOTHING said — one of
  // four copies of the same silent refusal the 2026-09-19 walk found. The gate lives
  // in the generation lane, which is where it was always enforced; this surface reads
  // the reason it recorded and renders it where the reader clicked.
  const lastRefusal = useStore(s => s.lastRefusal);
  const clearRefusal = useStore(s => s.clearRefusal);
  const [forging, setForging] = useState(false);

  const forgeExact = async () => {
    if (forging) return;
    clearRefusal?.();
    // W-DOC: the landing funnel LANDED — landing_funnel_used
    // feature:'fixture_forge' via the SM-5-pattern lazy helper (the seed is the
    // fixture's constant — provenance, not user data).
    trackLandingFixtureForge({ seed: fixture.seed });
    setForging(true);
    try {
      // Replay EVERY recorded generation input (mode, slider mode, neighbour,
      // full config) so the button's output can never disagree with the frozen
      // artifact — the fixture script generated through this exact shape.
      setWizardMode(fixture.forge.mode);
      setRandomSliderMode(fixture.forge.randomSliderMode);
      clearNeighbour();
      updateConfig({ ...fixture.forge.config });
      // `at` names WHERE the reader clicked (REVIEW-P F12): one store record was
      // painted by every mount on the page, so one refusal was announced twice. The
      // gate stamps this key; only this surface says what it raised.
      // A CURATED FORK (the chair's ruling of 2026-12-14): the sample fork's intent, and the
      // frozen birth's own recorded mode, so the replay rolls what the birth rolled.
      const forged = await generate(fixture.seed, {
        intent: GENERATION_INTENT_SAMPLE_FORK,
        ...(fixture.forge.randomSliderMode === true ? { forkPriorities: FORK_PRIORITIES_ROLLED } : {}),
        at: REFUSAL_SURFACES.LANDING_ARTIFACTS,
      });
      // ⛔ A REFUSAL NEVER NAVIGATES. The old `finally` navigated on EVERY path, so a
      // refused or failed forge still threw the reader at /create with no settlement
      // and no reason — which is indistinguishable, from the chair, from nothing
      // happening at all.
      if (!forged) { setForging(false); return; }
      setForging(false);
      onNavigate('generate');
    } catch (e) {
      console.error('[LandingArtifacts] fixture forge failed:', e);
      setForging(false);
    }
  };

  return (
    // The control and its refusal are ONE block: the notice renders directly beneath
    // the button the reader pressed, never on another page.
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: SP.sm }}>
      <Button variant="secondary" size="sm" style={{ fontSize: FS['14'] }} busy={forging} onClick={forgeExact}>
        {tl('brief.forgeExact', { size: SAMPLE_SIZE_WORD })}
      </Button>
      <RefusalNotice refusal={raisedHere(lastRefusal, REFUSAL_SURFACES.LANDING_ARTIFACTS) ? lastRefusal : null} />
    </span>
  );
}

// ── 02 · Brief — the mini dossier, frozen real engine output ────────────────
export function MiniDossierCard({ onNavigate }) {
  const tabs = tl('brief.tabs') || [];
  const town = fixture.town;
  return (
    <div style={{ ...cardStyle, overflow: 'hidden' }}>
      <div style={{ padding: '18px 22px 0' }}>
        <div style={{ ...eyebrowGold, letterSpacing: '0.12em', marginBottom: 6 }}>
          {town.eyebrow}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP.md, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: serif_, fontSize: FS['26'], fontWeight: 600, color: INK }}>
            {town.name}
          </span>
          <span style={{ display: 'inline-flex', gap: SP.sm, alignItems: 'center' }}>
            <StateLabel kind="draft" />
            {/* The population is the kit's capitals label, never a box (LOOK SITE 4, find (b); its form restored over the merge's
                square label by CURES REDS 2); its words are unchanged. */}
            <span style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: SECOND, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{tl('brief.population', { n: town.population })}</span>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 2, marginTop: SP.md, borderBottom: `1px solid ${BORDER}` }}>
          {tabs.map((tab, i) => (
            <span key={tab} style={{
              fontFamily: sans, fontSize: FS['14'], fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase',
              color: i === 0 ? INK : NOTE_INK, padding: '8px 12px',
              borderBottom: `2px solid ${i === 0 ? GOLD : 'transparent'}`,
            }}>{tab}</span>
          ))}
        </div>
      </div>
      <div style={{ padding: '16px 22px 20px' }}>
        <p style={{ margin: '0 0 6px', fontFamily: serif_, fontSize: FS.lg, lineHeight: 1.6, color: BODY }}>
          {town.prose}
        </p>
        {/* The brief's final line fades out (deliberate incompleteness — the
            rest lives in the dossier the visitor forges). */}
        <p className="sf-landing-prose-fade" style={{ margin: '0 0 14px', fontFamily: serif_, fontStyle: 'italic', fontSize: FS.lg, lineHeight: 1.6, color: SECOND }}>
          {town.pressure}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          {town.hooks.map((hook, i) => (
            <div key={i} style={{ background: CARD_ALT, border: `1px solid ${BORDER}`, padding: '10px 13px' }}>
              {/* The machinery's tag beside the kind ("derived · npcs") is gone (ruled line 12). */}
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: SP.sm, marginBottom: 3 }}>
                <span style={{
                  fontFamily: sans, fontSize: FS['14'], fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: hook.tone === 'success' ? GREEN : AMBER_DEEP,
                }}>{hook.kind}</span>
              </div>
              <span style={{ fontFamily: serif_, fontSize: FS['14'], lineHeight: 1.5, color: BODY }}>
                {hook.lead && <strong style={{ color: SECOND }}>{hook.lead}</strong>}
                {hook.rest || hook.text}
              </span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: SP.sm, fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: NOTE_INK }}>
          {tl('brief.more', { n: town.hooksMore })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, marginTop: SP.md, borderTop: `1px solid ${BORDER}`, paddingTop: SP.md, flexWrap: 'wrap' }}>
          {/* Decorative — non-interactive span styled like a secondary button (§3.8). */}
          <span style={{
            fontFamily: sans, fontSize: FS['14'], fontWeight: 800, color: SECOND,
            background: CARD, border: `1px solid ${BORDER}`, padding: '6px 12px',
          }}>{tl('brief.save')}</span>
          <span style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: NOTE_INK }}>
            {tl('brief.saveNote')}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, marginTop: SP.md, flexWrap: 'wrap' }}>
          <ForgeExactButton onNavigate={onNavigate} />
        </div>
      </div>
    </div>
  );
}

// ── 03 · Voice — the section's own ask ───────────────────────────────────────
//
// ⛔ AN ENABLED "NARRATE" THAT NARRATED NOTHING (REVIEW-P F4, ODQ §934.24(c)). The
// §03 button sat under a "5 credits" plate and called `onNavigate('generate')` on
// EVERY click: measured from a clean anonymous context the walk recorded
// `store.settlement: false`, `dialogs: []`, `alerts: []` and an `href` of /create —
// the reader asked for narration, got no narration, no notice, and a different page.
// That is this register's founding shape ("three of the four answered a refusal by
// navigating") wearing a call-to-action's coat.
//
// THE NARRATIVE LAYER READS A TOWN. It is grounded in the dossier and never invents
// facts (the section's own `voice.aiNote` says so three lines above the button), so
// with nothing on the store there is nothing for it to read — and that, not the
// price, is the reader's actual problem. With a settlement in hand the navigation is
// not a refusal at all and is left exactly as it was: the dossier is where the
// Narrate control lives.
//
// The reason is raised by this SURFACE rather than by a gate in the generation lane,
// like the Realm's and the wizard's locked options; it is held in local state and
// never on the store, so it cannot travel to another page and cannot collide with a
// generation refusal raised beside it.
export function VoiceNarrateButton({ onNavigate }) {
  const settlement = useStore((s) => s.settlement);
  const [refusal, setRefusal] = useState(null);

  const narrate = () => {
    if (!settlement) { setRefusal(refusalOf(REFUSAL_REASONS.NARRATE_NEEDS_TOWN)); return; }
    setRefusal(null);
    onNavigate('generate');
  };

  return (
    // The control and its refusal are ONE block — the notice renders directly beneath
    // the button the reader pressed, never on another page (the ForgeExactButton idiom).
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: SP.sm }}>
      <Button variant="ai" style={{ fontSize: FS['14'] }} onClick={narrate}>{tl('voice.cta')}</Button>
      <RefusalNotice
        refusal={refusal}
        actions={(
          <Button variant="secondary" size="sm" onClick={() => onNavigate('generate')}>
            {tl('voice.narrateDoor')}
          </Button>
        )}
      />
    </span>
  );
}

// ── 03 · Voice — RAW receipts + stock-narrated card ──────────────────────────
export function VoiceCards() {
  // The left card prints the three facts in plain words (ruled line 19); each is one of fixture.voice.receipts.
  const facts = tl('voice.asForged') || [];
  return (
    <div style={{
      maxWidth: 960, margin: `${SP.xl}px auto 0`, display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 18, alignItems: 'stretch',
    }}>
      {/* AS FORGED: the fixture's own facts, in plain words. One label ("As forged"), ruled line 18. */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, padding: '18px 20px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: SP.sm, marginBottom: SP.md }}>
          <span style={{ ...squareLabel, padding: '3px 8px', letterSpacing: '0.04em' }}>{tl('voice.rawTag')}</span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: FS['14'], lineHeight: 1.75, color: BODY, flex: 1 }}>
          {facts.map((line) => <div key={line}>{line}</div>)}
        </div>
      </div>
      {/* NARRATED — the one violet border on the page (§3.2/§7). Stock prose,
          owner-sanctioned, grounded exclusively in the receipts at left. */}
      <div style={{ background: CARD, border: '1px solid rgba(123,79,207,0.35)', padding: '18px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: SP.sm, marginBottom: SP.md }}>
          <StateLabel kind="narrated" />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: MONO, fontSize: FS['14'], color: SLATE_DEEP }}>
            {tl('voice.credit')}
          </span>
        </div>
        <p style={{ margin: 0, fontFamily: serif_, fontStyle: 'italic', fontSize: FS.lg, lineHeight: 1.7, color: BODY }}>
          {fixture.voice.narrated}
        </p>
      </div>
    </div>
  );
}

// ── 04 · Realm — the advance-time card (what the weeks DID, not what moved) ──
//
// ⛔ EVENTS, NOT DELTAS (owner order ODQ §934.30 item 4: "the advance time
// shouldn't describe deltas but should describe actual events that have
// happened as we have designed"). This card used to render fixture.realm.whyTrace
// — three causal BAND crossings, each headed by an internal axis name and a pair
// of band chips, with reason lines that read "Pressure increased". That is a
// readout of a variable, and a visitor who has never seen the engine has no way
// to want it. It now renders fixture.realm.advance: the town's OWN applied pulse
// events across the same run, which is what the product's own Chronicle and
// advance report show a player after every advance.
//
// THE HONESTY LINE (the chair's ruling): every entry is a record the shipped
// pulse produced for this settlement. Nothing here is written, and a thin run
// renders a thin card — the landing's whole claim is that the facts on it came
// out of the engine.
//
// THE SEASON FRAME is AdvanceReport's own (its "chapters" altitude): the weeks
// are grouped under the calendar season they fell in, using the SAME
// tickCalendarLabel helper the report uses, resolved in the emitter so this
// surface stays a renderer. One season is the common case at twelve weeks
// (13 weeks to a season), so the label rides the header's mono slot and the
// per-chapter heading appears only when a run actually crosses a season.
export function AdvanceTimeCard() {
  const entries = fixture.realm.advance || [];
  // Chapters in the order they happened. Built by a fold rather than a group-by
  // so a run that re-enters a season (a multi-year advance) reads as two
  // chapters, which is what a reader lived.
  const chapters = [];
  for (const entry of entries) {
    const open = chapters[chapters.length - 1];
    if (open && open.season === entry.season) open.entries.push(entry);
    else chapters.push({ season: entry.season, entries: [entry] });
  }
  return (
    <div style={{ ...cardStyle, padding: '20px 22px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: SP.sm, marginBottom: SP.md }}>
        <span style={eyebrowGold}>{tl('realm.whyTraceTitle', { week: fixture.weeks })}</span>
        <span style={monoTag}>{chapters[0]?.season}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
        {chapters.map((chapter, ci) => (
          <div key={chapter.season + ci} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {chapters.length > 1 && (
              <span style={{ ...eyebrowGold, color: NOTE_INK, letterSpacing: '0.08em' }}>{chapter.season}</span>
            )}
            {chapter.entries.map((entry) => (
              <div key={entry.week + entry.headline} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
                  <Chip tone="neutral">{entry.week}</Chip>
                  <span style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 800, color: SECOND }}>{entry.headline}</span>
                </div>
                <span style={{ fontFamily: serif_, fontSize: FS.lg, lineHeight: 1.5, color: BODY }}>
                  {entry.text}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: SP.sm, flexWrap: 'wrap', borderTop: `1px solid ${BORDER}`, marginTop: SP.lg, paddingTop: SP.md }}>
        <span style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: NOTE_INK }}>{tl('realm.derivedLine')}</span>
      </div>
    </div>
  );
}

// ── 04 · Realm — world map + chronicle (real names, real applied events) ─────
export function RealmMapCard() {
  const { pins = [], chronicle = [], relationships = [] } = fixture.realm;
  // ⛔ A PIN SITS ON THE PHOTOGRAPH'S OWN MARKER, AND NEVER NAMES A TOWN TWICE.
  // The backdrop is the realm's own photograph, which draws every town's marker
  // and prints its name. The pins used to sit at guessed box percentages
  // (`pinPos`), beside the drawn markers, each with its own label — so Cnocby and
  // Penshaw each read twice. A pin is now placed at its town's measured marker
  // (REALM_MAP_GEOMETRY) inside a layer that is scaled and cropped exactly as
  // `background-size: cover` scales and crops the photograph (the layer keeps
  // the image's aspect, is at least the box in both axes, and is centred), and it
  // prints a label only for a town the photograph does not name. A town with no
  // measured marker keeps the old box position and its label.
  const { size, markers } = REALM_MAP_GEOMETRY;
  const fallbackPos = [{ top: '52%', left: '38%' }, { top: '22%', left: '60%' }, { top: '70%', left: '64%' }];
  return (
    <div style={{
      ...cardStyle, maxWidth: 1080, margin: `${SP.xl + SP.md}px auto 0`, overflow: 'hidden',
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    }}>
      {/* Map half */}
      <div style={{
        position: 'relative', minHeight: 320, overflow: 'hidden',
        backgroundImage: realmMapPreview(), backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <div style={{
          position: 'absolute', top: 14, left: 14, background: CARD,
          border: `1px solid ${BORDER}`, padding: '12px 16px',
        }}>
          <div style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: NOTE_INK, marginBottom: 2 }}>
            {tl('realm.clockLabel')}
          </div>
          <div style={{ fontFamily: serif_, fontSize: FS['22'], fontWeight: 600, color: INK, marginBottom: SP.sm }}>
            {tl('realm.clockValue', { week: fixture.weeks })}
          </div>
          {/* Decorative: a non-interactive span in the plain face of a button (§3.8; step 4: one gold action a screen). */}
          <span style={{
            display: 'inline-flex', alignItems: 'center', fontFamily: sans, fontSize: FS['14'], fontWeight: 800,
            color: 'var(--oc-btn-ink)', background: 'var(--oc-btn-fill)', border: '1px solid var(--oc-btn-border)', padding: '5px 12px',
          }}>{tl('realm.clockCta')}</span>
        </div>
        <div style={{
          position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
          aspectRatio: `${size.width} / ${size.height}`, minWidth: '100%', minHeight: '100%',
          pointerEvents: 'none',
        }}>
          {pins.map((pin, i) => {
            const { pos, tagAnchor } = realmPinPlacement(markers[pin.name], fallbackPos[i]);
            const showLabel = !realmImagePrintsName(pin.name);
            return (
              <div key={pin.name} data-realm-pin={pin.name} style={{ position: 'absolute', ...pos, width: 0, height: 0 }}>
                <span style={{
                  position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -50%)', boxSizing: 'border-box',
                  width: 10, height: 10, borderRadius: radius.button, background: dotColor[pin.dotTone] || GOLD,
                  border: `2px solid ${CARD}`,
                }} />
                {showLabel && (
                  <span data-realm-pin-label="" style={{
                    position: 'absolute', top: 8, left: 0, transform: 'translateX(-50%)',
                    fontFamily: sans, fontSize: FS['14'], fontWeight: 800, color: INK,
                    background: CARD, padding: '1px 7px',
                    whiteSpace: 'nowrap',
                  }}>{pin.name}</span>
                )}
                {pin.tag && (
                  <span style={{
                    position: 'absolute', bottom: 8, ...tagAnchor,
                    fontFamily: sans, fontSize: FS['14'], fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase',
                    color: PARCH, background: pin.tagTone === 'danger' ? RED : AMBER,
                    padding: '1px 7px', whiteSpace: 'nowrap',
                  }}>{pin.tag}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {/* Chronicle half */}
      <div style={{ padding: '20px 22px', borderLeft: `1px solid ${BORDER}` }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: SP.sm, marginBottom: SP.md }}>
          <span style={{ fontFamily: serif_, fontSize: FS['18'], fontWeight: 600, color: INK }}>{tl('realm.chronicleTitle')}</span>
        </div>
        {/* ⛔ THE TWO CARDS NOW SAY DIFFERENT THINGS, AND THE READER IS TOLD WHICH.
            Since ODQ §934.30 item 4 the advance-time card carries the TOWN'S own
            events; this chronicle is the REGION's band — the neighbours. Without
            a line naming that, two lists of engine sentences side by side read as
            one list printed twice, which is the defect shape the 09-18 walk kept
            finding. Approved in the copy draft (owner, 2026-09-19). */}
        <p style={{ margin: `0 0 ${SP.md}px`, fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: NOTE_INK, lineHeight: 1.5 }}>
          {tl('realm.regionLine')}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          {chronicle.map((entry, i) => (
            <div key={i} style={{ background: CARD_ALT, border: `1px solid ${BORDER}`, padding: '10px 13px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, marginBottom: 3 }}>
                <Chip tone={entry.tone} style={{ borderColor: 'transparent' }}>{entry.kind}</Chip>
                <span style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: NOTE_INK }}>{entry.week}</span>
              </div>
              <span style={{ fontFamily: serif_, fontSize: FS.lg, lineHeight: 1.5, color: BODY }}>{entry.text}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: SP.md, borderTop: `1px solid ${BORDER}`, paddingTop: SP.md }}>
          {relationships.map((rel, i) => (
            <Chip key={i} tone={rel.tone} style={{ padding: '3px 10px' }}>
              {/* Words, not arrow signs (no icon that is not a logo; the strict pass, part two, row R4). */}
              {rel.from} and {rel.to} · {rel.type}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The photograph's own geometry, so an overlay pin can sit ON the marker the
 * image already draws. The photograph prints every town's marker AND its name;
 * an overlay that guessed positions (the old `pinPos`) put a second dot and a
 * second label beside them, and Cnocby and Penshaw read twice.
 *
 * `size` is the image's pixel size (realm-cnocby.png). `markers` are the
 * centres of the drawn markers, as percentages of the WHOLE image, measured
 * from the image's own pixels (the brown fill's bounding box, 2026-11-12).
 * `printedNames` are the town names the image itself prints under its markers
 * (the five settlements of realm-cnocby.provenance.json). An overlay never
 * prints a second label for a name on this list.
 * @enforced-by tests/ui/landingRealmMapOverlay.test.jsx
 */
export const REALM_MAP_GEOMETRY = Object.freeze({
  size: Object.freeze({ width: 2280, height: 1126 }),
  markers: Object.freeze({
    Cnocby: Object.freeze({ x: 56.95, y: 44.36 }),
    Penshaw: Object.freeze({ x: 75.29, y: 22.6 }),
    Aryagrad: Object.freeze({ x: 66.01, y: 32.73 }),
    Keshigordu: Object.freeze({ x: 77.04, y: 47.87 }),
    'Skáloy': Object.freeze({ x: 64.14, y: 68.07 }),
  }),
  printedNames: Object.freeze(['Cnocby', 'Penshaw', 'Aryagrad', 'Keshigordu', 'Skáloy']),
});

/** Whether the photograph already prints this town's name. */
export function realmImagePrintsName(name) {
  return REALM_MAP_GEOMETRY.printedNames.includes(name);
}

/**
 * Where one pin sits in the cover layer, and which way its tag hangs. A tag rides
 * ABOVE the marker (the photograph prints the name below it); a marker in the
 * image's right third anchors its tag leftward so the card's edge does not cut it.
 * A town with no measured marker keeps its old box position.
 * @param {{ x: number, y: number } | undefined} at the measured marker, in % of the image
 * @param {{ top: string, left: string } | undefined} fallback
 */
export function realmPinPlacement(at, fallback) {
  if (!at) return { pos: fallback, tagAnchor: TAG_CENTRED };
  return { pos: { left: `${at.x}%`, top: `${at.y}%` }, tagAnchor: at.x > 66 ? TAG_LEFTWARD : TAG_CENTRED };
}
const TAG_CENTRED = Object.freeze({ left: 0, transform: 'translateX(-50%)' });
const TAG_LEFTWARD = Object.freeze({ right: -10 });

// STRIP-1 (owner ruling, ODQ §725): the MapPlateCard — the landing page's frozen
// settlement-map lens plates and their flip control — is REMOVED with the rest of
// the legacy settlement map. The realm-map preview (realmMapPreview above) is a
// DIFFERENT surface and stays.

// Site-page landing step 3 (2026-12-08): the journey's labels are square plates in a
// hairline frame. The shared StateBadge and Badge draw a rounded tinted pill and take no
// style, so the landing sets the same words, the same role and the same names here, square.
const squareLabel = {
  display: 'inline-flex', alignItems: 'center', fontFamily: sans, fontSize: FS['14'], fontWeight: 800,
  color: BODY, background: CARD, border: `1px solid ${BORDER}`, padding: `${SP.xs}px ${SP.sm}px`,
};
// The word names the state; its ink is the label's own (no second channel: the look's law, T-42 point 4 (b)).
// No hover note and no second spoken name: the shared notes said the word again in the machinery's terms
// ("Narrative refinement layer is present."), so the label is its word alone (the strict pass, part two, row S1).
function StateLabel({ kind }) {
  const label = tx('state.badges')?.[kind] || kind;
  return (
    <span role="status" style={{
      ...squareLabel, padding: '3px 8px', letterSpacing: '0.04em',
    }}>{label}</span>
  );
}
