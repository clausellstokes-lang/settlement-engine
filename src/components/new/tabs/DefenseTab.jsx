import { MentionText } from '../../ProseParagraph.jsx';
import { defenceAsManned } from '../../../domain/facts/worksManned.js'; // ROUND 2 (6): the defence as the people there are could man it
import React from 'react'; import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js'; import { crisisNoteFor } from '../../../domain/crisis/crisisHooks.js'; // SOUTH ASIAN BUILD 1, U1
import { safetyLineSaidOnce } from '../../../domain/display/guardLineUnderTheLaw.js';
import '../../../styles/organicDevices.css'; import '../../../styles/organicSystems.css'; // THE NEW LOOK (LOOK SYSTEMS 3): the kit's sheet and the lane's own
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, SectionFold, Entry, GroupLabel, Rating, ClerksWord, Unfolded, Verb, labelWords } from '../../organic/Devices.jsx';

import {buildThreatAssessment, disasterReadinessScore, threatLabelPrinted} from '../../../domain/display/threatAssessment.js';
import { safetyShownOf, safetyAudienceOf } from '../../../domain/display/safetyShown.js'; // PAGE-1 SAFETY (F3a): the label, and the owner's line beside it
import {NarrativeNote} from '../NarrativeNote';
import { deriveArmedForces, blockListsCrime, criminalOpNote, deriveDefenseReadiness, deriveSupportingCapabilities, deriveGuardAssessment, deriveDefenseVulnerabilities, deriveSafetyLine, criminalOpMark, DEFENSE_STRESS_STATUS, FOOD_STORES_DOOR, foodEnduranceLine } from '../../../domain/display/defenseDisplay.js';
import { capabilityNameShown, capabilityStatusShown, crimeKindShown, criminalPowerNamed, organizedShown } from '../../../domain/display/defenceWordsShown.js';
import { NO_FORCE_LEAD, NO_FORCE_REST } from '../../../domain/display/noForceLine.js';
import EntityLink from '../../primitives/EntityLink.jsx';
import { safetySeverityOf } from '../../../domain/display/safetySeverity.js';
import { scoreWordPrinted } from '../../../domain/display/townText.js'; import { scoreBand } from '../../../domain/display/defenseScoreBands.js';
import { crisesNamed, leadingCrisisOf } from '../../../domain/display/crisesShown.js';
import { statusCase } from '../labelLadder.js';
// THE DEFENSE DESK IS REACHED THROUGH ITS ONE CALLER (ARM 2), shared with the public prose
// composer (SW-B7b): the reader owns all eight reads, each gated in its own statement.
import { defenseDeskRead, criminalRingNoteRead, orderLineStandsBeside } from '../defenseDeskRead.js';
import { criminalStructureOf } from '../deskHostArgs.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { headIn } from '../../../design/organic/deviceChoices.js'; // a head handed with its tally is spelled as the kit spells a head
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js'; // the look's link form (E-28 point 6)
// (the threat rows fold as the rebuilt Power tab's register rows do: the kit's fold, its summary the row's entry)
import { isVeiled } from '../../../domain/display/galleryVeil.js';
import { crisisSummaryForSurface } from '../../../domain/crisis/crisisSummaryVantage.js'; import { pickKeyOf } from '../../../domain/display/pickKey.js';
// THE FORCE CARD PRINTS A HOUSE AS THE ROSTER DOES (R3-TABS-5, the chair's ruling (a)): through the label seam.
// NAMES BUILD 2, unit 2 (CN-4): a force card's house through the door, handed the tab's settlement.
import { institutionDisplayNameShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
// THE ONE PARAGRAPH RENDERER (owner finding 2026-09-18). Every position on this tab used to
// map its drawn sentences to one `<p>` EACH, so a five-lens position printed five paragraphs
// that each opened on the town's name. The DRAW is unchanged: the lines handed over are the
// same strings `drawnAtMount` ruled on.
import { SystemsLines } from './systemsLook.jsx'; // ProseBlock's weave, drawn in the kit's type (the lane's shared part)
// (the old boxes' flush and ruled edges left with the boxes: the kit's blocks and folds draw their own rules)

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
 * threat rows above. ⚠ Its readings come from the STANDING roster, as the force cards below
 * do (`deriveArmedForces`, the print's reader too): what the town can field TODAY.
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

export function DefenseTab({ settlement:r, narrativeNote, publicDossier: publicDossierPassed, playerView: playerViewPassed}) {
  // PAGE-4 SAFETY-MOUNT (the chair's ruling of 15:58): the Safety line's audience is read from the two props AS PASSED, so an
  // omitted prop is a reader; every other use of the two flags keeps its default of false, exactly as the signature gave it.
  const publicDossier = publicDossierPassed === undefined ? false : publicDossierPassed;
  const playerView = playerViewPassed === undefined ? false : playerViewPassed;
  // The Armed Forces section's own open state is the kit's section fold's now (open on first paint, as before); the old
  // tab's phone floor (useIsMobile with proseFontSize) left with its inline sizes: the kit's sheet sets the type on a phone.
  const own = useOwnEdit(); const stands = useFieldStands(); const { editing } = useEditKit(); // QUILLS 1: the kit's reads, above the early return
  const has = useReaderHas(); // what only the GM sees
  if (!r) return null;
  if (!has('defense.posture')) return <ReadersDefence settlement={r} audience={publicDossierPassed ? 'reader' : 'owner'} safety={safetyShownOf(r, 'reader')} />;

  const d = defenceAsManned(r) || {};
  const scores = d.scores || {};
  const readiness = d.readiness || {label:'Unknown',color:'#9c8068',background:'#faf8f4',border:'#e0d0b0'};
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
  const orderBeside = orderLineStandsBeside(sp) && drawnAtMount(PUBLIC_ORDER_MOUNT, deskProse.publicOrder?.rung)?.sentence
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
    return organizedShown((key ? drawnAtMount(THREAT_MOUNT, threatProse[key])?.sentence : null) || null);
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

  // Score colour + band word come from the shared defenseScoreBands ladder
  // (R-5b item #20). The local twins that used to live here are deleted, so
  // OverviewTab, SummaryTab, this tab and the PDF cannot drift apart.

  // Threat assessment with expandable rows
  const threats = orderByName(buildThreatAssessment(r), (row) => threatLabelPrinted(row.label));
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

  // Military forces grouped, by the one reader the print uses: a ruined house is listed by neither
  const { fortifications: walls, standing: mainForces, contracted: mercForces, charter: charterForces, arcane: magicDef } = deriveArmedForces(r);
  const hasAnyForce = mainForces.length||mercForces.length||charterForces.length||magicDef.length;
  const hasAnyFort = walls.length > 0;

  // Criminal architecture data
  const crimInsts  = orderByName(sp.criminalInstitutions || [], (name) => criminalHouseNameShown(name, /** @type {never} */ (r))); // sorted before the notes are given out: a note two share prints under the first
  const crimeTypes = orderByName(sp.crimeTypes || [], (ct) => String(crimeKindShown(ct?.type)));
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
  const orderElevated = severity.key === 'dangerous' || severity.key === 'unsafe' || severity.key === 'controlled';

  // Stress military status — the shared DEFENSE_STRESS_STATUS set (pdf-4), so the
  // screen and the PDF defenseSlice raise the SAME active-military-status callouts.
  const STRESS_STATUS = DEFENSE_STRESS_STATUS;
  const activeStress = leadingCrisisOf(stresses.filter((s) => STRESS_STATUS[s?.type]))?.type; // ROUND 2 (5): the crisis that leads, by rank; every one is named below
  const crisesHere = crisesNamed(stresses);
  const stressStatus = activeStress ? STRESS_STATUS[activeStress] : null;
  const stressEntry  = stresses.find(s=>s?.type===activeStress);
  // #29 (STYLE-RULINGS §1(c)): Defence prints the watch's vantage of the crisis summary; the Crisis tab keeps the full text.
  const stressObj    = stressEntry ? { ...stressEntry, summary: crisisSummaryForSurface(stressEntry, r?.name, 'defence', undefined, pickKeyOf(r, r?.name), r) } : stressEntry;

  // Supporting capabilities (shared with the PDF viewModel)
  // T2-23: Economic Backing restated the Threat Assessment's Economic Survival row (one
  // economic-capacity read per page, R2); the row with prose under its bar stays.
  const caps = deriveSupportingCapabilities(r).filter((cap) => cap.label !== 'Economic Backing');
  const pageAudience = safetyAudienceOf({ publicDossier: publicDossierPassed, playerView: playerViewPassed }); // S-D-Y1-e: the one audience of the three readers below
  // THE MAKER'S OWN WORDS (QUILLS 1): the guard, the public order and each crime pattern take their marks and are printed as written
  const orderOwn = own(DEFENSE_ORDER, ['safetyDesc']);
  const orderMarks = { address: DEFENSE_ORDER, eyeAddress: 'block:defense.order', label: 'the public order', quill: true };
  const guardAssessment = deriveGuardAssessment(r, { audience: pageAudience, shipped: publicDossierPassed === true });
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
  // THE NEW LOOK (LOOK SYSTEMS 3): the card is the kit's entry. The copy's own line keeps its two reads in this file, as the
  // security census pins them: the presence test, and the margin under the name (a name with no line beneath it closes up).
  // THE FIVE GROUPS OF ARMS, A TO Z by their labels (LISTS 2, Part 11). What is said of the walls, or of their absence,
  // stands with the walls. Equal names among the standing forces are one, as before.
  const forceGroups = orderByName([
    { label: 'Fortifications', members: walls, after: <>
      {!hasAnyFort&&<p className="lk-prose lk-defense-none">
        <strong className="lk-strong">Unfortified.</strong>
      </p>}
      {/* DS-DEF-11: why the wall, or why not — beside the works themselves. */}
      {wallLine&&<p className="lk-prose lk-i lk-secondary"><MentionText text={organizedShown(wallLine)} /></p>}
    </> },
    { label: 'Local forces', members: mainForces },
    { label: 'Contracted forces', members: mercForces },
    { label: 'Monster response', members: charterForces },
    { label: 'Arcane defence', members: magicDef },
  ], (g) => g.label);
  // The public-order card's readings, each as the old card printed it (the label withheld where it says Moderate).
  const orderLabelShown = safetyLabel && !safetyLabel.includes('Moderate');

  return (
    <Surface as="article" className="lk-page lk-defense-page">
      <NarrativeNote note={narrativeNote} />

      {/* ── DEFENSE OVERVIEW HEADER: the readiness word, the guard's assessment beside it, and DS-DEF-1's posture in the
          town's own voice (the ground and prize lenses are cut, T2-21; the terrain and strategic-value chips are Resources'). ── */}
      <div className="lk-defense-posture">
        <p className="lk-fields__label">{labelWords('Defensive posture')}</p>
        <p className="lk-defense-posture__word"><Rating word={statusCase(readiness.label)} /></p>
        {(guardAssessment||own(DEFENSE_GUARD, ['guardEffectivenessDesc']))&&(editing||stands(DEFENSE_GUARD, ['guardEffectivenessDesc']))&&<>
          <p className="ek-part"><span className="lk-fields__label">{labelWords('Guard assessment')}</span><PartMarks address={DEFENSE_GUARD} eyeAddress="block:defense.guard" label="the guard assessment" quill /></p>
          {stands(DEFENSE_GUARD, ['guardEffectivenessDesc'])&&<p className="lk-prose"><FieldWords part={DEFENSE_GUARD} field={['guardEffectivenessDesc']}><MentionText text={writtenFor(sp, 'guardEffectivenessDesc') ?? guardAssessment} /></FieldWords></p>}
        </>}
        {postureLines.length>0&&<SystemsLines lines={postureLines.map(organizedShown)} settlementName={r.name} tier={r.tier} className="lk-defense-desk lk-i"/>}
      </div>

      {/* ── ACTIVE MILITARY STATUS (stress override): an entry, its posture the clerk's word, the kit's one rubric rule. ── */}
      {stressStatus&&<Entry className="lk-defense-status" crisis name={crisesHere.word} word={crisesHere.names}>
        {stressObj?.summary&&<p>{stressObj.summary}</p>}
        {/* WORDS-2, the tenth chair's RULING G6 #10 (one home): the crisis's own note ("if nothing is done") is printed by the
            Crisis tab, which the owner's own view registers (OutputContainer.jsx :: hasCrisisTab: not a player view, not a
            shared page); there this box leaves it to that tab. A player view and a shared page carry no Crisis tab, so they
            keep it here, exactly as before. */}
        {stressObj?.viabilityNote&&(playerView||publicDossier)&&<p className="lk-i">{churchLineShown(crisisNoteFor(r, stressObj), r)}</p>}
        {/* DS-DEF-8: what the override means for this town, in its own voice. */}
        <SystemsLines lines={statusLines.map(organizedShown)} settlementName={r.name} tier={r.tier} className="lk-i"/>
      </Entry>}

      {/* ── THREAT ASSESSMENT ────────────────────────────────────────────── */}
      <section className="lk-block lk-defense-threat">
        <SectionHead id="defense-threat">Threat Assessment</SectionHead>
        <div className="lk-defense-caption">{`How ready the settlement is for each threat.${doorClosed(DOOR.REALM) ? '' : ' As your campaign goes on, only Disasters and famine is judged again.'}`}</div>
        {/* ⛔ NO SENTENCE STACK ABOVE THE BARS (owner finding 3, 2026-09-18). DS-DEF-2's five
            readiness sentences used to print here as five paragraphs, one per row, ABOVE the
            rows they describe — so a reader had to pair sentence to bar by counting, and all
            five opened on the town's name. Each one now renders UNDER ITS OWN BAR. The caption
            above stays: it frames the bars, not the sentences. */}
        <div className="lk-defense-threats">
          {threats.map(({label,assess},i)=>{
            const sc = threatScores[label]||0;
            const badge = scoreWordPrinted(scoreBand(sc));
            const rowLine = threatSentenceFor(label);
            // The bar is the kit's rating: its word the band, its rule filled to the score (the census's register row).
            const rating = { word: badge, level: sc };
            return (
              // THE ROW, ALWAYS OPEN (NO FOLDS F9; the owner's words of 2026-12-21, "Remember there are no collapsible in the
              // dossier."): the row's entry (the label, the band and its rule, DS-DEF-2's line under it), then the assessment
              // and the funding note.
              <div key={i} className="lk-defense-at">
                <Unfolded summary={
                    <Entry name={threatLabelPrinted(label)} particulars={<Rating {...rating}/>}>
                      {/* DS-DEF-2 for THIS row, in the town's own voice, under the bar it is about.
                          A row whose pool the corpus is silent about shows nothing here (R-DST-K);
                          the bar, its band word and its assessment are untouched either way. */}
                      {rowLine&&<SystemsLines lines={[rowLine]} settlementName={r.name} tier={r.tier} className="lk-i"/>}
                    </Entry>
                }>
                  <p className="lk-prose"><MentionText text={assess} /></p>
                  {fundingNotes[label]&&<p className="lk-detail lk-i lk-secondary"><MentionText text={fundingNotes[label]} /></p>}
                </Unfolded>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── FOOD ENDURANCE (X-52, lane DEFENSE-3; the owner, 2026-11-03: "call it food endurance
          rather than siege endurance") — what the one food record's stores mean under siege,
          read by `foodEnduranceLine`, the leaf the PDF's defence chapter prints too. The months
          in store stay the Economy tab's row: the stores words are the door to it. */}
      {foodEndurance&&<p data-testid="defense-food-endurance" className="lk-prose lk-defense-food">
        <strong className="lk-strong">{foodEndurance.label}:</strong> {thorpePrinted(foodEndurance.before)}<EntityLink id={FOOD_STORES_DOOR.id} type={FOOD_STORES_DOOR.type} fallback={foodEndurance.door} verbatim style={LOOK_LINK_STYLE} />{thorpePrinted(foodEndurance.after)}
      </p>}

      {/* ── CRIMINAL ARCHITECTURE & PUBLIC ORDER ─────────────────────────── */}
      <SectionFold head="Crime and public order" id="defense-crime"
        open={orderElevated||crimStructure==='organized'||!!safetyShown.qualifier}>

          {/* Public order: the safety reading, the DM's own safetyDesc and the DS-DEF-3 line
              beside it (T2-20). The "Strong/Weak Public Order" headline and its badge restated
              the Internal Security bar above (1000/1000 one score, printed twice) and are cut;
              the first-survey stamp is said once on this page, in the Threat caption (T2-22). */}
          {(safetyLabel||sp.safetyDesc||orderBeside)&&<section className="lk-entry lk-defense-order">
            <div className="lk-entry__body">
              {/* The MATCH reads the raw label, the PRINT is cased: the same split the institution
                  seam draws. `safetyProfile.js` declares 'Very Safe' and composes
                  '<strain> — <Condition>'; rung 3 is sentence case on both halves. */}
              {orderLabelShown&&<p className="lk-entry__lead"><span className="lk-entry__name">{statusCase(safetyShown.band)}</span></p>}
              <div className="lk-entry__desc">
                {safetyShown.qualifier&&<p data-testid="defense-safety-beside-law" className="lk-i"><MentionText text={safetyShown.qualifier} /></p>}
                {/* THE DM'S FIELD, rendered exactly as before and BY IDENTITY. The corpus line sits
                    BESIDE it and never in its place. */}
                {sp.safetyDesc&&(stands(DEFENSE_ORDER, ['safetyDesc'])
                  ? <p className="ek-part"><FieldWords part={DEFENSE_ORDER} field={['safetyDesc']}><MentionText text={writtenFor(sp, 'safetyDesc') ?? safetyLine} /></FieldWords><PartMarks {...orderMarks} /></p>
                  : <TakenOut heading="Public order" {...orderMarks} />)}
                {orderBeside&&<p className="lk-i lk-secondary"><MentionText text={organizedShown(orderBeside)} /></p>}
              </div>
            </div>
          </section>}

          {/* Criminal structure classification. The classifier's own vocabulary is Title-Cased at its source
              (`defenseDisplay.js`: 'Semi-Organized Networks'), which is correct there and shouting here; rung 3
              cases it at the mount, as the readiness word above already does. The PDF's line says the same word. */}
          {csd&&<Entry className="lk-defense-structure" name={`Criminal structure: ${statusCase(csd.label)}`}>
            <p><MentionText text={csdNote} /></p>
          </Entry>}

          {/* T2-20's static "No organized criminal infrastructure detected…" line LEFT (SW-B7b,
              B10(a) item 6 by 15:2x's test): measured on 300 towns it printed on the shared page
              alone (37) and on no owner view (0, player and DM); the shared page now prints the
              owner's own DS-DEF-4 lens, shipped at the save. */}

          {/* Criminal institutions as power structures */}
          {crimInsts.length>0&&<div className="lk-defense-group">
            <GroupLabel>Criminal institutions</GroupLabel>
            {crimInsts.map((name,i)=>{
              // X-50 (BOILERPLATE ONCE): two operations that fall to the same note (the
              // catch-all, or two names one rule matches) print it on the first row only.
              const note = crimInsts.slice(0, i).some(prev => criminalOpNote(prev) === criminalOpNote(name))
                ? null : criminalOpNote(name);
              // BAR6-CRIME (f), LAW 8's 8e.crime (C8633): the operation's own house on the live roster, and the mark its
              // card prints ("Stopped by the siege."), said before its note, as the Institutions tab says it
              const mark = criminalOpMark(r, name);
              return (
                <Entry key={i} className="lk-defense-op" name={criminalHouseNameShown(name, /** @type {never} */ (r))}>
                  {mark&&<p className="lk-strong">{mark}</p>}
                  {note&&<p><MentionText text={note} /></p>}
                </Entry>
              );
            })}
          </div>}

          {/* The criminal faction as ONE line, by name (T2-20): its description lives on Power's
              roster and the capture state is Power's. ⛔ AND SO DOES ITS STRENGTH (R3-TABS, cut #816,
              the chair's ruling (c)): the band printed here was the faction's stored `powerLabel`,
              stale against the faction's own figure on 1,105 of 3,247 factions at aac79b808 ("Thieves'
              Guild · Minor" beside the Power tab's 18, which the generators' ladder calls Significant). */}
          {crimFaction&&criminalPowerNamed(crimFaction.faction)&&<div className="lk-strong lk-defense-underworld">
            Criminal power: <MentionText text={crimFaction.faction} structural />
          </div>}

          {/* Crime types — as enforcement challenges, not economic statistics */}
          {crimeTypes.length>0&&<div className="lk-defense-group">
            <GroupLabel>Kinds of crime</GroupLabel>
            {crimeTypes.map((ct,i)=>{
              // X-50 (BOILERPLATE ONCE; the soak dry run's R2): a pattern whose description
              // repeats a sentence the public-order paragraph above already printed (a slave
              // revolt's "Active armed conflict between revolt participants …") keeps its name
              // and the rest of its description; the sentence is said once, up there.
              const desc = sentencesNotIn(crimeLineShown(ct.desc, r), orderOwn ? '' : safetyLine); // SOUTH ASIAN BUILD 1, U1
              const at = itemPartAddress('crimePattern', ct);
              const described = own(at, ['desc']) ? stands(at, ['desc']) : !!desc;
              return (
                <Entry key={i} name={<><MentionText text={crimeKindShown(ct.type)} />{ct.desc&&at&&<PartMarks address={at} label={ct.type} quill />}</>}>
                  {described&&<p><FieldWords part={at} field={['desc']}><MentionText text={writtenFor(ct, 'desc') ?? wholeSentencesWithin(desc, 200)} /></FieldWords></p>}
                </Entry>
              );
            })}
          </div>}

          {/* DS-DEF-4: the shape of the crime and how far it has reached, in the town's own
              voice. Two lenses of one block at one position, UNDER the operations, faction and
              patterns they read (the block law, X-16). */}
          {criminalLines.length>0&&<SystemsLines lines={criminalLines.map(organizedShown)} settlementName={r.name} tier={r.tier} className="lk-defense-desk lk-i"/>}

          {/* VERIFIER F11 (X-2): the order & crime plot hooks print on the Plot Hooks tab only. */}

      </SectionFold>

      {/* ── ARMED FORCES & FORTIFICATIONS: a section fold kept open on first paint, its head carrying the tally. ── */}
      <SectionFold id="defense-forces" head={headIn('Armed Forces and Fortifications')}>
          {forceGroups.map(({label,members,after})=><React.Fragment key={label}>
            {members.length>0&&<ForceGroup label={label} members={members} settlement={r} audience={publicDossierPassed ? 'reader' : 'owner'} at={forceAddressOf(label)}/>}
            {after}
          </React.Fragment>)}
          {!hasAnyForce&&<p className="lk-prose lk-defense-none">
            <strong className="lk-strong">{NO_FORCE_LEAD}</strong> {NO_FORCE_REST}
          </p>}
          {/* DS-DEF-5: what the town can actually field, in its own voice. Five lenses of
              one block at one position, UNDER the force cards they read (the block law, X-16). */}
          {forceLines.length>0&&<SystemsLines lines={forceLines.map(organizedShown)} settlementName={r.name} tier={r.tier} className="lk-defense-desk lk-i"/>}
      </SectionFold>

      {/* ── VULNERABILITIES ───────────────────────────────────────────────── */}
      {/* T2-22/T2-23: no "First Survey" suffix (the Threat caption covers the page) and no
          empty-state line announcing an absence (R6). Each a kit's entry, its kind its name. */}
      {defViolations.length>0
        &&<SectionFold head={`Vulnerabilities (${defViolations.length})`} id="defense-vulnerabilities">
          {orderByGroup(defViolations,{groupOf:violationWordOf,nameOf:(v)=>v.reason}).flatMap((g)=>g.members).map((v,i)=>{
            return <Entry key={i} name={violationWordOf(v)}><p><MentionText text={v.reason} /></p></Entry>;
          })}
        </SectionFold>}

      {/* ── SUPPORTING CAPABILITIES (collapsed reference, after the open facts: X-16 rung 5) ── */}
      <SectionFold head="Supporting Capabilities" open={false} id="defense-supporting">
          {orderByName(caps,(cap)=>capabilityNameShown(cap.label)).map((cap,i)=>{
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
              ? scoreWordPrinted(scoreBand(cap.score)) : null;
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
            // The bar is the kit's rating (the census's register row): the band its word, the rule filled to the score.
            const rating = cap.score!==null ? { word: band!==null ? <span data-sf-cap-band="">{band}</span> : null, level: Math.min(100,cap.score) } : null;
            return (
              <Entry key={i} name={capabilityNameShown(cap.label)} particulars={<>
                {!noteOpensOnStatus&&capabilityStatusShown(cap)&&<span data-sf-cap-status="" className="lk-defense-part"><ClerksWord>{capabilityStatusShown(cap)}</ClerksWord></span>}
                {rating&&<span className="lk-defense-part"><Rating {...rating}/></span>}
              </>}>
                <p><MentionText text={cap.note} /></p>
              </Entry>
            );
          })}
      </SectionFold>

      {/* DS-DEF-6 at defense.supportingCapabilities: how supply reaches this town and who
          holds its water, in its own voice. Two lenses of one block at one position; the
          capability rows above are untouched.
          ⛔ IT SITS OUTSIDE THE FOLD, AND THAT PLACEMENT IS THE POINT; since the block law
          (X-16) it sits UNDER the section rather than above it, still outside. The section is
          shut on first paint (`open={false}`), so a child of it is a sentence no reader sees
          until the head is pressed. Drawn inside, this position was a sentence the registry
          called lit and no reader ever saw: the walker's reachability arm, the public-dossier
          guard and the registry law were all green over it, and only a render told the truth.
          The line is the FRAMING of the fold rather than a thing inside it (the DS-HK-1
          arrangement), and the visibility arm in dossierMountRegistry.walker.test.js is what
          keeps it there. */}
      {supportingLines.length>0&&<SystemsLines lines={supportingLines.map(organizedShown)} settlementName={r.name} tier={r.tier} testId="defense-supporting-lines" className="lk-defense-desk lk-i"/>}

    </Surface>
  );
}

export default React.memo(DefenseTab);
import { beastsReadinessOf } from '../../../domain/facts/beastsReadiness.js'; // P9 (RULING G22): the beasts grade read against the need; at the end of the file, so no cited line moves
import { institutionDescShown } from '../../../domain/display/institutionDescShown.js'; // SURVEY S-A-4: the one reader of a house's description; at the END, so no cited line moves
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js'; // DOORS 27 (X3): the threat caption's clause on re-judging is the closed Realm's; at the END, so no cited line moves
import PartMarks, { FieldWords, TakenOut, useFieldStands } from '../../editKit/PartMarks.jsx'; import { useOwnEdit } from '../../editKit/ownEdit.js'; import { useEditKit } from '../../editKit/EditKitContext.jsx'; import { itemPartAddress } from '../../../domain/editKit/partFields.js'; import { DEFENSE_GUARD, DEFENSE_ORDER } from '../../../domain/editKit/kinds/defense.js'; // QUILLS 1: the kit on Defence; at the end of the file, so no cited line moves
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 2, Part 11; at the end of the file, so no cited line moves
/** A vulnerability's word as its entry prints it. @param {any} v */
const violationWordOf = (v) => (v.severity==='error'||v.severity==='critical' ? 'Critical' : 'Warning');
import { criminalHouseNameShown } from '../../../domain/display/criminalHouseNameShown.js'; // one house, one name: a listed operation under its house's printed name; at the END, so no cited line moves
import { crimeLineShown, sentencesNotIn, wholeSentencesWithin } from '../../../domain/display/crimeKindsShown.js'; // the lines of a kind of crime, as the print says them too; at the END, so no cited line moves
export { sentencesNotIn, wholeSentencesWithin } from '../../../domain/display/crimeKindsShown.js'; // moved to the leaf the print reads
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed

/** One force: its name as the roster prints it, and its own line. @param {{ inst: any, settlement: any, audience: string }} props */
function ForceCard({ inst: i, settlement: r, audience }) {
  return (
    <Entry className={i.desc ? 'lk-defense-force' : 'lk-defense-force lk-defense-force--bare'} name={institutionDisplayNameShownIn(i, /** @type {never} */ (r))}>
      {i.desc&&<p>{institutionDescShown(i, r, { audience })}</p>}
    </Entry>
  );
}
/**
 * One of the five groups of arms, its label over its own ForceCards A to Z: drawn by this page, and by the dossier's search for a
 * group it found (DossierSearchResults.jsx), as an entry whose name is the way to it (`onOpen`). `at`: the group's address on this page.
 * @param {{ label: string, members: any[], settlement: any, audience: string, at?: string, onOpen?: (() => void) | null }} props
 */
export function ForceGroup({ label, members, settlement, audience, at, onOpen = null }) {
  const cards = (
    <>{orderByName(members,(m)=>institutionDisplayNameShownIn(m, /** @type {never} */ (settlement))).map((m,i)=><ForceCard key={i} inst={m} settlement={settlement} audience={audience}/>)}</>
  );
  if (onOpen) return <Entry name={<Verb onAction={onOpen}>{label}</Verb>}>{cards}</Entry>;
  return <div className="lk-defense-group" id={at}><GroupLabel>{label}</GroupLabel>{cards}</div>;
}
import { forceAddressOf } from '../../../domain/dossier/searchPlaces.js'; // the addresses the search opens this page at
import { writtenFor } from '../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a field stands where the page prints that field
import { READER_FORCES } from '../../../domain/display/gmOnly.js'; import { FORCE_GROUPS } from '../../../domain/dossier/dossierSearchPages.js'; import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves

/**
 * THE READER'S PAGE: the safety word, and the walls, gates, towers, watches and garrisons that stand, each with its own text. With none of them the
 * page is not in the strip (dossier/readerTabs.js). @param {{ settlement: any, audience: string, safety: any }} props
 */
function ReadersDefence({ settlement: r, audience, safety }) {
  const stands = deriveArmedForces(r);
  return (
    <Surface as="article" className="lk-page lk-defense-page">
      {safety.band && <div className="lk-defense-posture"><p className="lk-fields__label">{labelWords('Safety')}</p><p className="lk-defense-posture__word">{statusCase(safety.band)}</p></div>}
      <section className="lk-block" id="defense-forces">
        {FORCE_GROUPS.filter(([key]) => READER_FORCES.includes(key) && stands[key].length > 0).map(([key, label]) => (
          <ForceGroup key={key} label={label} members={stands[key]} settlement={r} audience={audience} at={forceAddressOf(label)} />
        ))}
      </section>
    </Surface>
  );
}
