/**
 * SettlementPDF: the printed dossier, whole. Cover, Contents, then the site's four tabs, each with a title sheet and its pages behind it, in the
 * order the site has them (OutputContainer.jsx :: TAB_GROUPS). Every page begins a new sheet; a page the variant or the record leaves out has no
 * row in Contents, none on its title sheet and no number, and a tab without pages has no title sheet (row 1475).
 *
 * WHAT THE DOCUMENT IS HANDED for its look (the caller, utils/generateSettlementPDF.js, hands it over by these names; all of it is plain and can
 * be cloned to the worker):
 *   sheetSize     'A4' or 'LETTER'; without it 'A4'.
 *   paper         'vellum' or 'plain'; without it 'vellum'. Plain is a white sheet: no leaf, no painting on the cover, no map on a title sheet.
 *   art           { leaves: { hair1, hair2, flesh1, flesh2 }, cover, titles: { Summary, Systems, World, Notes } }, each a string
 *                 'data:image/jpeg;base64,...' or null; without it null. A missing picture gives a sheet in the page's own tone, never an error.
 *   magic         the page "Magic" as the site shows it, or null: no page. Drawn by sections/Magic.jsx, which says its shape.
 *   ties          the part "Ties between the powers" as the site shows it, or null. Drawn by sections/PowerStructure.jsx.
 *   traditions    the rows of the page "Traditions" as the site shows it, or null. Drawn by sections/Traditions.jsx, which says their shape.
 * Its words come from:
 *   settlement    the record; aiSettlement, aiDailyLife, narrativeMode: the narrated copy; the rest is told beside each prop below.
 *
 * THE PLAYERS' PDF is `variant="players"` (variants.js :: PLAYERS_VARIANT): `settlement` is then a reader's copy, every line this document works out
 * for itself is worked out for a reader, and beside the look it takes `stateProse`, `governance`, `scope`, `threats`, `people`, `powers`, `ties`, `magic`, `traditions`, `townRumors`, `veiled`, `now` and
 * `creationDate` alone. Whatever else is handed is not looked at: no narrated copy, no campaign, no quote, no rite of the maker's library.
 *
 * WHAT A PAGE IS HANDED: `chapter`, one plain object. Every section takes it and hands it on, whole, to PageChrome and to ChapterBand:
 *   key           the page's own key ('overview', 'npcs', ...); `#chapter-<key>` is its place in the file.
 *   title         its printed name: the head of the page, "<settlement> . <title>, continued" at the head of its next sheets.
 *   no            its place among the pages that are printed, '01', '02', ...; it is printed nowhere.
 *   note          the passage a narration wrote for this page, or null.
 *   onPage(n)     told by the page's head which sheet it begins on; Contents and the title sheets print it.
 *   tab, tabs     the tab it stands under ('Summary', 'Systems', 'World', 'Notes') and every tab this document has.
 *   size, paper   'A4' or 'LETTER' (theme.js :: pageOf, bodyWidth), 'vellum' or 'plain'.
 *   leaves        the four leaves of vellum, or null.
 *   stood         Map, a list's name to the sheets its rows stood on: PageChrome.jsx :: movedOn and Again ask it whether a list runs on.
 *   personPage    Map, a person's id to the sheet their entry stands on: NotableNPCs writes it, NPCQuickRef prints it.
 * The two maps are made anew for each document. The worker lives on between two exports, so no module under src/pdf may keep such a map, and no
 * hook stands here: most print tests walk the tree by hand. A page drawn without a `chapter` is a bare A4 sheet with no head.
 */
import { Fragment } from 'react';
import { Document } from '@react-pdf/renderer'; import { keepAsTyped } from '../domain/display/townPrinted.js';
import { UNTITLED_SETTLEMENT } from '../domain/display/untitledSettlement.js';
import { PartTitle } from './primitives/PageChrome.jsx';
import { Cover } from './sections/Cover.jsx';
import { TableOfContents } from './sections/TableOfContents.jsx';
import { Overview } from './sections/Overview.jsx';
import { TonightAtTheTable } from './sections/TonightAtTheTable.jsx';
import { TONIGHT_COPY } from '../domain/summary/tonightSheet.js';
import { NPCQuickRef } from './sections/NPCQuickRef.jsx';
import { IdentityDailyLife } from './sections/IdentityDailyLife.jsx';
import { PowerStructure } from './sections/PowerStructure.jsx';
import { EconomicsTrade } from './sections/EconomicsTrade.jsx';
import { DefenseSecurity } from './sections/DefenseSecurity.jsx';
import { Services } from './sections/Services.jsx';
import { Institutions } from './sections/Institutions.jsx';
import { ResourcesProduction } from './sections/ResourcesProduction.jsx';
import { ViabilityAssessment } from './sections/ViabilityAssessment.jsx';
import { HistoryFounding } from './sections/HistoryFounding.jsx';
import { NotableNPCs } from './sections/NotableNPCs.jsx';
import { PlotHooks } from './sections/PlotHooks.jsx';
import { Relationships, relationshipsHold } from './sections/Relationships.jsx';
import { AIAppendix, appendixHolds } from './sections/AIAppendix.jsx';
import { SystemStateSnapshot } from './sections/SystemStateSnapshot.jsx';
import { FaithWar } from './sections/FaithWar.jsx';
import { Traditions } from './sections/Traditions.jsx';
import { Magic } from './sections/Magic.jsx';
import { Timeline as TimelineChapter } from './sections/Timeline.jsx';
import { TownRumors } from './sections/TownRumors.jsx';
import { buildViewModel } from './lib/viewModel.js';
import { variantSpecOf, shouldInclude, faithChapterVisible, dmRitesChapterVisible } from './variants.js';
import { markVeiled } from '../domain/display/galleryVeil.js';

/** The site's four tabs, in its order. */
const TABS = ['Summary', 'Systems', 'World', 'Notes'];

/** The chapters whose page opens on a narrated passage of its own (DossierNarrativeBanner.jsx). */
const NOTED = new Set(['economics', 'services', 'power', 'defense', 'npcs', 'history', 'resources', 'viability']);

export function SettlementPDF(props) {
  return variantSpecOf(props.variant).audience === 'players' ? drawn(whatPlayersAreHanded(props)) : drawn(props);
}

/** What the players' document looks at, by name; every other prop falls back to its default. */
function whatPlayersAreHanded({ settlement, variant, stateProse, governance, scope, threats, people, powers, ties, magic, traditions, townRumors, veiled, now, creationDate, sheetSize, paper, art }) {
  return { settlement, variant, stateProse, governance, scope, threats, people, powers, ties, magic, traditions, townRumors, veiled, now, creationDate, sheetSize, paper, art };
}

function drawn({
  settlement,
  aiSettlement = null,
  aiDailyLife = null,
  narrativeMode = false,
  // Campaign-state engine extras — when present, the PDF emits the
  // SystemStateSnapshot chapter (always) and the Timeline chapter
  // (canon mode only). When absent, both chapters are skipped — saved
  // settlements that pre-date this feature still export cleanly.
  systemState = null,
  eventLog = [],
  phase = 'draft',
  // The LIVE campaign world for this settlement ({ worldState, regionalGraph,
  // settlements?, nameById? }). Threaded ONLY for premium exports. When absent /
  // dormant the liveWorld slice resolves to null and the Faith & War chapter
  // renders nothing ⇒ byte-identical to a non-campaign export.
  campaign = null,
  // The faith premium seam, mirroring the screen's FaithSection. Only a premium /
  // elevated exporter unlocks the Faith & War chapter; a free / lapsed / anon
  // export keeps the DEFAULT (false) ⇒ no faith chapter, no deity names in the
  // PDF. The caller (the export surface) passes the tier result.
  faithUnlocked = false,
  // Audit recommendation: export variants, same engine underneath. Defaults to
  // canon_dossier (the previous behavior) so legacy callers that don't supply a
  // variant get exactly what they got before this feature landed.
  variant = 'canon_dossier',
  // Founder Lifetime exporters see a small parchment-gold "Founder
  // Edition" badge on the cover. Defaults false so historical PDFs
  // are unaffected.
  isFounder = false,
  // The cover's anti-scraping watermark. VERIFIED POSTURE (2026-07-30): NO
  // production caller passes true. The single-dossier purchase export passes
  // `false` explicitly (SingleDossierSuccessPage.jsx), and the three account
  // export surfaces (SettlementCard, ExportDraftButton, SettlementDetail) omit
  // it and take this default — so the watermark block in Cover.jsx is reachable
  // only from tests. Whether a purchase / anonymous export should carry it is an
  // open product call, recorded here, not a defect to re-find.
  isAnonymous = false,
  // The export date — injectable, mirroring the World Book cover (opts.now).
  // Null keeps the wall-clock read inside Cover, so legacy callers are unchanged.
  now = null,
  // The document's CreationDate. `now` is the printed COVER LABEL (a display
  // string); this is the metadata timestamp, and they are deliberately separate
  // props because they are separate facts — a cover can read "Cyfrin 1, 2026" in
  // a world calendar that no Date can express. react-pdf defaults this to
  // `new Date()`, so leaving it unset made every export of one unchanged
  // settlement differ in bytes. Null keeps that default: legacy callers unchanged.
  creationDate = null,
  // THE LOOK: told at the head of this file
  sheetSize = 'A4',
  paper = 'vellum',
  art = null,
  magic = null,
  ties = null,
  traditions = null,
  // ⭐ THE MOUNTED STATE PROSE (owner order "impliment every fix", 2026-09-18) — the
  // fifty-one sentence-rung dossier positions the SCREEN draws and this document carried
  // none of, as `{ tab: { mount: paragraph } }`. Built by the CALLER
  // (`utils/generateSettlementPDF.js` → `domain/display/stateProse/printProse.js`) on the
  // main thread and posted to the render worker as plain strings, so the corpus leaves stay
  // out of this bundle entirely — see `primitives/StateProse.jsx`.
  //
  // ⛔ A PROP AND NOT A VIEW-MODEL FIELD, deliberately: `pdf/lib/viewModel.js` is pinned
  // byte-for-byte by tests/pdf/__snapshots__/goldenViewModel.test.js.snap, and these
  // paragraphs have nothing to do with the view model's shape. Null keeps every legacy
  // caller — the campaign book, the foundry module, every hand-built test document —
  // byte-identical, because each chapter renders nothing for an absent map.
  stateProse = null,
  // The governance paragraph's primary stress, ranked by the CALLER (generators/stressPriority.js), as stateProse is:
  // src/pdf may not reach src/generators (the print boundary) and the domain may not either (MERGE-TRAIN, 2026-11-09).
  // Null: the paragraph takes the record's first stress.
  primaryStress = null,
  // ⭐ THE CARDS' QUOTES (S-G1; the chair's G1-5: the PDF worker carries no lines), `<kind>:<id>` → text and signature,
  // built by the CALLER (`utils/generateSettlementPDF.js` → `domain/voices/voicePlan.js :: printedQuotesOf`) on its own
  // thread and posted as plain data, never a liar's line. Null (every other caller): no card prints a quote.
  voiceQuotes = null,
  // WHAT EACH POWER SAYS: the power's name to its rows, `{ label, text }`, chosen by the CALLER and posted as plain strings, as
  // the quotes are. Null (every other caller): no card prints them.
  powerSays = null,
  // THE PERSON CARDS' TWO LINES (N-145 point 5 (a); PRINTED MEASURE 1): the card's id to its roots' line and bond's line,
  // built by the CALLER with the maker's page's own functions and posted as plain strings. Null: no card prints them.
  cardLines = null,
  // THE TOWN'S OWN RUMORS (N-145 point 5 (a); PRINTED MEASURE 1): the maker's tab's rumors, each `{ telling, heard, kind,
  // so, card: { tab, name } }`, built by the CALLER as plain strings. Null or empty: no chapter.
  townRumors = null,
  // THE DM'S RITES (POINT 128 U3 (b)): plain authored rows from the caller. An UNLIT town (no mirror) that has some prints
  // the Traditions chapter with ONLY these; a lit town is unchanged (its mirror alone, as before). Null: no rites.
  customTraditions = null,
  // FOR THE PLAYERS alone: who governs, the line on the culture, what is said of each threat, the people and the powers in the page's words, and the parts the maker hid by their group (display/galleryVeil.js), which a record's
  // copy to the worker loses and which are told to it again here.
  governance = null,
  scope = null,
  threats = null,
  people = null,
  powers = null,
  veiled = null,
}) {
  const variantSpec = variantSpecOf(variant);
  const players = variantSpec.audience === 'players';
  if (players && settlement) markVeiled(settlement, veiled || []);
  const safe = settlement || {}; keepAsTyped(safe); // what the maker typed is printed as typed (primitives/PrintText.jsx), as on the page
  const vm = buildViewModel({
    settlement, aiSettlement, aiDailyLife, narrativeMode,
    systemState, eventLog, phase, campaign,
    // the DM's own dossier carries the DM view (Power Structure's last block; design §9)
    ...(players ? {} : { dmView: true }),
    audience: players ? 'reader' : 'owner',
  });
  const useAi = vm.narrativeMode;
  const ctx = { phase, narrated: useAi, eventCount: eventLog?.length || 0 };
  const inc = (key) => shouldInclude(variantSpec.chapters[key], ctx);
  const showState    = inc('systemState'); // Foundations reads the settlement itself (row 1501)
  const showTimeline = inc('timeline');
  // The live "Faith & War" chapter — variant + canon gated, self-gating on the
  // dormant liveWorld slice, AND premium-gated (faithUnlocked). All three must
  // pass; a free/anon export (faithUnlocked=false) or a dormant slice ⇒ no
  // chapter ⇒ no deity names ⇒ byte-identical.
  const showFaithWar = faithChapterVisible({
    variant, phase, hasLiveWorld: !!vm.liveWorld, faithUnlocked,
    narrated: useAi, eventCount: eventLog?.length || 0,
  });
  // TRADITIONS: one page for every case, composed by the caller as the site shows it, a founding preview included (ORDER, ruling 7). The variant
  // says who prints it; where it does not, an UNLIT town (no mirror) still prints the DM's own rites, ONLY them, in every variant the owner reads
  // and in any phase (POINT 128 U3 (b), 128-S7 F6: variants.js :: dmRitesChapterVisible).
  const litTraditions = Array.isArray(safe.traditions) && safe.traditions.length > 0;
  const dmRitesOnly = !inc('traditions') && dmRitesChapterVisible({ variant, lit: litTraditions, dmRites: Array.isArray(customTraditions) ? customTraditions.length : 0 });
  const rites = !Array.isArray(traditions) ? null : inc('traditions') ? traditions : dmRitesOnly ? traditions.filter((rite) => rite.own) : null;
  // THE TOWN'S OWN RUMORS: the chapter's head is the page's own label, and the contents' row the same words
  const showRumors = inc('rumors') && Array.isArray(townRumors) && townRumors.length > 0;
  const rumorsHead = `Rumours in ${safe.name || 'this settlement'}`; // SPELLING 3 (K): the tab's own head
  const showMagic = inc('magic') && !!magic; // the caller's composed page
  // ONE LIST, in the order of the site's tabs, says which pages are printed, what they are called and what draws them (row 1475).
  const common = { settlement: safe, narrativeMode: useAi, vm };
  /** @type {Array<{ tab: string, key: string, title: string, draw: (chapter: any) => any }>} */
  const pages = [
    // ⛔ ONE HOME PER EXPORT (STYLE-RULINGS-2 B4, the chair's ruling (2) of 2026-11-09): a variant without History (campaign_state) prints
    // the tension descriptions and the historical character on the Overview in full; with it, the Overview carries their labels.
    inc('overview') && { tab: 'Summary', key: 'overview', title: 'Overview', draw: (chapter) => <Overview {...common} chapter={chapter} stateProse={stateProse} historyPrinted={inc('historyFounding')} historyNo={chapterNo('history')} scope={scope} /> },
    inc('tonightAtTheTable') && { tab: 'Summary', key: 'tonight', title: TONIGHT_COPY.title, draw: (chapter) => <TonightAtTheTable {...common} chapter={chapter} audience={variantSpec.audience} /> },
    showState && { tab: 'Summary', key: 'state', title: 'Foundations', draw: (chapter) => <SystemStateSnapshot {...common} chapter={chapter} /> },
    inc('plotHooks') && { tab: 'Summary', key: 'plotHooks', title: 'Plot hooks', draw: (chapter) => <PlotHooks {...common} chapter={chapter} stateProse={stateProse} /> },
    inc('institutions') && { tab: 'Systems', key: 'institutions', title: 'Institutions', draw: (chapter) => <Institutions {...common} chapter={chapter} voices={voiceQuotes} /> },
    inc('services') && { tab: 'Systems', key: 'services', title: 'Services', draw: (chapter) => <Services {...common} chapter={chapter} stateProse={stateProse} /> },
    inc('economicsTrade') && { tab: 'Systems', key: 'economics', title: 'Economics', draw: (chapter) => <EconomicsTrade {...common} chapter={chapter} stateProse={stateProse} /> },
    inc('resourcesProduction') && { tab: 'Systems', key: 'resources', title: 'Resources', draw: (chapter) => <ResourcesProduction {...common} chapter={chapter} stateProse={stateProse} /> },
    inc('powerStructure') && { tab: 'Systems', key: 'power', title: 'Power', draw: (chapter) => <PowerStructure {...common} chapter={chapter} stateProse={stateProse} primaryStress={primaryStress} governance={governance} powers={powers} ties={ties} voices={voiceQuotes} says={powerSays} /> },
    inc('defenseSecurity') && { tab: 'Systems', key: 'defense', title: 'Defence', draw: (chapter) => <DefenseSecurity {...common} chapter={chapter} stateProse={stateProse} threats={threats} /> },
    showMagic && { tab: 'Systems', key: 'magic', title: 'Magic', draw: (chapter) => <Magic settlement={safe} chapter={chapter} narrativeMode={useAi} page={magic} /> },
    inc('viabilityAssessment') && { tab: 'Systems', key: 'viability', title: 'Outlook', draw: (chapter) => <ViabilityAssessment {...common} chapter={chapter} stateProse={stateProse} magicPrinted={showMagic} /> },
    inc('npcQuickRef') && { tab: 'World', key: 'npcQuickRef', title: 'NPC quick reference', draw: (chapter) => <NPCQuickRef {...common} chapter={chapter} /> },
    inc('notableNpcs') && { tab: 'World', key: 'npcs', title: 'NPCs', draw: (chapter) => <NotableNPCs {...common} chapter={chapter} voices={voiceQuotes} lines={cardLines} people={people} /> },
    inc('relationships') && relationshipsHold(vm.relationships) && { tab: 'World', key: 'relationships', title: 'Relationships', draw: (chapter) => <Relationships {...common} chapter={chapter} stateProse={stateProse} /> },
    inc('identityDailyLife') && { tab: 'World', key: 'dailyLife', title: 'Daily life', draw: (chapter) => <IdentityDailyLife {...common} chapter={chapter} stateProse={stateProse} /> },
    rites && { tab: 'World', key: 'traditions', title: 'Traditions', draw: (chapter) => <Traditions settlement={safe} narrativeMode={useAi} chapter={chapter} page={rites} voices={voiceQuotes} /> },
    inc('historyFounding') && { tab: 'World', key: 'history', title: 'History', draw: (chapter) => <HistoryFounding {...common} chapter={chapter} stateProse={stateProse} voices={voiceQuotes} /> },
    showRumors && { tab: 'World', key: 'rumors', title: rumorsHead, draw: (chapter) => <TownRumors settlement={safe} chapter={chapter} narrativeMode={useAi} rumors={townRumors} head={rumorsHead} /> },
    // ⛔ THE FAITH PROSE HAS ONE HOME PER VARIANT, and this is where that is decided, because `inc` lives here and no chapter can see the
    // variant. Daily life carries it wherever the variant includes that chapter; `campaign_state` drops it and keeps this one, so there it is
    // fed here instead. Never both.
    showFaithWar && { tab: 'World', key: 'faithWar', title: 'Faith and war', draw: (chapter) => <FaithWar {...common} chapter={chapter} stateProse={inc('identityDailyLife') ? null : stateProse} /> },
    showTimeline && { tab: 'Notes', key: 'timeline', title: 'Timeline', draw: (chapter) => <TimelineChapter {...common} chapter={chapter} /> },
    inc('aiAppendix') && appendixHolds(vm) && { tab: 'Notes', key: 'aiAppendix', title: 'Guidance', draw: (chapter) => <AIAppendix {...common} chapter={chapter} /> },
  ].filter(Boolean).map((entry, i) => ({ ...entry, no: String(i + 1).padStart(2, '0') }));
  // A line that names a chapter by number asks here; a chapter that is not printed has none.
  const chapterNo = (key) => Number(pages.find((e) => e.key === key)?.no) || null;

  // WHAT THIS DOCUMENT ALONE KNOWS, made anew for each: the first sheet of every page (told by its head as the document is laid out, row 1477),
  // where a list's rows stood, where a person's entry stands.
  /** @type {Map<string, number>} */
  const firstSheet = new Map();
  const pageNoOf = (key) => firstSheet.get(key) || null;
  const tabs = TABS.filter((tab) => pages.some((p) => p.tab === tab));
  const leaves = paper === 'plain' ? null : art?.leaves || null;
  const frame = { tabs, size: sheetSize, paper, leaves, stood: new Map(), personPage: new Map() };
  /** What a page is handed: its shape is told at the head of this file. */
  const chapterOf = ({ key, no, title, tab }) => {
    const note = NOTED.has(key) && useAi ? vm.ai?.narrativeNotes?.[key] : null; // the page's own passages, on a narrated copy alone (row 1458)
    return { ...frame, key, no, title, tab, note: typeof note === 'string' && note.trim() ? note : null, onPage: (n) => { firstSheet.set(key, n); } };
  };
  const parts = tabs.map((tab) => ({ title: tab, chapters: pages.filter((p) => p.tab === tab).map(({ key, title }) => ({ key, title })) }));
  const name = safe.name || UNTITLED_SETTLEMENT;

  return (
    <Document
      title={`${safe.name || 'Settlement'}: Dossier`}
      author="SettlementForge"
      creator="SettlementForge"
      // Pinned rather than left to react-pdf's default 'react-pdf', so a paid
      // artifact's info dict names the product beside its engine instead of the
      // dependency alone. Truthful about both, and version-free by construction.
      producer="SettlementForge (react-pdf)"
      // undefined ⇒ react-pdf's own `new Date()` default, the pre-seam behaviour.
      creationDate={creationDate ? new Date(creationDate) : undefined}
      language="en-GB"
      subject={players ? 'Settlement dossier for the players' : `Settlement dossier${useAi ? ' (enhanced)' : ''}`}
    >
      {inc('cover') && <Cover settlement={safe} narrativeMode={useAi} vm={vm} isFounder={isFounder} isAnonymous={isAnonymous} players={players} now={now} size={sheetSize} paper={paper} art={art?.cover || null} />}
      {inc('toc') && <TableOfContents settlement={safe} narrativeMode={useAi} parts={parts} pageNoOf={pageNoOf} size={sheetSize} paper={paper} leaves={leaves} />}
      {parts.map((part) => (
        <Fragment key={part.title}>
          <PartTitle part={part} name={name} pageNoOf={pageNoOf} size={sheetSize} paper={paper} art={art?.titles?.[part.title] || null} />
          {pages.filter((p) => p.tab === part.title).map((p) => <Fragment key={p.key}>{p.draw(chapterOf(p))}</Fragment>)}
        </Fragment>
      ))}
    </Document>
  );
}

export default SettlementPDF;
