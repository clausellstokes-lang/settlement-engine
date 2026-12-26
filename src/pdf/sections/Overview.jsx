/**
 * Overview — the first chapter: the figures of the place, its crises, its health in words,
 * its quarrels, why it is here, its notable connection and what the facts leave out. The
 * settlement's page (OverviewTab.jsx) is the model; its resources and its institutions stand
 * in their own chapters alone (rows 1499 and 1500).
 */
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { View } from '@react-pdf/renderer'; import { Text, printedChildren } from '../primitives/PrintText.jsx';
// The Systems Health vintage, the byte-for-byte twin of the screen's ? pill (X-42; the G5 vintage law).
import { SYSTEMS_HEALTH_VINTAGE } from '../../copy/sectionHelp.js';
import { coherenceNotePrinted } from '../../domain/display/coherenceNotePrinted.js'; import { sideShown } from '../../domain/display/sideShown.js';
import { tensionNameOf } from '../../domain/display/historyKindNames.js';
import { scoresAsShown } from '../../domain/facts/beastsReadiness.js';
import WIDTHS from '../lib/loraItalicWidths.json';
import { PageChrome, Again, Continued } from '../primitives/PageChrome.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import {
  ChapterBand, ChapterHeadline, FactColumns,
} from '../primitives/Dense.jsx';
import { overviewHeadline, overviewTone } from '../lib/headlines.js';
import { PlainLines } from './Register.jsx';
import { type, palette, space, pt, SIZE, bodyWidth } from '../theme.js';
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
export function Overview({ settlement, chapter = null, narrativeMode, vm, stateProse, historyPrinted = true, historyNo = null, scope = null }) {
  // ONE HOME PER EXPORT (the chair's B4 ruling (2), 2026-11-09): with History in the variant, the tension
  // descriptions and the historical character live there; without it (campaign_state), here in full.
  const o = vm.overview;
  const id = vm.identity;
  const character = historyPrinted ? '' : o.character;
  const health = systemsHealthWords(vm.active);
  // The crisis's paragraph stands under the crises; without one there, it prints with the rest.
  const said = o.stress.length > 0 ? CRISIS_PROSE : [];
  const crisisSaid = statePositions(stateProse, 'overview', CRISIS_PROSE).length > 0;
  const rest = { overview: Object.fromEntries(statePositions(stateProse, 'overview').filter(([mount]) => !said.includes(mount))) };

  const warnings = (o.warnings || []).map((it) => noteText(it)).filter(Boolean);
  const leftOut = [...(o.coherenceNotes || []), ...(o.structuralSuggestions || [])].map((it) => noteText(it)).filter(Boolean);

  // the connection as the reader's page prints it, by its own sentence alone; the maker's print names the pair and the kind of their tie
  const connection = vm.reader ? prominentPhrase(o.prominentRelationship) : prominentPair(o.prominentRelationship) || 'Notable pair';
  const tied = o.prominentRelationship && (!vm.reader || connection);

  const populationFmt = id.population ? formatCount(id.population) : null;
  const ageFmt = id.age ? `${id.age} ${id.age === 1 ? 'year' : 'years'}` : id.age === 0 ? 'Newly founded' : null;

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Overview"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {!vm.reader && (<ChapterHeadline tone={overviewTone(o)}>
          {overviewHeadline(o, id)}
        </ChapterHeadline>)}

      {scope && <Text style={{ ...type.body, marginBottom: space.sm }}>{safe(scope)}</Text>}

      {/* ── The scene to read aloud, the first thing on the page (row 1488) ── */}
      {o.arrivalScene && (
        <View style={{ marginBottom: space.sm }}>
          <Heading level={3} line={false}>Arrival scene</Heading>
          <Opened width={bodyWidth(chapter?.size)} text={safe(proseToPlainText(o.arrivalScene))} />
        </View>
      )}
      {o.pressureSentence && (
        <Text style={{ ...type.body, marginBottom: space.sm }}>{safe(proseToPlainText(o.pressureSentence))}</Text>
      )}

      {/* ── What a narration wrote: the settlement's own passage (row 1578) ── */}
      {o.thesis && (
        <View style={{ marginBottom: space.sm }}>
          <Text minPresenceAhead={24} style={{ ...type.label, marginBottom: 3 }}>Narrated</Text>
          <Text style={{ ...type.italic, color: palette.ink }}>{safe(proseToPlainText(o.thesis))}</Text>
        </View>
      )}

      {/* ── Identity strip ───────────────────────────────────────── */}
      <FactGrid facts={[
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
        ]} />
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
          {/* each crisis by its name, what it does here and its hook beside it */}
          {o.stress.map((s, i) => (
            <View key={`s-${i}`} wrap={false} style={{ flexDirection: 'row', paddingVertical: 3, borderTop: i || crisisSaid ? `0.5pt solid ${palette.border}` : 'none' }}>
              <Text style={{ ...type.body_em, width: 118, paddingRight: 8 }}>{crisisNamePrinted(s.label) || s.icon || 'Crisis'}</Text>
              <View style={{ flex: 1 }}>
                {s.summary && <Text style={type.body}>{safe(s.summary)}</Text>}
                {s.hook && <Text style={{ ...type.small, fontStyle: 'italic' }}>{hookText(s.hook)}</Text>}
              </View>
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
          <FactColumns columns={2} rows={health.map((row) => ({ label: row.label, value: row.word, of: levelOf(vm.active, row.label) }))} />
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
          {o.tensions.map((t, i) => (
            <View
              key={`t-${i}`}
              style={{
                marginBottom: 2.2,
                paddingBottom: 2,
                borderBottom: i === o.tensions.length - 1 && !(o.conflicts?.length > 0) ? 'none' : `0.5pt solid ${palette.border}`,
              }}
              wrap={false}
            >
              <Again stood={chapter?.stood} of="tensions" k={i}><View style={{ marginBottom: 3 }}><Continued>Tensions and conflicts</Continued></View></Again>
              <Text style={{ ...type.body_em, fontSize: SIZE.lead }}>{tensionNameOf(t.label || t.type) || 'Tension'}{t.severity ? <Text style={type.label}>{`   ${humanize(t.severity)}`}</Text> : null}</Text>
              {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the description prints once per export, on History
                  where the variant has it, else here. tests/pdf/restoredSubsections.test.js (B4) */}
              {!historyPrinted && t.description ? (
                <Text style={type.small}>{safe(t.description)}</Text>
              ) : null}
              {/* every tension with words of its own says where they stand, one without sides too */}
              {sidesOf(t) || (historyNo && t.description) ? <Text style={type.small}>{sidesOf(t)}{historyNo && t.description ? <Text style={{ fontStyle: 'italic' }}>{`${sidesOf(t) ? '  ·  ' : ''}Described in History`}</Text> : null}</Text> : null}
              {/* VERIFIER N6 (X-2): a tension's hooks print in the Plot Hooks chapter only, as on screen. */}
            </View>
          ))}
          {worstFirst(o.conflicts).map((c, i) => (
            <View
              key={`c-${i}`}
              style={{
                marginBottom: 2.2,
                paddingBottom: 2,
                borderBottom: i === o.conflicts.length - 1 ? 'none' : `0.5pt solid ${palette.border}`,
              }}
              wrap={false}
            >
              <Again stood={chapter?.stood} of="tensions" k={o.tensions.length + i}><View style={{ marginBottom: 3 }}><Continued>Tensions and conflicts</Continued></View></Again>
              <Text style={{ ...type.body_em, fontSize: SIZE.lead }}>{(Array.isArray(c.parties) ? c.parties.map(label).filter(Boolean).join(' against ') : '') || 'Conflict'}{c.intensity ? <Text style={type.label}>{`   ${humanize(c.intensity)} tension`}</Text> : null}</Text>
              {c.issue || c.stakes ? <Text style={type.small}>{c.issue ? safe(c.issue) : ''}{c.issue && c.stakes ? ' · ' : ''}{c.stakes ? <Text style={{ fontStyle: 'italic' }}>At stake: {safe(c.stakes)}</Text> : null}</Text> : null}
              {c.description ? <Text style={type.small}>{safe(c.description)}</Text> : null}
              {c.pointPeople ? <Text style={type.small}>{safe(c.pointPeople)}</Text> : null}
              {/* VERIFIER N6 (X-2): a conflict's hooks print in the Plot Hooks chapter only, as on screen. */}
            </View>
          ))}
        </>
      )}

      {(o.settlementReason || character || tied) && (<View wrap={false} style={{ marginTop: 8, borderTop: `0.75pt solid ${palette.ink}`, flexDirection: 'row' }}>
      {(o.settlementReason || character) && (
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Heading level={3} line={false} marginTop={6} marginBottom={3}>
            {/* THE OWNER'S VETO 3 (2026-11-09, "No." to the ORIGIN heading): the prior label stands, whichever lines print under it. */}
            Character and origin
          </Heading>
          {character ? <Text style={type.prose}>{safe(character)}</Text> : null}
          {o.settlementReason ? <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 3 }}>
            <Text style={{ color: palette.muted }}>Settlement origin: </Text>{/* TAIL-EXPORTS-PDF-3 (ruling E23): the origin line says where, not why: the heading the Overview tab prints over it */}
            {safe(o.settlementReason)}
          </Text> : null}
        </View>
      )}
      {tied && (
        <View style={{ flex: 1 }}>
          <Heading level={3} line={false} marginTop={6} marginBottom={3}>
            Notable connection
          </Heading>
          <Text style={vm.reader ? type.body : type.body_em}>{connection}</Text>
          {!vm.reader && <Text style={{ ...type.label, marginTop: 1 }}>{prominentType(o.prominentRelationship) || 'linked'}</Text>}
          {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the tie's own line prints in Relationships (14). */}
        </View>
      )}
      </View>)}

      {/* ⛔ NO QUARTERS BLOCK BEFORE THE PLAT (X-47, the owner, 2026-11-03: "No districts or
          taverns until we get the PLAT working"). The view model keeps `o.quarters` for the
          plat to read; no text surface prints a quarter's name. tests/pdf/quartersNotPrinted.test.jsx */}

      {/* ── A warning, under no heading; then what the facts leave out (row 1494) ── */}
      {warnings.length > 0 && <View style={{ marginTop: 8, borderTop: `0.75pt solid ${palette.ink}`, paddingTop: 3 }}><PlainLines lines={warnings.map((note) => coherenceNotePrinted(note))} /></View>}
      {leftOut.length > 0 && (
        <>
          <Heading level={3}>What the facts leave out</Heading>
          <PlainLines lines={leftOut.map((note) => coherenceNotePrinted(note))} />
        </>
      )}
    </PageChrome>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────────

/** @param {any} pr @returns {string} */
const prominentPhrase = (pr) => (typeof pr?.phrasing === 'string' ? pr.phrasing.trim() : '');

/** A tension's sides on one line. @param {any} t */
const sidesOf = (t) => (t.parties || []).map((p) => (typeof p === 'string' ? p : label(p))).filter(Boolean).map(sideShown).join(' / ');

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

/** A paragraph whose first letter stands two lines high, as the arrival scene has on the page. The renderer flows no text round a box, so
 *  the words of the first two lines are counted out by the letter's widths. The words take their last printed form (PrintText.jsx) before
 *  they are cut, so that no phrase is cut in two before it is read. A scene that opens on anything but a letter, a quotation mark first, is set
 *  without the tall one; a line break in the record begins a line here too. */
function Opened({ text, width, size = SIZE.body }) {
  const [opening, ...after] = printedChildren(text).join('').split(/\s*\n\s*/).filter(Boolean);
  if (!opening) return null;
  const following = after.map((line, i) => <Text key={i} style={{ ...type.prose, fontStyle: 'italic', marginTop: 3 }}>{line}</Text>);
  const [first] = opening;
  if (!/\p{L}/u.test(first)) return <View><Text style={{ ...type.prose, fontStyle: 'italic' }}>{opening}</Text>{following}</View>;
  const cap = 27; const words = opening.slice(first.length).split(/\s+/); const wide = (s) => [...s].reduce((n, ch) => n + (WIDTHS[ch] ?? 0.55) * size, 0);
  const lines = []; let k = 0;
  while (lines.length < 2 && k < words.length) { let line = words[k]; k += 1; while (k < words.length && wide(`${line} ${words[k]}`) <= width - cap - 1) { line += ` ${words[k]}`; k += 1; } lines.push(line); }
  const style = { ...type.prose, fontStyle: 'italic' };
  return (
    <View>
      <View style={{ flexDirection: 'row' }} wrap={false}>
        <Text style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: SIZE.initial, lineHeight: 1, width: cap, color: palette.initial, marginTop: -5.5 }}>{first}</Text>
        <View style={{ flex: 1 }}>{lines.map((l, i) => <Text key={i} style={style}>{l}</Text>)}</View>
      </View>
      {k < words.length ? <Text style={style}>{words.slice(k).join(' ')}</Text> : null}
      {following}
    </View>
  );
}

/** How long the small ruler beside a scored word is: the page's own figure. */
function levelOf(r, name) {
  const dp = r?.defenseProfile || {}; const s = scoresAsShown(r, dp.scores) || {};
  const n = { 'Monster defence': s.monster, 'Economic resilience': s.economic, 'Magical capability': s.magical, 'Food security': r?.economicState?.foodSecurity?.resilienceScore }[name];
  return n == null ? null : Math.min(100, Math.max(0, Number(n) || 0));
}
/** A fact's place in the grid: a quarter of the page, the last of a row all that is left. */
const ONE_FACT = { width: '25%', paddingRight: 10 };
const LAST_FACT = { flex: 1, paddingRight: 10 };
/** The first facts in an even grid, four to a row, the name over its word; the last one takes what its row leaves. */
function FactGrid({ facts }) {
  const list = facts.filter((f) => f && f.value); const rows = [list.slice(0, 4), list.slice(4)].filter((r) => r.length);
  return (
    <View wrap={false} style={{ marginTop: 3, marginBottom: 4, borderTop: `0.5pt solid ${palette.border}` }}>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', borderBottom: i < rows.length - 1 ? `0.5pt solid ${palette.border}` : 'none', paddingTop: 3, paddingBottom: 2 }}>
          {row.map((f, k) => (
            <View key={f.label} style={k === row.length - 1 ? LAST_FACT : ONE_FACT}>
              <Text style={type.label}>{f.label}</Text><Text style={{ ...type.body_em, marginTop: 0.5 }}>{f.value}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
