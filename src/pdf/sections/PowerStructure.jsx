/**
 * PowerStructure — chapter 02. Stability + legitimacy + factions.
 *
 * Mirrors PowerTab.jsx in full:
 *   - "Who runs this settlement": the government, the power in the seat, the ruler, public legitimacy and stability, a line each
 *     (sheet 12, row 1507), then how the government rules, the line why, and the screen's one governance paragraph with no box and
 *     no heading of its own (OWNER-WORDS-DOSSIER item 3)
 *   - The powers: each one's name, whether it holds the seat, its share and its band in one line (row 1505), then its description,
 *     crisis note, modifiers and groups. No bar stands over them (row 1504)
 *   - (the tensions print in History since 2026-10-30, X-4; the conflicts in the Overview)
 */
import CardVoice from '../primitives/CardVoice.jsx';
import PowerSays, { powerSaysRowsOf } from '../primitives/PowerSays.jsx';
import { withoutRivalNotes } from '../../domain/display/rivalNotes.js';
import { powerDescShownOf } from '../../domain/dossier/powerStrata.js';
import { isMakersWords } from '../../domain/display/makersWords.js';
import { powerCardId } from '../../domain/voices/cardIds.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome, Again, Continued } from '../primitives/PageChrome.jsx'; import { Heading } from '../primitives/Heading.jsx';
import {
  ChapterBand, ChapterHeadline, Ledger, RegisterHead,
} from '../primitives/Dense.jsx';
import { powerHeadline, powerTone } from '../lib/headlines.js';
import { tickCalendarLabel } from '../../domain/display/humanizeEngineTokens.js';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt, SIZE } from '../theme.js';
import { cap, label, humanize } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
import { StateProse } from '../primitives/StateProse.jsx';
import { governingModifierWordsOf } from '../../domain/display/governingModifierWords.js';
import { KindRow } from './Register.jsx';
import { WhoRunsThisTown } from './WhoRunsThisTown.jsx';
import { governanceAccountOf } from '../../domain/display/governanceAccount.js';
import { stabilityPrinted } from '../../domain/display/stabilityWords.js';

export function PowerStructure({ settlement, chapter = null, narrativeMode, vm, stateProse, primaryStress = null, governance = null, powers = null, ties = null, voices = null, says = null }) {
  const p = vm.power;
  const index = vm.entityIndex; // Phase-D id»card resolver
  const governing = p.factions.find(f => f.isGoverning);
  // STOP-1 (R7): the governing faction's modifier, the twin of the screen's power-line chip. POWERS-15 (REVIEW-POWERS-5
  // A7; the chair's ruling of 2026-11-14: one reader for one fact on every surface): through the Power tab's own reader,
  // in plain words and only where the town bears it out; the stored key is never printed
  const governingModifier = governing ? governingModifierWordsOf(settlement) : '';

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Power"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={p.head?.government || (p.governmentType ? cap(p.governmentType) : undefined)}
      />

      {!vm.reader && (<ChapterHeadline tone={powerTone(p)}>
          {powerHeadline(p, vm.identity)}
        </ChapterHeadline>)}

      <PlainHead line={false}>Who runs this settlement</PlainHead>
      <Ledger rows={[
        ...(p.head ? [{ label: 'Government', value: p.head.governmentListed }, { label: 'The seat', ...bandOf(p.head.seatListed, governing, governingModifier) }, { label: 'Ruler', ...rulerOf(p.head.ruler) }]
          : [{ label: 'Government', ...bandOf(governing?.name, governing, governingModifier) }]),
        { label: 'Public legitimacy', value: sentenceCase(p.legitimacy?.label), of: p.legitimacy?.score ?? null },
        { label: 'Stability', value: cap(stabilityPrinted(typeof p.stability === 'object' ? (p.stability?.label ?? p.stability?.value) : p.stability)) },
        { label: 'Criminal capture', value: cap(p.criminalCapture?.label) },
      ]} />

      {/* How this government rules, and the line that says why (the governments, ONE 9): the words under the page's head. */}
      {[p.head?.how, p.head?.why].filter(Boolean).map((line) => (
        <Text key={line} style={{ ...type.body, fontSize: pt['9.5'], color: palette.ink, marginBottom: space.sm }}>{line}</Text>
      ))}

      {/* ── Governance, in one paragraph (OWNER-WORDS-DOSSIER item 3, 2026-11-09) ──────────
          The screen's governance paragraph (domain/display/governanceAccount.js), printed where the
          standalone vignette printed: the seat, the standing and its causes, the estranged powers named,
          the consequence, and the vignette itself only where no estranged power is named. The
          DS-POW-1/2 readings above glance at their registry rows, as on the screen. Row 1507: no box, no heading of its own. */}
      {(() => {
        const text = vm.reader ? governance || '' : governanceAccountOf(vm.narrativeMode ? vm.active : settlement, { primaryStress })?.text || ''; // a reader's: the account the maker's save drew for the page, handed in
        if (!text.trim()) return null;
        return (
          <EditableProse
            name="power.governance"
            defaultValue={text}
            lines={4}
            style={{ ...type.body, fontSize: pt['9.5'] }}
          />
        );
      })()}

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="power" />

      {/* ── The powers (row 1505): a bloc stands under the power it leans on and is not counted beside it ── */}
      {vm.reader ? <ReadersPowers powers={powers || []} /> : <>
      <PlainHead ahead={110}>{`The powers (${p.factions.filter((f) => !(p.head && f.of)).length})`}</PlainHead>
      {p.factions.map((f, i) => (
        <FactionCard key={`f-${i}`} faction={f} index={i} last={i === p.factions.length - 1} entityIndex={index} voices={voices} says={says} settlement={settlement} stood={chapter?.stood} />
      ))}
      </>}

      <TiesBetween groups={ties || []} stood={chapter?.stood} />

      {/* The current tensions print in the History chapter (UX consolidation 2026-10-30, RULINGS-CROSS X-4), the active
          conflicts in the Overview, and the hooks of both in the Plot Hooks chapter (X-2). */}

      {/* ── Rule & Succession (self-gating: regime lineage / conquest) ──── */}
      <RuleAndSuccession lineage={p.lineage} occupied={vm?.liveWorld?.occupied || null} />

      {/* ── Who really runs this town (the DM view, car 3; self-gating on vm.dm) ── */}
      <WhoRunsThisTown dm={vm?.dm} settlement={settlement} chapter={chapter} />
    </PageChrome>
  );
}

/**
 * THE POWERS OF THE PLAYERS' PDF, as the reader's page lists them, handed whole (utils/playersPages.js :: readersPowersOf): a power whose share the
 * served record does not hold prints none, and one its maker closed is a name. @param {{ powers: Array<{ name: string, mark: string, words: string[] }> }} props
 */
function ReadersPowers({ powers }) {
  if (!powers.length) return null;
  return (
    <>
      <PlainHead ahead={90}>{`The powers (${powers.length})`}</PlainHead>
      {powers.map((f, i) => (
        <View key={i} wrap={false} style={{ paddingTop: i ? 8 : 0, paddingBottom: 9, borderBottom: i === powers.length - 1 ? 'none' : `0.5pt solid ${palette.border}` }}>
          <Text style={{ ...type.body_em, fontSize: SIZE.entry }}>{f.name}{f.mark ? <Text style={{ ...type.label, fontWeight: 700 }}>{`   ${f.mark}`}</Text> : null}</Text>
          {f.words.map((said) => <Text key={said} style={{ ...type.body, lineHeight: 1.42 }}>{said}</Text>)}
        </View>
      ))}
    </>
  );
}

/** How the powers stand to one another, by what binds them, as the page lists them and handed whole. @param {{ groups: import('../../lib/printedPages.js').PrintedTies[], stood?: any }} props */
function TiesBetween({ groups, stood = null }) {
  const count = groups.reduce((n, g) => n + g.ties.length, 0);
  if (!count) return null;
  return (
    <>
      <PlainHead ahead={70}>{`Ties between the powers (${count})`}</PlainHead>
      {groups.map((g) => g.ties.map((tie, k) => (
        <KindRow stood={stood} key={`${g.kind}-${k}`} of={`powerties-${g.kind}`} k={k} kind={g.kind}>
          <Text style={type.body_em}>{tie.name}</Text>
          {tie.words ? <Text style={type.small}>{tie.words}</Text> : null}
        </KindRow>
      )))}
    </>
  );
}

/** A heading of the chapter as the page writes it: a capital on its first word alone. */
function PlainHead({ children, line = true, ahead = undefined }) {
  return <Heading level={3} line={line} ahead={ahead}>{children}</Heading>;
}

/** The ruler as the page sets them: the name in bold, the office after it. A seat that stands empty is told in one sentence. @param {string} words */
function rulerOf(words) {
  const [, name, office] = /^([^,;.]+)(, [^,;.]+)$/.exec(String(words || '')) || [];
  return name ? { value: name, after: office } : { value: words };
}

function bandOf(name, row, modifier = '') {
  if (!name) return { value: '' };
  return { value: name, after: [row?.powerLabel ? ` (${row.powerLabel.toLowerCase()})` : '', modifier ? ` · ${modifier}` : ''].join('') };
}

/** "Legitimacy Crisis" as the page says it, "Legitimacy crisis". @param {string|undefined} word */
function sentenceCase(word) {
  return word ? cap(word.toLowerCase()) : '';
}

/**
 * Rule & Succession — the regime lineage (`previousGovernments`) with conquest
 * provenance, plus the live occupation flag. Renders NOTHING when there's no
 * lineage and no live occupation (byte-identical off-state for a settlement that
 * has never changed hands).
 */
function RuleAndSuccession({ lineage, occupied }) {
  if ((!lineage || lineage.length === 0) && !occupied) return null;
  const rows = lineage || [];
  return (
    <>
      <PlainHead>Rule and succession</PlainHead>
      {occupied && (
        <Text style={{ ...type.body, marginBottom: 4 }}>
          <Text style={{ fontWeight: 700, color: palette.ink }}>{'Occupied. '}</Text>
          Held under {occupied.occupier} by right of conquest
          {occupied.sinceTick != null ? ` (since ${tickCalendarLabel(occupied.sinceTick)})` : ''}.
        </Text>
      )}
      {rows.length > 0 && <RegisterHead cells={LINEAGE_HEADS} />}
      {rows.map((g, i) => (
        <View key={`lin-${i}`} wrap={false} style={{ flexDirection: 'row', paddingVertical: 2, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
          <Text style={{ ...type.body_em, ...LINEAGE.rule }}>{g.government || 'Prior government'}</Text>
          <Text style={{ ...type.body, ...LINEAGE.end }}>{g.cause ? humanize(g.cause) : ''}</Text>
          <Text style={{ ...type.body, ...LINEAGE.when }}>{g.tick != null ? tickCalendarLabel(g.tick) : ''}</Text>
        </View>
      ))}
    </>
  );
}

/** The register of governments that ruled before this one: each, how its rule ended, and when. */
const LINEAGE = { rule: { width: 210, paddingRight: 10 }, end: { flex: 1, paddingRight: 10 }, when: { width: 120, textAlign: 'right' } };
/** @type {Array<[string, any]>} */
const LINEAGE_HEADS = [['Government', LINEAGE.rule], ['Ended by', LINEAGE.end], ['When', LINEAGE.when]];

/** A power with more rows than these runs on to the next sheet, its name said again there, so that no sheet stands a third empty for it. */
const LONGEST_WHOLE = 4;

/** What the description says beside the rows. @param {any} settlement @param {{ name: string, description: string | null }} faction @returns {string | null} */
function descriptionBesideRows(settlement, faction) {
  const row = (settlement?.powerStructure?.factions || []).find((f) => (f?.faction || f?.name) === faction.name);
  if (!row || typeof row.desc !== 'string' || isMakersWords(settlement, row.desc)) return faction.description;
  // the notes are found in the forge's own words, before a culture's words take their place
  return powerDescShownOf(settlement, row, row.desc) === faction.description ? powerDescShownOf(settlement, { ...row, desc: withoutRivalNotes(row.desc) }, withoutRivalNotes(row.desc)) : withoutRivalNotes(faction.description);
}

function FactionCard({ faction, index, last = false, entityIndex, voices = null, says = null, settlement = null, stood = null }) {
  const rows = powerSaysRowsOf(says, faction.name);
  // where the rows stand the description gives up its notes on one rival, as on the page; the maker's own words are never cut
  const f = { ...faction, description: rows.length ? descriptionBesideRows(settlement, faction) : faction.description };
  // Phase-D: this card is the anchor TARGET for any faction id reference.
  const anchor = anchorTarget(entityIndex, f.id);
  const mark = [f.isGoverning && 'Holds the seat', `${f.power}%`, f.powerLabel].filter(Boolean).join(' · ');
  const runsOn = rows.length > LONGEST_WHOLE; const of = `power-${index}`;
  const foot = { borderBottom: last ? 'none' : `0.5pt solid ${palette.border}`, paddingBottom: 9 };
  const rowsClose = runsOn && !(f.modifiers?.length > 0) && !(f.subFactions?.length > 0);
  return (
    <View id={anchor} wrap={runsOn} style={{ paddingTop: index ? 8 : 0, ...(rowsClose ? null : foot) }}>
      {runsOn ? <View /> : null}{/* the name moves on with what follows it only where something stands before it */}
      <View wrap={false} minPresenceAhead={runsOn ? 70 : undefined}>{/* whole, or what tells its sheet stays behind when the words move on */}
        {runsOn ? <Again stood={stood} of={of} k={0} /> : null}
        <Text style={{ ...type.body_em, fontSize: SIZE.entry }}>{f.listed}<Text style={{ ...type.label, fontWeight: 700 }}>{`   ${mark}`}</Text></Text>
      </View>
      {/* behind the name: a power that moved whole to the next sheet has told its new place by then, and is not said to run on */}
      {runsOn ? <View fixed render={({ pageNumber }) => (pageNumber > (stood?.get(of)?.[0] ?? pageNumber) ? <View style={{ marginBottom: 3 }}><Continued>{f.listed}</Continued></View> : null)} /> : null}
      {f.crisisNote && <Text style={{ ...type.small, color: palette.bad, fontStyle: 'italic' }}>{f.crisisNote}</Text>}
      {f.blurb && <EditableProse name={`power.faction.${index}.blurb`} defaultValue={f.blurb} lines={2} style={{ ...type.body, lineHeight: 1.42 }} />}
      {f.description && f.description !== f.blurb && <EditableProse name={`power.faction.${index}.description`} defaultValue={f.description} lines={2} style={{ ...type.body, lineHeight: 1.42 }} />}
      <CardVoice quotes={voices} kind="power" id={powerCardId(f.name, settlement)} />
      <PowerSays rows={rows} foot={rowsClose ? foot : null} />
      {f.modifiers?.length > 0 && <Text style={type.small}>{f.modifiers.map((m) => `${m.delta != null ? `${m.delta > 0 ? '+' : ''}${m.delta} ` : ''}${m.label}`).join(' · ')}</Text>}
      {f.subFactions?.length > 0 && f.subFactions.map((sf, si) => (
        <Text key={`sf-${index}-${si}`} style={type.small}>{si === 0 ? <Text style={type.label}>{'Groups within: '}</Text> : null}{label(sf)}{Array.isArray(sf?.members) && sf.members.length > 0 ? `: ${sf.members.map(label).filter(Boolean).join(', ')}` : ''}</Text>
      ))}
    </View>
  );
}

export default PowerStructure;

