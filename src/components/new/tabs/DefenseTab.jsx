import React, { useState } from 'react'; import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { safetyLineSaidOnce } from '../../../domain/display/guardLineUnderTheLaw.js';
import { FS, swatch, MUTED } from '../../theme.js';
import { serif, Section } from '../Primitives';
import Button from '../../primitives/Button.jsx';

import {buildThreatAssessment, disasterReadinessScore} from '../../../domain/display/threatAssessment.js';
import { safetyShownOf, safetyAudienceOf } from '../../../domain/display/safetyShown.js'; // PAGE-1 SAFETY (F3a): the label, and the owner's line beside it
import {NarrativeNote} from '../NarrativeNote';
import { arcaneDefenseOf, blockListsCrime, criminalOpNote, deriveDefenseReadiness, deriveSupportingCapabilities, deriveGuardAssessment, deriveDefenseVulnerabilities, deriveSafetyLine, criminalOpMark, DEFENSE_STRESS_STATUS, FOOD_STORES_DOOR, foodEnduranceLine } from '../../../domain/display/defenseDisplay.js';
import EntityLink from '../../primitives/EntityLink.jsx';
import { safetySeverityOf } from '../../../domain/display/safetySeverity.js';
import { scoreBand, scoreColor } from '../../../domain/display/defenseScoreBands.js';
import { statusCase } from '../labelLadder.js';
// THE DEFENSE DESK IS REACHED THROUGH ITS ONE CALLER (ARM 2), shared with the public prose
// composer (SW-B7b): the reader owns all eight reads, each gated in its own statement.
import { defenseDeskRead, criminalRingNoteRead } from '../defenseDeskRead.js';
import { criminalStructureOf } from '../deskHostArgs.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../../design/proseScale.js';
import { edged } from '../../../design/edgedBox.js';
import { isVeiled } from '../../../domain/display/galleryVeil.js';
import { crisisSummaryForSurface } from '../../../domain/crisis/crisisSummaryVantage.js'; import { pickKeyOf } from '../../../domain/display/pickKey.js';
// THE FORCE CARD PRINTS A HOUSE AS THE ROSTER DOES (R3-TABS-5, the chair's ruling (a)): through the label seam.
// NAMES BUILD 2, unit 2 (CN-4): a force card's house through the door, handed the tab's settlement.
import { institutionDisplayNameShownIn, institutionStoredNameShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
// THE ONE PARAGRAPH RENDERER (owner finding 2026-09-18). Every position on this tab used to
// map its drawn sentences to one `<p>` EACH, so a five-lens position printed five paragraphs
// that each opened on the town's name. The DRAW is unchanged: the lines handed over are the
// same strings `drawnAtMount` ruled on.
import ProseBlock from '../ProseBlock.jsx';
import { FLUSH, FLUSH_RULED } from '../../../design/flush.js';

/**
 * The public-order position. ⚠ Its rungs arrive already PROJECTED BESIDE the DM's field —
 * the desk returns `{field, beside, hasField}`, never a bare rung — so this file cannot
 * render a machine sentence into the position the DM's own sentence occupies.
 */
const PUBLIC_ORDER_MOUNT = 'defense.publicOrder';

/**
 * The threat-assessment position. FIVE readiness rows of ONE block at ONE position — the
 * C3 law is about rungs per page-set, not draws, so one position may read several pools.
 */
const THREAT_MOUNT = 'defense.threatAssessment';

/**
 * The armed-forces position. FIVE lenses of DS-DEF-5 at ONE position, the same shape as the
 * threat rows above. ⚠ Its readings come from the STANDING roster, not from
 * `defenseProfile.institutions` — the force cards below list what the town BUILT (a ruin is
 * shown, correctly), while these sentences say what the town can field TODAY.
 */
const FORCES_MOUNT = 'defense.armedForces';

/**
 * The defensive-posture header position. THREE lenses of DS-DEF-1 at ONE position. ⚠ Its
 * readiness lens bands `readiness.score` — the SAME number the `readiness.label` badge
 * rendered beside it is computed from — so the badge and the sentence cannot disagree.
 */
const POSTURE_MOUNT = 'defense.postureHeader';

/**
 * The active-military-status position. TWO live lenses of DS-DEF-8 at ONE position; its
 * fourth pool is declared dark in the desk, with the reason and the one act that lights it.
 */
const MILITARY_STATUS_MOUNT = 'defense.militaryStatus';

/**
 * The wall-rationale position: why this town keeps a circuit, or why it does not. ⚠ Its
 * perimeter read is the STANDING roster, so a town whose walls have been thrown down is
 * described by the unwalled pools rather than asked why it keeps a wall it no longer has.
 */
const WALL_RATIONALE_MOUNT = 'defense.wallRationale';

/**
 * The criminal-architecture position. TWO lenses of DS-DEF-4 at ONE position. ⚠ Two of its
 * capture pools are DM-ONLY by the kernel's covertness gate — a player-facing dossier is not
 * told the hall has been bought — so the `audience` this tab passes is load-bearing here in
 * a way it is not for the other mounts.
 */
const CRIMINAL_MOUNT = 'defense.criminalStructure';

/**
 * The supporting-capabilities position. TWO lenses of DS-DEF-6 at ONE position, and the
 * block's other FOUR lenses are declared dark in the desk rather than drawn: each of them
 * states a fact one of the positions above already speaks, in near-verbatim prose. The
 * two that survive — the supply route and the sea approaches — are the only readings on
 * this tab that nothing else here can see.
 */
const SUPPORTING_MOUNT = 'defense.supportingCapabilities';

/**
 * ⭐ THE THREAT ROW → DS-DEF-2 POOL JOIN (owner finding 3, 2026-09-18).
 *
 * The five readiness sentences used to be flattened into one list and printed as a STACK
 * ABOVE the bars, so a reader had to pair a sentence with a bar by counting. Each sentence
 * now renders under the bar it is about, and this is the pairing.
 *
 * ⚠ IT IS A LABEL JOIN, AND IT IS TOTAL ON PURPOSE. `buildThreatAssessment` returns rows
 * carrying `{label, color, assess}` and no machine key, so the alternative was pairing by
 * INDEX — which would put a famine sentence under a monster bar the day that leaf grows a
 * conditional row, silently, because both lists would still be five long. The key set is
 * asserted EQUAL to the builder's own labels in tests/ui/defenseTabFlow.test.js, so neither
 * side can grow a member the other does not have; a label this map does not know draws
 * NOTHING rather than the wrong row's sentence. The sibling `threatScores` object in the
 * body below already keys on the same labels, so this is the file's own idiom.
 */
export const THREAT_ROW_KEY = Object.freeze({
  'Beasts & Monsters': 'beasts',
  'Invasion & War': 'invasion',
  'Internal Security': 'internal',
  'Economic Survival': 'economic',
  'Disasters & Famine': 'disaster',
});

/**
 * ⭐ THE CAPABILITY ROWS WHOSE STATUS IS ALREADY THE GRADE (owner finding, 2026-09-18: the
 * duplicate band word on the Supporting Capabilities rows).
 *
 * A scored capability row has two words it could put beside its bar: its own `status`, and
 * the shared ladder's band word for its score (R-5b item #20). Whether both belong depends on
 * WHAT the status is. Arcane Support's status says whether arcane practitioners are on the
 * rolls at all — a presence read — so its band is the only word that grades the bar, and it
 * keeps it. Economic Backing's status IS a grade: `deriveSupportingCapabilities` grades the
 * SAME econScore into Well-funded / Adequate / Underfunded / Critical that the band grades
 * into Strong / Adequate / Weak / Critical, and since ODQ §934.14 both read ONE set of cut
 * points (`SCORE_BAND_CUTS` in defenseScoreBands.js — the band ladder's, which is canonical).
 * Printed together they are therefore one number's verdict said twice in two vocabularies —
 * the same word where the ladders share one ("Adequate … Adequate") and a synonym pair
 * everywhere else ("Well-funded … Strong", "Underfunded … Weak").
 *
 * ⭐ THE DISAGREEMENT THIS COMMENT USED TO RECORD IS GONE AT THE SOURCE. The status ladder
 * cut at 65/40/25 while the band cut at 65/40/20, so at econScore 20-24 the two printed
 * verdicts that CONTRADICTED each other ("Critical … Weak"). Dropping the band hid that pair
 * on this row but left the Threat Assessment and the Overview reading the other verdict off
 * the same score; §934.14 re-cut the status ladder onto the band's thresholds instead. The
 * fold below still stands, because two vocabularies grading one bar is a duplication whether
 * or not they agree — it is now only a duplication, never a contradiction.
 *
 * So a row named here renders NO band: its status gives the grade in the row's own vocabulary
 * and the bar carries the magnitude. No digit comes back, so R-5b item #20's law — the word,
 * never the digit — still holds on every row.
 *
 * ⚠ A LABEL LIST, KEPT TOTAL BY BEHAVIOUR. tests/components/statBandsOverDigits.test.jsx moves
 * every score of real generated towns and asserts that the scored rows whose status MOVES with
 * the score are exactly this list, so a renamed row, a new scored row, or a presence read that
 * turns into a grade reds there instead of quietly printing two verdicts again.
 */
export const STATUS_IS_THE_GRADE = Object.freeze(['Economic Backing']);

/**
 * X-50: `text` without the sentences `printed` already carries verbatim — only a boilerplate
 * sentence (eight words or more, the soak battery's floor) is dropped, so a short shared phrase
 * stays where it is. `text` comes back unchanged when nothing repeats.
 * @param {unknown} text @param {unknown} printed
 * @returns {string}
 */
export function sentencesNotIn(text, printed) {
  const t = typeof text === 'string' ? text : '';
  const p = typeof printed === 'string' ? printed : '';
  if (!t || !p) return t;
  const sentences = t.split(/(?<=[.!?])\s+/);
  const kept = sentences.filter((x) => !(x.trim().split(/\s+/).length >= 8 && p.includes(x.trim())));
  return kept.length === sentences.length ? t : kept.join(' ');
}

/**
 * ⛔ THE PAGE NEVER CUTS A SENTENCE IN THE MIDDLE (R3-TABS, the chair's ruling of 2026-11-13; round three's cut
 * #1274 #1389 #718 #817 #1174 #1082). The crime-pattern rows were cut with `truncateAtWord(desc, 200)` and printed
 * "The settlement's gates and walls are…" (339 of 1,657 rows on 884 births at 9e57f5023). `text` up to its last
 * whole sentence within `maxChars`; the whole text where no sentence ends within it.
 * @param {unknown} text @param {number} maxChars
 * @returns {string}
 */
export function wholeSentencesWithin(text, maxChars) {
  const t = typeof text === 'string' ? text.trim() : '';
  if (t.length <= maxChars) return t;
  const head = t.slice(0, maxChars + 1);
  const ends = [...head.matchAll(/[.!?][\x22\x27)\]]?(?=\s|$)/g)]; // the closing quotes as \x22 \x27: a bare quote in this literal opened a string for the source scan of the mount walker
  const last = ends[ends.length - 1];
  return last ? t.slice(0, last.index + last[0].length) : t;
}

export function DefenseTab({ settlement:r, narrativeNote, publicDossier: publicDossierPassed, playerView: playerViewPassed}) {
  // PAGE-4 SAFETY-MOUNT (the chair's ruling of 15:58): the Safety line's audience is read from the two props AS PASSED, so an
  // omitted prop is a reader; every other use of the two flags keeps its default of false, exactly as the signature gave it.
  const publicDossier = publicDossierPassed === undefined ? false : publicDossierPassed;
  const playerView = playerViewPassed === undefined ? false : playerViewPassed;
  const [expandedThreat, setExpandedThreat] = useState(null);
  const [showForces, setShowForces] = useState(true);
  // Mobile: let the threat row wrap and the label flex, so a long threat name
  // ("Siege & Assault") no longer clips against the fixed 130px slot at 375px.
  // ⭐ IT IS ALSO THIS TAB'S PHONE PROSE FLOOR (src/design/proseScale.js). Defense
  // is the densest small-step surface in the dossier — the guard assessment, the
  // threat caption, the criminal-operation notes and every force card's line sat
  // between 10 and 12.5px — so every one of them reads through `proseFontSize`
  // here. The threat labels, the band pills, the capability status words and the
  // institution names are the tab's furniture and keep their own steps. Bound
  // once, above the `!r` early return, so the hook order is stable.
  const isMobile = useIsMobile();
  if (!r) return null;

  const d = r.defenseProfile || {};
  const scores = d.scores || {};
  const readiness = d.readiness || {label:'Unknown',color:'#9c8068',background:'#faf8f4',border:'#e0d0b0'};
  const inst = d.institutions || {};
  const sp = r.economicState?.safetyProfile || {};
  // THE GALLERY VEIL (X-21c): a visitor's copy whose criminal architecture is veiled keeps the
  // identity facts this block derives from (house names, the faction roster), so the block
  // reads the grouping list beside the copy and says nothing: no classification, no
  // "no organized crime" line, no faction line. Public order stays.
  const crimeVeiled = isVeiled(r, 'block:defense.criminalStructure');
  // Criminal structure classification (shared with the PDF viewModel, and handed to the desk)
  const csd = criminalStructureOf(r, crimeVeiled);
  const crimStructure = csd?.key || null;
  // The organized-ring note as the owner's seed drew it (VEIL-FIX R3): projected on a shared page.
  const csdNote = criminalRingNoteRead(r, csd, { publicDossier, playerView });
  // THE DEFENSE DESK, its eight lenses read ONCE through the one caller. THE PUBLIC BRANCH
  // (STYLE-RULINGS-2 B10(a), SW-B7b): a shared page prints the lenses the owner's player view
  // drew here, shipped at the owner's save (`defense:<lens>`); an unstamped record is SILENT at
  // every lens. The audience follows kernel law 2's fail-closed default, stated in the reader.
  // The criminal lens is handed the SAME structure key the card below renders from.
  const desk = defenseDeskRead(r, { publicDossier, playerView, tier: r.tier, crimStructure, crimeVeiled });
  const deskProse = desk.state;
  // `drawnAtMount` routes the RUNG the projection carries; the `beside` line is only
  // rendered when the registry lets that rung speak, so flipping the row to `glance`
  // silences the machine line and leaves the DM's field untouched.
  const orderBeside = drawnAtMount(PUBLIC_ORDER_MOUNT, deskProse.publicOrder?.rung)?.sentence
    ? deskProse.publicOrder.beside : null;
  // T2-22 (X-8): the DS-DEF-3 first-survey beside line is not drawn; the Threat Assessment
  // caption is this page's one vintage label.
  // DS-DEF-2, the five readiness rows. Same public gate as the banner above; DS-DEF-2
  // frames no DM-editable field, so these are plain rungs rather than projections.
  const threatProse = desk.threat;
  // The sentence that belongs to ONE readiness row, or null. The registry still rules on
  // every rung exactly as it did when these were a flat list — flipping `defense.threatAssessment`
  // to `glance` silences all five together, under every bar at once.
  const threatSentenceFor = (label) => {
    const key = THREAT_ROW_KEY[label];
    return (key ? drawnAtMount(THREAT_MOUNT, threatProse[key])?.sentence : null) || null;
  };
  // DS-DEF-5, the armed-forces lenses. Same public gate as above, stated rather than
  // defaulted; DS-DEF-5 frames no DM-editable field, so these are plain rungs too.
  const forcesProse = desk.forces;
  const forceLines = ['fortification', 'force', 'contracted', 'charter', 'arcane']
    .map((k) => drawnAtMount(FORCES_MOUNT, forcesProse[k])?.sentence).filter(Boolean);
  // DS-DEF-1, the posture header. Same public gate; it frames no DM-editable field either
  // (`guardEffectivenessDesc` is not a DM path), so these are plain rungs that sit BESIDE
  // the Guard Assessment paragraph rather than over it.
  const postureProse = desk.posture;
  // ⚠ Like the public-order banner, these arrive already PROJECTED BESIDE the DM's field —
  // `guardEffectivenessDesc`, which `deriveGuardAssessment` returns verbatim just above. The
  // `beside` line is only taken when the registry lets that rung SPEAK, so flipping the row
  // to `glance` silences the machine lines and leaves the DM's paragraph untouched.
  // T2-21: the terrain lens (the Overview owns the ground) and the prize lens (Resources owns
  // strategic value) are cut; the posture lens is the defense identity and stays.
  const postureLines = ['posture']
    .map((k) => (drawnAtMount(POSTURE_MOUNT, postureProse[k]?.rung)?.sentence
      ? postureProse[k].beside : null)).filter(Boolean);
  // DS-DEF-8, the military-status banner. Same public gate; it frames no DM-editable field
  // (the banner renders generator-authored `summary` / `viabilityNote`), so plain rungs.
  const statusProse = desk.status;
  const statusLines = ['override', 'viability']
    .map((k) => drawnAtMount(MILITARY_STATUS_MOUNT, statusProse[k])?.sentence).filter(Boolean);
  // DS-DEF-11, why the wall and why not. Same public gate; no DM-editable field, plain rung.
  const wallProse = desk.wall;
  const wallLine = drawnAtMount(WALL_RATIONALE_MOUNT, wallProse.rationale)?.sentence || null;
  // DS-DEF-6, the supporting capabilities. Same public gate as every other mount on this
  // tab; no DM-editable field, so plain rungs. Only the logistics and naval lenses are
  // read — the desk states, and the suite pins, why the other four must stay silent.
  const supportingProse = desk.supporting;
  const supportingLines = ['logistics', 'naval']
    .map((k) => drawnAtMount(SUPPORTING_MOUNT, supportingProse[k])?.sentence).filter(Boolean);
  const stresses = (Array.isArray(r.stress)?r.stress:r.stress?[r.stress]:[]).filter(Boolean);
  const stressTypes = stresses.map(s=>s?.type).filter(Boolean);

  // Score colour + band word come from the shared defenseScoreBands ladder
  // (R-5b item #20). The local twins that used to live here are deleted, so
  // OverviewTab, SummaryTab, this tab and the PDF cannot drift apart.

  // Threat assessment with expandable rows
  const threats = buildThreatAssessment(r);
  // F9 unit 1: Disasters & Famine takes the row's one score, held to Weak under an active
  // famine (threatAssessment.js :: disasterReadinessScore, which the PDF's rows read too).
  const threatScores = {
    'Beasts & Monsters': beastsReadinessOf(r).shownScore, /* P9 (G22): read against the need */
    'Invasion & War': scores.military||0,
    'Internal Security': scores.internal||0,
    'Economic Survival': scores.economic||0,
    'Disasters & Famine': disasterReadinessScore(r),
  };
  // Funding attribution per readiness row (economicGates consumer) — an
  // underfunded gate explains a lower bar instead of leaving it silent.
  const fundingNotes = Object.fromEntries(
    deriveDefenseReadiness(r).filter(row=>row.fundingNote).map(row=>[row.label,row.fundingNote])
  );

  // Military forces grouped
  const walls = inst.walls || [];
  const mainForces = [...(inst.garrison||[]),...(inst.militia||[]),...(inst.watch||[])];
  const mercForces = inst.mercenary || [];
  const charterForces = inst.charter || [];
  const magicDef = arcaneDefenseOf(r); // STOP-2: empty where magic does not function
  const hasAnyForce = mainForces.length||mercForces.length||charterForces.length||magicDef.length;
  const hasAnyFort = walls.length > 0;

  // Criminal architecture data
  const crimInsts  = sp.criminalInstitutions || [];
  const crimeTypes = sp.crimeTypes || [];
  const crimFaction = crimeVeiled ? null : r.powerStructure?.factions?.find(f=>f.category==='criminal');
  // R-5b item #20: the raw `safetyRatio` float ("ratio 1.23×") that used to sit
  // in the Internal Security banner is RETIRED here, extending the owner's
  // 2026-07-22 retirement of the identical Enforcement Ratio display on
  // OverviewTab to this sibling. The banner already carries the same fact three
  // times in typed form (the orderStatus headline, the orderBadge band word and
  // the safetyLabel beneath), so the digit added a formula and no meaning.
  // safetyRatio stays a live derivation — only this display of it is retired.
  // PAGE-1 SAFETY (F3a; the chair's ruling of 11:24): the born label through its one reader, and on the OWNER'S page the
  // line beside it where the law stands two or more steps away or the record holds what the label could not see (the
  // Threat row's "Safety" line (AR-6) names the same label on this tab, so this banner's line answers for the tab, and the
  // section opens on the owner's page wherever there is a line; the qualifier is null for every reader, so theirs is as was).
  const safetyShown = safetyShownOf(r, safetyAudienceOf({ publicDossier: publicDossierPassed, playerView: playerViewPassed }));
  const safetyLabel = safetyShown.label || '';
  const _bmc         = sp.blackMarketCapture || 0;

  // DS-DEF-4, the criminal architecture. Same public gate as every other mount on this tab;
  // the desk is handed the SAME structure key the card below renders from, so the sentence
  // and the classification beneath it cannot be about two different readings.
  const { criminal: criminalProse } = desk;
  // T2-20: the capture lens is cut (Power owns capture; Defense owns the structure).
  // R-D2 (RUNG-2 LANDING phase D; F9's law extended): with no structure the lens is a DENIAL
  // ("No criminal infrastructure has been identified"), so it is never read beside the block's
  // own crime patterns or operations (soak1k-1801: a religious conversion's religious fraud and
  // informant networks). Silence there; the static line below reads the same list.
  const criminalDenialListed = !crimStructure && blockListsCrime(r);
  const criminalLines = (criminalDenialListed ? [] : ['structure'])
    .map((k) => drawnAtMount(CRIMINAL_MOUNT, criminalProse[k])?.sentence).filter(Boolean);

  // Safety severity for UI theming — via the shared safetySeverity chokepoint
  // (M2), TOTAL over the producer's label vocabulary. 'Strained' (the middle
  // stress tier) used to fall to the neutral default here; it now classifies as
  // 'unsafe' like 'Tense'/'Volatile'. orderElevated drives the section auto-open.
  const severity   = safetySeverityOf(safetyLabel);
  const orderColor = severity.color;
  const orderBg    = severity.bg;
  const orderElevated = severity.key === 'dangerous' || severity.key === 'unsafe' || severity.key === 'controlled';

  // Stress military status — the shared DEFENSE_STRESS_STATUS set (pdf-4), so the
  // screen and the PDF defenseSlice raise the SAME active-military-status callouts.
  const STRESS_STATUS = DEFENSE_STRESS_STATUS;
  const activeStress = stressTypes.find(t=>STRESS_STATUS[t]);
  const stressStatus = activeStress ? STRESS_STATUS[activeStress] : null;
  const stressEntry  = stresses.find(s=>s?.type===activeStress);
  // #29 (STYLE-RULINGS §1(c)): Defence prints the watch's vantage of the crisis summary; the Crisis tab keeps the full text.
  const stressObj    = stressEntry ? { ...stressEntry, summary: crisisSummaryForSurface(stressEntry, r?.name, 'defence', undefined, pickKeyOf(r, r?.name)) } : stressEntry;

  // Supporting capabilities (shared with the PDF viewModel)
  // T2-23: Economic Backing restated the Threat Assessment's Economic Survival row (one
  // economic-capacity read per page, R2); the row with prose under its bar stays.
  const caps = deriveSupportingCapabilities(r).filter((cap) => cap.label !== 'Economic Backing');
  const pageAudience = safetyAudienceOf({ publicDossier: publicDossierPassed, playerView: playerViewPassed }); // S-D-Y1-e: the one audience of the three readers below
  const guardAssessment = deriveGuardAssessment(r, { audience: pageAudience });
  const safetyLine = safetyLineSaidOnce(deriveSafetyLine(r, { audience: pageAudience }), r, { audience: pageAudience }); // BAR6-CRIME (a) (c) (d): the public-order line as printed (a DM's own line by identity); G6 #11: told once; S-D-Y1: the audience as passed
  // X-52 FOOD ENDURANCE (lane DEFENSE-3): the one food record read for a siege, one sentence.
  const foodEndurance = foodEnduranceLine(r);
  const defViolations = deriveDefenseVulnerabilities(r);

  // Force card component. ⛔ NO PROVENANCE BADGE (R3-TABS, the chair's ruling b1, 2026-11-13): the
  // card printed "REQ" for a 'required' source and "FORCED" for every other source but 'generated'
  // ('coherence_repair', 'cascade', 'faction_boost', 'forced'), so a wall the coherence pass raised
  // read as forced by the user. Both are the generator's provenance, which the page never shows; the
  // Institutions tab's badge says who put a house there.
  // ⛔ NO SURFACE PRINTS A CATALOGUE NAME'S BRACKET (R3-TABS-5, the chair's ruling (a) of 2026-11-14 on H3-T2): the
  // card printed the catalogue key raw, "Gates (if walled)" (14 of 1,536 births at 301572583, every one walled). The
  // name now goes through the seam the roster prints a house with; the dedupe below and every match keep the raw key.
  const ForceCard = ({inst:i,accent}) => (
    <div style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:`3px solid ${accent||'#6b5340'}`,padding:'9px 12px',marginBottom:6}}>
      <div style={{fontSize:FS.md,fontWeight:700,color:swatch.inkMag,marginBottom:i.desc?2:0}}>{institutionDisplayNameShownIn(i, /** @type {never} */ (r))}</div>
      {i.desc&&<div style={{fontSize: proseFontSize(FS['11.5'], isMobile),color:swatch.inkMag3,lineHeight:1.4}}>{institutionDescShown(i, r, { audience: publicDossierPassed ? 'reader' : 'owner' })}</div>}
    </div>
  );

  return (
    <div style={{paddingBottom:16}}>
      <NarrativeNote note={narrativeNote} />

      {/* ── DEFENSE OVERVIEW HEADER ──────────────────────────────────────── */}
      <div style={{background:readiness.background,border:`1px solid ${readiness.border}`,borderLeft:`4px solid ${readiness.color}`,padding:'14px 18px',...FLUSH}}>
        <div style={{display:'flex',alignItems:'flex-start',gap:16,flexWrap:'wrap'}}>
          <div style={{flexShrink:0}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.inkMag3,marginBottom:4}}>Defensive posture</div>
            <div style={{fontSize:FS.h1,fontWeight:700,color:readiness.color,lineHeight:1.1,marginBottom:6}}>{statusCase(readiness.label)}</div>
            {/* T2-21: the terrain and strategic-value chips are Resources' (856/856 identical). */}
          </div>
          {guardAssessment&&<div style={{flex:1,minWidth:200}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.inkMag3,marginBottom:4}}>Guard assessment</div>
            <p style={{fontSize: proseFontSize(FS['12.5'], isMobile),color:swatch.inkMag2,lineHeight:1.6,margin:0}}>{guardAssessment}</p>
          </div>}
        </div>
        {/* DS-DEF-1: the posture, in the town's own voice, BESIDE the badge and the DM's
            assessment (the ground and prize lenses are cut, T2-21). */}
        {postureLines.length>0&&<div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${readiness.border}`}}>
          <ProseBlock lines={postureLines} settlementName={r.name} tier={r.tier}
            style={{fontSize:FS.sm,color:swatch.inkMag2,lineHeight:1.55,margin:0,fontStyle:'italic'}}/>
        </div>}
      </div>

      {/* ── ACTIVE MILITARY STATUS (stress override) ─────────────────────── */}
      {stressStatus&&<div style={{background:`${stressStatus.colour}0e`,border:`2px solid ${stressStatus.colour}`,padding:'12px 16px',display:'flex',gap:12,alignItems:'flex-start',...FLUSH}}>
        <div style={{flexShrink:0,textAlign:'center',minWidth:80}}>
          <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:800,color:stressStatus.colour,marginBottom:2}}>Military status</div>
          <div style={{fontSize:FS.md,fontWeight:800,color:stressStatus.colour,lineHeight:1.2}}>{statusCase(stressStatus.posture)}</div>
        </div>
        <div style={{flex:1,borderLeft:`1px solid ${stressStatus.colour}40`,paddingLeft:12}}>
          {stressObj?.summary&&<p style={{fontSize: proseFontSize(FS['12.5'], isMobile),color:swatch['#3A2A10'],lineHeight:1.5,margin:'0 0 4px'}}>{stressObj.summary}</p>}
          {/* WORDS-2, the tenth chair's RULING G6 #10 (one home): the crisis's own note ("if nothing is done") is printed by the
              Crisis tab, which the owner's own view registers (OutputContainer.jsx :: hasCrisisTab: not a player view, not a
              shared page); there this box leaves it to that tab. A player view and a shared page carry no Crisis tab, so they
              keep it here, exactly as before. */}
          {stressObj?.viabilityNote&&(playerView||publicDossier)&&<p style={{fontSize: proseFontSize(FS['11.5'], isMobile),color:swatch['#5A3A10'],fontStyle:'italic',margin:0,lineHeight:1.4}}>{churchLineShown(stressObj.viabilityNote, r)}</p>}
          {/* DS-DEF-8: what the override means for this town, in its own voice. */}
          <ProseBlock lines={statusLines} settlementName={r.name} tier={r.tier}
            style={{fontSize:proseFontSize(FS.xs, isMobile),color:swatch['#3A2A10'],lineHeight:1.5,margin:'6px 0 0',fontStyle:'italic'}}/>
        </div>
      </div>}

      {/* ── THREAT ASSESSMENT ────────────────────────────────────────────── */}
      <div style={FLUSH_RULED}>
        <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.inkMag3,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:2}}>Threat Assessment</div>
        <div style={{fontSize:proseFontSize(FS.xxs, isMobile),color:MUTED,marginBottom:8,fontStyle:'italic'}}>{`Each bar shows how ready the settlement is for that threat, as judged at the first survey${doorClosed(DOOR.REALM) ? '' : '; Disasters & Famine is re-judged as your campaign goes on'}. A longer bar is safer.`}</div>
        {/* ⛔ NO SENTENCE STACK ABOVE THE BARS (owner finding 3, 2026-09-18). DS-DEF-2's five
            readiness sentences used to print here as five paragraphs, one per row, ABOVE the
            rows they describe — so a reader had to pair sentence to bar by counting, and all
            five opened on the town's name. Each one now renders UNDER ITS OWN BAR. The caption
            above stays: it frames the bars, not the sentences. */}
        <div style={{display:'flex',flexDirection:'column',gap:6}}>
          {threats.map(({label,color,assess},i)=>{
            const sc = threatScores[label]||0;
            const badge = statusCase(scoreBand(sc));
            const badgeColor = scoreColor(sc);
            const isExp = expandedThreat===i;
            const rowLine = threatSentenceFor(label);
            return (
              // ⚠ THE CARD IS NO LONGER THE BUTTON — the HEADER ROW inside it is. The corpus
              // sentence sits in the card, under the bar, and folding it inside the control
              // would have made the button's accessible name a whole paragraph. The row keeps
              // every handler, its `tabIndex`, its padding and its mobile reflow, so
              // tests/components/dossierMobileGate.test.jsx still finds exactly what it pins.
              <div key={i} style={{...edged(`1px solid ${isExp?color+'60':'#e0d0b0'}`,`3px solid ${color}`),overflow:'hidden',background:isExp?`${color}06`:'#faf8f4'}}>
                <div role="button" tabIndex={0} style={{display:'flex',alignItems:'center',gap:8,padding:'8px 12px',flexWrap:isMobile?'wrap':undefined,cursor:'pointer'}}
                  onClick={()=>setExpandedThreat(isExp?null:i)}
                  onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setExpandedThreat(isExp?null:i);}}}>
                  <span style={isMobile
                    ? {fontSize:FS.sm,fontWeight:700,color:swatch.inkMag,flex:'1 1 auto',minWidth:0,lineHeight:1.3}
                    : {fontSize:FS.sm,fontWeight:700,color:swatch.inkMag,width:130,flexShrink:0,lineHeight:1.3}}>{label}</span>
                  <div style={{width:72,height:6,background:swatch['#E8DCC8'],overflow:'hidden',flexShrink:0}}>
                    <div style={{height:'100%',width:`${sc}%`,background:color}}/>
                  </div>
                  <span style={{fontSize:chromeFontSize(FS.micro, isMobile),fontWeight:800,color:badgeColor,background:`${badgeColor}15`,padding:'1px 4px',letterSpacing:'0.03em',flexShrink:0,width:54,textAlign:'center',display:'inline-block'}}>{badge}</span>
                  <span style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:MUTED,flexShrink:0}}>{isExp?'▲':'▼'}</span>
                </div>
                {/* DS-DEF-2 for THIS row, in the town's own voice, under the bar it is about.
                    A row whose pool the corpus is silent about shows nothing here (R-DST-K);
                    the bar, its band word and its assessment are untouched either way. */}
                {rowLine&&<div style={{padding:'0 12px 8px'}}>
                  <ProseBlock lines={[rowLine]} settlementName={r.name} tier={r.tier}
                    style={{fontSize:FS.sm,color:swatch.inkMag2,lineHeight:1.55,margin:0,fontStyle:'italic'}}/>
                </div>}
                {isExp&&<div style={{padding:'0 12px 10px 12px',borderTop:`1px solid ${color}25`}}>
                  <p style={{fontSize: proseFontSize(FS['12.5'], isMobile),color:swatch.inkMag2,lineHeight:1.6,margin:'8px 0 0'}}>{assess}</p>
                  {fundingNotes[label]&&<p style={{fontSize:proseFontSize(FS.xxs, isMobile),color:MUTED,fontStyle:'italic',margin:'5px 0 0',lineHeight:1.4}}>{fundingNotes[label]}</p>}
                </div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── FOOD ENDURANCE (X-52, lane DEFENSE-3; the owner, 2026-11-03: "call it food endurance
          rather than siege endurance") — what the one food record's stores mean under siege,
          read by `foodEnduranceLine`, the leaf the PDF's defence chapter prints too. The months
          in store stay the Economy tab's row: the stores words are the door to it. */}
      {foodEndurance&&<p data-testid="defense-food-endurance" style={{...FLUSH_RULED,fontSize:proseFontSize(FS.sm, isMobile),color:swatch.inkMag2,lineHeight:1.55}}>
        <strong style={{color:swatch.inkMag}}>{foodEndurance.label}:</strong> {foodEndurance.before}<EntityLink id={FOOD_STORES_DOOR.id} type={FOOD_STORES_DOOR.type} fallback={foodEndurance.door} verbatim />{foodEndurance.after}
      </p>}

      {/* ── CRIMINAL ARCHITECTURE & PUBLIC ORDER ─────────────────────────── */}
      <Section title="Criminal Architecture & Public Order" collapsible
        defaultOpen={orderElevated||crimStructure==='organized'||!!safetyShown.qualifier}>
        <div style={{display:'flex',flexDirection:'column',gap:10}}>

          {/* Public order: the safety reading, the DM's own safetyDesc and the DS-DEF-3 line
              beside it (T2-20). The "Strong/Weak Public Order" headline and its badge restated
              the Internal Security bar above (1000/1000 one score, printed twice) and are cut;
              the first-survey stamp is said once on this page, in the Threat caption (T2-22). */}
          {(safetyLabel||sp.safetyDesc||orderBeside)&&<div style={{background:orderBg,border:`1px solid ${orderColor}30`,borderLeft:`4px solid ${orderColor}`,padding:'10px 14px'}}>
            {/* The MATCH reads the raw label, the PRINT is cased — the same split the institution
                seam draws. `safetyProfile.js` declares 'Very Safe' and composes
                '<strain> — <Condition>'; rung 3 is sentence case on both halves. */}
            {safetyLabel&&!safetyLabel.includes('Moderate')&&<div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:orderColor,marginBottom:4}}>{statusCase(safetyLabel)}</div>}
            {safetyShown.qualifier&&<p data-testid="defense-safety-beside-law" style={{fontSize:proseFontSize(FS.sm, isMobile),color:swatch.inkMag2,lineHeight:1.55,margin:'0 0 6px',fontStyle:'italic'}}>{safetyShown.qualifier}</p>}
            {/* THE DM'S FIELD, rendered exactly as before and BY IDENTITY. The corpus line sits
                BESIDE it and never in its place. */}
            {sp.safetyDesc&&<p style={{fontSize:proseFontSize(FS.sm, isMobile),color:swatch.inkMag2,lineHeight:1.55,margin:0}}>{safetyLine}</p>}
            {orderBeside&&<p style={{fontSize:proseFontSize(FS.sm, isMobile),color:swatch.inkMag3,lineHeight:1.55,margin:sp.safetyDesc?'6px 0 0':0,fontStyle:'italic'}}>{orderBeside}</p>}
          </div>}

          {/* Criminal structure classification */}
          {csd&&<div style={{background:csd.bg,border:`1px solid ${csd.color}30`,borderLeft:`3px solid ${csd.color}`,padding:'9px 13px'}}>
            {/* The classifier's own vocabulary is Title-Cased at its source
                (`defenseDisplay.js`: 'Semi-Organized Networks'), which is correct there and
                shouting here — rung 3 cases it at the mount, as the readiness badge above
                already does. The PDF's line says the same word the same way. */}
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:csd.color,marginBottom:3}}>Criminal structure: {statusCase(csd.label)}</div>
            <p style={{fontSize:proseFontSize(FS.sm, isMobile),color:swatch.inkMag2,lineHeight:1.5,margin:0}}>{csdNote}</p>
          </div>}

          {/* T2-20's static "No organized criminal infrastructure detected…" line LEFT (SW-B7b,
              B10(a) item 6 by 15:2x's test): measured on 300 towns it printed on the shared page
              alone (37) and on no owner view (0, player and DM); the shared page now prints the
              owner's own DS-DEF-4 lens, shipped at the save. */}

          {/* Criminal institutions as power structures */}
          {crimInsts.length>0&&<div>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.inkMag3,marginBottom:6}}>Active criminal operations</div>
            <div style={{display:'flex',flexDirection:'column',gap:5}}>
              {crimInsts.map((name,i)=>{
                // X-50 (BOILERPLATE ONCE): two operations that fall to the same note (the
                // catch-all, or two names one rule matches) print it on the first row only.
                const note = crimInsts.slice(0, i).some(prev => criminalOpNote(prev) === criminalOpNote(name))
                  ? null : criminalOpNote(name);
                // BAR6-CRIME (f), LAW 8's 8e.crime (C8633): the operation's own house on the live roster, and the mark its
                // card prints ("Stopped by the siege."), said before its note, as the Institutions tab says it
                const mark = criminalOpMark(r, name);
                return (
                  <div key={i} style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:'3px solid #8b1a1a',padding:'8px 12px'}}>
                    <div style={{fontSize:FS.sm,fontWeight:700,color:swatch.danger,marginBottom:(note||mark)?3:0}}>{institutionStoredNameShownIn(name, /** @type {never} */ (r))}</div>
                    {mark&&<div style={{fontSize: proseFontSize(FS['11.5'], isMobile),color:swatch.danger,fontWeight:700,lineHeight:1.4,marginBottom:note?2:0}}>{mark}</div>}
                    {note&&<div style={{fontSize: proseFontSize(FS['11.5'], isMobile),color:swatch['#5A3A2A'],lineHeight:1.4}}>{note}</div>}
                  </div>
                );
              })}
            </div>
          </div>}

          {/* The criminal faction as ONE line, by name (T2-20): its description lives on Power's
              roster and the capture state is Power's. ⛔ AND SO DOES ITS STRENGTH (R3-TABS, cut #816,
              the chair's ruling (c)): the band printed here was the faction's stored `powerLabel`,
              stale against the faction's own figure on 1,105 of 3,247 factions at aac79b808 ("Thieves'
              Guild · Minor" beside the Power tab's 18, which the generators' ladder calls Significant). */}
          {crimFaction&&<div style={{background:swatch['#FAF8F4'],border:'1px solid #e8b0b0',borderLeft:'3px solid #8b1a1a',padding:'7px 13px',fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:swatch.danger}}>
            Underworld: {crimFaction.faction}
          </div>}

          {/* Crime types — as enforcement challenges, not economic statistics */}
          {crimeTypes.length>0&&<div>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.inkMag3,marginBottom:6}}>Active crime patterns</div>
            <div style={{display:'flex',flexDirection:'column',gap:5}}>
              {crimeTypes.map((ct,i)=>{
                // X-50 (BOILERPLATE ONCE; the soak dry run's R2): a pattern whose description
                // repeats a sentence the public-order paragraph above already printed (a slave
                // revolt's "Active armed conflict between revolt participants …") keeps its name
                // and the rest of its description; the sentence is said once, up there.
                const desc = sentencesNotIn(churchLineShown(ct.desc, r), safetyLine); // SOUTH ASIAN BUILD 1, U1
                return (
                <div key={i} style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',padding:'7px 10px'}}>
                  <div style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:swatch.inkMag2,marginBottom:desc?2:0}}>{ct.type}</div>
                  {desc&&<div style={{fontSize: proseFontSize(FS['11.5'], isMobile),color:swatch.inkMag3,lineHeight:1.4}}>{wholeSentencesWithin(desc, 200)}</div>}
                </div>
                );
              })}
            </div>
          </div>}

          {/* DS-DEF-4: the shape of the crime and how far it has reached, in the town's own
              voice. Two lenses of one block at one position, UNDER the operations, faction and
              patterns they read (the block law, X-16). */}
          {criminalLines.length>0&&<div style={{background:swatch['#FAF8F4'],border:'1px solid #d8c090',borderLeft:'4px solid #8b1a1a',padding:'9px 13px'}}>
            <ProseBlock lines={criminalLines} settlementName={r.name} tier={r.tier}
              style={{fontSize:FS.sm,color:swatch.inkMag2,lineHeight:1.55,margin:0,fontStyle:'italic'}}/>
          </div>}

          {/* VERIFIER F11 (X-2): the order & crime plot hooks print on the Plot Hooks tab only. */}

        </div>
      </Section>

      {/* ── ARMED FORCES & FORTIFICATIONS ───────────────────────────────── */}
      <div style={FLUSH_RULED}>
        <Button variant="ghost" fullWidth aria-expanded={showForces} onClick={()=>setShowForces(v=>!v)} style={{justifyContent:'space-between',padding:'8px 0',borderColor:'transparent',borderBottom:'1px solid #e0d0b0',borderRadius:0,marginBottom:showForces?10:0,WebkitTapHighlightColor:'transparent'}}>
          <span style={{...serif,fontSize: FS['16'],fontWeight:600,color:swatch.inkMag}}>
            Armed Forces & Fortifications
            {/* A tally, not a sentence: marked chrome and sized by the chrome helper (2026-09-30: a
                town with walls, forces, a mercenary company, a charter and an arcane post ran it past
                the phone walk's 45 characters at a raw 12px). */}
            <span data-sf-chrome style={{fontSize:chromeFontSize(FS.sm, isMobile),fontWeight:400,color:MUTED,marginLeft:8}}>
              {walls.length>0&&`${walls.length} wall${walls.length>1?'s':''}  `}
              {mainForces.length>0&&`${mainForces.length} force${mainForces.length>1?'s':''}  `}
              {mercForces.length>0&&`${mercForces.length} mercenary  `}
              {charterForces.length>0&&`${charterForces.length} charter  `}
              {magicDef.length>0&&`${magicDef.length} arcane`}
            </span>
          </span>
          <span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:MUTED}}>{showForces?'▲':'▼'}</span>
        </Button>

        {showForces&&<div>
          {walls.length>0&&<div style={{marginBottom:10}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch['#4A3A1A'],marginBottom:6}}>Fortifications</div>
            {walls.map((w,i)=><ForceCard key={i} inst={w} accent="#4a3a1a"/>)}
          </div>}
          {!hasAnyFort&&<div style={{background:swatch['#FDF8F0'],border:'1px solid #e8d0b0',borderLeft:'3px solid #8a5010',padding:'10px 13px',marginBottom:10,fontSize:proseFontSize(FS.md, isMobile),color:swatch.inkMag3}}>
            <strong style={{color:swatch['#8A5010']}}>Unfortified.</strong> No perimeter walls. Defenders cannot control entry points or create chokepoints.
          </div>}
          {/* DS-DEF-11: why the wall, or why not — beside the works themselves. */}
          {wallLine&&<p style={{fontSize:proseFontSize(FS.sm, isMobile),color:swatch.inkMag3,lineHeight:1.55,margin:'0 0 10px',fontStyle:'italic'}}>{wallLine}</p>}
          {mainForces.length>0&&<div style={{marginBottom:10}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.danger,marginBottom:6}}>Standing forces</div>
            {[...new Map(mainForces.map(m=>[m.name,m])).values()].map((w,i)=><ForceCard key={i} inst={w} accent="#8b1a1a"/>)}
          </div>}
          {mercForces.length>0&&<div style={{marginBottom:10}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch['#5A3A1A'],marginBottom:6}}>Contracted forces</div>
            {mercForces.map((w,i)=><ForceCard key={i} inst={w} accent="#5a3a1a"/>)}
          </div>}
          {charterForces.length>0&&<div style={{marginBottom:10}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch['#3A1A7A'],marginBottom:6}}>Monster response (charter)</div>
            {charterForces.map((w,i)=><ForceCard key={i} inst={w} accent="#3a1a7a"/>)}
          </div>}
          {magicDef.length>0&&<div style={{marginBottom:6}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.magic,marginBottom:6}}>Arcane defense</div>
            {magicDef.map((w,i)=><ForceCard key={i} inst={w} accent="#5a2a8a"/>)}
          </div>}
          {!hasAnyForce&&<div style={{background:swatch['#FDF8F0'],border:'1px solid #e8d0b0',borderLeft:'3px solid #8a5010',padding:'10px 13px',fontSize:proseFontSize(FS.md, isMobile),color:swatch.inkMag3}}>
            <strong style={{color:swatch['#8A5010']}}>No organized force.</strong> Defense relies on individual armed citizens. No command structure, no training, no coordinated response.
          </div>}
          {/* DS-DEF-5: what the town can actually field, in its own voice. Five lenses of
              one block at one position, UNDER the force cards they read (the block law, X-16). */}
          {forceLines.length>0&&<div style={{background:swatch['#FAF8F4'],border:'1px solid #d8c090',borderLeft:'4px solid #4a3a1a',padding:'9px 13px',marginTop:10}}>
            <ProseBlock lines={forceLines} settlementName={r.name} tier={r.tier}
              style={{fontSize:FS.sm,color:swatch.inkMag2,lineHeight:1.55,margin:0,fontStyle:'italic'}}/>
          </div>}
        </div>}
      </div>

      {/* ── VULNERABILITIES ───────────────────────────────────────────────── */}
      {/* T2-22/T2-23: no "First Survey" suffix (the Threat caption covers the page) and no
          empty-state line announcing an absence (R6). */}
      {defViolations.length>0
        &&<Section title={`Vulnerabilities (${defViolations.length})`} collapsible defaultOpen accent="#8b1a1a">
          {defViolations.map((v,i)=>{
            const crit=v.severity==='error'||v.severity==='critical';
            return <div key={i} style={{background:crit?'#fdf4f4':'#faf6ec',...edged(`1px solid ${crit?'#e8c0c0':'#e0c860'}`,`3px solid ${crit?'#8b1a1a':'#b8860b'}`),padding:'9px 13px',marginBottom:6}}>
              <div style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:crit?'#8b1a1a':'#7a5010',marginBottom:3}}>{crit?'Structural':'Warning'}</div>
              <div style={{fontSize:proseFontSize(FS.md, isMobile),color:crit?'#5a1a1a':'#4a3010',lineHeight:1.45}}>{v.reason}</div>
            </div>;
          })}
        </Section>}

      {/* ── SUPPORTING CAPABILITIES (collapsed reference, after the open facts: X-16 rung 5) ── */}
      <Section title="Supporting Capabilities" collapsible defaultOpen={false}>
        <div style={{display:'flex',flexDirection:'column',gap:6}}>
          {caps.map((cap,i)=>{
            /* R-5b item #20: the bare 0-100 digit beside this bar is the score's band word
               from the shared ladder. Arcane Support's status ("Present" / "None")
               is a presence read, not a grade, so there the band is the only word that says
               how good the bar actually is. (That row was called `Magical Capability` until
               review 10; the Overview's Systems Health row owns that name, and the two ask
               different questions — see `deriveSupportingCapabilities`.)
               ⛔ A ROW WHOSE STATUS IS ALREADY THE GRADE TAKES NO BAND (`STATUS_IS_THE_GRADE`
               above says which rows, and why). The first cure here folded the band only where
               its word EQUALLED the status, which stopped "Adequate … Adequate" but kept
               printing "Well-funded … Strong" and "Underfunded … Weak" — and "Critical …
               Weak" at econScore 20-24, two verdicts on one bar that disagree. The rule now
               keys on what the status IS, not on how it happens to be spelled.
               ⭐ AND THE DEFERRAL THIS COMMENT CARRIED IS CLOSED (ODQ §934.14). It recorded
               that the status ladder turned Critical below 25 while the shared ladder turned
               below 20, so this row's "Critical" could sit on the same tab as the Threat
               Assessment's "Economic Survival · Weak" — a disagreement the band fold above
               could not reach, because it lived in `deriveSupportingCapabilities` and was read
               by two OTHER surfaces. The owner ruled the band ladder canonical; the status
               ladder now reads `SCORE_BAND_CUTS` rather than restating digits, so the two
               cannot part again. The words, and the PDF's printed status, are unchanged
               except on 20-24, which now reads Underfunded on every surface at once. */
            const band = cap.score !== null && !STATUS_IS_THE_GRADE.includes(cap.label)
              ? statusCase(scoreBand(cap.score)) : null;
            /* ⛔ AND THE NOTE IS THE OTHER PLACE THE GRADE CAN LAND. Economic Backing's
               middle band reads status "Adequate" over the note "Adequate upkeep, some
               shortfalls." — the same word twice, one line apart, which the band rule above
               does not touch because it only decides the band. When the PROSE opens on the
               grade, the prose is the better place for it: it says the word once and then
               says what the word means. So the pill stands down and the note carries the
               grade. */
            const noteOpensOnStatus = typeof cap.note === 'string' && typeof cap.status === 'string'
              && cap.status.length > 0
              && new RegExp(`^${cap.status.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(cap.note.trim());
            return (
            <div key={i} style={{display:'flex',gap:12,alignItems:'flex-start',background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:`3px solid ${cap.color}`,padding:'8px 12px'}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:2}}>
                  <span style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:swatch.inkMag2}}>{cap.label}</span>
                  {!noteOpensOnStatus&&<span data-sf-cap-status="" style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:cap.color}}>{cap.status}</span>}
                  {cap.score!==null&&<div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:6}}>
                    <div style={{width:50,height:5,background:swatch['#E8DCC8'],overflow:'hidden'}}>
                      <div style={{height:'100%',width:`${Math.min(100,cap.score)}%`,background:cap.color}}/>
                    </div>
                    {band!==null&&<span data-sf-cap-band="" style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:cap.color,fontWeight:700}}>{band}</span>}
                  </div>}
                </div>
                <div style={{fontSize: proseFontSize(FS['11.5'], isMobile),color:swatch.inkMag3,lineHeight:1.4}}>{cap.note}</div>
              </div>
            </div>
            );
          })}
        </div>
      </Section>

      {/* DS-DEF-6 at defense.supportingCapabilities: how supply reaches this town and who
          holds its water, in its own voice. Two lenses of one block at one position; the
          capability rows above are untouched.
          ⛔ IT SITS OUTSIDE THE FOLD, AND THAT PLACEMENT IS THE POINT; since the block law
          (X-16) it sits UNDER the section rather than above it, still outside. The section is
          `collapsible defaultOpen={false}` and `Primitives.jsx:120` renders `{open &&
          children}`, so a child of it produces NO BYTES for a reader until the header is
          clicked. Drawn inside, this position was a sentence the registry called lit and no
          reader ever saw — the walker's reachability arm, the public-dossier guard and the
          registry law were all green over it, and only a render told the truth. The line is
          now the FRAMING of the fold rather than a thing inside it (the DS-HK-1
          arrangement), and the visibility arm in dossierMountRegistry.walker.test.js is what
          keeps it there. */}
      {supportingLines.length>0&&<div data-testid="defense-supporting-lines" style={{background:swatch['#FAF8F4'],border:'1px solid #d8c090',borderLeft:'4px solid #1a3a6a',padding:'9px 13px',...FLUSH}}>
        <ProseBlock lines={supportingLines} settlementName={r.name} tier={r.tier}
          style={{fontSize:FS.sm,color:swatch.inkMag2,lineHeight:1.55,margin:0,fontStyle:'italic'}}/>
      </div>}

    </div>
  );
}

export default React.memo(DefenseTab);
import { beastsReadinessOf } from '../../../domain/facts/beastsReadiness.js'; // P9 (RULING G22): the beasts grade read against the need; at the end of the file, so no cited line moves
import { institutionDescShown } from '../../../domain/display/institutionDescShown.js'; // SURVEY S-A-4: the one reader of a house's description; at the END, so no cited line moves
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js'; // DOORS 27 (X3): the threat caption's clause on re-judging is the closed Realm's; at the END, so no cited line moves
