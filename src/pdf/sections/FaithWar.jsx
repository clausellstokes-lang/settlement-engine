/**
 * FaithWar — chapter 03D, the PDF's LIVE "Faith & War" read surface.
 *
 * The screen↔PDF parity fix: the dossier's War & Faith tab has long rendered a
 * live war/faith block the PDF could not, because the PDF never received the
 * campaign worldState. With the plumbing in place, this chapter mirrors that tab
 * from the SAME pure selectors (via vm.liveWorld) — siege / coalition /
 * occupation status, mobilization, disposition standing, war exhaustion, trade-
 * war prize, the patron deity and its describeDeityEffects couplings (read from
 * the `*Axis` fields), plus the realm pantheon + named arcs.
 *
 * PREMIUM + CANON-ONLY + SELF-GATING. SettlementPDF only renders this chapter
 * when the export is premium-unlocked (the faith premium seam, mirroring the
 * screen's FaithSection), the variant includes it, the phase is canon, AND
 * vm.liveWorld is non-null (dormant: no live war status and no assigned deity).
 * A free/anon export, or a peaceful deity-free settlement, therefore produces a
 * PDF where this chapter never appears — and never a deity name.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import { ChapterBand, ChapterHeadline, HairRule, Tag } from '../primitives/Dense.jsx';
import { type, palette, space, pt, swatch } from '../theme.js';
import { cap, humanize } from '../lib/format.js';
import { REALM_CONTEST_RECORD_HELP, REALM_CONTEST_RECORD_LABEL } from '../../domain/display/warStatus.js';
import { tickCalendarLabel, tickDurationLabel } from '../../domain/display/humanizeEngineTokens.js';
import { StateProse } from '../primitives/StateProse.jsx';

const POSTURE_TONE = {
  Belligerent: 'bad',
  Assertive: 'warn',
  'Even-handed': 'muted',
  Cautious: 'good',
  Pacific: 'good',
};

const ALIGN_TONE = { evil: 'bad', good: 'good', neutral: 'muted' };

/**
 * §69.3's float half, cured: an UNCAUSED multiplier or scalar is a leak, and the
 * two sub-lines on the strip below were exactly that — `aggression ×0.62` and a
 * bare `0.42`. The reader cannot act on either; neither says what moved it.
 *
 * The war-weariness bands already have authored cause sentences on the SCREEN
 * (the WarFaithTab war-weariness line), so the PDF adopts the same wording
 * rather than inventing a second voice for the same scar: the two surfaces now
 * agree. The posture strip gets NOTHING, which is the other half of the ruling's
 * "the recorded cause phrase or nothing" — the vm carries no recorded cause for
 * aggression, and inventing one here would be worse than the number was.
 *
 * `rested` and `war-weary` are deliberately absent: the band name is the whole
 * honest statement, so `sub` is undefined and Stat renders no caption line.
 */
const WAR_WEARY_CAUSE = Object.freeze({
  'near peace': 'The worst of the fighting is over, and the settlement leans towards peace.',
  exhausted: 'Sustained fighting is pushing it to sue for peace.',
});

function Stat({ label, value, sub, tone = 'ink', flex = 1 }) {
  const color = palette[tone] || palette.ink;
  return (
    <View style={{ flex, padding: 6, backgroundColor: swatch['#FAF3E8'], border: `0.4pt solid ${palette.border}`, borderRadius: 2 }}>
      <Text style={{ ...type.label, fontSize: pt['7'], color: palette.muted }}>{label}</Text>
      <Text style={{ ...type.body_em, fontSize: pt['11'], color, marginTop: 1 }}>{value}</Text>
      {sub && (
        <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'] }}>{sub}</Text>
      )}
    </View>
  );
}

function Line({ label, children, tone = 'ink' }) {
  return (
    <Text style={{ ...type.body, fontSize: pt['9.5'], color: palette.second, lineHeight: 1.45, marginBottom: 3 }}>
      <Text style={{ ...type.body_em, color: palette[tone] || palette.ink }}>{label} </Text>
      {children}
    </Text>
  );
}

// 0..1 legitimacy → band + PDF tone. Mirrors WarFaithSection.legitimacyBand (same
// thresholds) so the printed pantheon's bands match the screen exactly.
function legitimacyBand(v) {
  if (v >= 0.75) return { label: 'secure', tone: 'good' };
  if (v >= 0.5) return { label: 'established', tone: 'gold' };
  if (v >= 0.25) return { label: 'tenuous', tone: 'gold' };
  return { label: 'contested', tone: 'bad' };
}

// The share reads as its band on screen and in print (chair ruling F6, 2026-10-30). MIRRORS
// components/settlement/faithPanelModel.js :: shareBandLabel (same cuts): the print surface
// may not import from src/components (tests/architecture/layerBoundaries.test.js).
function shareBandLabel(share) {
  const s = Number(share) || 0;
  if (s >= 75) return 'nearly everyone';
  if (s >= 50) return 'most people';
  if (s >= 35) return 'about half the people';
  if (s >= 15) return 'a large minority';
  if (s >= 5) return 'a small following';
  return 'a handful';
}

export function FaithWar({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const lw = vm?.liveWorld;
  if (!lw) return null; // dormant ⇒ byte-identical off-state.

  const { exhaustion, standing, deity } = lw;
  // ⚠ SIX FIELDS THIS CHAPTER USED TO READ UNGUARDED, now guarded the way every sibling on
  // this slice already was (review 5's incidental finding). `posture.label` (the strip),
  // `besiegingTargets` / `besiegedBy` (the war front) and `tradeWars` (the prizes) were read
  // straight off `lw`, while `rumors`, `beliefs`, `treaties`, `tradePressure`, `livePantheon`,
  // `cults` and `contestOdds` a few lines down all take an `Array.isArray` or `|| null`. A
  // PARTIAL slice therefore threw instead of rendering the parts it did carry — measured:
  // three separate attempts to render this chapter against a minimal live world each died on
  // a different one of these. No behaviour change on a full slice, where every one of them is
  // already the shape the producer emits.
  const posture = lw.posture || {};
  const tradeWars = Array.isArray(lw.tradeWars) ? lw.tradeWars : [];
  const besiegingTargets = Array.isArray(lw.besiegingTargets) ? lw.besiegingTargets : [];
  const besiegedBy = Array.isArray(lw.besiegedBy) ? lw.besiegedBy : [];
  const pantheon = Array.isArray(lw.pantheon) ? lw.pantheon : [];
  const realmArcs = Array.isArray(lw.realmArcs) ? lw.realmArcs : [];
  // Per-settlement living pantheon (cults + standings + legitimacy + contest + mandate).
  const livePantheon = Array.isArray(lw.livePantheon) ? lw.livePantheon : [];
  const contestOdds = Array.isArray(lw.contestOdds) ? lw.contestOdds : null;
  const mandate = lw.mandate || null;
  const cults = Array.isArray(lw.cults) ? lw.cults : [];
  // B-track heuristic surfaces (player-safe; mirror the screen WarFaithTab).
  const mobilization = lw.mobilization || null;
  const army = lw.army || null;
  const occupationLive = lw.occupationLive || null;
  const holdings = lw.holdings || null;
  const tradePressure = Array.isArray(lw.tradePressure) ? lw.tradePressure : [];
  // pdf-1: the living-world reads the on-screen dossier shows — rumors (player
  // projection), belief-divergence (DM projection, gated by this premium chapter),
  // M6d trade-flow drift, and pestilence.
  const rumors = Array.isArray(lw.rumors) ? lw.rumors : [];
  const beliefs = Array.isArray(lw.beliefs) ? lw.beliefs : [];
  const flowDrift = lw.flowDrift || null;
  const pestilence = lw.pestilence || null;
  // ambition-fit-3: the realm's treaties (the war-room table).
  const treaties = Array.isArray(lw.treaties) ? lw.treaties : [];
  const postureTone = POSTURE_TONE[posture.label] || 'muted';

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Faith and war"
        accent={narrativeMode ? palette.ai : palette.bad}
      />
      {lw.atWar && <ChapterHeadline tone="bad">This settlement is at war.</ChapterHeadline>}

      {/* ── The faith prose, THE SECOND HALF OF ITS HOME (review 5).
          It normally renders from chapter 15 (IdentityDailyLife), because this chapter is
          null on a dormant `vm.liveWorld` — every export without a live campaign. But the
          `campaign_state` variant EXCLUDES chapter 15 while keeping this one `if-canon`, so
          on premium + canon + a live world the faith positions had no page at all. The
          caller feeds `stateProse` here ONLY when chapter 15 is out of the variant, so the
          two homes can never both print it.
          ⛔ NO `war` TAB: the three war positions are print-deferred (printProse.js's ruling
          block), so the builder emits none. ── */}
      <StateProse stateProse={stateProse} tab="faith" />

      {/* ── Posture / exhaustion / standing strip ─────────────────────── */}
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: space.sm }}>
        <Stat
          label="POSTURE"
          value={posture.label}
          tone={postureTone}
          flex={2}
        />
        {exhaustion && (
          <Stat
            label="War weariness:"
            value={cap(exhaustion.band)}
            sub={WAR_WEARY_CAUSE[exhaustion.band]}
            tone={exhaustion.band === 'exhausted' ? 'bad' : exhaustion.band === 'near peace' ? 'good' : 'warn'}
          />
        )}
        {standing && (
          <Stat
            label={REALM_CONTEST_RECORD_LABEL.toUpperCase()}
            value={`${standing.wins}W / ${standing.losses}L`}
            sub={REALM_CONTEST_RECORD_HELP}
            tone={standing.score > 0 ? 'good' : standing.score < 0 ? 'bad' : 'muted'}
          />
        )}
      </View>

      {/* ── Live war front ────────────────────────────────────────────── */}
      {(besiegingTargets.length > 0 || besiegedBy.length > 0 || lw.occupied) && (
        <View style={{ marginBottom: space.sm }}>
          {besiegingTargets.length > 0 && (
            <Line label="At war." tone="bad">
              Its army besieges {besiegingTargets.join(', ')}.
            </Line>
          )}
          {besiegedBy.length > 0 && (
            <Line label="Under siege." tone="bad">
              {besiegedBy.length >= 2
                ? `A coalition of ${besiegedBy.join(', ')} surrounds the walls.`
                : `${besiegedBy[0]} lays siege.`}
            </Line>
          )}
          {lw.occupied && (
            <Line label="Occupied." tone="bad">
              Held under {lw.occupied.occupier} by right of conquest
              {lw.occupied.sinceTick != null ? ` (since ${tickCalendarLabel(lw.occupied.sinceTick)})` : ''}.
            </Line>
          )}
        </View>
      )}

      {/* ── B-track heuristic surfaces (mobilization / army / occupation / trade) ── */}
      {(mobilization || army || occupationLive || holdings || tradePressure.length > 0) && (
        <View style={{ marginBottom: space.sm }}>
          {mobilization && (
            <Line label="War readiness." tone="warn">
              {mobilization.phrase}
              {mobilization.ticksToDeploy > 0
                ? `. Roughly ${tickDurationLabel(mobilization.ticksToDeploy)} from marching.`
                : '.'}
            </Line>
          )}
          {army && (
            <Line label="Army in the field." tone="bad">
              Marching on {army.targetName}. {army.remainingPhrase}; {army.conditionPhrase}.
            </Line>
          )}
          {occupationLive && (
            <Line label="Occupied." tone="bad">
              Held by {occupationLive.occupierName}. {occupationLive.statePhrase}; the population is {occupationLive.resistancePhrase}.
            </Line>
          )}
          {holdings && (
            <Line label="Occupier." tone={holdings.stretchedThin ? 'bad' : 'warn'}>
              Holds {holdings.holds.join(', ')}
              {holdings.stretchedThin ? '. Stretched thin holding them.' : holdings.strengthened ? '. They now pay for themselves.' : '.'}
            </Line>
          )}
          {tradePressure.map((tie, i) => (
            <Line key={`tp-${i}`} label="Trade pressure." tone="muted">
              {tie.role === 'dependent'
                ? `Depends on ${tie.partnerName}. ${cap(tie.phrase)}; losing it would hurt badly.`
                : tie.role === 'supplier'
                  ? `Holds leverage over ${tie.partnerName}. ${cap(tie.phrase)} it relies on.`
                  : `${cap(tie.phrase)} with ${tie.partnerName}. War between them would be costly.`}
            </Line>
          ))}
        </View>
      )}

      {/* ── Trade-war prizes ──────────────────────────────────────────── */}
      {tradeWars.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          {tradeWars.map(prize => (
            <Line key={prize.prizeId} label="Trade war." tone="warn">
              {prize.role === 'market'
                ? `Rival suppliers competed for its ${prize.commodityLabel} market; ${prize.winner} now supplies it.`
                : prize.role === 'supplier'
                  ? `Now the primary supplier of ${prize.commodityLabel} to ${prize.buyer}.`
                  : prize.role === 'displaced'
                    ? `Displaced as supplier of ${prize.commodityLabel} to ${prize.buyer}.`
                    : `Contesting ${prize.buyer}’s market for ${prize.commodityLabel}.`}
            </Line>
          ))}
        </View>
      )}

      {/* ── Pestilence (pdf-1) ────────────────────────────────────────── */}
      {pestilence && (
        <View style={{ marginBottom: space.sm }}>
          <Line label="Pestilence." tone="bad">
            {pestilence.presence} {pestilence.originFiction}
            {pestilence.care?.fiction ? ` ${pestilence.care.fiction}` : ''}
          </Line>
        </View>
      )}

      {/* ── Treaties (ambition-fit-3: the war-room's crown page — the peace
          engine's treaty table, the exact artifact the vision names) ──────── */}
      {treaties.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>TREATIES</Text>
          </GroupHead>
          {treaties.map(doc => (
            <View key={doc.pairKey} style={{ marginBottom: 4 }} wrap={false}>
              <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: palette.ink }}>
                {doc.title}
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'] }}> · under {doc.victorName}’s terms · {doc.complianceState === 'honored' ? 'kept' : doc.complianceState}</Text>
              </Text>
              {doc.terms.map((term, i) => (
                <Text key={i} style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>
                  {term.label}{Number.isFinite(term.yearsRemaining) ? ` (${term.yearsRemaining} ${term.yearsRemaining === 1 ? 'year' : 'years'} left)` : ''} · {term.strainLine}
                </Text>
              ))}
              {doc.frayingLine && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], fontStyle: 'italic' }}>{doc.frayingLine}</Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* ── Live trade-flow drift (M6d, pdf-1) ────────────────────────── */}
      {flowDrift && (
        <View style={{ marginBottom: space.sm }}>
          <Line label="Trade flow." tone="warn">
            {flowDrift.label}: {flowDrift.headline} (imports {flowDrift.inbound}, exports {flowDrift.outbound}).
          </Line>
        </View>
      )}

      {/* ── Patron deity + faith effects ──────────────────────────────── */}
      {deity && (
        <View style={{ marginBottom: space.sm }}>
          <HairRule />
          <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 3 }}>
            <Text style={{ ...type.body_em, fontSize: pt['11'], color: palette.ink, marginRight: 6 }}>
              {deity.name}
            </Text>
            {deity.rankAxis && <Tag tone="gold">{cap(deity.rankAxis)}</Tag>}
            {deity.alignmentAxis && <Tag tone={ALIGN_TONE[deity.alignmentAxis] || 'muted'}>{cap(deity.alignmentAxis)}</Tag>}
            {/* W-FAITH F7c: `temper` is the engine derivation off the liveWorld
                slice (authored wins, else the axes; neutral is null and prints
                nothing) — the retired stored temperamentAxis is gone from it. */}
            {deity.temper && <Tag tone={deity.temper === 'warlike' ? 'bad' : 'cool'}>{cap(deity.temper)}</Tag>}
            {deity.lawAxis && <Tag tone={deity.lawAxis === 'lawful' ? 'good' : 'warn'}>{cap(deity.lawAxis)}</Tag>}
          </View>
          {deity.domain && (
            <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginBottom: 3, fontStyle: 'italic' }}>
              Domain: {humanize(deity.domain)}
            </Text>
          )}
          {deity.effects.length > 0 && (
            <View>
              <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['7'] }}>What worship changes</Text>
              {deity.effects.map((eff, i) => (
                <View key={i} style={{ flexDirection: 'row', marginBottom: 2, alignItems: 'flex-start' }}>
                  <Text style={{ color: palette.gold, marginRight: 5, fontSize: pt['9.5'] }}>•</Text>
                  <Text style={{ ...type.body, flex: 1, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>{eff}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* ── Living pantheon: this settlement's own creeds (cults + standings +
            LEGITIMACY), the patron-contest forecast, and the divine mandate. ── */}
      {(livePantheon.length > 1 || cults.length > 0 || contestOdds || mandate) && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>Pantheon standings</Text>
          </GroupHead>
          {cults.length > 0 && (
            <Line label="Cults:" tone="gold">
              {orderByName(cults, (c) => c.name).map((c, i) => `${i > 0 ? ', ' : ''}${c.name}${c.alignmentAxis ? ` (${c.alignmentAxis})` : ''}`).join('')}
            </Line>
          )}
          {livePantheon.length > 1 && livePantheon.map((d, i) => {
            const band = legitimacyBand(d.legitimacy);
            return (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
                <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: d.isPatron ? palette.ink : palette.second, width: 120 }}>
                  {d.name}{d.isPatron ? ' (patron)' : ''}
                </Text>
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], flex: 1 }}>
                  {cap(d.standing)} · {shareBandLabel(d.share)} · <Text style={{ color: palette[band.tone] }}>{band.label}</Text>
                </Text>
              </View>
            );
          })}
          {contestOdds && contestOdds.length > 0 && (
            <Line label="A rival faith may take the patron’s place." tone="bad">
              Chances:{' '}
              {contestOdds.map((o, i) => `${i > 0 ? ', ' : ''}${o.name} ${Math.round(o.odds * 100)}%`).join('')}.
            </Line>
          )}
          {mandate && (
            <Line label="Divine mandate:" tone={mandate.propping ? 'good' : 'bad'}>
              {mandate.phrase}
            </Line>
          )}
        </View>
      )}

      {/* ── Realm pantheon standings ──────────────────────────────────── */}
      {pantheon.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>REALM PANTHEON</Text>
          </GroupHead>
          {pantheon.map(p => (
            <View key={p.id} style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
              <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: palette.ink, width: 120 }}>{p.name}</Text>
              <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], flex: 1 }}>
                {cap(p.tier)} · {p.seats} settlement{p.seats === 1 ? '' : 's'}
                {p.tier !== 'major' && p.fromMajor > 0 ? ` · ${p.fromMajor} more to be a major faith` : ''}
                {p.wins || p.losses ? ` · ${p.wins} won, ${p.losses} lost` : ''}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Named realm arcs ──────────────────────────────────────────── */}
      {realmArcs.length > 0 && (
        <View>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>Faiths and wars</Text>
          </GroupHead>
          {realmArcs.map((arc, i) => (
            <View key={i} style={{ flexDirection: 'row', marginBottom: 2, alignItems: 'flex-start' }}>
              <Text style={{ color: palette.gold, marginRight: 5, fontSize: pt['9.5'] }}>•</Text>
              <Text style={{ ...type.italic, flex: 1, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>{arc}</Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Word from the roads (rumors, pdf-1) ───────────────────────── */}
      {rumors.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>Word from the wider realm</Text>
          </GroupHead>
          {rumors.map(r => (
            <View key={r.id} style={{ marginBottom: 3 }} wrap={false}>
              <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: palette.ink }}>
                {r.headline}
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'] }}> · {r.freshness}, {r.distance}</Text>
              </Text>
              {r.detail && (
                <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>{r.detail}</Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* ── What they believe (belief-divergence, pdf-1) ──────────────── */}
      {beliefs.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>What it believes of its neighbours</Text>
          </GroupHead>
          {beliefs.map((b, i) => (
            <Text key={i} style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4, marginBottom: 2 }}>
              <Text style={{ ...type.body_em, color: palette.ink }}>{b.subject}: </Text>
              believed {b.strength}, {b.readiness} ({b.confidence}, {b.staleness})
              {b.divergence.length > 0 ? `: ${b.divergence.join('; ')}` : ''}
            </Text>
          ))}
        </View>
      )}
    </PageChrome>
  );
}

export default FaithWar;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
