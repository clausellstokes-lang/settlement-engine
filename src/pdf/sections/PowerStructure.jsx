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
import { PageChrome } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import {
  ChapterBand, ChapterHeadline, HairRule, Tag,
} from '../primitives/Dense.jsx';
import { powerHeadline, powerTone } from '../lib/headlines.js';
import { tickCalendarLabel } from '../../domain/display/humanizeEngineTokens.js';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, factionColors, space, pt } from '../theme.js';
import { cap, label, humanize } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
import { StateProse } from '../primitives/StateProse.jsx';
import { governingModifierWordsOf } from '../../domain/display/governingModifierWords.js';
import { WhoRunsThisTown } from './WhoRunsThisTown.jsx';
import { governanceAccountOf } from '../../domain/display/governanceAccount.js';
import { stabilityPrinted } from '../../domain/display/stabilityWords.js';

export function PowerStructure({ settlement, chapter = null, narrativeMode, vm, stateProse, primaryStress = null, voices = null, says = null }) {
  const p = vm.power;
  const index = vm.entityIndex; // Phase-D id»card resolver
  const governing = p.factions.find(f => f.isGoverning);
  // STOP-1 (R7): the governing faction's modifier, the twin of the screen's power-line chip. POWERS-15 (REVIEW-POWERS-5
  // A7; the chair's ruling of 2026-11-14: one reader for one fact on every surface): through the Power tab's own reader,
  // in plain words and only where the town bears it out; the stored key is never printed
  const governingModifier = governing ? governingModifierWordsOf(settlement) : '';

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Power"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={p.head?.government || (p.governmentType ? cap(p.governmentType) : undefined)}
      />

      <ChapterHeadline tone={powerTone(p)}>
        {powerHeadline(p, vm.identity)}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="power" />

      {/* ── Who runs this settlement (row 1507): plain lines, no box and no score ── */}
      <PlainHead>Who runs this settlement</PlainHead>
      {p.head ? (
        <>
          <Fact name="Government" value={p.head.governmentListed} />
          <Fact name="The seat" value={withBand(p.head.seatListed, governing)} modifier={governingModifier} />
          <Fact name="Ruler" value={p.head.ruler} />
        </>
      ) : (
        <Fact name="Government" value={withBand(governing?.name, governing)} modifier={governingModifier} />
      )}
      <Fact name="Public legitimacy" value={sentenceCase(p.legitimacy?.label)} />
      <Fact name="Stability" value={cap(stabilityPrinted(typeof p.stability === 'object' ? (p.stability?.label ?? p.stability?.value) : p.stability))} />
      <Fact name="Criminal capture" value={cap(p.criminalCapture?.label)} />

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
        const text = governanceAccountOf(settlement, { primaryStress })?.text || '';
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

      {/* ── The powers (row 1505): a bloc stands under the power it leans on and is not counted beside it ── */}
      <PlainHead>{`The powers (${p.factions.filter((f) => !(p.head && f.of)).length})`}</PlainHead>
      {p.factions.map((f, i) => (
        <FactionCard key={`f-${i}`} faction={f} index={i} entityIndex={index} voices={voices} says={says} settlement={settlement} />
      ))}

      {/* The current tensions print in the History chapter (UX consolidation 2026-10-30, RULINGS-CROSS X-4), the active
          conflicts in the Overview, and the hooks of both in the Plot Hooks chapter (X-2). */}

      {/* ── Rule & Succession (self-gating: regime lineage / conquest) ──── */}
      <RuleAndSuccession lineage={p.lineage} occupied={vm?.liveWorld?.occupied || null} />

      {/* ── Who really runs this town (the DM view, car 3; self-gating on vm.dm) ── */}
      <WhoRunsThisTown dm={vm?.dm} settlement={settlement} />
    </PageChrome>
  );
}

/** A heading of the chapter as the page writes it: a capital on its first word alone. */
function PlainHead({ children }) {
  return <GroupHead><Text style={{ ...type.label_em, color: palette.gold, marginBottom: 3, marginTop: space.sm }}>{children}</Text></GroupHead>;
}

/** One line of the chapter's head, "Government: Town Council"; nothing where the record holds nothing. */
function Fact({ name, value, modifier = '' }) {
  if (!value) return null;
  return (
    <Text style={{ ...type.body, fontSize: pt['9.5'], color: palette.ink, marginBottom: 2 }}>
      <Text style={{ color: palette.muted }}>{name}: </Text>
      <Text style={{ fontWeight: 700 }}>{value}</Text>
      {modifier && <Text> · </Text>}
      {modifier && <Text style={{ fontStyle: 'italic' }}>{modifier}</Text>}
    </Text>
  );
}

/** "Officials (strong)" @param {string|undefined} name @param {{ powerLabel?: string|null }|undefined} row */
function withBand(name, row) {
  return name && row?.powerLabel ? `${name} (${row.powerLabel.toLowerCase()})` : name;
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
  return (
    <View style={{ marginTop: space.sm }} wrap={false}>
      <HairRule />
      <PlainHead>Rule and succession</PlainHead>
      {occupied && (
        <Text style={{ ...type.body, fontSize: pt['9.5'], color: palette.second, marginBottom: 3 }}>
          <Text style={{ ...type.body_em, color: palette.bad }}>Occupied. </Text>
          Held under {occupied.occupier} by right of conquest
          {occupied.sinceTick != null ? ` (since ${tickCalendarLabel(occupied.sinceTick)})` : ''}.
        </Text>
      )}
      {(lineage || []).map((g, i) => (
        <View key={`lin-${i}`} style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
          <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: palette.ink, flex: 1 }}>
            {g.government || 'Prior government'}
          </Text>
          {g.cause && (
            <Tag tone={g.cause === 'conquest' ? 'bad' : g.cause === 'coup' ? 'warn' : 'muted'}>
              {humanize(g.cause)}
            </Tag>
          )}
          {g.tick != null && (
            <Text style={{ ...type.caption, color: palette.faint, fontSize: pt['7.5'], marginLeft: 4 }}>
              {tickCalendarLabel(g.tick)}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

/** A power's card stands whole on one page; with more rows than these it would be taller than a page, and runs over. */
const LONGEST_WHOLE = 24;

/** What the description says beside the rows. @param {any} settlement @param {{ name: string, description: string | null }} faction @returns {string | null} */
function descriptionBesideRows(settlement, faction) {
  const row = (settlement?.powerStructure?.factions || []).find((f) => (f?.faction || f?.name) === faction.name);
  if (!row || typeof row.desc !== 'string' || isMakersWords(settlement, row.desc)) return faction.description;
  // the notes are found in the forge's own words, before a culture's words take their place
  return powerDescShownOf(settlement, row, row.desc) === faction.description ? powerDescShownOf(settlement, { ...row, desc: withoutRivalNotes(row.desc) }, withoutRivalNotes(row.desc)) : withoutRivalNotes(faction.description);
}

function FactionCard({ faction, index, entityIndex, voices = null, says = null, settlement = null }) {
  const rows = powerSaysRowsOf(says, faction.name);
  // where the rows stand the description gives up its notes on one rival, as on the page; the maker's own words are never cut
  const f = { ...faction, description: rows.length ? descriptionBesideRows(settlement, faction) : faction.description };
  const accent = factionColors[f.category] || (f.isGoverning ? palette.gold : palette.muted);
  // Phase-D: this card is the anchor TARGET for any faction id reference.
  const anchor = anchorTarget(entityIndex, f.id);
  return (
    <View
      id={anchor}
      style={{
        marginBottom: 6,
        padding: 6,
        border: `0.4pt solid ${palette.border}`,
        borderLeft: `2pt solid ${accent}`,
        borderRadius: 2,
        backgroundColor: palette.card,
      }}
      wrap={rows.length > LONGEST_WHOLE}
    >
      {/* row 1505: "Officials · Holds the seat · 47% · Strong"; the figures of a settlement add up to 100, so each is a share */}
      <Text style={{ ...type.body, fontSize: pt['9.5'], color: palette.muted, marginBottom: 3 }}>
        <Text style={{ ...type.body_em, fontSize: pt['10.5'], color: palette.ink }}>{f.listed}</Text>
        {[f.isGoverning && 'Holds the seat', `${f.power}%`, f.powerLabel].filter(Boolean).map((part) => ` · ${part}`).join('')}
      </Text>
      {f.crisisNote && (
        <Text style={{ ...type.caption, color: palette.bad, fontSize: pt['8'], fontStyle: 'italic', marginTop: 2 }}>
          {f.crisisNote}
        </Text>
      )}
      {f.blurb && (
        <EditableProse
          name={`power.faction.${index}.blurb`}
          defaultValue={f.blurb}
          lines={2}
          style={{ ...type.body, fontSize: pt['9'] }}
        />
      )}
      {f.description && f.description !== f.blurb && (
        <EditableProse
          name={`power.faction.${index}.description`}
          defaultValue={f.description}
          lines={2}
          style={{ ...type.caption, fontSize: pt['8.5'], color: palette.muted, marginTop: 2 }}
        />
      )}
      {/* THE CARD'S ONE QUOTE (S-G1), as the screen's roster row carries it */}
      <CardVoice quotes={voices} kind="power" id={powerCardId(f.name, settlement)} />
      <PowerSays rows={rows} />
      {f.modifiers?.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginTop: 3 }}>
          {f.modifiers.map((m, mi) => (
            <Tag
              key={`mod-${index}-${mi}`}
              tone={m.delta != null ? (m.delta > 0 ? 'good' : 'bad') : 'muted'}
            >
              {m.delta != null ? `${m.delta > 0 ? '+' : ''}${m.delta} ` : ''}
              {m.label}
            </Tag>
          ))}
        </View>
      )}
      {f.subFactions?.length > 0 && (
        <View style={{ marginTop: 3 }}>
          <Text style={{ ...type.label, fontSize: pt['7'], color: palette.muted }}>GROUPS WITHIN</Text>
          {f.subFactions.map((sf, si) => (
            <Text key={`sf-${index}-${si}`} style={{ ...type.caption, fontSize: pt['8'], color: palette.second }}>
              · {label(sf)}
              {Array.isArray(sf?.members) && sf.members.length > 0 && (
                <Text style={{ color: palette.muted }}> - {sf.members.map(label).filter(Boolean).join(', ')}</Text>
              )}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

export default PowerStructure;
