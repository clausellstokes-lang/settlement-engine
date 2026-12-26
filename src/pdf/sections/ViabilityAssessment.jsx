/**
 * ViabilityAssessment — chapter 10. The verdict's line and its summary, reliance on
 * magic, by-design contradictions, the critical issues and the others with suggested
 * fixes per row, warnings, structural violations and the effects of a crisis (the
 * crisis itself and its hook are the Overview crisis card's, X-3).
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { Fragment } from 'react';
import { PageChrome } from '../primitives/PageChrome.jsx'; import { Heading } from '../primitives/Heading.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { Fixes, PlainLines } from './Register.jsx';
import { viabilityHeadline, viabilityTone } from '../lib/headlines.js';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette } from '../theme.js';
import { label, noteText, humanize, safe } from '../lib/format.js';
import { stripViabilityToken, trimViabilitySummary } from '../../domain/display/viabilityFilter.js';
import { printedName } from '../../domain/display/printedNames.js';
import { statusCase } from '../../domain/display/labelCase.js';
import { StateProse } from '../primitives/StateProse.jsx';
import { proseToPlainText } from '../primitives/ProseText.jsx';
import { houseLabelsInTextShownIn, institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4, CN-5): through the door

export function ViabilityAssessment({ settlement, chapter = null, narrativeMode, vm, stateProse, magicPrinted = false }) {
  const v = vm.viability;
  // ROUND THREE, ruling (a): a stored sentence that names a house (the siege's "N institutions
  // critically impaired by siege: Taverns (5-20), …", written at birth by viability.js) is read with
  // each held house's label, as the page's Outlook reads it; the record keeps its bytes.
  const houses = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const housed = (/** @type {unknown} */ t) => (typeof t === 'string' ? houseLabelsInTextShownIn(t, houses, settlement) : t);
  const issues = (v.issues || []).map((iss) => ({
    ...iss,
    description: housed(iss?.description),
    institution: iss?.institution ? institutionHouseLabelShownIn(iss.institution, settlement) : iss?.institution,
  }));
  const warnings = (v.warnings || []).filter(Boolean);
  const violations = v.structuralViolations || [];
  const stressCons = v.stressConsequences || [];
  const unusual = (v.byDesignContradictions || []).map((c) => String(noteText(c) || '')).filter(Boolean);
  const { 'viability.magicDependency': relianceProse = null, ...proseHere } = stateProse?.viability || {};
  const magicProse = magicPrinted ? null : relianceProse; // one home: the page Magic says it where that page prints (ORDER.md, ruling 6)
  const magicChains = orderByName((v.activeMagicChains || []).map((ch) => statusCase(String(printedName(label(ch) || humanize(String(ch)))))).filter(Boolean), (w) => w).join(', ');
  const isCritical = (/** @type {any} */ iss) => String(iss?.severity || '').toLowerCase() === 'critical';

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Outlook"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {!vm.reader && (<ChapterHeadline tone={viabilityTone(v)}>
        {viabilityHeadline(v)}
      </ChapterHeadline>)}

      {/* The verdict is said once, on the bare paper (row 1576): the line above, then the summary. */}
      <EditableProse
        name="viability.summary"
        defaultValue={trimViabilitySummary(stripViabilityToken(v.summary || ''))}
        lines={2}
        style={type.body}
      />

      {/* ── The mounted state prose (the screen's ProseBlock positions); the one on magic stands under its own head ── */}
      <StateProse stateProse={{ viability: proseHere }} tab="viability" />

      {/* ── Reliance on magic: only where a chain is named or a paragraph speaks of it (row 1570) ── */}
      {(magicChains || magicProse) && (
        <View>
          <Heading level={3}>Reliance on magic</Heading>
          {magicChains ? (
            <Text style={type.body}>{`Supply chains that run on magic: ${magicChains}.`}</Text>
          ) : null}
          {magicProse ? (
            <Text style={type.body}>{proseToPlainText(magicProse)}</Text>
          ) : null}
        </View>
      )}

      {/* ── Magic legality (premium live exports only) ─────────────────── */}
      {/* Additive + self-gating: only a campaign export (vm.liveWorld present)
          with a functioning magic system surfaces the legality facets, so a
          non-campaign / dead-magic export is byte-identical. */}
      {vm?.liveWorld && v.magicProfile?.exists && v.magicProfile.lines.length > 0 && (
        <>
          <Heading level={3}>Magic legality</Heading>
          {v.magicProfile.lines.map((line, i) => <Text key={`mag-${i}`} style={type.body}>{line}</Text>)}
        </>
      )}

      {/* ── By-design contradictions ───────────────────────── */}
      {unusual.length > 0 && (
        <>
          <Heading level={3}>Unusual by choice</Heading>
          {/* T2-16: the coaching intro is cut in print as on screen. */}
          <PlainLines lines={unusual} />
        </>
      )}

      {/* ── Issues: the page's two headings, so no word before a name (row 1573) ── */}
      {[['Critical issues', issues.filter(isCritical)], ['Issues', issues.filter((iss) => !isCritical(iss))]].map(([head, rows]) => (rows.length > 0 ? (
        <Fragment key={head}>
          <Heading level={3}>{`${head} (${rows.length})`}</Heading>
          {orderByName(rows, (iss) => String(iss?.title || '')).map((iss, i) => (
            <IssueRow key={`iss-${i}`} iss={iss} first={i === 0} lead={vm.reader ? '' : viabilityHeadline(v)} />
          ))}
        </Fragment>
      ) : null))}

      {/* ── Warnings + structural violations (compact rows) ── */}
      {warnings.length > 0 && (
        <>
          <Heading level={3}>Warnings</Heading>
          <PlainLines lines={orderByName(warnings, (w) => housed(noteText(w))).map((w) => housed(noteText(w)))} />
        </>
      )}
      {/* structuralViolations is generation-frozen; the chapter's one vintage label covers it (X-8). */}
      {violations.length > 0 && (
        <>
          <Heading level={3}>Structural violations</Heading>
          <PlainLines lines={orderByName(violations, (s) => noteText(s)).map((s) => noteText(s))} />
        </>
      )}

      {/* ── Active stress effects ─────────────────────────────
          VERIFIER F18 (X-3): the stress label pills and each stress's crisis hook left this
          chapter; the Overview's crisis card owns them. The consequences stay, the twin of the
          screen's "Active Stress Effects". */}
      {stressCons.length > 0 && (
        <>
          <Heading level={3}>Crisis effects</Heading>
          {/* each effect with its own sentence under its name, as on the page (row 1571) */}
          {stressCons.map((c, i) => (
            <View key={`sc-${i}`} wrap={false} style={{ paddingVertical: 3, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              {stressName(c) ? <Text style={type.body_em}>{housed(stressName(c))}</Text> : null}
              {stressWords(c) ? <Text style={type.body}>{housed(stressWords(c))}</Text> : null}
            </View>
          ))}
        </>
      )}

    </PageChrome>
  );
}

/** One issue: its name and the house it touches on one line, its sentence, then what would mend it beside its label. */
function IssueRow({ iss, first = false, lead = '' }) {
  // ⛔ ONE HOME PER SENTENCE (STYLE-RULINGS-2 B4, 2026-11-09): where the chapter's lead already
  // carries the issue's sentence word for word, the row keeps its title and its fixes, not the
  // sentence again.
  const said = !!iss.description && typeof lead === 'string' && lead.includes(String(iss.description).trim());
  const fixes = (iss.suggestedFixes || []).map((fx) => label(fx) || (typeof fx === 'string' ? fx : '')).filter(Boolean);
  return (
    <View wrap={false} style={{ paddingVertical: 4, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={type.body_em}>{iss.title || humanize(iss.type || 'Issue')}{iss.institution ? <Text style={{ fontWeight: 400, color: palette.muted }}>{` · ${humanize(iss.institution)}`}</Text> : null}</Text>
      {iss.description && !said && <Text style={type.body}>{safe(iss.description)}</Text>}
      {fixes.length > 0 && <Fixes fixes={fixes} />}
      {iss.priorityNote ? <Text style={{ ...type.small, fontStyle: 'italic', marginTop: 2 }}>{safe(iss.priorityNote)}</Text> : null}
    </View>
  );
}

/** A crisis effect's name and its own sentence, as the page's row reads them. @param {any} c */
const stressName = (c) => (typeof c === 'string' ? '' : c?.title || c?.label || '');
/** @param {any} c @returns {string} */
const stressWords = (c) => (typeof c === 'string' ? c
  : (c?.description && typeof c.description === 'object' ? c.description.short || c.description.text : c?.description || c?.message) || c?.text || '');

export default ViabilityAssessment;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
