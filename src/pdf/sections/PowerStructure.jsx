/**
 * PowerStructure — chapter 02. Stability + legitimacy + factions.
 *
 * Mirrors PowerTab.jsx in full:
 *   - Public legitimacy banner: the score and its band (COHERENCE-POWERS-7: no breakdown in points; the owner, 2026-11-13)
 *   - Stability + governing authority (with the governing modifier, STOP-1) + governance fractured warning
 *   - Governance: the screen's one governance paragraph (OWNER-WORDS-DOSSIER item 3)
 *   - Stacked power-distribution bar (all factions in one viz)
 *   - Per-faction full card: power meter, description, category, crisis note,
 *     modifiers with deltas, sub-faction members
 *   - (tensions and conflicts print in History / Relationships since 2026-10-30, X-4)
 */
import CardVoice from '../primitives/CardVoice.jsx';
import { powerCardId } from '../../domain/voices/cardIds.js';
import { View, Text } from '@react-pdf/renderer';
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, ChapterHeadline, HairRule, Tag,
} from '../primitives/Dense.jsx';
import { powerHeadline, powerTone } from '../lib/headlines.js';
import { tickCalendarLabel } from '../../domain/display/humanizeEngineTokens.js';
import { StackedBar, ScoreWithBreakdown } from '../primitives/Visuals.jsx';
import { Pill } from '../primitives/Pill.jsx';
import { BarMeter } from '../primitives/BarMeter.jsx';
import { Callout } from '../primitives/Callout.jsx';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, factionColors, space, pt, swatch } from '../theme.js';
import { cap, label, humanize } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
import { StateProse } from '../primitives/StateProse.jsx';
import { governingModifierWordsOf } from '../../domain/display/governingModifierWords.js';
import { WhoRunsThisTown } from './WhoRunsThisTown.jsx';
import { governanceAccountOf } from '../../domain/display/governanceAccount.js';
import { stabilityPrinted } from '../../domain/display/stabilityWords.js';

export function PowerStructure({ settlement, narrativeMode, vm, stateProse, primaryStress = null, voices = null }) {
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
        eyebrow="09"
        title="Power structure"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={p.head?.government || (p.governmentType ? cap(p.governmentType) : undefined)}
      />

      <ChapterHeadline tone={powerTone(p)}>
        {powerHeadline(p, vm.identity)}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="power" />

      {/* ── Legitimacy banner ─────────────────────────────────────── */}
      {p.legitimacy && (
        <ScoreWithBreakdown
          label="PUBLIC LEGITIMACY"
          score={p.legitimacy.score ?? null}
          scoreLabel={cap(p.legitimacy.label) || ''}
          tone={legitTone(p.legitimacy.score)}
          footer={p.governanceFractured ? 'Governance fractured.' : null}
        />
      )}

      {/* ── Stability strip ───────────────────────────────────────── */}
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: space.sm }}>
        <View style={{ flex: 1, padding: 6, backgroundColor: swatch['#FAF3E8'], border: `0.4pt solid ${palette.border}`, borderRadius: 2 }}>
          <Text style={{ ...type.label, fontSize: pt['7'], color: palette.muted }}>STABILITY</Text>
          <Text style={{ ...type.body_em, fontSize: pt['11'], color: palette.ink, marginTop: 1 }}>
            {cap(stabilityPrinted(p.stability)) || '–'}
          </Text>
        </View>
        {p.head && <GovernmentHead head={p.head} modifier={governingModifier} />}
        {!p.head && governing && (
          <View style={{ flex: 2, padding: 6, backgroundColor: swatch['#FAF3E8'], border: `0.4pt solid ${palette.border}`, borderRadius: 2 }}>
            <Text style={{ ...type.label, fontSize: pt['7'], color: palette.muted }}>GOVERNING</Text>
            <Text style={{ ...type.body_em, fontSize: pt['11'], color: palette.ink, marginTop: 1 }}>
              {governing.name}
            </Text>
            {governing.category && (
              <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'] }}>
                {cap(governing.category)}
              </Text>
            )}
            {governingModifier && (
              <Text style={{ ...type.caption, color: palette.second, fontSize: pt['7.5'], fontStyle: 'italic' }}>
                {governingModifier}
              </Text>
            )}
          </View>
        )}
        {p.criminalCapture?.label && (
          <View style={{ flex: 1, padding: 6, backgroundColor: palette.badBg, border: `0.4pt solid ${palette.bad}`, borderRadius: 2 }}>
            <Text style={{ ...type.label, fontSize: pt['7'], color: palette.bad }}>CRIM. CAPTURE</Text>
            <Text style={{ ...type.body_em, fontSize: pt['10'], color: palette.bad, marginTop: 1 }}>
              {cap(p.criminalCapture.label)}
            </Text>
            {p.criminalCapture.score != null && (
              <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'] }}>
                {p.criminalCapture.score}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* How this government rules, and the line that says why (the governments, ONE 9): the words under the page's head. */}
      {[p.head?.how, p.head?.why].filter(Boolean).map((line) => (
        <Text key={line} style={{ ...type.body, fontSize: pt['9.5'], color: palette.ink, marginBottom: space.sm }}>{line}</Text>
      ))}

      {/* ── Governance, in one paragraph (OWNER-WORDS-DOSSIER item 3, 2026-11-09) ──────────
          The screen's governance paragraph (domain/display/governanceAccount.js), printed where the
          standalone vignette printed: the seat, the standing and its causes, the estranged powers named,
          the consequence, and the vignette itself only where no estranged power is named. The
          DS-POW-1/2 readings above glance at their registry rows, as on the screen. Kicker GOVERNANCE:
          "WHO RUNS IT" vetoed by the owner (2026-11-09 03:5x, "No."; SW-9), not "RECENT EVENT". */}
      {(() => {
        const text = governanceAccountOf(settlement, { primaryStress })?.text || '';
        if (!text.trim()) return null;
        return (
          <Callout tone="warn" kicker="GOVERNANCE">
            <EditableProse
              name="power.governance"
              defaultValue={text}
              lines={4}
              style={{ ...type.body, fontSize: pt['9.5'] }}
            />
          </Callout>
        );
      })()}

      {/* ── Power distribution stacked bar ───────────────────────── */}
      {p.distribution.length > 0 && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            POWER DISTRIBUTION
          </Text>
          <StackedBar
            segments={p.distribution.map(f => ({
              name: f.name,
              value: f.power,
              category: f.category || (f.isGoverning ? 'government' : null),
            }))}
            height={8}
            showLabels
          />
        </View>
      )}

      {/* ── Faction cards ─────────────────────────────────────────── */}
      <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3, marginTop: space.sm }}>
        POWERS
      </Text>
      {p.factions.map((f, i) => (
        <FactionCard key={`f-${i}`} faction={f} index={i} entityIndex={index} voices={voices} settlement={settlement} seated={!!p.head} />
      ))}

      {/* Current tensions and active conflicts print in the History and Relationships
          chapters (UX consolidation 2026-10-30, RULINGS-CROSS X-4, RULINGS-T2 T2-19), and their
          hooks in the Plot Hooks chapter (X-2), so this chapter carries neither. */}

      {/* ── Rule & Succession (self-gating: regime lineage / conquest) ──── */}
      <RuleAndSuccession lineage={p.lineage} occupied={vm?.liveWorld?.occupied || null} />

      {/* ── Who really runs this town (the DM view, car 3; self-gating on vm.dm) ── */}
      <WhoRunsThisTown dm={vm?.dm} settlement={settlement} />
    </PageChrome>
  );
}

/** The head of the Power page (the governments, ONE 9): the government, the power in the seat and the ruler, a line each. */
function GovernmentHead({ head, modifier }) {
  const rows = [['GOVERNMENT', head.governmentListed], ['THE SEAT', head.seatListed], ['RULER', head.ruler]].filter(([, value]) => value);
  return (
    <View style={{ flex: 2, padding: 6, backgroundColor: swatch['#FAF3E8'], border: `0.4pt solid ${palette.border}`, borderRadius: 2 }}>
      {rows.map(([name, value]) => (
        <View key={name} style={{ marginBottom: 2 }}>
          <Text style={{ ...type.label, fontSize: pt['7'], color: palette.muted }}>{name}</Text>
          <Text style={{ ...type.body_em, fontSize: pt['11'], color: palette.ink, marginTop: 1 }}>{value}</Text>
        </View>
      ))}
      {modifier && (
        <Text style={{ ...type.caption, color: palette.second, fontSize: pt['7.5'], fontStyle: 'italic' }}>{modifier}</Text>
      )}
    </View>
  );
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
      <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
        RULE &amp; SUCCESSION
      </Text>
      {occupied && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 3 }}>
          <Tag tone="bad">OCCUPIED</Tag>
          <Text style={{ ...type.body, fontSize: pt['9'], color: palette.bad, marginLeft: 4, flex: 1 }}>
            Held under {occupied.occupier} by right of conquest
            {occupied.sinceTick != null ? ` (since ${tickCalendarLabel(occupied.sinceTick)})` : ''}.
          </Text>
        </View>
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

function FactionCard({ faction, index, entityIndex, voices = null, settlement = null, seated = false }) {
  const f = faction;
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
      wrap={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 3 }}>
        <Text style={{ ...type.body_em, fontSize: pt['10.5'], color: palette.ink, flex: 1 }}>{f.listed}</Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {f.category && <Tag tone="muted">{cap(f.category)}</Tag>}
          {f.isGoverning && <Tag tone="gold">{seated ? 'The seat' : 'Governing'}</Tag>}
          <Pill tone="gold">Power {f.power}</Pill>
        </View>
      </View>
      <BarMeter
        value={f.power}
        max={100}
        label={f.powerLabel || 'Influence'}
        // SW-7 POWER-SIDE (STYLE-2 B4/B7, SURFACES P49): "raw 76" was a machinery figure on the reader's page; the
        // bar's own band word stays, and no second number is printed beside it.
        sublabel={null}
        tone={f.isGoverning ? 'gold' : 'muted'}
        height={3}
      />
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

function legitTone(score) {
  if (score == null) return 'muted';
  if (score >= 70) return 'good';
  if (score >= 40) return 'warn';
  return 'bad';
}

export default PowerStructure;
