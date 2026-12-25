/**
 * HistoryFounding — chapter 08. Founding decomposition (origin / foundedBy /
 * initial challenge / overcoming / stress note), age + character, sorted
 * historical events with severity + lasting effects, and live tensions with
 * parties + severity. Their hooks print in the Plot Hooks chapter (X-2, F12).
 *
 * Editable fields:
 *   - history.founding.<key>
 *   - history.event.<i>.description
 *   - history.event.<i>.lasting.<j>
 *   - history.tension.<i>.description
 */
import { withStop } from '../../domain/display/townText.js'; import { statusCase } from '../../domain/display/labelCase.js';
import CardVoice from '../primitives/CardVoice.jsx';
import { tensionCardId } from '../../domain/voices/cardIds.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import {
  ChapterBand, ChapterHeadline, HairRule, Tag,
} from '../primitives/Dense.jsx';
import { historyHeadline } from '../lib/headlines.js';
import { Pill } from '../primitives/Pill.jsx';
import { Callout } from '../primitives/Callout.jsx';
import { EditableText, EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { cap, label, humanize } from '../lib/format.js';
import { eventKindBesideName, eventKindNameOf, eventKindOfItsName, tensionNameOf } from '../../domain/display/historyKindNames.js';
import { StateProse } from '../primitives/StateProse.jsx';
// THE STILL-RELEVANT MARK, read from the screen's own derivation (owner addendum X-14b): an
// event carries an open thread when it has a plot hook or a current tension names it.
import { eventHasOpenThread } from '../../domain/display/historyOpenThreads.js';
import { houseLabelsInTextShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-5): through the door

const FOUNDING_FIELDS = [
  { key: 'origin',           label: 'Origin' },
  { key: 'foundedBy',        label: 'Founded by' },
  { key: 'initialChallenge', label: 'Early trial' },
  { key: 'overcoming',       label: 'How it survived' },
  { key: 'stressNote',       label: 'The present crisis' },
];

// Treat empty/whitespace-only strings as missing so the FOUNDING block doesn't
// render an empty header strip when the engine emits `{ summary: '' }` etc.
const nonBlank = (v) => typeof v === 'string' ? v.trim().length > 0 : !!v;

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
  const hasFoundingDetail = FOUNDING_FIELDS.some(f => nonBlank(h.founding?.[f.key]));
  const hasFoundingSummary = nonBlank(h.founding?.summary);

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="History"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone="gold">
        {historyHeadline(h)}
      </ChapterHeadline>

      {/* The one line on what the past made of the place, as the page prints it: a saying, under the first line (row 1567). */}
      {h.historicalCharacter ? (
        <Text style={{ ...type.italic, color: palette.ink, fontSize: pt['10'], marginBottom: space.sm }}>
          {`“${innerQuotes(h.historicalCharacter)}”`}
        </Text>
      ) : null}

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="history" />

      {/* ── Founding ──────────────────────────────────────────── */}
      {(hasFoundingSummary || hasFoundingDetail) && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
              Founding
            </Text>
          </GroupHead>
          {hasFoundingSummary && (
            <Callout tone="gold" kicker="Summary">
              <EditableProse
                name="history.founding.summary"
                defaultValue={h.founding.summary}
                lines={2}
                style={{ ...type.body, fontSize: pt['9.5'] }}
              />
            </Callout>
          )}
          {hasFoundingDetail && (
            <View>
              {FOUNDING_FIELDS.map(f =>
                nonBlank(h.founding?.[f.key]) ? (
                  <View
                    key={f.key}
                    style={{ flexDirection: 'row', marginBottom: 3, alignItems: 'flex-start' }}
                  >
                    <Text
                      style={{
                        ...type.label_plain,
                        color: palette.muted,
                        fontSize: pt['7.5'],
                        width: 110,
                        paddingTop: 2,
                      }}
                    >
                      {f.label}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <EditableText
                        name={`history.founding.${f.key}`}
                        defaultValue={h.founding[f.key]}
                        style={{ ...type.body, fontSize: pt['9.5'] }}
                      />
                    </View>
                  </View>
                ) : null,
              )}
            </View>
          )}
        </View>
      )}

      {/* ── Events ───────────────────────────────────────────── */}
      {events.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
              Past events ({events.length})
            </Text>
          </GroupHead>
          <Timeline events={events} age={h.age} />
          {events.map((ev, i) => (
            <EventRow key={`ev-${i}`} ev={ev} idx={i} />
          ))}
        </View>
      )}

      {/* ── Current tensions ────────────────────────────────────── */}
      {h.tensions?.length > 0 && (
        <View>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.warn, fontSize: pt['8'], marginBottom: 3 }}>
              Current tensions ({h.tensions.length})
            </Text>
          </GroupHead>
          {/* each with its own voice's card first, found by place in the record; then A to Z (LISTS 214) */}
          {orderByName(tensions.map((t, i) => ({ t, cardId: tensionCardId((settlement?.history?.currentTensions || [])[i]) })), ({ t }) => humanize(t.label || 'Tension')).map(({ t, cardId }, i) => (
            <TensionRow key={`t-${i}`} tension={t} idx={i} voices={voices} cardId={cardId} />
          ))}
        </View>
      )}
    </PageChrome>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function EventRow({ ev, idx }) {
  const sevTone = severityTone(ev.severity);
  const yearLabel = ev.yearsAgo != null ? `${ev.yearsAgo} ${ev.yearsAgo === 1 ? 'year' : 'years'} ago` : (ev.recencyLabel || 'Past');
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 4,
        borderBottom: `0.3pt solid ${palette.border}`,
      }}
      wrap={false}
    >
      <View style={{ width: 60, alignItems: 'flex-start' }}>
        <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['7.5'] }}>{yearLabel}</Text>
        {/* Print has no hover title, so the mark the screen's big dot carries is spelled here. */}
        {ev.open && (
          <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginTop: 2 }}>Still relevant today</Text>
        )}
        {ev.severity && (
          <View style={{ marginTop: 3 }}>
            <Tag tone={sevTone}>{cap(ev.severity)}</Tag>
          </View>
        )}
      </View>
      <View style={{ flex: 1 }}>
        {(ev.title || ev.type) && (
          <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['9.5'] }}>
            {ev.title || eventKindNameOf(ev.type)}
            {ev.title && kindShownBeside(ev.title, ev.type) ? (
              <Text style={{ ...type.caption, color: palette.faint, fontSize: pt['8'] }}>
                {`  · ${kindShownBeside(ev.title, ev.type)}`}
              </Text>
            ) : null}
          </Text>
        )}
        {ev.description && (
          <EditableProse
            name={`history.event.${idx}.description`}
            defaultValue={ev.description}
            lines={2}
            style={{ ...type.body, fontSize: pt['9'] }}
          />
        )}
        {ev.cause && (
          <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, marginTop: 1 }}>
            <Text style={{ color: palette.faint }}>Cause: </Text>{ev.cause}
          </Text>
        )}
        {ev.outcome && (
          <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted }}>
            <Text style={{ color: palette.faint }}>Outcome: </Text>{ev.outcome}
          </Text>
        )}
        {ev.lastingEffects?.length > 0 && (
          <View style={{ marginTop: 2 }}>
            <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.muted, marginBottom: 1 }}>
              Lasting effects
            </Text>
            {ev.lastingEffects.map((le, j) => (
              <View key={`le-${idx}-${j}`} style={{ flexDirection: 'row', marginBottom: 1 }}>
                <Text style={{ color: palette.cool, marginRight: 4, fontSize: pt['8'] }}>·</Text>
                <View style={{ flex: 1 }}>
                  <EditableText
                    name={`history.event.${idx}.lasting.${j}`}
                    defaultValue={typeof le === 'string' ? le : (le?.text || le?.description || '')}
                    style={{ ...type.body, fontSize: pt['8.5'] }}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
        {/* VERIFIER F12 (X-2): the event's hooks print in the Plot Hooks chapter only. */}
      </View>
    </View>
  );
}

function TensionRow({ tension, idx, voices = null, cardId = '' }) {
  const sevTone = severityTone(tension.severity);
  return (
    <View
      style={{
        marginBottom: 4,
        paddingBottom: 3,
        borderBottom: `0.3pt solid ${palette.border}`,
      }}
      wrap={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
        <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10'], flex: 1 }}>
          {tensionNameOf(tension.label) || 'Tension'}
        </Text>
        {tension.severity && !isSeverityRange(tension.severity) && <Pill tone={sevTone}>{statusCase(cap(tension.severity))}</Pill>}
      </View>
      {tension.parties?.length > 0 && (
        <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginBottom: 2 }}>
          Sides: {orderByName(tension.parties.map(p => label(p) || humanize(String(p))), (w) => w).map(sideShown).join(' · ')}
        </Text>
      )}
      {tension.description && (
        <EditableProse
          name={`history.tension.${idx}.description`}
          defaultValue={tension.description}
          lines={2}
          style={{ ...type.body, fontSize: pt['9'] }}
        />
      )}
      {/* THE CARD'S ONE QUOTE (S-G1), as the screen's History card carries it */}
      <CardVoice quotes={voices} kind="tension" id={cardId} />
      {/* VERIFIER F12 (X-2): the tension's hooks print in the Plot Hooks chapter only. */}
    </View>
  );
}

function severityTone(s) {
  const x = (s || '').toString().toLowerCase();
  if (x === 'critical' || x === 'severe' || x === 'catastrophe' || x === 'high') return 'bad';
  if (x === 'major' || x === 'warning' || x === 'medium') return 'warn';
  if (x === 'minor' || x === 'note' || x === 'low') return 'muted';
  return 'gold';
}

// ── Timeline ───────────────────────────────────────────────────────────────
// Horizontal axis: founding (left) → present (right). Each event is a dot
// positioned proportionally; severity tints the dot. Labels alternate above
// and below the line to avoid overlapping for clustered events.
function Timeline({ events, age }) {
  if (!events?.length || !age) return null;
  const max = age;
  const min = 0;
  const span = max - min || 1;
  // Compute each event's position as a percentage from left (founding) to
  // right (present). yearsAgo of `age` = founding (0%); yearsAgo of 0 = now (100%).
  const items = events.map((ev, i) => {
    const ya = ev.yearsAgo ?? 0;
    const yearFromFounding = max - ya;
    const pct = Math.max(0, Math.min(100, (yearFromFounding / span) * 100));
    return {
      ev, i, pct,
      tone: severityTone(ev.severity),
      label: ev.title || (ev.type ? ev.type.replace(/_/g, ' ') : 'Event'),
    };
  });
  return (
    <View style={{ marginBottom: 8 }} wrap={false}>
      {/* Axis with end labels */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
        <Text style={{ ...type.caption, fontSize: pt['7'], color: palette.muted }}>Founding ({age} {age === 1 ? 'year' : 'years'} ago)</Text>
        <Text style={{ ...type.caption, fontSize: pt['7'], color: palette.muted }}>Now</Text>
      </View>
      <View style={{ position: 'relative', height: 24 }}>
        {/* Base line */}
        <View
          style={{
            position: 'absolute',
            left: 0, right: 0, top: 11,
            height: 1,
            backgroundColor: palette.border,
          }}
        />
        {/* Dots */}
        {/* The big dot is the still-relevant mark, as on screen (X-14b). */}
        {items.map(({ ev, i, pct, tone }) => (
          <View
            key={`tl-${i}`}
            style={{
              position: 'absolute',
              left: `${pct}%`,
              top: ev.open ? 5 : 7,
              width: ev.open ? 13 : 9,
              height: ev.open ? 13 : 9,
              marginLeft: ev.open ? -6.5 : -4.5,
              borderRadius: ev.open ? 6.5 : 4.5,
              backgroundColor: palette[tone] || palette.gold,
              borderColor: palette.card,
              borderWidth: 1,
            }}
          />
        ))}
      </View>
    </View>
  );
}

export default HistoryFounding;

// ⛔ A RANGE IS NOT A RATING (the chair's ruling, R3-TABS second seat): a tension's record holds the template's list
// of severities, unresolved; where it holds more than one, the live-tension row prints no severity word (its Pill
// printed the list run together). One severity prints as before; the row's tone is untouched. (Kept at the file's
// end so no line above moves: the prose-numerics register keys this file by line.)
function isSeverityRange(s) {
  return Array.isArray(s) && new Set(s.filter(Boolean)).size > 1;
}
import { tensionDescriptionShown } from '../../domain/display/tensionDescriptionShown.js'; // R6 (RULING-R, the eleventh chair): the scarcity tension names its good; at the end of the file, so no cited line moves
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { sideShown } from '../../domain/display/sideShown.js'; // each side's first letter raised; at the end of the file, so no cited line moves
