/**
 * ViabilityAssessment — chapter 10. The verdict's line and its summary, reliance on
 * magic, by-design contradictions, the critical issues and the others with suggested
 * fixes per row, warnings, structural violations and the effects of a crisis (the
 * crisis itself and its hook are the Overview crisis card's, X-3).
 *
 * Editable fields:
 *   - viability.summary
 *   - viability.contradiction.<i>
 */
import { View, Text } from '@react-pdf/renderer';
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, ChapterHeadline, BulletList, HairRule,
} from '../primitives/Dense.jsx';
import { viabilityHeadline, viabilityTone } from '../lib/headlines.js';
import { EditableText, EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { label, noteText, humanize, safe } from '../lib/format.js';
import { stripViabilityToken, trimViabilitySummary } from '../../domain/display/viabilityFilter.js';
import { statusCase } from '../../domain/display/labelCase.js';
import { StateProse } from '../primitives/StateProse.jsx';
import { proseToPlainText } from '../primitives/ProseText.jsx';
import { houseLabelsInTextShownIn, institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4, CN-5): through the door

const SEVERITY_TONE = {
  critical: 'bad', severe: 'bad', high: 'bad',
  major: 'warn', warning: 'warn', medium: 'warn',
  note: 'muted', info: 'muted', low: 'muted',
};

export function ViabilityAssessment({ settlement, narrativeMode, vm, stateProse }) {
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
  const contradictions = v.byDesignContradictions || [];
  const { 'viability.magicDependency': magicProse = null, ...proseHere } = stateProse?.viability || {};
  const magicChains = orderByName((v.activeMagicChains || []).map((ch) => statusCase(label(ch) || humanize(String(ch)))).filter(Boolean), (w) => w).join(', ');
  const isCritical = (/** @type {any} */ iss) => String(iss?.severity || '').toLowerCase() === 'critical';

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        eyebrow="11"
        title="Outlook"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone={viabilityTone(v)}>
        {viabilityHeadline(v)}
      </ChapterHeadline>

      {/* The verdict is said once, on the bare paper (row 1576): the line above, then the summary. */}
      <EditableProse
        name="viability.summary"
        defaultValue={trimViabilitySummary(stripViabilityToken(v.summary || ''))}
        lines={2}
        style={{ ...type.body, fontSize: pt['9.5'] }}
      />

      {/* ── The mounted state prose (the screen's ProseBlock positions); the one on magic stands under its own head ── */}
      <StateProse stateProse={{ viability: proseHere }} tab="viability" />

      {/* ── Reliance on magic: only where a chain is named or a paragraph speaks of it (row 1570) ── */}
      {(magicChains || magicProse) && (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <HairRule />
          <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            Reliance on magic
          </Text>
          {magicChains ? (
            <Text style={{ ...type.body, fontSize: pt['9.5'] }}>{`These supply chains run on magic: ${magicChains}.`}</Text>
          ) : null}
          {magicProse ? (
            <Text style={{ ...type.body, fontSize: pt['9.5'] }}>{proseToPlainText(magicProse)}</Text>
          ) : null}
        </View>
      )}

      {/* ── Magic legality (premium live exports only) ─────────────────── */}
      {/* Additive + self-gating: only a campaign export (vm.liveWorld present)
          with a functioning magic system surfaces the legality facets, so a
          non-campaign / dead-magic export is byte-identical. */}
      {vm?.liveWorld && v.magicProfile?.exists && v.magicProfile.lines.length > 0 && (
        <View
          style={{
            marginBottom: space.sm,
            padding: 6,
            borderLeft: `2pt solid ${palette.cool}`,
            backgroundColor: palette.coolBg,
            borderRadius: 2,
          }}
          wrap={false}
        >
          <Text style={{ ...type.label, color: palette.cool, fontSize: pt['8'], marginBottom: 2 }}>
            MAGIC LEGALITY
          </Text>
          {v.magicProfile.lines.map((line, i) => (
            <Text key={`mag-${i}`} style={{ ...type.body, fontSize: pt['9'], color: palette.ink, lineHeight: 1.4 }}>
              {line}
            </Text>
          ))}
        </View>
      )}

      {/* ── By-design contradictions ───────────────────────── */}
      {contradictions.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.warn, fontSize: pt['8'], marginBottom: 3 }}>
            BY-DESIGN CONTRADICTIONS
          </Text>
          {/* T2-16: the coaching intro is cut in print as on screen. */}
          {contradictions.map((c, i) => (
            <View
              key={`bdc-${i}`}
              style={{ flexDirection: 'row', marginBottom: 3, alignItems: 'flex-start' }}
              wrap={false}
            >
              <Text style={{ color: palette.warn, marginRight: 4, fontSize: pt['9'] }}>»</Text>
              <View style={{ flex: 1 }}>
                <EditableText
                  name={`viability.contradiction.${i}`}
                  defaultValue={noteText(c)}
                  style={{ ...type.body, fontSize: pt['9'] }}
                />
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── Issues: the page's two headings, so no word before a name (row 1573) ── */}
      {[['Critical issues', issues.filter(isCritical)], ['Issues', issues.filter((iss) => !isCritical(iss))]].map(([head, rows]) => (rows.length > 0 ? (
        <View key={head} style={{ marginBottom: space.sm }}>
          <HairRule />
          <Text style={{ ...type.label_plain, color: palette.bad, fontSize: pt['8'], marginBottom: 3 }}>
            {`${head} (${rows.length})`}
          </Text>
          {orderByName(rows, (iss) => String(iss?.title || '')).map((iss, i) => (
            <IssueRow key={`iss-${i}`} iss={iss} idx={i} lead={viabilityHeadline(v)} />
          ))}
        </View>
      ) : null))}

      {/* ── Warnings + structural violations (compact rows) ── */}
      {(warnings.length > 0 || violations.length > 0) && (
        <View style={{ marginBottom: space.sm, flexDirection: 'row', gap: space.md }}>
          {warnings.length > 0 && (
            <View style={{ flex: 1 }}>
              <Text style={{ ...type.label, color: palette.warn, fontSize: pt['8'], marginBottom: 2 }}>
                WARNINGS
              </Text>
              <BulletList
                items={orderByName(warnings, (w) => housed(noteText(w)))}
                tone="warn"
                bullet="•"
                itemRender={(w) => housed(noteText(w))}
              />
            </View>
          )}
          {violations.length > 0 && (
            <View style={{ flex: 1 }}>
              {/* structuralViolations is generation-frozen; the chapter's one vintage label covers it (X-8). */}
              <Text style={{ ...type.label, color: palette.bad, fontSize: pt['8'], marginBottom: 2 }}>
                STRUCTURAL VIOLATIONS
              </Text>
              <BulletList
                items={orderByName(violations, (s) => noteText(s))}
                tone="bad"
                bullet="×"
                itemRender={(s) => noteText(s)}
              />
            </View>
          )}
        </View>
      )}

      {/* ── Active stress effects ─────────────────────────────
          VERIFIER F18 (X-3): the stress label pills and each stress's crisis hook left this
          chapter; the Overview's crisis card owns them. The consequences stay, the twin of the
          screen's "Active Stress Effects". */}
      {stressCons.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.bad, fontSize: pt['8'], marginBottom: 3 }}>
            ACTIVE STRESS EFFECTS
          </Text>
          {/* each effect with its own sentence under its name, as on the page (row 1571) */}
          {stressCons.map((c, i) => (
            <View key={`sc-${i}`} style={{ marginBottom: 4 }} wrap={false}>
              {stressName(c) ? <Text style={{ ...type.body_em, fontSize: pt['9.5'] }}>{housed(stressName(c))}</Text> : null}
              {stressWords(c) ? <Text style={{ ...type.body, fontSize: pt['9.5'] }}>{housed(stressWords(c))}</Text> : null}
            </View>
          ))}
        </View>
      )}

    </PageChrome>
  );
}

function IssueRow({ iss, idx, lead = '' }) {
  // ⛔ ONE HOME PER SENTENCE (STYLE-RULINGS-2 B4, 2026-11-09): where the chapter's lead already
  // carries the issue's sentence word for word, the row keeps its title and its fixes, not the
  // sentence again.
  const said = !!iss.description && typeof lead === 'string' && lead.includes(String(iss.description).trim());
  const tone = SEVERITY_TONE[(iss.severity || '').toLowerCase()] || 'gold';
  return (
    <View
      style={{
        marginBottom: 4,
        padding: 5,
        border: `0.4pt solid ${palette.border}`,
        borderLeft: `2pt solid ${palette[tone] || palette.gold}`,
        borderRadius: 2,
        backgroundColor: palette.card,
      }}
      wrap={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
        <Text style={{ ...type.body_em, fontSize: pt['10'], color: palette.ink, flex: 1 }}>
          {iss.title || humanize(iss.type || 'Issue')}
        </Text>
      </View>
      {iss.institution && (
        <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'] }}>
          {humanize(iss.institution)}
        </Text>
      )}
      {iss.description && !said && (
        <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 1 }}>{safe(iss.description)}</Text>
      )}
      {iss.suggestedFixes?.length > 0 && (
        <View style={{ marginTop: 3 }}>
          <Text style={{ ...type.label, fontSize: pt['7'], color: palette.good, marginBottom: 1 }}>
            SUGGESTED FIXES
          </Text>
          {iss.suggestedFixes.map((fx, j) => (
            <View key={`fx-${idx}-${j}`} style={{ flexDirection: 'row', marginBottom: 1 }}>
              <Text style={{ color: palette.good, marginRight: 4, fontSize: pt['8'] }}>»</Text>
              <Text style={{ ...type.body, fontSize: pt['8.5'], flex: 1 }}>
                {label(fx) || (typeof fx === 'string' ? fx : '')}
              </Text>
            </View>
          ))}
        </View>
      )}
      {iss.priorityNote ? (
        <Text style={{ ...type.body, fontSize: pt['8.5'], fontStyle: 'italic', marginTop: 3 }}>{safe(iss.priorityNote)}</Text>
      ) : null}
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
