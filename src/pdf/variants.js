/**
 * pdf/variants.js — Chapter-inclusion rules per export variant.
 *
 * Audit's recommendation: a single PDF blob isn't enough. DMs want
 * three different artifacts depending on what the table needs:
 *   - Draft Brief    → quick prep doc, no timeline, no canon-only chapters
 *   - Canon Dossier  → full campaign-ready document (current behavior)
 *   - Timeline Packet→ lean recap — cover, current state, timeline only
 *
 * Three variants share the same chapter components, gated by this
 * inclusion map. Adding a variant = one entry here + one option in
 * ExportSheet. Adding a chapter = one row across all variants.
 *
 * WHO READS EACH (POINT 128, the chair's ruling 128-S7 F6, 2026-12-01): every variant below is the OWNER's (the DM's
 * export: generateSettlementPDF prints the owner's record, printRecordOf audience 'owner'), so each declares
 * `audience: 'owner'`. Where a variant does not print the page Traditions, an UNLIT town (no traditions mirror) still prints the DM's own
 * authored rites, and only them, whatever the phase (`dmRitesChapterVisible`). THE
 * PLAYERS' VARIANT (`PLAYERS_VARIANT` below, 2026-12-26) declares `audience: 'players'` and prints none of them: its traditions are the ones a reader's page
 * was served. It is reached by its own entry alone (generateSettlementPDF.js :: generatePlayersPDF), which takes a reader's copy and refuses
 * any other record; it stands apart from the map the panel offers.
 *
 * Values per chapter:
 *   true            — always include
 *   false           — never include
 *   'if-canon'      — include only when phase === 'canon'
 *   'if-narrated'   — include only when AI narrative is present
 *   'if-events'     — include only when eventLog has entries
 */

/** @typedef {'draft_brief' | 'canon_dossier' | 'timeline_packet' | 'campaign_state' | 'players'} PdfVariant */

export const PDF_VARIANTS = {
  draft_brief: {
    audience: 'owner',
    label: 'Draft Brief',
    description: 'Quick prep doc: no timeline, no canon-only sections.',
    chapters: {
      cover: true,
      toc: true,
      overview: true,
      systemState: true,
      timeline: false,
      // The Faith & War chapter is canon-only AND premium/self-gated — a draft
      // brief never carries live war/faith.
      faithWar: false,
      // The page as the site shows it (2026-12-26): a draft's founding rites are its preview, so they are printed as one.
      traditions: true,
      tonightAtTheTable: true,
      npcQuickRef: true,
      notableNpcs: true,
      plotHooks: true,
      powerStructure: true,
      identityDailyLife: true,
      services: true,
      institutions: true,
      economicsTrade: true,
      resourcesProduction: true,
      defenseSecurity: true,
      historyFounding: true,
      magic: true,
      viabilityAssessment: true,
      relationships: true,
      // THE TOWN'S OWN RUMORS (N-145 point 5 (a); PRINTED MEASURE 1): where the person cards stand, the chapter stands.
      rumors: true,
      aiAppendix: 'if-narrated',
    },
  },

  canon_dossier: {
    audience: 'owner',
    label: 'Canon Dossier',
    description: 'Every chapter, the current state and the timeline included.',
    chapters: {
      cover: true,
      toc: true,
      overview: true,
      systemState: true,
      timeline: 'if-canon',
      // Live "Faith & War" chapter — canon-only (the campaign artifact), premium-
      // gated at SettlementPDF (the faith seam), and self-gating to nothing when
      // the live-world slice is dormant ⇒ a peaceful / deity-free canon save is
      // byte-identical.
      faithWar: 'if-canon',
      // The page as the site shows it, in any phase (2026-12-26): a lit town's register, or an unlit town's preview.
      traditions: true,
      tonightAtTheTable: true,
      npcQuickRef: true,
      notableNpcs: true,
      plotHooks: true,
      powerStructure: true,
      identityDailyLife: true,
      services: true,
      institutions: true,
      economicsTrade: true,
      resourcesProduction: true,
      defenseSecurity: true,
      historyFounding: true,
      magic: true,
      viabilityAssessment: true,
      relationships: true,
      // THE TOWN'S OWN RUMORS (N-145 point 5 (a); PRINTED MEASURE 1): where the person cards stand, the chapter stands.
      rumors: true,
      aiAppendix: 'if-narrated',
    },
  },

  timeline_packet: {
    audience: 'owner',
    label: 'Timeline Packet',
    description: 'Lean recap: cover, current state, the timeline, and your own traditions where the town has none of its own. For reviewing what changed.',
    chapters: {
      cover: true,
      toc: true,
      overview: false,
      systemState: true,
      timeline: 'if-canon',
      faithWar: false,
      traditions: false,
      tonightAtTheTable: false,
      npcQuickRef: false,
      notableNpcs: false,
      plotHooks: false,
      powerStructure: false,
      identityDailyLife: false,
      services: false,
      institutions: false,
      economicsTrade: false,
      resourcesProduction: false,
      defenseSecurity: false,
      historyFounding: false,
      magic: false,
      viabilityAssessment: false,
      relationships: false,
      // THE TOWN'S OWN RUMORS (N-145 point 5 (a); PRINTED MEASURE 1): where the person cards stand, the chapter stands.
      rumors: false,
      aiAppendix: false,
    },
  },

  // Campaign State / War Room — the premium living-world artifact. Leads with
  // the current State chapter, the live Faith & War chapter, and the Timeline;
  // drops the static reference chapters a DM already has from the dossier. Self-
  // gates exactly like canon: with a dormant live-world slice (or a free/anon
  // export) the Faith & War chapter renders nothing, so it degrades gracefully
  // to the state-of-the-settlement chapters.
  campaign_state: {
    audience: 'owner',
    label: 'Campaign State / War Room',
    get description() { return doorClosed(DOOR.REALM) ? 'The snapshot: state and the timeline.' : 'The living-world snapshot: state, the war front and the pantheon, and the timeline.'; },
    chapters: {
      cover: true,
      toc: true,
      overview: true,
      systemState: true,
      timeline: 'if-canon',
      faithWar: 'if-canon',
      traditions: 'if-canon',
      tonightAtTheTable: true,
      npcQuickRef: false,
      notableNpcs: false,
      plotHooks: true,
      powerStructure: true,
      identityDailyLife: false,
      services: false,
      institutions: false,
      economicsTrade: false,
      resourcesProduction: false,
      defenseSecurity: true,
      historyFounding: false,
      magic: false,
      viabilityAssessment: false,
      relationships: true,
      // THE TOWN'S OWN RUMORS (N-145 point 5 (a); PRINTED MEASURE 1): where the person cards stand, the chapter stands.
      rumors: false,
      aiAppendix: false,
    },
  },
};

/**
 * FOR THE PLAYERS: the chapters of a file a player may hold (utils/playersPages.js, whose list OMITTED says what is left out and why). What weighs the
 * place, "Foundations" and "Outlook", is the game master's, as "Tonight" and the quick reference are; nobody's ties are told; no hook, no timeline,
 * nothing of a campaign and no guidance is handed.
 *
 * IT IS NO ROW OF `PDF_VARIANTS`: the panel "Export dossier" offers every row of that map for the maker's own record. This one is reached by its own
 * entry alone (generateSettlementPDF.js :: generatePlayersPDF), which takes a reader's copy and refuses any other record.
 */
export const PLAYERS_VARIANT = {
  audience: 'players',
  label: 'For the players',
  description: 'What the players may know, and nothing else.',
  chapters: {
    cover: true,
    toc: true,
    overview: true,
    systemState: false,
    timeline: false,
    faithWar: false,
    traditions: true,
    tonightAtTheTable: false,
    npcQuickRef: false,
    notableNpcs: true,
    plotHooks: false,
    powerStructure: true,
    identityDailyLife: true,
    services: true,
    institutions: true,
    economicsTrade: true,
    resourcesProduction: true,
    defenseSecurity: true,
    historyFounding: true,
    magic: true,
    viabilityAssessment: false,
    relationships: false,
    rumors: true,
    aiAppendix: false,
  },
};

/** What a variant is, by its name; one that is not known is the Canon Dossier.
 * @param {string | undefined} variant @returns {{ audience: string, label: string, description: string, chapters: Record<string, any> }} */
export const variantSpecOf = (variant) => (variant === 'players' ? PLAYERS_VARIANT : PDF_VARIANTS[/** @type {keyof typeof PDF_VARIANTS} */ (variant)] || PDF_VARIANTS.canon_dossier);

/**
 * Resolve a chapter inclusion rule against the current run context.
 * Returns true/false; never the conditional sentinel string.
 *
 * @param {true|false|'if-canon'|'if-narrated'|'if-events'} rule
 * @param {{ phase?:string, narrated?:boolean, eventCount?:number }} ctx
 */
export function shouldInclude(rule, ctx) {
  if (rule === true)  return true;
  if (rule === false || rule == null) return false;
  if (rule === 'if-canon')    return ctx.phase === 'canon';
  if (rule === 'if-narrated') return !!ctx.narrated;
  if (rule === 'if-events')   return (ctx.eventCount ?? 0) > 0;
  return !!rule;
}

/**
 * THE DM'S OWN RITES IN AN UNLIT TOWN (POINT 128 U3 (b), U5; the chair's ruling 128-S7 F6): the Traditions chapter of a
 * town with no mirror prints the DM's authored rites (and only them) in every variant the OWNER reads, in any phase: the
 * tab and the session sheet show them, so the owner's export does too. A variant the players read prints none. A LIT
 * town is not this rule's: its chapter keeps the variant's `traditions` row (the mirror, canon-only).
 * @param {{ variant?: string, lit?: boolean, dmRites?: number }} input  `dmRites`: how many rites the DM's library hands the export
 * @returns {boolean}
 */
export function dmRitesChapterVisible({ variant, lit, dmRites } = {}) {
  const spec = variantSpecOf(variant);
  return !lit && (dmRites ?? 0) > 0 && spec.audience === 'owner';
}

/**
 * The Faith & War chapter's THREE-fold visibility gate, as a pure predicate so
 * the premium/campaign gate can be test-pinned without rendering react-pdf:
 *
 *   1. VARIANT + PHASE — the variant must include `faithWar` and, being
 *      `if-canon`, the phase must be canon (draft / draft_brief / timeline_packet
 *      always ⇒ false).
 *   2. LIVE-WORLD — the live-world slice must be non-null (a dormant peaceful,
 *      deity-free settlement ⇒ false).
 *   3. PREMIUM — `faithUnlocked` must be true. This mirrors the screen's
 *      FaithSection premium seam: a free / lapsed / anon export gets NO faith
 *      chapter and therefore never a deity name in the PDF. The caller passes the
 *      premium result; the default (false) is the safe one.
 *
 * @param {{ variant?: string, phase?: string, hasLiveWorld?: boolean, faithUnlocked?: boolean, narrated?: boolean, eventCount?: number }} input
 * @returns {boolean}
 */
export function faithChapterVisible({ variant, phase, hasLiveWorld, faithUnlocked, narrated, eventCount } = {}) {
  const spec = variantSpecOf(variant);
  const included = shouldInclude(spec.chapters.faithWar, { phase, narrated, eventCount });
  return !!(included && hasLiveWorld && faithUnlocked);
}

// DOORS 28 (X6, the nineteenth chair's ruling N-52 point 4 (c)): while the Realm is closed the Campaign State line leaves out the
// living world, the war front and the pantheon, and says what the variant prints for a town made today in the line's own words;
// today's line returns when the door opens. At the END, so no cited line moves.
import { DOOR, doorClosed } from '../lib/underDevelopment.js';
