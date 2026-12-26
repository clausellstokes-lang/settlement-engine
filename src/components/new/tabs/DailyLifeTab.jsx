import React, { useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicDailyLife.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { FieldList, SectionHead } from '../../organic/Devices.jsx';
import { extractSettlementContext } from '../dailyLifeLogic';
import { deriveDailyLife, DAILY_LIFE_PAGE_SLOTS } from '../../../domain/dailyLife.js';
import { useLiveDailyLife } from '../../dossier/pastPage.js';
import { economyDeskRead } from '../economyDeskRead.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import { MentionText } from '../../ProseParagraph.jsx';
import { foodWordShown } from '../../../domain/display/foodWordShown.js'; // the food label's one home (ROUND THREE item 2b)
import { anchorFactsOf, foodLabelOf, formatDailyLifeResult, printable } from './dailyLifeView.js';
import { CLERKS_INFERENCE } from '../../../copy/offTheRecord.js';

/**
 * tabs/DailyLifeTab.jsx: THE DAILY LIFE TAB, SET IN THE KIT'S DEVICES (LOOK WORLD A 2, 2026-12-15; the owner's order of
 * 2026-12-14, "new look please"). Rebuilt in place: its props, its exports and its callers are unchanged; its derivations
 * moved unchanged into dailyLifeView.js; it prints the words it printed, in the order it printed them.
 *
 * THE FORMS: the four facts a field list (each label with the owner's colon, its word in ink: the tiles' accents are
 * not carried); the desk's standing of living one paragraph each, in the kit's italic detail type (EconomicsGlance ::
 * DeskLines' props and its draw, drawn here in the kit's type: that part is the Economics tab's and is not changed); the
 * page's own lines a reading column; the owner-only line in its mark with its caption, no box; the saved account a
 * reading column. The tab prints no head, as before.
 */

// ── Data extraction ── (moved to dailyLifeLogic.js)

/** The standing-of-living position, spelled once: two draws share it (the registry's one-site rule). */
const STANDING_MOUNT = 'daily_life.standingOfLiving';

/**
 * One mounted position drawn as one paragraph (EconomicsGlance :: DeskLines: the same props, every lens through the
 * registry, one woven paragraph with the same mentions), in the kit's type. Renders nothing when the registry says
 * glance or the corpus was silent (R-DST-K).
 */
function DailyLifeDeskLines({ mount, rungs, settlementName, tier }) {
  const lines = (rungs || []).map((rung) => drawnAtMount(mount, rung)?.sentence).filter(Boolean);
  if (lines.length === 0) return null;
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className="lk-i lk-dailylife-desk"><MentionText text={paragraph} /></p>;
}

// ── Main component ────────────────────────────────────────────────────────────

/**
 * DAILY-PAGE-1 (the owner's order of 2026-11-22: "remove the button prompt for Daily life and simply generate it
 * automatically"): the Daily Life lines the domain derives, in the order the page prints them. DAILY-4 unit P (the
 * chair's E110): all eight public slots, in the chair's order, which lives in its one home.
 */
const ENGINE_SLOTS = DAILY_LIFE_PAGE_SLOTS; // the one home of the order (domain/dailyLife.js), read by the PDF's chapter too

/** The public slot the owner-only line follows, and that line's key (`domain/dailyLife.js :: OWNER_ONLY_DAILY_LIFE_SLOT`). */
const RESENTMENT_SLOT = 'commoner_resentments';
const OWNER_ONLY_SLOT = 'commoner_resentments_dm';

export function DailyLifeTab({ settlement: r, _aiSettlement, narratedDay = null, publicDossier = false, playerView = false }) {
  const aiDailyLife = useLiveDailyLife(publicDossier || playerView) ?? narratedDay; // N-16: a reader's page draws from the record it is handed
  // THE OWNER'S OWN READ (never `publicDossier`, never `playerView`): the one read that carries the owner-only line.
  const ownerRead = !publicDossier && !playerView; const has = useReaderHas(); // what only the GM sees
  // The page's slots, derived once from the settlement THIS PAGE IS HANDED (a shared read is handed the shared
  // document), once per render pass. A slot whose text is empty or "—" prints nothing. On the owner's read alone the
  // derivation is asked for the owner's audience (`deriveDailyLife(r, { audience: 'owner' })`, the module's one door to
  // `commoner_resentments_dm`); its line follows the public resentment's place, marked as the owner's.
  const engineLines = useMemo(() => {
    /** @type {Array<{ key: string, sentence: string, ownerOnly: boolean }>} */ const out = [];
    if (!r) return out;
    const { slots } = deriveDailyLife(r, ownerRead ? { audience: 'owner' } : null);
    for (const key of ENGINE_SLOTS) {
      const sentence = printable(slots[key]?.text);
      if (sentence) out.push({ key, sentence, ownerOnly: false });
      if (ownerRead && key === RESENTMENT_SLOT) {
        const ownerLine = printable(slots[OWNER_ONLY_SLOT]?.text);
        if (ownerLine) out.push({ key: OWNER_ONLY_SLOT, sentence: ownerLine, ownerOnly: true });
      }
    }
    return out;
  }, [r, ownerRead]);

  if (!r) return null;

  // R2-CODE-B item 4 (the cold list REVIEW-W2A-3 #848: the tile read "Surplus" beside a record that
  // reads secure): whether the place has food to spare is the food record's band
  // (`foodSecurity.foodRecord.band`, data/bandLadders.js :: foodSecurityBandKeyOf), the home the
  // Overview's Food Security reads; the context's own percent stands only for a record with no band.
  const ctx = withRecordSurplus(extractSettlementContext(r), r);
  // THE ECONOMY DESK, through its one caller. DS-ECO-8 — the prosperity rung read ON ITS
  // OWN — speaks HERE, and this is the only page-set position where it does.
  const deskProse = economyDeskRead(r, { publicDossier, playerView, publicSite: 'economy:daily_life', tier: r?.tier });

  // A daily-life account already saved on the settlement still prints, read-only (nothing a user paid for disappears).
  const savedAccount = aiDailyLife ? formatDailyLifeResult(aiDailyLife) : null;

  // ROUND THREE item 2b (the cut's #843 #1102 #1297: "Strained" under an active famine, "Tightening" beside "Secure"):
  // the fact prints the food label's ONE home (tonightSheet.js :: foodBandOf), the word the Tonight sheet and the Crisis
  // page print; an old record with no band prints the word the Overview prints.
  const facts = anchorFactsOf(ctx, foodLabelOf(foodWordShown(r)), has('dailyLife.food'));

  return (
    <Surface as="article" className="lk-page lk-dailylife-page">
      <SectionHead>Daily life</SectionHead>

      {/* ── ANCHOR FACTS ─────────────────────────────────────────────────────
          THE FOUR FACTS THAT FRAME DAILY LIFE AND LIVE ON NO OTHER PAGE (chair ruling D1,
          2026-10-30). Tier, prosperity, safety and defense are the Overview's glance (X-1);
          who governs, terrain and magic are Power's and the Overview's; the active stress is
          the Overview crisis card's, and is said here once, as its own anchor (X-3). */}
      <div className="lk-dailylife-facts"><FieldList rows={facts} /></div>

      {/* ── THE STANDING OF LIVING (DS-ECO-8 at daily_life.standingOfLiving) ──
          THE LADDER BLOCK'S ONE SPEAKING POSITION. The prosperity band word is the Overview's
          glance (the "Economy" anchor that repeated it here is cut, D1), and this is the
          town's own account of what living at that band is like. It does NOT speak on economics (DS-ECO-1 has the header
          there, R-DST-A) and it does NOT speak on overview (DS-GEN-3's five `prosperity:`
          pools already speak about the rung at overview.systemsHealth — measured, not
          assumed). Additive: every anchor fact and the AI narrative below are untouched. */}
      <DailyLifeDeskLines mount={STANDING_MOUNT} settlementName={r?.name} tier={r?.tier} rungs={[deskProse.prosperityRung]} />
      {/* W1 ECO construction (2026-11-07, C12): food's grip on prosperity, the coupled food field
          the ladder block may join in its own pool, drawn at the same position under the rung. */}
      <DailyLifeDeskLines mount={STANDING_MOUNT} settlementName={r?.name} tier={r?.tier} rungs={[deskProse.foodOnProsperity]} />

      {/* ── THE PAGE'S OWN LINES (DAILY-PAGE-1, the owner's order of 2026-11-22; DAILY-4 unit P, E110) ──
          Where the button stood: the eight public slots in the chair's order. No heading and no label
          (each sentence names its own subject); where every line is empty the column is absent. Each
          public line is a `p` of the column. THE OWNER-ONLY LINE, on the owner's read alone, stands
          right after the public resentment's place in the dossier's owner-only mark (`data-layer="dm"`,
          the clerk's own inference, the caption the Power tab prints over its owner-only block): a
          `div`, so the column's `p` lines stay the public lines the PDF chapter prints. */}
      {engineLines.length > 0 && (
        <div data-testid="daily-life-engine" className="lk-prose lk-dailylife-lines">
          {engineLines.map((line) => (line.ownerOnly ? (
            <div key={line.key} data-testid="daily-life-owner-only" data-layer="dm" className="lk-dailylife-dm">
              <div className="lk-dailylife-caption">{CLERKS_INFERENCE}</div>
              <div className="lk-dailylife-line"><MentionText text={line.sentence} /></div>
            </div>
          ) : (
            <p key={line.key} className="lk-dailylife-line"><MentionText text={line.sentence} /></p>
          )))}
        </div>
      )}

      {/* ── THE SAVED ACCOUNT (read-only) ─────────────────────────────────── */}
      {savedAccount && (
        <div className="lk-prose lk-dailylife-account">
          {savedAccount.split(/\n\n+/).map((para, i) => <p key={i} className="lk-dailylife-line"><MentionText text={para.trim()} /></p>)}
        </div>
      )}

    </Surface>
  );
}

/**
 * The context with `hasSurplus`: the food record's band where the record has one, else the context's
 * own percent over its old cut (a record written before the band).
 * @param {ReturnType<typeof extractSettlementContext>} ctx @param {any} r @returns {ReturnType<typeof extractSettlementContext> & { hasSurplus: boolean }}
 */
function withRecordSurplus(ctx, r) {
  const band = r?.economicState?.foodSecurity?.foodRecord?.band;
  return { ...ctx, hasSurplus: typeof band === 'string' && band ? band === 'surplus' : ctx.foodSurplus > 10 };
}

export default React.memo(DailyLifeTab);
import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
