/**
 * Overview — the first chapter: the figures of the place, its crises, its health in words,
 * its quarrels, why it is here, its notable connection and what the facts leave out. The
 * settlement's page (OverviewTab.jsx) is the model; its resources and its institutions stand
 * in their own chapters alone (rows 1499 and 1500).
 */
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
// The Systems Health vintage, the byte-for-byte twin of the screen's ? pill (X-42; the G5 vintage law).
import { SYSTEMS_HEALTH_VINTAGE } from '../../copy/sectionHelp.js';
import { tensionNameOf } from '../../domain/display/historyKindNames.js';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import {
  ChapterBand, ChapterHeadline, StatStrip, BulletList,
} from '../primitives/Dense.jsx';
import { overviewHeadline, overviewTone } from '../lib/headlines.js';
import { Pill } from '../primitives/Pill.jsx';
import { Callout } from '../primitives/Callout.jsx';
import { type, palette, space, pt } from '../theme.js';
import {
  label, noteText, hookText, humanize, safe,
  prominentPair, prominentType,
} from '../lib/format.js';
import { statusCase } from '../../domain/display/labelCase.js';
import { stabilityPrinted } from '../../domain/display/stabilityWords.js';
import { proseToPlainText } from '../primitives/ProseText.jsx';
import { StateProse, statePositions } from '../primitives/StateProse.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { systemsHealthWords } from '../../domain/display/systemsHealthShown.js';
import { safetyQualifierLed } from '../../domain/display/safetyShown.js'; import { prosperityInCrisisLed } from '../../domain/display/prosperityInCrisis.js'; // COHERENCE-UPKEEP-6 (ruling D(iii)): the sentence led by the word it explains
export function Overview({ settlement, chapter = null, narrativeMode, vm, stateProse, historyPrinted = true, historyNo = null }) {
  // ONE HOME PER EXPORT (the chair's B4 ruling (2), 2026-11-09): with History in the variant, the tension
  // descriptions and the historical character live there; without it (campaign_state), here in full.
  const o = vm.overview;
  const id = vm.identity;
  const health = systemsHealthWords(vm.active);
  // The crisis's paragraph stands under the crises; without one there, it prints with the rest.
  const said = o.stress.length > 0 ? CRISIS_PROSE : [];
  const rest = { overview: Object.fromEntries(statePositions(stateProse, 'overview').filter(([mount]) => !said.includes(mount))) };

  const populationFmt = id.population ? formatCount(id.population) : null;
  const ageFmt = id.age ? `${id.age} ${id.age === 1 ? 'year' : 'years'}` : id.age === 0 ? 'Newly founded' : null;

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Overview"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone={overviewTone(o)}>
        {overviewHeadline(o, id)}
      </ChapterHeadline>

      {/* ── The scene to read aloud, the first thing on the page (row 1488) ── */}
      {o.arrivalScene && (
        <View style={{ marginBottom: space.sm }}>
          <Heading level={3} marginTop={space.xs} marginBottom={3}>Arrival scene</Heading>
          <Text style={{ ...type.prose, fontStyle: 'italic' }}>{safe(proseToPlainText(o.arrivalScene))}</Text>
        </View>
      )}
      {o.pressureSentence && (
        <Text style={{ ...type.body, marginBottom: space.sm }}>{safe(proseToPlainText(o.pressureSentence))}</Text>
      )}

      {/* ── What a narration wrote: the settlement's own passage (row 1578) ── */}
      {o.thesis && (
        <Callout tone="ai" kicker="Narrated">
          <Text style={{ ...type.italic, color: palette.ink, fontSize: pt['10.5'] }}>{safe(proseToPlainText(o.thesis))}</Text>
        </Callout>
      )}

      {/* ── Identity strip ───────────────────────────────────────── */}
      <StatStrip
        stats={[
          { label: 'Size',       value: id.tier },
          { label: 'Population', value: populationFmt },
          { label: 'Age',        value: ageFmt },
          { label: 'Terrain',    value: id.terrain },
          // RUNG 3 (ODQ §934.22 item 4). `cap` only lifts the FIRST character, so a frozen
          // Title-Case band ('Very Safe', 'Enforced Order') printed here exactly as its
          // producer declares it while the screen's own tiles were cased. One rung, one case.
          { label: 'Prosperity', value: statusCase(o.prosperity), tone: o.prosperityTone },
          { label: 'Safety',     value: statusCase(o.safetyBand || o.safety), tone: o.safetyTone },
          { label: 'Stability',  value: statusCase(stabilityPrinted(o.stability)) },
        ]}
      />
      {/* The Prosperity tile's label, where a crisis in force lowered it, says what the place is in
          ordinary years (the chair's ruling 1(a), REVIEW-UPKEEP-2): the vm's one sentence. */}
      {o.prosperityInCrisis && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{prosperityInCrisisLed(o.prosperityInCrisis)}</Text>
      )}{o.safety && vm.safetyQualifier && <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{safetyQualifierLed(vm.safetyQualifier)}</Text> /* PAGE-1 SAFETY: the Safety tile's owner's line, only in the DM's own document (vm.safetyQualifier); one line so the banked rows below keep their address */}

      {/* ── Active crises ─────────────────────────────────────────── */}
      {o.stress.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <Heading level={3} marginTop={space.xs} marginBottom={3}>
            {o.stress.length === 1 ? 'Active crisis' : 'Active crises'}
          </Heading>
          <StateProse stateProse={stateProse} tab="overview" mounts={CRISIS_PROSE} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 3 }}>
            {o.stress.map((s, i) => (
              <Pill key={`p-${i}`} tone="bad">{crisisNamePrinted(s.label) || s.icon || 'Crisis'}</Pill>
            ))}
          </View>
          {o.stress.filter(s => s.summary || s.hook).map((s, i) => (
            <View key={`s-${i}`} style={{ marginBottom: 3 }} wrap={false}>
              {s.summary && (
                <View style={{ flexDirection: 'row' }}>
                  <Text style={{ ...type.body_em, color: palette.bad, fontSize: pt['9'], marginRight: 4 }}>
                    {crisisNamePrinted(s.label)}:
                  </Text>
                  <Text style={{ ...type.body, fontSize: pt['9'], flex: 1 }}>{safe(s.summary)}</Text>
                </View>
              )}
              {s.hook && (
                <View style={{ flexDirection: 'row', marginTop: 1 }}>
                  <Text style={{ color: palette.bad, marginRight: 4, fontSize: pt['9'] }}>»</Text>
                  <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], flex: 1 }}>
                    {hookText(s.hook)}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {/* ── Systems health, in the page's words (row 1489) ────────── */}
      {health.length > 0 && (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <Heading level={3} marginTop={space.xs} marginBottom={2}>Systems health</Heading>
          {!!SYSTEMS_HEALTH_VINTAGE && (
            <Text style={{ ...type.caption, color: palette.muted, fontStyle: 'italic', marginBottom: 4 }}>{SYSTEMS_HEALTH_VINTAGE}</Text>
          )}
          {health.map((row) => (
            <Text key={row.label} style={{ ...type.body, marginBottom: 1 }}>
              <Text style={{ color: palette.muted }}>{`${row.label}: `}</Text>
              <Text style={{ color: palette.ink, fontWeight: 700 }}>{row.word}</Text>
            </Text>
          ))}
        </View>
      )}

      {/* ── The settlement's other paragraphs ─────────────────────── */}
      <StateProse stateProse={rest} tab="overview" />

      {/* ── Tensions & Conflicts ──────────────────────────────────── */}
      {(o.tensions.length > 0 || o.conflicts.length > 0) && (
        <>{/* the heading stands among the page's own children, so it can move with its first entry (row 1471) */}
          <Heading level={3} marginTop={space.md} marginBottom={3}>
            Tensions and conflicts
          </Heading>
          {historyNo && o.tensions.some((t) => t.description) ? <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginBottom: 3 }}>
            {`Each tension is described in chapter ${historyNo}, History.`}</Text> : null}
          {o.tensions.map((t, i) => (
            <View
              key={`t-${i}`}
              style={{
                marginBottom: 5,
                paddingBottom: 3,
                borderBottom: `0.4pt solid ${palette.border}`,
              }}
              wrap={false}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 1 }}>
                {t.severity && <Pill tone={severityTone(t.severity)}>{humanize(t.severity)}</Pill>}
                <Text
                  style={{
                    ...type.body_em,
                    fontSize: pt['9.5'],
                    color: palette.ink,
                    marginLeft: t.severity ? 6 : 0,
                    flex: 1,
                  }}
                >
                  {tensionNameOf(t.label || t.type) || 'Tension'}
                </Text>
              </View>
              {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the description prints once per export, on History
                  where the variant has it, else here. tests/pdf/restoredSubsections.test.js (B4) */}
              {!historyPrinted && t.description ? (
                <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 1 }}>{safe(t.description)}</Text>
              ) : null}
              {t.parties?.length > 0 && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginTop: 1 }}>
                  {t.parties.map(label).filter(Boolean).join(' / ')}
                </Text>
              )}
              {/* VERIFIER N6 (X-2): a tension's hooks print in the Plot Hooks chapter only, as on screen. */}
            </View>
          ))}
          {worstFirst(o.conflicts).map((c, i) => (
            <View
              key={`c-${i}`}
              style={{
                marginBottom: 5,
                paddingBottom: 3,
                borderBottom: `0.4pt solid ${palette.border}`,
              }}
              wrap={false}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {c.intensity && <Pill tone={severityTone(c.intensity)}>{`${humanize(c.intensity)} tension`}</Pill>}
                <Text
                  style={{
                    ...type.body_em,
                    fontSize: pt['9.5'],
                    color: palette.ink,
                    marginLeft: c.intensity ? 6 : 0,
                    flex: 1,
                  }}
                >
                  {Array.isArray(c.parties) ? c.parties.map(label).filter(Boolean).join(' against ') : 'Conflict'}
                </Text>
              </View>
              {c.issue && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginTop: 1 }}>
                  {safe(c.issue)}
                </Text>
              )}
              {c.description && (
                <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 1 }}>
                  {safe(c.description)}
                </Text>
              )}{c.pointPeople ? <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 1 }}>{safe(c.pointPeople)}</Text> : null}
              {c.stakes && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], fontStyle: 'italic', marginTop: 1 }}>
                  At stake: {safe(c.stakes)}
                </Text>
              )}
              {/* VERIFIER N6 (X-2): a conflict's hooks print in the Plot Hooks chapter only, as on screen. */}
            </View>
          ))}
        </>
      )}

      {/* ── Character / origin ────────────────────────────────────── */}
      {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the historical character prints once per export, on
          the History lead where the variant has it, else here. */}
      {(o.settlementReason || (o.character && !historyPrinted)) && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <Heading level={3} marginTop={space.xs} marginBottom={3}>
            {/* THE OWNER'S VETO 3 (2026-11-09, "No." to the ORIGIN heading): the prior label stands, whichever lines print under it. */}
            Character and origin
          </Heading>
          {o.character && !historyPrinted ? <Text style={{ ...type.prose, fontSize: pt['9.5'] }}>{safe(o.character)}</Text> : null}
          {o.settlementReason ? <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 3 }}>
            <Text style={{ color: palette.muted }}>Settlement origin: </Text>{/* TAIL-EXPORTS-PDF-3 (ruling E23): the origin line says where, not why: the heading the Overview tab prints over it */}
            {safe(o.settlementReason)}
          </Text> : null}
        </View>
      )}

      {/* ── Prominent relationship ────────────────────────────────── */}
      {o.prominentRelationship && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <Heading level={3} marginTop={space.xs} marginBottom={3}>
            Notable connection
          </Heading>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
            <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10'], marginRight: 4 }}>
              {prominentPair(o.prominentRelationship) || 'Notable pair'}
            </Text>
            <Pill tone="cool">{prominentType(o.prominentRelationship) || 'linked'}</Pill>
          </View>
          {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the tie's own line prints in Relationships (14). */}
        </View>
      )}

      {/* ⛔ NO QUARTERS BLOCK BEFORE THE PLAT (X-47, the owner, 2026-11-03: "No districts or
          taverns until we get the PLAT working"). The view model keeps `o.quarters` for the
          plat to read; no text surface prints a quarter's name. tests/pdf/quartersNotPrinted.test.jsx */}

      {/* ── A warning, under no heading; then what the facts leave out (row 1494) ── */}
      {o.warnings?.length > 0 && (
        <View style={{ marginTop: space.sm }}>
          <BulletList items={o.warnings} tone="warn" itemRender={(it) => noteText(it)} />
        </View>
      )}
      {(o.coherenceNotes?.length > 0 || o.structuralSuggestions?.length > 0) && (
        <View style={{ marginTop: space.sm }}>
          <Heading level={3} marginTop={space.xs} marginBottom={3}>What the facts leave out</Heading>
          <BulletList items={[...(o.coherenceNotes || []), ...(o.structuralSuggestions || [])]} tone="warn" itemRender={(it) => noteText(it)} />
        </View>
      )}
    </PageChrome>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────────

function severityTone(s) {
  const k = String(s || '').toLowerCase();
  if (k === 'critical' || k === 'high' || k === 'severe') return 'bad';
  if (k === 'medium' || k === 'moderate' || k === 'warning') return 'warn';
  if (k === 'low' || k === 'mild') return 'muted';
  return 'muted';
}

/** The paragraph that speaks of the crisis stands with the crises (row 1469). */
const CRISIS_PROSE = ['overview.crisisBanners'];

export default Overview;

/**
 * The enforcement ratio in words (W7 HOOKS, the owner's style law of 2026-11-07). The figure is
 * safetyProfile.js's order-keeping strength over criminal strength, not a watch-per-head count, so
 * "0.2 watch:pop" was machinery AND wrong; the label above it stays.
 * SW-9b-A (STYLE-2-CONTRADICTIONS §8, P9): where no force stands (`factsOf(record).guardPresence`, the
 * fact the safety lines read since SW-B6's ba0dc7cf9), the line says so in the guard assessment's own
 * words instead of setting "those who keep order" against the criminals.
 * @param {number} ratio @param {boolean} [guarded] @param {boolean} [criminals] @returns {string}
 */
export function enforcementWords(ratio, guarded = true, criminals = true) {
  if (!guarded) return 'There is no watch.';
  // TAIL-EXPORTS-PDF batch 1: where the record names no one working against the law (no criminal house, no crime
  // pattern, no shadow share the tab prints: shadowEconomyShown.js :: criminalsStandHere) the line sets no one against
  // "the criminals"; it says so in the Defense desk's own denial.
  if (!criminals) return 'No criminal infrastructure has been identified.';
  if (!Number.isFinite(ratio)) return 'Not measured.';
  if (ratio >= 2) return 'Those who keep order clearly outmatch the criminals.';
  if (ratio >= 1) return 'Those who keep order roughly match the criminals.';
  return 'The criminals outmatch those who keep order.';
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 173; at the end of the file, so no cited line moves

/** The quarrels worst first, equal ones A to Z by the parties printed (LISTS 173, as the page). */
const INTENSITY_STEPS = ['high', 'moderate', 'low'];
function worstFirst(conflicts) {
  const step = (c) => { const at = INTENSITY_STEPS.indexOf(String(c?.intensity || '').toLowerCase()); return at < 0 ? INTENSITY_STEPS.length : at; };
  return orderByName(conflicts, (c) => (Array.isArray(c.parties) ? c.parties.map(label).filter(Boolean).join(' vs ') : 'Conflict')).sort((a, b) => step(a) - step(b));
}
