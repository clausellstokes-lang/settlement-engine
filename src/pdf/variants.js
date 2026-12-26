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
 * `audience: 'owner'`. In an UNLIT town (no traditions mirror) the Traditions chapter prints the DM's own authored rites in
 * EVERY owner variant, whatever the phase (`dmRitesChapterVisible`); a lit town's chapter keeps its row's rule below. A
 * players' variant (none today: the shared page prints no PDF, the world export's player file carries no traditions)
 * would declare `audience: 'players'` and print none.
 *
 * Values per chapter:
 *   true            — always include
 *   false           — never include
 *   'if-canon'      — include only when phase === 'canon'
 *   'if-narrated'   — include only when AI narrative is present
 *   'if-events'     — include only when eventLog has entries
 */

/** @typedef {'draft_brief' | 'canon_dossier' | 'timeline_packet' | 'campaign_state'} PdfVariant */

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
      // The Traditions register (07B, T-5): a LIT town's chapter is a live-campaign chapter (mirror-only), so never here;
      // an UNLIT town's chapter of the DM's own rites prints in every owner variant (dmRitesChapterVisible, 128-S7 F6).
      traditions: false,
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
      // THE TRADITIONS register (07B, T-5) — a LIT town's chapter: canon-only, self-gating on the settlement.traditions
      // mirror. An UNLIT town prints the DM's own rites in any phase (dmRitesChapterVisible, 128-S7 F6), or no chapter.
      traditions: 'if-canon',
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
  const spec = PDF_VARIANTS[/** @type {keyof typeof PDF_VARIANTS} */ (variant)] || PDF_VARIANTS.canon_dossier;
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
  const spec = PDF_VARIANTS[variant] || PDF_VARIANTS.canon_dossier;
  const included = shouldInclude(spec.chapters.faithWar, { phase, narrated, eventCount });
  return !!(included && hasLiveWorld && faithUnlocked);
}

// DOORS 28 (X6, the nineteenth chair's ruling N-52 point 4 (c)): while the Realm is closed the Campaign State line leaves out the
// living world, the war front and the pantheon, and says what the variant prints for a town made today in the line's own words;
// today's line returns when the door opens. At the END, so no cited line moves.
import { DOOR, doorClosed } from '../lib/underDevelopment.js';
