/**
 * HistoryFounding — chapter 08. Founding decomposition (origin / foundedBy /
 * initial challenge / overcoming / stress note), age + character, sorted
 * historical events with severity + lasting effects, and live tensions with
 * parties + severity. Their hooks print in the Plot Hooks chapter (X-2, F12).
 */
import { withStop } from '../../domain/display/townText.js'; import { statusCase, upperFirst } from '../../domain/display/labelCase.js';
import { typedByMaker } from './Register.jsx';
import CardVoice from '../primitives/CardVoice.jsx';
import { tensionCardId } from '../../domain/voices/cardIds.js';
import { View, Svg, Line as SvgLine } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome, Again, Continued } from '../primitives/PageChrome.jsx'; import { Heading } from '../primitives/Heading.jsx';
import {
  ChapterBand, ChapterHeadline, Ledger,
} from '../primitives/Dense.jsx';
import { historyHeadline } from '../lib/headlines.js';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt, SIZE, bodyWidth } from '../theme.js';
import { cap, label, humanize } from '../lib/format.js';
import { eventKindBesideName, eventKindNameOf, eventKindOfItsName, tensionNameOf } from '../../domain/display/historyKindNames.js';
import { StateProse, statePositions } from '../primitives/StateProse.jsx';
// THE STILL-RELEVANT MARK, read from the screen's own derivation (owner addendum X-14b): an
// event carries an open thread when it has a plot hook or a current tension names it.
import { eventHasOpenThread } from '../../domain/display/historyOpenThreads.js';
import { houseLabelsInTextShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-5): through the door

const FOUNDING_FIELDS = [
  { key: 'summary',          label: 'Summary' },
  { key: 'origin',           label: 'Origin' },
  { key: 'foundedBy',        label: 'Founded by' },
  { key: 'initialChallenge', label: 'Early trial' },
  { key: 'overcoming',       label: 'How it survived' },
  { key: 'stressNote',       label: 'The present crisis' },
];

/** The position that speaks of the founding stands under the founding's own heading. */
const FOUNDED = ['history.founded'];

/** A stored line as a sentence with its full stop, the maker's own words as typed; '' for an empty one, and the words of one kept in an entry of its own. @param {any} town @param {any} v @returns {string} */
const sentence = (town, v) => { const words = String((typeof v === 'string' ? v : v?.text || v?.description || v?.name) || '').trim(); return !words || typedByMaker(town, words) ? words : withStop(words); };

/** Quoted words inside the saying take the single marks: 'the old settlement' reads ‘the old settlement’. */
const innerQuotes = (text) => String(text).replace(/(^|[\s(])'([^']+)'(?=[\s.,;:!?)]|$)/g, '$1‘$2’');

/**
 * An event's kind beside its name, '' where the name says it already, as the page (row 1563). An occupation's stored kind is
 * the program's own word for what its name says. @param {string} name @param {string} type @returns {string}
 */
const kindShownBeside = (name, type) => (!type || eventKindOfItsName(name, type) === 'exile_return' ? '' : eventKindBesideName(name, type));

export function HistoryFounding({ settlement, chapter = null, narrativeMode, vm, stateProse, voices = null }) {
  const h = vm.history;
  // The view-model slice renames the fields (title, hooks; tensions' hooks), so it is handed to
  // the shared derivation in the record's own spelling: one function marks screen and print.
  // ROUND THREE, ruling (a): a tension's stored sentence that names a house (the stockpile line, copied from
  // the viability record at birth) is read with each held house's label; the record keeps its bytes.
  const housesHeld = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const tensions = (h.tensions || []).map((t) => (t && typeof t === 'object' && typeof t.description === 'string'
    ? { ...t, description: houseLabelsInTextShownIn(t.description, housesHeld, settlement) }
    : (typeof t === 'string' ? houseLabelsInTextShownIn(t, housesHeld, settlement) : t)));
  const threadHistory = { currentTensions: tensions.map(t => ({ description: t?.description, plotHooks: t?.hooks || [] })) };
  const events = [...(h.events || [])]
    .sort((a, b) => (a?.yearsAgo ?? 0) - (b?.yearsAgo ?? 0))
    .map(ev => ({ ...ev, open: eventHasOpenThread({ name: ev?.title, plotHooks: ev?.hooks }, threadHistory), description: tensions.some(t => t?.description && withStop(t.description) === tensionDescriptionShown(settlement, ev)) ? null : ev?.description })); // B4: a sentence a live tension carries prints there only (R6: read as the tension prints it)
  const foundingLine = (/** @type {any} */ v) => { const said = sentence(settlement, v); return typedByMaker(settlement, said) ? said : upperFirst(said); };
  /** The founding as the page lists it, each line with its full stop; its summary first where the record holds one. */
  const founding = FOUNDING_FIELDS.map((f) => ({ label: f.label, after: foundingLine(h.founding?.[f.key]) })).filter((row) => row.after);
  const has = (/** @type {string[]} */ mounts) => statePositions(stateProse, 'history', mounts).length > 0;

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="History"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {!vm.reader && (<ChapterHeadline tone="gold">
        {historyHeadline(h)}
      </ChapterHeadline>)}

      {/* The one line on what the past made of the place, as the page prints it: a saying, under the first line (row 1567). */}
      {h.historicalCharacter ? (
        <Text style={{ ...type.italic, color: palette.ink, fontSize: pt['10'], marginBottom: space.sm }}>
          {`“${innerQuotes(withStop(h.historicalCharacter))}”`}
        </Text>
      ) : null}

      {/* ── Current tensions ────────────────────────────────────── */}
      {h.tensions?.length > 0 && (
        <View>
          <Heading level={3}>{`Current tensions (${h.tensions.length})`}</Heading>
          {/* each with its own voice's card first, found by place in the record; then A to Z (LISTS 214) */}
          {orderByName(tensions.map((t, i) => ({ t, cardId: tensionCardId((settlement?.history?.currentTensions || [])[i]) })), ({ t }) => humanize(t.label || 'Tension')).map(({ t, cardId }, i) => (
            <TensionRow key={`t-${i}`} tension={t} town={settlement} first={i === 0} voices={voices} cardId={cardId} />
          ))}
        </View>
      )}

      {/* ── Founding, with the settlement's own paragraph on it; then the one on its past and character ── */}
      {(founding.length > 0 || has(FOUNDED)) && (
        <View>
          <Heading level={3}>Founding</Heading>
          <StateProse stateProse={stateProse} tab="history" mounts={FOUNDED} />
          <Ledger labelWidth={104} rows={founding} />
        </View>
      )}
      <StateProse stateProse={{ history: Object.fromEntries(statePositions(stateProse, 'history').filter(([mount]) => !FOUNDED.includes(mount))) }} tab="history" />

      {/* ── Events ───────────────────────────────────────────── */}
      {events.length > 0 && (
        <View>
          <Heading level={3}>{`Past events (${events.length})`}</Heading>
          <Timeline size={chapter?.size} events={events} age={h.age} founded={vm.reader ? 'Founded' : ''} />
          {events.map((ev, i) => (
            <EventRow key={`ev-${i}`} ev={ev} idx={i} town={settlement} stood={chapter?.stood} />
          ))}
        </View>
      )}

    </PageChrome>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function EventRow({ ev, idx, town, stood = null }) {
  const yearLabel = ev.yearsAgo != null ? `${ev.yearsAgo} ${ev.yearsAgo === 1 ? 'year' : 'years'} ago` : (ev.recencyLabel || 'Past');
  const kind = ev.title ? kindShownBeside(ev.title, ev.type) : null;
  const fact = (name, words) => (words ? <Text key={name} style={type.small}><Text style={{ ...type.label, color: palette.muted }}>{`${name}: `}</Text>{words}</Text> : null);
  return (
    <View wrap={false}>
    <Again stood={stood} of="events" k={idx}><View style={{ marginBottom: 4 }}><Continued>Past events</Continued></View></Again>
    <View style={{ flexDirection: 'row', paddingVertical: 1.3, borderTop: idx ? `0.5pt solid ${palette.border}` : 'none' }}>
      <View style={{ width: 104, paddingRight: 14, alignItems: 'flex-end' }}>
        <Text style={{ ...type.label_plain, fontSize: SIZE.small, color: palette.ink }}>{yearLabel}</Text>
        {ev.open && <Text style={{ ...type.label_plain, marginTop: 1 }}>Still relevant today</Text>}
      </View>
      <View style={{ flex: 1 }}>
        {(ev.title || ev.type || ev.severity) && (
          <Text style={{ ...type.body_em, fontSize: SIZE.lead }}>{ev.title || (ev.type ? eventKindNameOf(ev.type) : 'Event')}{kind ? <Text style={type.label}>{`   ${kind}`}</Text> : null}{ev.severity ? <Text style={{ ...type.small, fontStyle: 'italic', fontWeight: 400 }}>{`  ${String(ev.severity).toLowerCase()}`}</Text> : null}</Text>
        )}
        {ev.description && <EditableProse name={`history.event.${idx}.description`} defaultValue={withStop(ev.description)} lines={2} style={type.small} />}
        {fact('Cause', sentence(town, ev.cause))}{fact('Outcome', sentence(town, ev.outcome))}
        {ev.lastingEffects?.length > 0 && fact('Lasting effects', ev.lastingEffects.map((le) => sentence(town, le)).filter(Boolean).join(' '))}
      </View>
    </View>
    </View>
  );
}

function TensionRow({ tension, town, first = false, voices = null, cardId = '' }) {
  const word = tension.severity && !isSeverityRange(tension.severity) ? statusCase(cap(String(tension.severity))) : '';
  return (
    <View wrap={false} style={{ paddingVertical: 3, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.body_em, fontSize: SIZE.lead }}>{tensionNameOf(tension.label) || 'Tension'}{word ? <Text style={type.label}>{`   ${word}`}</Text> : null}</Text>
      {tension.parties?.length > 0 && (
        <Text style={type.small}><Text style={{ ...type.label, color: palette.muted }}>Sides: </Text>{orderByName(tension.parties.map((p) => (typeof p === 'string' ? p : label(p) || humanize(String(p)))), (w) => w).map(sideShown).join(' · ')}
        </Text>
      )}
      {tension.description && <Text style={type.small}>{sentence(town, tension.description)}</Text>}
      {/* THE CARD'S ONE QUOTE (S-G1), as the screen's History card carries it */}
      <CardVoice quotes={voices} kind="tension" id={cardId} />
      {/* VERIFIER F12 (X-2): the tension's hooks print in the Plot Hooks chapter only. */}
    </View>
  );
}

// ── Timeline ───────────────────────────────────────────────────────────────
// Horizontal axis: founding (left) to the present (right), a stroke for each event where its year falls, the year under it. Years that
// would run into each other are moved apart, in order; an event with an open thread stands heavier.
const YEAR = 28;
/** The least room from one year's word to the next. */
const STEP = 22;
/** Where each year's word begins, so that none runs into the next or off the line. @param {number[]} at the strokes, left to right @param {number} W @returns {number[]} */
function apart(at, W) {
  const step = Math.min(STEP, W / at.length);
  // years that crowd make one group, and the group stands about the middle of its strokes: none is pushed far from its own
  /** @type {Array<{ from: number, n: number }>} */
  const groups = [];
  at.forEach((p) => {
    groups.push({ from: p - YEAR / 2, n: 1 });
    while (groups.length > 1) {
      const b = groups[groups.length - 1]; const a = groups[groups.length - 2];
      if (a.from + a.n * step <= b.from) break;
      groups.splice(-2, 2, { from: (a.from * a.n + (b.from - a.n * step) * b.n) / (a.n + b.n), n: a.n + b.n });
    }
  });
  const x = groups.flatMap((g) => Array.from({ length: g.n }, (_, i) => g.from + i * step));
  for (let i = 0; i < x.length; i += 1) x[i] = Math.max(x[i], i ? x[i - 1] + step : -4);
  for (let i = x.length - 1; i >= 0; i -= 1) x[i] = Math.min(x[i], i < x.length - 1 ? x[i + 1] - step : W - YEAR + 4);
  return x;
}
function Timeline({ events, age, size = 'A4', founded = '' }) {
  if (!events?.length || !(Number(age) > 0)) return null;
  const W = bodyWidth(size); const mark = { ...type.label, color: palette.muted, fontSize: SIZE.label };
  const dated = events.filter((ev) => Number.isFinite(ev.yearsAgo)).sort((a, b) => b.yearsAgo - a.yearsAgo);
  const at = dated.map((ev) => Math.max(0, Math.min(1, (age - ev.yearsAgo) / age)) * W);
  const words = at.length ? apart(at, W) : [];
  return (
    <View style={{ marginBottom: 4 }} wrap={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={mark}>{founded || `Founding (${age} ${Number(age) === 1 ? 'year' : 'years'} ago)`}</Text><Text style={mark}>Now</Text></View>
      <Svg width={W} height={9} viewBox={`0 0 ${W} 9`}>
        <SvgLine x1={0} y1={1} x2={W} y2={1} strokeWidth={0.7} stroke={palette.ink} />
        {[0, W].map((x) => <SvgLine key={x} x1={x ? x - 0.4 : 0.4} y1={1} x2={x ? x - 0.4 : 0.4} y2={9} strokeWidth={0.7} stroke={palette.ink} />)}
        {at.map((x, i) => <SvgLine key={i} x1={x} y1={1} x2={x} y2={6} strokeWidth={0.7} stroke={palette.ink} />)}
      </Svg>
      <View style={{ position: 'relative', height: 11 }}>
        {dated.map((ev, i) => <Text key={i} style={{ position: 'absolute', left: words[i], top: 0, width: YEAR, textAlign: 'center', fontFamily: 'Nunito', fontSize: SIZE.label, fontWeight: ev.open ? 800 : 400, color: palette.second }}>{`${ev.yearsAgo}y`}</Text>)}
      </View>
    </View>
  );
}

export default HistoryFounding;

// ⛔ A RANGE IS NOT A RATING (the chair's ruling, R3-TABS second seat): a tension's record holds the template's list
// of severities, unresolved; where it holds more than one, the live-tension row prints no severity word (it once
// printed the list run together). One severity prints as before. (Kept at the file's
// end so no line above moves: the prose-numerics register keys this file by line.)
function isSeverityRange(s) {
  return Array.isArray(s) && new Set(s.filter(Boolean)).size > 1;
}
import { tensionDescriptionShown } from '../../domain/display/tensionDescriptionShown.js'; // R6 (RULING-R, the eleventh chair): the scarcity tension names its good; at the end of the file, so no cited line moves
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { sideShown } from '../../domain/display/sideShown.js'; // each side's first letter raised; at the end of the file, so no cited line moves

