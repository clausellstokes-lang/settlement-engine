import React, { useMemo } from 'react'; import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { defenceAsManned } from '../../../domain/facts/worksManned.js'; // ROUND 2 (6): the defence as the people there are could man it
import { terrainPrinted } from '../../../domain/display/printedNames.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicOverview.css';
import { crisisHookFor } from '../../../domain/crisis/crisisHooks.js';
// THE STRESSORS DESK IS REACHED THROUGH ITS ONE CALLER (ARM 2), shared with the public prose
// composer (SW-B7b): the reader owns the public branch and the conditions read.
import { stressorsDeskRead } from '../stressorsDeskRead.js';
// THE GENERAL DESK IS REACHED THROUGH ITS ONE CALLER, never imported here: its blocks live
// on seven tabs and the registry's ARM 2 admits exactly one call site per desk. The reader
// owns the §885.3 public gate and the desk's own primary-stress read.
import { generalDeskLines } from '../generalDeskRead.js';
import { overviewStressesOf } from '../deskHostArgs.js';
// The two glance facts the removed DM Summary tab alone carried (X-5 / T1-1), gated (SW-B7b).
import { overviewIdentityOf } from '../overviewIdentity.js';
import { populationTrendBand } from '../../../domain/display/trendLens.js'; // DS-POP-3 · the annex's own named reader
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
// FREE: `stressorsCore.js` is already in the first-paint closure, so reaching its canonical
// normalizer costs no additional bytes. Its sibling `stressorDynamics.js` is NOT — that one
// drags 29 modules / 602 KB, which is why the synergy and counterforce lenses stay dark.
import { normalizeStressor } from '../../../domain/worldPulse/stressorsCore.js';
import { swatch, EMPTY_VALUE } from '../../theme.js';
import { Ti } from '../Primitives';
import { statusCase, tokenCase } from '../labelLadder.js';
import { formatCount } from '../../../domain/formatNumber.js';
import {PROSPERITY_COLORS} from '../tabConstants';
// Wave-2 M2: safety severity delegated to the total chokepoint. deriveFoodBalance
// is NOT re-imported — the walk-lane fold removed the Food Deficit line that used it.
import { safetySeverityOf } from '../../../domain/display/safetySeverity.js';
import { safetyShownOf, safetyAudienceOf } from '../../../domain/display/safetyShown.js'; // PAGE-1 SAFETY (F3a): the label, and the owner's line beside it
import { SYSTEMS_HEALTH_ROWS, scoreWordOf } from '../../../domain/display/systemsHealthShown.js';
import { deriveMagicRelianceView, magicRowsGated } from '../../../domain/display/dossierViewModel.js'; import { arrivalSceneShown } from '../../../domain/display/arrivalSceneShown.js';
import { magicMeasuresApartLine } from '../../../domain/display/magicMeasuresApart.js';
import { prosperityInCrisisLine } from '../../../domain/display/prosperityInCrisis.js';
import { foodWordShown } from '../../../domain/display/foodWordShown.js';
import { sharesSentence } from '../../../domain/display/sharedSentence.js'; // BIRTH-1 D2b
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { DEVICE_CHOICES } from '../../../design/organic/deviceChoices.js';
import { Surface } from '../../organic/Manuscript.jsx';
import { SheetHead, SectionHead, SectionFold, SituationRegister, Entry, ClerksWord, CommaLine, Quotation, DeviceRule, Verb,
  labelWords } from '../../organic/Devices.jsx';

import {NarrativeNote} from '../NarrativeNote';
import SteadingsSection from './SteadingsSection.jsx';
import { TONIGHT_COPY } from '../../../domain/summary/tonightSheet.js'; // the trigger opens the one Tonight sheet (TRIM-2 request 4)
// The pointer's label, inline: the crisis page's composer (crisisPage.js :: CRISIS_PAGE_COPY.pointer) is the tab's chunk.
const CRISIS_POINTER = 'Go to Crisis';

/**
 * THE OVERVIEW IN THE NEW LOOK (LOOK SUMMARY 1, 2026-12-14; the owner's order "get rid of the old look now in favor for
 * the new look on all surfaces", T-21 point 3). Rebuilt IN PLACE to the form of the look's Overview sample
 * (samples/look/LookOverview.jsx :: OverviewPage), drawn with the kit's devices (organic/Devices.jsx) and its sheets
 * (organicDevices.css, and this tab's own organicOverview.css). Every read below is the read the old tab made, through
 * the same helpers, in the same order; what changed is the drawing: the identity strip is the sheet head, each section a
 * section head the floating list reads (an `h2.lk-sechead__text` with an address), the status tags and the score bars
 * one situation register, a card an entry, the reason a quotation, a control a verb. The words are the old tab's; the
 * register's labels and "Governed by" take the owner's colon (Devices.jsx :: labelWords), the heads the owner's case
 * (deviceChoices.js :: headCase). A colour the old tab drew with no word goes to an entry as `todayStripe`, so the
 * owner's accent decides whether it is drawn.
 */

/** A score row: the band word, and the bar's fill as the rating's level (the old ScoreRow's clamp, unchanged). */
function scoreRowOf(label, score) {
  const n = Math.min(100, Math.max(0, score || 0));
  return { label, word: scoreWordOf(score), level: n };
}

/**
 * A status row (the old StatusTag): RUNG 3 CASES ITS OWN VALUE (ODQ §934.22 item 4), cased here once. Its note, where a
 * crisis lowered the word or the owner's line stands beside it, under its own test id. `accent` is the colour the old tag
 * drew with no word: the register draws none (the rating's word carries the band).
 */
function statusRowOf({ label, value, testId = null, note = null, noteTestId = 'overview-prosperity-in-crisis' }) {
  const word = statusCase(value) || EMPTY_VALUE;
  return {
    label,
    word: testId ? <span data-testid={testId}>{word}</span> : word,
    note: note ? <span data-testid={noteTestId}>{note}</span> : null,
  };
}

/**
 * The two Overview positions the mount registry routes. Bound once each: the reachability
 * arm counts string LITERALS under src/components, and the banner id is drawn once PER
 * CRISIS inside the loop below — still one position on the page-set.
 */
const CRISIS_MOUNT = 'overview.crisisBanners';
const CONDITIONS_MOUNT = 'overview.activeConditions';
const STRESSOR_MOUNT = 'overview.stressorLifecycle';

/**
 * The world stressor this settlement is inside, normalized — or null in a world that has
 * not been played. A world stressor names its settlements in `affectedSettlementIds`, so
 * this is a membership SELECTION, not a derivation; the FIRST match is the one the block's
 * two lenses describe, because the corpus writes one sentence per lens and not a list.
 * @param {{stressors?: unknown}|null|undefined} worldState
 * @param {unknown} settlementId
 */
function worldStressorFor(worldState, settlementId) {
  if (settlementId == null) return null;
  const all = Array.isArray(worldState?.stressors) ? worldState.stressors : [];
  const mine = all.find((s) => {
    const ids = Array.isArray(s?.affectedSettlementIds) ? s.affectedSettlementIds : [];
    return ids.some((id) => String(id) === String(settlementId));
  });
  return mine ? normalizeStressor(mine) : null;
}

/**
 * ProseParagraph.jsx :: MentionText, in the look's link form (lookLink.js :: LOOK_LINK_STYLE), as the rebuilt tabs mirror
 * it: the same `linkMentions` segments the words; a link is drawn in the look's form, never made or unmade here.
 */
function OverviewMentions({ text: said, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId: null, structural });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}

/**
 * THE ONE PARAGRAPH RENDERER (owner finding 2026-09-18), as ProseBlock.jsx weaves it: the drawn sentences become one
 * paragraph and the repeated opening name stands down to the tier noun. The DRAW is unchanged: the lines handed over are
 * the strings `drawnAtMount` ruled on. Italic as the old block set them.
 */
function OverviewProse({ lines, settlementName, tier, testId }) {
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p data-testid={testId} className="lk-overview-prose lk-i"><OverviewMentions text={paragraph} /></p>;
}

export function OverviewTab({ settlement:r, narrativeNote, onNavigateTab, onOpenTableView, publicDossier: publicDossierPassed, playerView: playerViewPassed, worldState = null}) {
  // PAGE-4 SAFETY-MOUNT (the chair's ruling of 15:58): the Safety line's audience is read from the two props AS PASSED, so an
  // omitted prop is a reader; every other use of the two flags keeps its default of false, exactly as the signature gave it.
  const publicDossier = publicDossierPassed === undefined ? false : publicDossierPassed;
  const playerView = playerViewPassed === undefined ? false : playerViewPassed;
  // THE STRESS LIST AND THE GENERAL DESK, BOTH LIFTED ABOVE THE EARLY RETURN (rules-of-hooks).
  // ⭐ WHY THE DESK IS MEMOISED (ARCH §4.1, X-F9, SEAM car 3g): this call composes eleven of the
  // desk's blocks through `composeStateProse`; the memo is insurance taken before the cost exists.
  const stresses = overviewStressesOf(r); // deskHostArgs.js: shared with the public prose composer (SW-B7b)
  // EDIT TABS 1, unit (4): the kit's two reads, above the early return (rules-of-hooks); inert on every page but the maker's own
  const stands = useFieldStands(); const has = useReaderHas(); // what only the GM sees
  const { editing, laid } = useEditKit(); const own = useOwnEdit();
  // ⛔ `stresses` IS DELIBERATELY NOT A DEPENDENCY, AND DELIBERATELY NOT ITSELF A `useMemo`: it is a
  // pure function of `r`, and the writer-reach register attributes a read differently inside a hook.
  const overviewDesk = useMemo(() => generalDeskLines(r, {
    publicDossier, playerView, publicSite: 'general:overview', stresses, populationTrend: populationTrendBand(r?.populationHistory),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }).overview, [r, publicDossier, playerView]);
  if (!r) return null;
  // The Crisis tab is the DM's (OutputContainer registers it off a player or public view): the
  // pointer opens it there, and only there.
  const crisisDoor = !publicDossier && !playerView && typeof onNavigateTab === 'function';

  const eco = r.economicState || {};
  const dp = defenceAsManned(r) || {};
  const scores = scoresAsShown(r, dp.scores) || {}; // P9 (G22): the Monster Defense bar read against the need
  const magicReliance = deriveMagicRelianceView(r);
  const magicApart = magicMeasuresApartLine(r); // PAGE-1 MAGIC: what reliance and capability each count, where they sit apart
  const foodWord = foodWordShown(r); // the food word's one home (SURFACES-2 item 1)
  const prosperityInCrisis = prosperityInCrisisLine(r);
  const via = r.economicViability || {};
  const sp = eco.safetyProfile || {};
  // PAGE-1 SAFETY (F3a; the chair's ruling of 11:24): the Safety label as born, and ON THE OWNER'S PAGE ONLY the one line
  // beside it where Foundations' Law & order stands two or more steps away, or the record holds what the label could not
  // see. A gallery, shared or player page is a reader: the born label alone, byte for byte (safetyShown.js fails closed).
  const safetyShown = safetyShownOf(r, safetyAudienceOf({ publicDossier: publicDossierPassed, playerView: playerViewPassed }));
  const hist = r.history || {};
  const ra = r.resourceAnalysis || {};
  // THE IDENTITY LINE (SW-B7b): composed owner-side; a shared page prints the line shipped at
  // the save (`overview:identity`), never one read from the fields its projection strips.
  const { scope: scopeLine, governs } = overviewIdentityOf(r, { publicDossier });
  // THE STRESSOR DESK, read ONCE per render through its one caller and routed by the mount
  // registry. THE PUBLIC BRANCH (STYLE-RULINGS-2 B10(a), SW-B7b): a shared page prints the rungs
  // the owner's player view drew here, shipped at the owner's save (`stressors:overview`); an
  // unstamped record is the SILENT desk.
  const stressorProse = stressorsDeskRead(r, {
    publicDossier, playerView, publicSite: 'stressors:overview', stresses, tier: r?.tier,
    // DS-STR-2. The CALLER selects (a world stressor is keyed to the settlement by
    // `affectedSettlementIds`) and normalizes through the kernel's own `normalizeStressor`.
    // Campaign-only, so the shared page never prints it (owner-only, the chair's ruling).
    worldStressor: worldStressorFor(worldState, r?.id),
  });
  // ⛔ THE DESK'S `crisisFraming` RUNG IS NOT DRAWN HERE, and it must never be: it speaks only
  // when `stresses` is EMPTY, and this list renders only inside the ACTIVE CRISIS block below
  // (owner order 2026-09-17, "Fix the contradiction").
  const crisisSectionLines = [
    drawnAtMount(CRISIS_MOUNT, stressorProse.crisisArity),
  ].map((d) => d?.sentence).filter(Boolean);
  const stressorLines = [
    drawnAtMount(STRESSOR_MOUNT, stressorProse.worldStressorLifecycle),
    drawnAtMount(STRESSOR_MOUNT, stressorProse.worldStressorOrigin),
  ].map((d) => d?.sentence).filter(Boolean);
  const conditionLines = [
    drawnAtMount(CONDITIONS_MOUNT, stressorProse.conditionSeverity),
    drawnAtMount(CONDITIONS_MOUNT, stressorProse.conditionDirection),
    drawnAtMount(CONDITIONS_MOUNT, stressorProse.conditionArchetype),
    drawnAtMount(CONDITIONS_MOUNT, stressorProse.conditionProvenance),
    drawnAtMount(CONDITIONS_MOUNT, stressorProse.conditionDuration),
  ].map((d) => d?.sentence).filter(Boolean);
  // ⭐ UNDER A CRISIS THE CONDITION IS THE CRISIS (chair ruling T1-3, rubric R2): the card carries ONE
  // condition line, the DIRECTION lens; the own block below stays for a played-world condition (R7).
  const conditionCardLine = !has('overview.crisisCourse') ? null : drawnAtMount(CONDITIONS_MOUNT, stressorProse.conditionDirection)?.sentence
    || conditionLines[0] || null;
  // THE PRESSURE SENTENCE has one home per page: under a crisis it is the card's last line (T1-3);
  // with no crisis it stands alone (T1-7), and it yields when it is the notable connection's
  // phrasing word for word (O-10) or tells the same pair's story (X-50; BIRTH-1 D2b's one home,
  // domain/display/sharedSentence.js; this drop stays for places born before the draw's cure).
  const pressureShared = sharesSentence(r?.pressureSentence, r?.prominentRelationship?.phrasing);
  // THE MAKER'S OWN PRESSURE LINE (QUILLS 1) is printed whatever it says; the forged one leaves with a tie the maker reworded
  const pressureOwn = own(PRESSURE, ['pressureSentence']);
  const pressureLine = has('overview.pressure') && r?.pressureSentence && (pressureOwn || (!pressureShared
    && r.pressureSentence !== r?.prominentRelationship?.phrasing))
    ? churchLineShown(r.pressureSentence, r) : null; // R1 CRISIS: a crisis's line by what stands here
  const pressureMarks = { address: PRESSURE, eyeAddress: 'block:overview.pressure', label: 'the pressure line', quill: true };
  /** The pressure line as either of its two places prints it. @param {Record<string, unknown>} props */
  const pressure = (props) => (stands(PRESSURE, ['pressureSentence'])
    ? <p {...props} className={`${props.className || ''} ek-part`.trim()}><FieldWords part={PRESSURE} field={['pressureSentence']}><OverviewMentions text={writtenFor(r, 'pressureSentence') ?? pressureLine} /></FieldWords><PartMarks {...pressureMarks} /></p>
    : <TakenOut heading="Pressure" {...pressureMarks} />);
  // THE NOTABLE CONNECTION IS A TIE SAID AGAIN: it takes that tie's own marks, and leaves with words the maker reworded
  const phrasing = r?.prominentRelationship?.phrasing;
  const saidTie = (Array.isArray(r?.relationships) ? r.relationships : []).find((t) => saysAgain(phrasing, t?.tension) || saysAgain(phrasing, t?.description));
  const saidTieAt = saidTie ? cardPartAddress('relationship', saidTie) : null;
  const connection = has('overview.connection') && phrasing && (!laid || laid.prominentRelationship?.phrasing);

  const quarrels = has('overview.conflicts') ? r.conflicts || [] : [];
  // THE GENERAL DESK, read ONCE per render THROUGH ITS ONE CALLER. `healthLines`, `conflictLines`,
  // `warningLines`, `connectionLines`, `originLines` and `situationLine` are deliberately NOT taken
  // (owner order 2026-09-17; chair rulings T1-6, T1-8, T1-9, T1-10): their registry rows glance.
  const {
    siteLines, populationLine,
    // DS-POP-3's band is READ HERE and handed over whole: `populationTrendBand` is the annex's
    // own named reader, and its cost belongs in this lazy tab chunk.
  } = overviewDesk;

  // THE SHEET HEAD (the identity strip): the name; the kind, the population, the road, the age; the terrain where the
  // owner's choice sets it (deviceChoices :: terrainPlace, 'particulars' moves it up into the formula line, L5). Each fact
  // is one particular, so the line wraps between facts and never splits one (the phone fix, ODQ §934.103).
  const terrainInHead = DEVICE_CHOICES.terrainPlace === 'particulars';
  const particulars = [
    <span className="lk-overview-caps">{TIER_LABELS[r.tier] || r.tier}</span>,
    <span data-testid="overview-identity-fact">population {formatCount(r.population)}</span>,
    r.config?.tradeRouteAccess ? <span data-testid="overview-identity-fact" >{tokenCase(r.config.tradeRouteAccess.replace(/_/g,' '))}</span> : null,
    hist.age ? <span data-testid="overview-identity-fact">{hist.age} {Number(hist.age) === 1 ? 'year' : 'years'} old</span>
      : hist.age === 0 ? <span data-testid="overview-identity-fact">Newly founded</span> : null,
    terrainInHead && ra.terrain ? <span>{terrainPrinted(ra.terrain)}</span> : null,
  ].filter(Boolean).map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>);
  const headLines = (
    <>
      {/* DS-POP-3 at `overview.populationDirection`: the direction of the roll, silent until the ring carries two readings. */}
      {populationLine&&has('overview.trend')&&<p className="lk-head__line lk-i">{populationLine}</p>}
      {/* X-5 / T1-1: the culture scope phrase and who governs (governing name · stability). "GOVERNED BY" ON A ROW OF ITS OWN
          (FIXES 6, (GB); the owner's word of 2026-12-19, "Governed by should be in its own row"): the culture's sentence keeps its
          row, and the governing line stands under it in the head's own line; drawing alone, the words as served. Its separating
          dot ends the line before a fold and never begins one (FIXES 6, (T7)): the dot is held to the word before it. */}
      {scopeLine&&<p data-testid="overview-identity-line" className="lk-head__line">{scopeLine}</p>}
      {governs&&<p data-testid="overview-identity-governs" className="lk-head__line">
        <span className="lk-head__label">{labelWords('Governed by')}</span>{' '}{governs.split(' · ').slice(0, has('overview.stability') ? undefined : 1).map((w, i) => <React.Fragment key={i}>{i > 0 && <><span className="lk-overview-dot">{' ·'}</span>{' '}</>}<OverviewMentions text={w} /></React.Fragment>)}
      </p>}
      {/* THE SPATIAL LAYOUT IS CUT FROM THIS PAGE (the owner, 2026-11-01, X-37); `spatialLayout` stays in the record. */}
      {/* the town's character in the kit's curly marks (FIXES 6, (T7) (b)), as the History tab's quotation prints them */}
      {hist.historicalCharacter&&(stands(CHARACTER, ['historicalCharacter'])
        ? <p className="lk-head__line lk-i ek-part">{'\u201C'}<FieldWords part={CHARACTER} field={['historicalCharacter']}>{writtenFor(hist, 'historicalCharacter') ?? withStop(thorpePrinted(hist.historicalCharacter))}</FieldWords>{'\u201D'}<PartMarks {...CHARACTER_MARKS} /></p>
        : <TakenOut heading="Character" {...CHARACTER_MARKS} />)}
      {!terrainInHead&&ra.terrain&&<CommaLine items={[terrainPrinted(ra.terrain)]} />}
    </>
  );
  // The Table View trigger, moved here from the removed DM Summary tab (X-5). Router-gated on the flag.
  const headControls = typeof onOpenTableView==='function' ? <Verb onAction={onOpenTableView}>{TONIGHT_COPY.open}</Verb> : null;

  // THE SYSTEMS HEALTH REGISTER: the status tags, then the bars, each run A to Z by its labels (LISTS 2, Part 4).
  const knownRows = [ // the two words a stranger is told in the street
    statusRowOf({ label: 'Prosperity', value: eco.prosperity, note: prosperityInCrisis }),
    statusRowOf({ label: 'Safety', value: safetyShown.band }),
  ];
  const healthRows = [...orderByName([
    statusRowOf({ label: 'Prosperity', value: eco.prosperity, accent: PROSPERITY_COLORS[eco.prosperity], note: prosperityInCrisis }),
    statusRowOf({ label: 'Safety', value: safetyShown.band, accent: safetySeverityOf(sp.safetyLabel).color, note: safetyShown.qualifier, noteTestId: 'overview-safety-beside-law' }),
    statusRowOf({ label: 'Outlook', value: via.viable===false?'Not Viable':via.viable===true?'Viable':EMPTY_VALUE, accent: via.viable===false?swatch.danger:via.viable===true?swatch['#1A5A28']:undefined }),
    statusRowOf({ label: printedGroupingOf('Defense'), value: dp.readiness?.label, accent: dp.readiness?.color }),
    // RELIANCE ON MAGIC, THE ONE READING (lane MAGIC, chair ruling 2, 2026-11-03): the view model's one reading, in the
    // word the Magic tab and Foundations print; the shared magic gate removes it where magic does not work. PAGE-1 MAGIC
    // (F3c): where this word and the Magical Capability bar sit on opposite sides, its note says what each counts.
    ...magicRowsGated(r, [{ key: 'magicReliance' }]).map(() => statusRowOf({
      label: 'Reliance on magic', value: magicReliance.word, accent: swatch.magic, testId: 'overview-magic-reliance', note: magicApart, noteTestId: 'overview-magic-apart',
    })),
  ], (row) => row.label), ...orderByName([
    // Military Might and Internal Security are CUT (owner addendum X-13, 2026-10-30; X-1, R2). ONE PREDICATE, ASKED ONCE
    // (lane MAGIC, chair ruling 1): the bars are a LIST handed to the shared magic gate.
    ...magicRowsGated(r, SYSTEMS_HEALTH_ROWS).map(({ label, key }) => scoreRowOf(label, scores[key])),
    // Owner order (2026-07-22): Food Security replaces the Enforcement Ratio. THE FOOD WORD HAS ONE HOME (SURFACES-2
    // item 1): the band the Tonight sheet, Daily Life and the PDF print; the bar keeps the resilience score's magnitude.
    ...(foodWord ? [{ label: 'Food security', word: statusCase(foodWordPrinted(foodWord.label)), level: Math.min(100,Math.max(0,eco.foodSecurity.resilienceScore||0)) }] : []),
  ], (row) => row.label)];

  // EDIT TABS 1, unit (4): a tension's head (its eye and quill by its veil address, History's kind; its sentence through the kit,
  // so it reads one way on both tabs, G-T7) and a conflict's head (its eye and its quill, named by its head as this tab prints it); each
  // card's marks first in its line in Edit mode, last out of it. A bare-sentence tension has no address and no mark.
  const tensionHead = (t) => {
    const address = cardPartAddress('tension', t);
    const desc = address && typeof t?.description === 'string' ? ['description'] : null;
    const marks = address ? <PartMarks address={address} label={tensionOf(t, r).label} eye quill={!!desc} /> : null;
    return <>{editing&&marks}<span className="lk-overview-plain">{desc ? (stands(address, desc) && <FieldWords part={address} field={desc}><OverviewMentions text={tensionDescriptionShown(r,t)} /></FieldWords>) : <OverviewMentions text={withStop(typeof t==='object'?tensionDescriptionShown(r,t):t)} />}</span>{!editing&&marks}</>;
  };
  const conflictHead = (c) => {
    const address = cardPartAddress('conflict', c);
    const marks = address ? <PartMarks address={address} label={`${c.parties?.[0]} against ${c.parties?.[1]}`} eye quill={!!c.issue || !!c.stakes} /> : null;
    return <>{editing&&marks}<OverviewMentions text={`${c.parties?.[0]} against ${c.parties?.[1]}`} structural />{!editing&&marks}</>;
  };

  return (
    <Surface as="article" className="lk-page lk-overview-page">
      <NarrativeNote note={narrativeNote} />

      <div data-testid="overview-identity-row">
        <SheetHead name={r.name} particulars={particulars} lines={headLines} controls={headControls} />
      </div>

      {/* ── THE PLACE (chair ruling T1-2; rubric R5): the arrival scene, frozen at generation and printed verbatim; it
            ENDS on the arrival scene (OWNER-WORDS-DOSSIER item 2). A scene opening on a one-letter word keeps a word-space
            after the raised initial (SW-9). ── */}
      {r.arrivalScene&&(
        <section className="lk-block" data-testid="overview-place">
          <SectionHead id="overview-place">{<>{headIn('Arrival scene', DEVICE_CHOICES.headCase)}<PartMarks address={ARRIVAL} label="Arrival scene" spoken="the arrival scene" eyeAddress="block:overview.arrival" eyeSpoken="the arrival scene" quill={typeof r.arrivalScene === 'string'} /></>}</SectionHead>
          {stands(ARRIVAL, ['arrivalScene'])&&<div className="lk-prose">
            <p className={/^[A-Za-z]\s/.test(writtenFor(r, 'arrivalScene') ?? r.arrivalScene)?'lk-dropcap lk-overview-lone lk-i':'lk-dropcap lk-i'} data-testid="overview-place-arrival"><FieldWords part={ARRIVAL} field={['arrivalScene']}>{sceneWithItsSpace(writtenFor(r, 'arrivalScene') ?? thorpePrinted(arrivalSceneShown(r.arrivalScene, r)))}</FieldWords></p>
          </div>}
        </section>
      )}

      {/* ── ACTIVE CRISIS: THE ONE-LINE POINTER (docs/DESIGN_CRISIS_TAB.md, ONE HOME). The DM-only tab is absent from a
            player or public view, so there the record's own summary and hook stay here. "Hook:" prints only over a hook
            (STYLE-RULINGS-2 B10(a)). The condition's direction and the pressure sentence close the block, each once. ── */}
      {stresses.length>0&&(
        <section id={READERS_CRISIS_PLACE} className="lk-block lk-overview-crisis">
          <DeviceRule variant="rubric" />
          <p className="lk-overview-crisis-line" data-testid="overview-crisis-pointer">
            <ClerksWord>{stresses.length > 1 ? 'Active crises' : 'Active crisis'}</ClerksWord>
            <span className="lk-overview-crisis-name"><OverviewMentions text={crisesInOneSentence(stresses.map(v=>v.label||v.type).filter(Boolean))} structural /></span>
            {crisisDoor&&<Verb onAction={()=>onNavigateTab('crisis')}>{CRISIS_POINTER}</Verb>}
          </p>
          {!crisisDoor&&stresses.map((v,i)=>{ const hook=crisisHookFor(r,v); return (
            <Entry key={i} name={null} todayStripe={v.colour} lines={hook?[{ label: 'Hook', value: hook }]:[]}>{crisisStoryOf(r,v)}</Entry>
          );})}
          {(conditionCardLine||pressureLine)&&<div className="lk-prose lk-detail">
            {conditionCardLine&&<p className="lk-i">{thorpePrinted(conditionCardLine)}</p>}
            {pressureLine&&pressure({ 'data-testid': 'overview-crisis-pressure' })}
          </div>}
          {has('overview.crisisCourse')&&crisisSectionLines.length>0&&<OverviewProse lines={crisisSectionLines} settlementName={r.name} tier={r.tier}/>}
        </section>
      )}

      {/* ── SYSTEMS HEALTH: the status words, the three score bands and Food Security, one register. The vintage framing
            is the second sentence of the head's "?" (copy/sectionHelp.js :: SYSTEMS_HEALTH_VINTAGE). ⛔ NO SENTENCE LIST
            UNDER THE BARS (owner order 2026-09-17): the row `overview.systemsHealth` glances. ── */}
      {has('overview.health') ? <SectionFold head="Systems Health" id="overview-health">
        <SituationRegister rows={healthRows} />
      </SectionFold> : <section className="lk-block" data-testid="overview-known"><SituationRegister rows={knownRows} /></section>}

      {/* ── THE SITE LINES (OWNER-WORDS-DOSSIER item 2): DS-GEN-13 and DS-GEN-17, each trimmed to its first clause by
            the reader. NO heading of its own (the owner vetoed one, 2026-11-09); dark on a public dossier (§885.3). ── */}
      {siteLines.length>0&&(
        <section className="lk-block" data-testid="overview-site-lines">
          <OverviewProse lines={siteLines} settlementName={r.name} tier={r.tier}/>
        </section>
      )}

      {/* ── CURRENT TENSIONS & CONFLICTS ── */}
      {(hist.currentTensions?.length>0||quarrels.length>0)&&(
        <SectionFold head={has('overview.conflicts') ? 'Tensions and Conflicts' : 'Current Tensions'} id="overview-tensions">
          {hist.currentTensions?.map((t,i)=>isNameOnlyCard('tension', t) ? <NameOnlyCard key={`t${i}`} kind="tension" card={t} /> : (
            <Entry key={`t${i}`} name={tensionHead(t)}>
              {t.factions?.length>0?<p className="lk-entry__line"><span className="lk-entry__label">{labelWords('Sides')}</span> {t.factions.map((f,j)=><React.Fragment key={j}>{j>0&&' · '}<OverviewMentions text={sideShown(f)} structural/></React.Fragment>)}</p>:null}
            </Entry>
          ))}
          {/* worst first by the word this page prints, then A to Z by the first party */}
          {conflictsWorstFirst(quarrels).map((c,i)=>(
            <Entry key={`c${i}`} name={conflictHead(c)} word={conflictWordOf(c)}>
              {c.issue&&stands(cardPartAddress('conflict', c), ['issue'])?<p><FieldWords part={cardPartAddress('conflict', c)} field={['issue']}>{writtenFor(c, 'issue') ?? thorpePrinted(c.issue)}</FieldWords></p>:null}<PointPeopleLine settlement={r} conflict={c} reader={publicDossier||playerView} />
            </Entry>
          ))}
        </SectionFold>
      )}

      {/* ── PRESSURE (no crisis; T1-7). DS-GEN-5's situation line is CUT (T1-8, R2). ── */}
      {stresses.length===0&&pressureLine&&(
        <section className="lk-block">
          {pressure({ className: 'lk-overview-prose lk-i' })}
        </section>
      )}

      {/* ── SETTLEMENT ORIGIN: WHY IT IS HERE (T1-8): settlementReason is the one home, shown OPEN. ── */}
      {r.settlementReason&&(
        <SectionFold head={<>{headIn('Settlement Origin', DEVICE_CHOICES.headCase)}<PartMarks address={ORIGIN} label="Settlement Origin" spoken="settlement origin" eyeAddress="block:overview.origin" eyeSpoken="settlement origin" quill={Array.isArray(r.settlementReason) || typeof r.settlementReason === 'string'} /></>} id="overview-origin">
          <Quotation lines={Array.isArray(r.settlementReason)
            ? r.settlementReason.map((line, j) => ({ line, j })).filter(({ j }) => stands(ORIGIN, ['settlementReason', j])).map(({ line, j }) => <FieldWords key={j} part={ORIGIN} field={['settlementReason', j]}>{writtenFor(r.settlementReason, j) ?? line}</FieldWords>)
            : typeof r.settlementReason === 'string'
              ? (stands(ORIGIN, ['settlementReason']) ? [<FieldWords key="o" part={ORIGIN} field={['settlementReason']}>{writtenFor(r, 'settlementReason') ?? Ti(r.settlementReason)}</FieldWords>] : [])
              : [writtenFor(r.settlementReason, 'primary') ?? Ti(r.settlementReason?.primary||r.settlementReason)]} />
        </SectionFold>
      )}

      {/* ── NOTABLE CONNECTION: the phrasing is the one home (T1-9); the cross-tab jump (THE BASE RECONCILIATION MAP
            SURFACE 1) falls back to nothing when no navigator is wired. ── */}
      {connection&&(
        <section className="lk-block">
          <SectionHead id="overview-connection"><>{headIn('Notable connection', DEVICE_CHOICES.headCase)}{saidTieAt && <PartMarks address={saidTieAt} label={`${saidTie.npc1Name} and ${saidTie.npc2Name}`} eye quill />}</></SectionHead>
          <p className="lk-overview-prose lk-i"><OverviewMentions text={writtenFor(r.prominentRelationship, 'phrasing') ?? phrasing} /></p>
          {onNavigateTab&&<p className="lk-overview-verbs"><Verb onAction={()=>onNavigateTab('relationships')}>Go to Relationships</Verb></p>}
        </section>
      )}

      {/* "Geography & Resources", "Structural Issues", "Suggestions", the Spatial Layout and the Institutions collapsible
          are CUT (T1-10, READER-R1, X-37, T1-15). */}

      {/* ── COHERENCE NOTES (G5): sole web render site of the generation-frozen coherenceNotes record; the contradictions
            first. DS-GEN-7's lines are CUT (T1-10, R2). ── */}
      {(r.coherenceNotes?.length||0)>0&&(
        <section className="lk-block">
          <SectionHead id="overview-coherence">What the facts leave out</SectionHead>
          {r.coherenceNotes?.filter(n=>n.severity==='contradiction').map((note,i)=>(
            <Entry key={`x${i}`} name={null} todayStripe={swatch['#8B3A1A']}>{writtenFor(note, 'note') ?? coherenceNotePrinted(note.note||Ti(note))}</Entry>
          ))}
          {r.coherenceNotes?.filter(n=>n.severity!=='contradiction').map((note,i)=>(
            <Entry key={`n${i}`} name={null} todayStripe={swatch['#1A3A8B']}>{writtenFor(note, 'note') ?? coherenceNotePrinted(note.note||Ti(note))}</Entry>
          ))}
        </section>
      )}

      {/* ── W-LIFECYCLE: remnant / ancient-ruin banners + the steadings orbit (renders NOTHING for a world without
            lifecycle state); campaign-only, at the foot of the page (X-16 rung 6). ── */}
      <SteadingsSection settlement={r} publicDossier={publicDossier} playerView={playerView} />

      {/* ── THE WORLD STRESSOR (DS-STR-2): dark until the world is played; campaign-only. ── */}
      {stressorLines.length>0&&(
        <section className="lk-block">
          <SectionHead id="overview-outside">The pressure from outside</SectionHead>
          <OverviewProse lines={stressorLines} settlementName={r.name} tier={r.tier}/>
        </section>
      )}

      {/* ── ACTIVE CONDITIONS (DS-CND-1): five lenses over the first active condition, one block at one position. ── */}
      {stresses.length===0&&conditionLines.length>0&&(
        <section className="lk-block">
          <SectionHead id="overview-conditions">What the settlement is living through</SectionHead>
          <OverviewProse lines={conditionLines} settlementName={r.name} tier={r.tier}/>
        </section>
      )}
    </Surface>
  );
}

export default React.memo(OverviewTab);
import { scoresAsShown } from '../../../domain/facts/beastsReadiness.js'; // P9 (RULING G22): the scores as printed (the beasts grade read against the need); at the end of the file, so no cited line moves
import { tensionDescriptionShown } from '../../../domain/display/tensionDescriptionShown.js'; // R6 (RULING-R, the eleventh chair): the scarcity tension names its good; at the end of the file, so no cited line moves
import { TIER_LABELS } from '../design'; // N-134 point 2 (f): the size's one word ("Thorpe"), as the Summary prints it; at the end of the file, so no cited line moves
import PartMarks, { FieldWords, TakenOut, useFieldStands } from '../../editKit/PartMarks.jsx'; import { useOwnEdit } from '../../editKit/ownEdit.js'; import { saysAgain } from '../../../domain/editKit/ownWords.js'; import { useEditKit } from '../../editKit/EditKitContext.jsx'; import { cardPartAddress } from '../../../domain/editKit/partFields.js'; import { OVERVIEW_ARRIVAL as ARRIVAL, OVERVIEW_ORIGIN as ORIGIN, OVERVIEW_PRESSURE as PRESSURE, HISTORY_CHARACTER as CHARACTER, CHARACTER_MARKS } from '../../../domain/editKit/kinds/overview.js'; import { headIn } from '../../../design/organic/deviceChoices.js'; import { tensionOf } from './historyView.js'; // EDIT TABS 1, unit (4): the kit on the Overview; at the end of the file, so no cited line moves
import { NameOnlyCard, isNameOnlyCard } from '../../dossier/NameOnlyCard.jsx'; // EDIT PAGE 3, G-P2: a card served by its name alone; at the end of the file, so no cited line moves
import { crisesInOneSentence } from '../../../domain/summary/tonightSheet.js'; import { coherenceNotePrinted } from '../../../domain/display/coherenceNotePrinted.js'; import { crisisNamePrinted } from '../../../domain/display/crisisNamePrinted.js'; import { withStop, foodWordPrinted } from '../../../domain/display/townText.js'; import { printedGroupingOf } from '../../../data/categoryVocabulary.js'; // SPELLING 2, unit (ii): the one print step of "Defense"; at the end, so no line-keyed row moves
import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { orderByName } from '../../../design/organic/lookOrder.js'; import { conflictsWorstFirst, conflictWordOf } from './power/conflictsView.js'; // LISTS 2, Part 4; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { READERS_CRISIS_PLACE } from '../../../domain/dossier/searchPlaces.js'; // where a reader's search opens this page at the crisis; at the end of the file, so no cited line moves
import PointPeopleLine from './PointPeopleLine.jsx'; // who stands for each power in a conflict; at the end of the file, so no cited line moves
import { writtenFor } from '../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a field stands where the page prints that field
import { sideShown } from '../../../domain/display/sideShown.js'; // each side's first letter raised; at the end of the file, so no cited line moves

/** The arrival scene as printed. Where it opens on a one-letter word ("A child runs past you") the space after the big first letter stands in an
 *  element of no width: a browser drops a plain one after a floated letter, and gave "Achild" to whoever copied the scene or had it read aloud.
 *  @param {string} scene */
function sceneWithItsSpace(scene) {
  const said = townPrinted(scene);
  return /^[A-Za-z] /.test(said) ? <>{said[0]}<span className="lk-overview-space">{'\u00a0'}</span>{said.slice(2)}</> : said;
}
import { crisisStoryOf } from '../../../domain/crisis/crisisStory.js'; // R1 CRISIS: the crisis's account as the Crisis page says it
import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
