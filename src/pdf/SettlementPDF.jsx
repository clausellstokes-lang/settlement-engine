/**
 * SettlementPDF — top-level Document tree.
 *
 * Order: THE DOSSIER'S OWN GROUP ORDER (BUILD-W2-BLOCKLAW, X-17; OutputContainer.jsx ::
 * TAB_GROUPS). Cover → Contents → SUMMARY (Overview, Tonight at the Table, Current State,
 * Plot Hooks) → SYSTEMS (Services, Institutions, Economics, Resources, Power, Defense,
 * Viability) → WORLD (NPC Quick Reference, Notable NPCs, Relationships, Identity & Daily
 * Life, Traditions, History, Faith & War) → NOTES (Timeline) → optional AI Appendix, kept
 * last as an appendix. The chapters that are printed are numbered 01, 02, ... in
 * document order: one that is left out leaves no hole (row 1475).
 *
 * The legacy Summary page was removed — Overview already carries everything
 * the one-pager held, and the duplication was confusing readers.
 *
 * Props
 *   settlement     — raw settlement object from the save / store
 *   aiSettlement   — narrative payload (thesis, factionBlurbs, npcs …) when
 *                    the user is viewing the AI lens. Optional.
 *   aiDailyLife    — { dawn, morning, midday, evening, night } prose blobs.
 *                    Optional. Drives the Daily Life chapter when present.
 *   narrativeMode  — true if the export should pull narrative content where
 *                    available. Drives the Cover badge and chapter accents.
 */
import { Document } from '@react-pdf/renderer'; import { keepAsTyped } from '../domain/display/townPrinted.js';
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
import { AIAppendix } from './sections/AIAppendix.jsx';
import { SystemStateSnapshot } from './sections/SystemStateSnapshot.jsx';
import { FaithWar } from './sections/FaithWar.jsx';
import { Traditions } from './sections/Traditions.jsx';
import { Timeline as TimelineChapter } from './sections/Timeline.jsx';
import { TownRumors } from './sections/TownRumors.jsx';
import { buildViewModel } from './lib/viewModel.js';
import { PDF_VARIANTS, shouldInclude, faithChapterVisible, dmRitesChapterVisible } from './variants.js';

/** The chapters whose page opens on a narrated passage of its own (DossierNarrativeBanner.jsx). */
const NOTED = new Set(['economics', 'services', 'power', 'defense', 'npcs', 'history', 'resources', 'viability']);

export function SettlementPDF({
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
}) {
  const safe = settlement || {}; keepAsTyped(safe); // what the maker typed is printed as typed (primitives/PrintText.jsx), as on the page
  const vm = buildViewModel({
    settlement, aiSettlement, aiDailyLife, narrativeMode,
    systemState, eventLog, phase, campaign,
    // the DM's own dossier carries the DM view (Power Structure's last block; design §9)
    dmView: true,
  });
  const useAi = vm.narrativeMode;
  const variantSpec = PDF_VARIANTS[variant] || PDF_VARIANTS.canon_dossier;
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
  // THE TRADITIONS register (07B, T-5). A LIT town: variant/canon gated AND self-gating on the settlement.traditions
  // MIRROR (the FaithWar off-state precedent). An UNLIT town (no mirror): the DM's own rites, ONLY them, in every variant
  // the owner reads and in any phase (POINT 128 U3 (b), 128-S7 F6: variants.js :: dmRitesChapterVisible); with none, no chapter.
  const litTraditions = Array.isArray(safe.traditions) && safe.traditions.length > 0;
  const dmRitesOnly = dmRitesChapterVisible({ variant, lit: litTraditions, dmRites: Array.isArray(customTraditions) ? customTraditions.length : 0 });
  const showTraditions = (litTraditions && inc('traditions')) || dmRitesOnly;

  // ToC entries — must match the chapters actually rendered below, which
  // are now variant-gated. Build by filtering against the same `inc()`
  // helper so the ToC and the rendered set never diverge.
  // THE CHAPTERS THAT ARE PRINTED ARE THE ONES THAT ARE NUMBERED (row 1475): one list, in
  // document order, gives each its number, its name in Contents and what its section is handed.
  // THE TOWN'S OWN RUMORS: the chapter's head is the page's own label, and the contents' row the same words
  const showRumors = inc('rumors') && Array.isArray(townRumors) && townRumors.length > 0;
  const rumorsHead = `Rumours in ${safe.name || 'this settlement'}`; // SPELLING 3 (K): the tab's own head
  /** @type {Map<string, number>} each chapter's first page, told by its head as the document is laid out (row 1477) */
  const pageOf = new Map();
  const tocEntries = [
    inc('overview') && { key: 'overview', title: 'Overview' },
    inc('tonightAtTheTable') && { key: 'tonight', title: TONIGHT_COPY.title },
    showState && { key: 'state', title: 'Foundations' },
    inc('plotHooks') && { key: 'plotHooks', title: 'Plot hooks' },
    inc('services') && { key: 'services', title: 'Services' },
    inc('institutions') && { key: 'institutions', title: 'Institutions' },
    inc('economicsTrade') && { key: 'economics', title: 'Economics' },
    inc('resourcesProduction') && { key: 'resources', title: 'Resources' },
    inc('powerStructure') && { key: 'power', title: 'Power' },
    inc('defenseSecurity') && { key: 'defense', title: 'Defence' },
    inc('viabilityAssessment') && { key: 'viability', title: 'Outlook' },
    inc('npcQuickRef') && { key: 'npcQuickRef', title: 'NPC quick reference' },
    inc('notableNpcs') && { key: 'npcs', title: 'NPCs' },
    inc('relationships') && relationshipsHold(vm.relationships) && { key: 'relationships', title: 'Relationships' },
    inc('identityDailyLife') && { key: 'dailyLife', title: 'Daily life' },
    showTraditions && { key: 'traditions', title: 'Traditions' },
    inc('historyFounding') && { key: 'history', title: 'History' },
    showRumors && { key: 'rumors', title: rumorsHead },
    showFaithWar && { key: 'faithWar', title: 'Faith and war' },
    showTimeline && { key: 'timeline', title: 'Timeline' },
    inc('aiAppendix') && { key: 'aiAppendix', title: 'Guidance' },
  ].filter(Boolean).map((entry, i) => ({ ...entry, no: String(i + 1).padStart(2, '0'), page: () => pageOf.get(entry.key) }));
  /** What a chapter's head is handed: its number, and the ear for the page it begins on. */
  const chapterOf = (key) => {
    const entry = tocEntries.find((e) => e.key === key);
    const note = NOTED.has(key) && useAi ? vm.ai?.narrativeNotes?.[key] : null; // the page's own passages, on a narrated copy alone (row 1458)
    return entry ? { no: entry.no, title: entry.title, note: typeof note === 'string' && note.trim() ? note : null, onPage: (n) => { if (!pageOf.has(key) || n < pageOf.get(key)) pageOf.set(key, n); } } : null;
  };
  // A line that names a chapter by number asks here; a chapter that is not printed has none.
  const chapterNo = (key) => Number(tocEntries.find((e) => e.key === key)?.no) || null;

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
      subject={`Settlement dossier${useAi ? ' (narrated)' : ''}`}
    >
      {inc('cover')               && <Cover                settlement={safe} narrativeMode={useAi} vm={vm} isFounder={isFounder} isAnonymous={isAnonymous} now={now} />}
      {inc('toc')                 && <TableOfContents      settlement={safe} narrativeMode={useAi} entries={tocEntries} />}
      {/* ⛔ ONE HOME PER EXPORT (STYLE-RULINGS-2 B4, the chair's ruling (2) of 2026-11-09): a variant
          without History (campaign_state) prints the tension descriptions and the historical
          character on the Overview in full; with it, the Overview carries their labels. */}
      {inc('overview')            && <Overview             settlement={safe} chapter={chapterOf('overview')} narrativeMode={useAi} vm={vm} stateProse={stateProse} historyPrinted={inc('historyFounding')} historyNo={chapterNo('history')} />}
      {inc('tonightAtTheTable')   && <TonightAtTheTable    settlement={safe} chapter={chapterOf('tonight')} narrativeMode={useAi} vm={vm} audience={variantSpec.audience} />}
      {showState                  && <SystemStateSnapshot  settlement={safe} chapter={chapterOf('state')} narrativeMode={useAi} vm={vm} />}
      {inc('plotHooks')           && <PlotHooks            settlement={safe} chapter={chapterOf('plotHooks')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('services')            && <Services             settlement={safe} chapter={chapterOf('services')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('institutions')        && <Institutions         settlement={safe} chapter={chapterOf('institutions')} narrativeMode={useAi} vm={vm} voices={voiceQuotes} />}
      {inc('economicsTrade')      && <EconomicsTrade       settlement={safe} chapter={chapterOf('economics')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('resourcesProduction') && <ResourcesProduction  settlement={safe} chapter={chapterOf('resources')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('powerStructure')      && <PowerStructure       settlement={safe} chapter={chapterOf('power')} narrativeMode={useAi} vm={vm} stateProse={stateProse} primaryStress={primaryStress} voices={voiceQuotes} says={powerSays} />}
      {inc('defenseSecurity')     && <DefenseSecurity      settlement={safe} chapter={chapterOf('defense')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('viabilityAssessment') && <ViabilityAssessment  settlement={safe} chapter={chapterOf('viability')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('npcQuickRef')         && <NPCQuickRef          settlement={safe} chapter={chapterOf('npcQuickRef')} narrativeMode={useAi} vm={vm} />}
      {inc('notableNpcs')         && <NotableNPCs          settlement={safe} chapter={chapterOf('npcs')} narrativeMode={useAi} vm={vm} voices={voiceQuotes} lines={cardLines} />}
      {inc('relationships') && relationshipsHold(vm.relationships) && <Relationships        settlement={safe} chapter={chapterOf('relationships')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {inc('identityDailyLife')   && <IdentityDailyLife    settlement={safe} chapter={chapterOf('dailyLife')} narrativeMode={useAi} vm={vm} stateProse={stateProse} />}
      {showTraditions             && <Traditions           settlement={safe} chapter={chapterOf('traditions')} narrativeMode={useAi} vm={vm} nameById={campaign?.nameById} voices={voiceQuotes} customTraditions={dmRitesOnly ? customTraditions : null} />}
      {inc('historyFounding')     && <HistoryFounding      settlement={safe} chapter={chapterOf('history')} narrativeMode={useAi} vm={vm} stateProse={stateProse} voices={voiceQuotes} />}
      {showRumors                 && <TownRumors           settlement={safe} chapter={chapterOf('rumors')} narrativeMode={useAi} rumors={townRumors} head={rumorsHead} />}
      {/* ⛔ THE FAITH PROSE HAS ONE HOME PER VARIANT, and this is where that is decided,
          because `inc` lives here and no chapter can see the variant. Daily life carries it wherever the variant includes that chapter; `campaign_state`
          drops it and keeps this one, so there it is fed here instead. Never both. */}
      {showFaithWar               && <FaithWar             settlement={safe} chapter={chapterOf('faithWar')} narrativeMode={useAi} vm={vm} stateProse={inc('identityDailyLife') ? null : stateProse} />}
      {showTimeline               && <TimelineChapter      settlement={safe} chapter={chapterOf('timeline')} narrativeMode={useAi} vm={vm} />}
      {inc('aiAppendix')          && <AIAppendix           settlement={safe} chapter={chapterOf('aiAppendix')} narrativeMode={useAi} vm={vm} />}
    </Document>
  );
}

export default SettlementPDF;
