/**
 * Traditions — chapter 07B, the PDF's "Traditions" register (THE TRADITIONS wave,
 * Engine Lift #4, slice T-5). It prints the same register the dossier's Traditions
 * tab shows: each observance's name, motif, window ("Harvest, the third week"),
 * owner, last outcome, and the mutationLog as a provenance line.
 *
 * MIRROR-ONLY + SELF-GATING (the byte-identical-when-absent law, DESIGN_TRADITIONS
 * §12): it reads the `settlement.traditions` MIRROR the T-2 mover writes — NOT the
 * genesis preview — so a draft, or any export under a preset where the traditions
 * layer is DARK (the flag unlit ⇒ no mirror anywhere), produces a PDF where this
 * chapter never appears. T5 lights traditionsEnabled only in the three deep presets;
 * the chapter remains a declared additive section for settlements with a mirror.
 *
 * The register uses the TEXT motif label (element · act), not the tab's unicode
 * glyph — no embedded face covers the dingbat set, and react-pdf substitutes a
 * non-embedded Helvetica and truncates: ✦ would print "&", NOT a box. Words instead.
 *
 * THE DESCRIPTION (TRAD-4 unit 5; CTR4: every surface that lists traditions reads the
 * one leaf): under each name, the description the dossier's Traditions tab prints on
 * the owner's page, composed by `traditionDescription.js :: describeTradition` for the
 * OWNER (the export is the owner's document). This file holds no wording of its own for
 * it; a row the leaf composes nothing for (a DM's custom tradition) prints no line. The rites are described over the
 * owner's set (shownTraditions.js :: descriptionSetOf, TRAD-4 unit 10), as the tab describes them, so no sentence of the
 * town is printed in two of its rites and the export reads as the owner's page does.
 *
 * THE DM'S RITES IN AN UNLIT TOWN (POINT 128 U3 (b), the chair's ruling of 2026-11-30 06:42 UTC): a town with no mirror but
 * with rites the DM authored prints this chapter with ONLY those rites (`customTraditions`, plain rows from the caller),
 * adapted as the tab adapts them (customFounding.js). The generated founding preview stays out, so §12 holds for generated
 * rows. A DM's rite has no window (the form has no date), so it prints no "Kept in" line; and the chapter's headline,
 * which speaks of a founding rite, is not printed over rites the DM wrote. With no rites: no chapter, as before. A lit town
 * is unchanged (its mirror alone).
 */
import CardVoice from '../primitives/CardVoice.jsx';
import { traditionCardId } from '../../domain/voices/cardIds.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { type, palette, space, pt } from '../theme.js';
import { describeTraditionWindow } from '../../domain/traditions/genesis.js';
import { describeTradition } from '../../domain/traditions/traditionDescription.js';
import { descriptionSetOf, motifChipOf } from '../../domain/traditions/shownTraditions.js';
import { adaptCustomTradition } from '../../domain/traditions/customFounding.js';

const OUTCOME_LABEL = {
  triumph: 'a triumph', good: 'well kept', modest: 'modestly kept',
  troubled: 'a troubled year', failure: 'a failure', cancelled: 'set aside',
};

/** The rites by their first week, equal weeks A to Z, those with no week last, A to Z. */
function byWeek(recs) {
  const weekOf = (rec) => (Number.isFinite(rec?.window?.startWeekOfYear) ? rec.window.startWeekOfYear : Infinity);
  return orderByName(recs, (rec) => (rec && rec.name) || 'An observance').sort((a, b) => (weekOf(a) === weekOf(b) ? 0 : weekOf(a) - weekOf(b)));
}

/** The mutationLog rendered as a provenance line (design §10) — count + recent causes. */
function provenanceLine(rec, nameById = null) {
  const log = Array.isArray(rec.mutationLog) ? rec.mutationLog : [];
  if (!log.length) return epithetShown(rec);
  const causes = log.map((e) => mutationCausePrinted(e, (id) => nameById?.[id])).filter(Boolean).slice(-3);
  return `${log.length} ${log.length === 1 ? 'change' : 'changes'} recorded: ${causes.join('; ')}`;
}

/**
 * The page as the site shows it, composed by the caller: each row { name, word, when, text, quote: { text, name, role } | null, keptBy, lastHeld,
 * provenance }; what is missing leaves its line out.
 */
function ComposedTraditions({ settlement, chapter = null, narrativeMode = false, page }) {
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="Traditions" />
      {page.map((t, i) => (
        <View key={`${t.name}-${i}`} wrap={false} style={{ paddingTop: i ? 9 : 2, paddingBottom: 10, borderBottom: i < page.length - 1 ? `0.5pt solid ${palette.border}` : 'none' }}>
          <Text style={{ ...type.sub, marginBottom: 2 }}>{t.name}</Text>
          {t.when || t.word ? <Text style={{ ...type.small, color: palette.muted, marginBottom: 3 }}>{[t.word, t.when].filter(Boolean).join(' · ')}</Text> : null}
          {t.text ? <Text style={type.body}>{t.text}</Text> : null}
          {t.quote?.text ? <Text style={{ ...type.small, fontStyle: 'italic', marginTop: 3 }}>{`“${t.quote.text}”`}<Text style={{ fontStyle: 'normal', color: palette.muted }}>{`  ${[t.quote.name, t.quote.role].filter(Boolean).join(', ')}`}</Text></Text> : null}
          {t.keptBy || t.lastHeld ? <Text style={type.small}>{[t.keptBy && `Kept by: ${t.keptBy}`, t.lastHeld && `Last held: ${t.lastHeld}`].filter(Boolean).join(' · ')}</Text> : null}
          {t.provenance ? <Text style={{ ...type.small, fontStyle: 'italic', color: palette.muted }}>{t.provenance}</Text> : null}
        </View>
      ))}
    </PageChrome>
  );
}

/**
 * @param {{ settlement?: { traditions?: unknown, name?: string }, chapter?: any, narrativeMode?: boolean, vm?: unknown, page?: any[]|null, voices?: any, nameById?: any, customTraditions?: unknown }} props
 */
export function Traditions({ settlement, chapter = null, narrativeMode, page = null, voices = null, customTraditions = null, nameById = null }) {
  if (Array.isArray(page) && page.length) return <ComposedTraditions settlement={settlement} chapter={chapter} narrativeMode={narrativeMode} page={page} />;
  const mirror = settlement && Array.isArray(settlement.traditions) ? settlement.traditions : null;
  const lit = !!(mirror && mirror.length);
  const dmRites = !lit && Array.isArray(customTraditions) && customTraditions.length > 0 ? customTraditions : null;
  if (!lit && !dmRites) return null; // dormant / draft, and no rite of the DM's ⇒ byte-identical off-state.
  const recs = lit ? mirror : dmRites.map(adaptCustomTradition);
  const descriptionSet = descriptionSetOf(settlement, 'owner', lit ? [] : dmRites);

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Traditions"
        accent={narrativeMode ? palette.ai : palette.gold}
      />
      {lit && (
        <ChapterHeadline tone="gold">
          The traditions this settlement keeps, its founding rite included.
        </ChapterHeadline>
      )}

      {/* by the week each is kept, then A to Z; a rite with no week after them (LISTS 172, as the page) */}
      {byWeek(recs).map((rec, i) => {
        const suppressed = !!(rec && rec.suppressedBy);
        // Owner and last outcome print only when the mirror carries them: a placeholder dash
        // is a label with no content (chair ruling 2026-10-30).
        const owner = rec && (rec.ownerLabel || rec.ownerKey) ? String(rec.ownerLabel || rec.ownerKey) : '';
        const outcome = rec && rec.lastOutcome
          ? (OUTCOME_LABEL[/** @type {string} */ (rec.lastOutcome)] || String(rec.lastOutcome))
          : '';
        const motifChip = motifChipOf(rec);
        const prov = provenanceLine(rec || {}, nameById);
        const described = describeTradition(rec, settlement, { audience: 'owner', set: descriptionSet });
        // a DM's rite has no window (no "Kept in"), no owner and no outcome: then the line is not printed at all
        const keptIn = rec && rec.window ? `Kept in ${describeTraditionWindow(rec.window)}.` : '';
        const calendar = `${keptIn}${owner ? `${keptIn ? ' · ' : ''}Kept by: ${owner}` : ''}${outcome ? `${keptIn || owner ? ' · ' : ''}Last held: ${outcome}` : ''}`;
        return (
          <View key={(rec && rec.id) || i} style={{ marginBottom: space.sm }} wrap={false}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 1 }}>
              <Text style={{ ...type.body_em, fontSize: pt['11'], color: palette.ink, marginRight: 6 }}>
                {(rec && rec.name) || 'An observance'}
              </Text>
              <Text style={{ ...type.label, fontSize: pt['7'], color: palette.muted }}>
                {motifChip}
                {suppressed ? ' · set aside under an overlord' : ''}
              </Text>
            </View>
            {described && described.text && (
              <Text style={{ ...type.body, fontSize: pt['9'], color: palette.ink, lineHeight: 1.4, marginBottom: 1 }}>
                {described.text}
              </Text>
            )}
            {/* THE CARD'S ONE QUOTE (S-G1): a lit town's rite, as the screen's row carries it */}
            <CardVoice quotes={voices} kind="tradition" id={traditionCardId(rec, lit)} />
            {lit ? (
              <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>
                Kept in {describeTraditionWindow(rec && rec.window)}.{owner ? ` · Kept by: ${owner}` : ''}{outcome ? ` · Last held: ${outcome}` : ''}
              </Text>
            ) : (calendar && (
              <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>{calendar}</Text>
            ))}
            {prov && (
              <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, fontStyle: 'italic', lineHeight: 1.4 }}>
                {prov}
              </Text>
            )}
          </View>
        );
      })}

    </PageChrome>
  );
}

export default Traditions;
import { mutationCausePrinted } from '../../domain/traditions/shownTraditions.js';
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { epithetShown } from '../../domain/traditions/epithetShown.js'; // a rite of two weeks is no day; at the end
