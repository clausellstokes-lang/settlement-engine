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
import { PageChrome } from '../primitives/PageChrome.jsx'; import { Heading } from '../primitives/Heading.jsx';
import { ChapterBand, ChapterHeadline, LabelBlock, Ledger } from '../primitives/Dense.jsx';
import { PlainLines } from './Register.jsx';
import { type, palette } from '../theme.js';
import { cap, humanize } from '../lib/format.js';
import { REALM_CONTEST_RECORD_HELP, REALM_CONTEST_RECORD_LABEL } from '../../domain/display/warStatus.js';
import { tickCalendarLabel, tickDurationLabel } from '../../domain/display/humanizeEngineTokens.js';
import { StateProse } from '../primitives/StateProse.jsx';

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
 * honest statement, so the row adds nothing after it.
 */
const WAR_WEARY_CAUSE = Object.freeze({
  'near peace': 'The worst of the fighting is over, and the settlement leans towards peace.',
  exhausted: 'Sustained fighting is pushing it to sue for peace.',
});

/** One part of the chapter: its heading, then its rows on the bare page. */
function Part({ title, children }) {
  return <>{title ? <Heading level={3}>{title}</Heading> : null}{children}</>;
}

/** A row of the chapter's lists: a name in the left column, its words beside it, a hairline between two. */
function Row({ name, first = false, children }) {
  return (
    <View wrap={false} style={{ flexDirection: 'row', paddingVertical: 2.6, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.body_em, width: 150, paddingRight: 10 }}>{name}</Text>
      <Text style={{ ...type.body, flex: 1 }}>{children}</Text>
    </View>
  );
}

// 0..1 legitimacy → its band's word. Mirrors WarFaithSection.legitimacyBand (same
// thresholds) so the printed pantheon's bands match the screen exactly.
function legitimacyBand(v) {
  if (v >= 0.75) return 'secure';
  if (v >= 0.5) return 'established';
  if (v >= 0.25) return 'tenuous';
  return 'contested';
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
  const effects = Array.isArray(deity?.effects) ? deity.effects.filter(Boolean).map((line) => (/[.!?]$/.test(line) ? line : `${line}.`)) : [];
  /** How the settlement stands to its neighbours, a line each under its own label. */
  const stands = [
    { label: 'Posture', value: posture.label },
    exhaustion && { label: 'War weariness', value: cap(exhaustion.band), after: WAR_WEARY_CAUSE[exhaustion.band] ? ` · ${WAR_WEARY_CAUSE[exhaustion.band]}` : '' },
    standing && { label: REALM_CONTEST_RECORD_LABEL, value: `${standing.wins}W / ${standing.losses}L`, after: REALM_CONTEST_RECORD_HELP ? ` · ${REALM_CONTEST_RECORD_HELP}` : '' },
  ].filter(Boolean);
  /** The war and the trade as sentences, each led by what it is about. @type {Array<[string, string]>} */
  const front = [
    besiegingTargets.length > 0 && ['At war.', `Its army besieges ${besiegingTargets.join(', ')}.`],
    besiegedBy.length > 0 && ['Under siege.', besiegedBy.length >= 2 ? `A coalition of ${besiegedBy.join(', ')} surrounds the walls.` : `${besiegedBy[0]} lays siege.`],
    lw.occupied && ['Occupied.', `Held under ${lw.occupied.occupier} by right of conquest${lw.occupied.sinceTick != null ? ` (since ${tickCalendarLabel(lw.occupied.sinceTick)})` : ''}.`],
    mobilization && ['War readiness.', `${mobilization.phrase}${mobilization.ticksToDeploy > 0 ? `. Roughly ${tickDurationLabel(mobilization.ticksToDeploy)} from marching.` : '.'}`],
    army && ['Army in the field.', `Marching on ${army.targetName}. ${cap(army.remainingPhrase)}; ${army.conditionPhrase}.`],
    occupationLive && ['Occupied.', `Held by ${occupationLive.occupierName}. ${cap(occupationLive.statePhrase)}; the population is ${occupationLive.resistancePhrase}.`],
    holdings && ['Occupier.', `Holds ${holdings.holds.join(', ')}${holdings.stretchedThin ? '. Stretched thin holding them.' : holdings.strengthened ? '. They now pay for themselves.' : '.'}`],
    ...tradePressure.map((tie) => ['Trade pressure.', tie.role === 'dependent'
      ? `Depends on ${tie.partnerName}. ${cap(tie.phrase)}; losing it would hurt badly.`
      : tie.role === 'supplier'
        ? `Holds leverage over ${tie.partnerName}. ${cap(tie.phrase)} it relies on.`
        : `${cap(tie.phrase)} with ${tie.partnerName}. War between them would be costly.`]),
    ...tradeWars.map((prize) => ['Trade war.', prize.role === 'market'
      ? `Rival suppliers competed for its ${prize.commodityLabel} market; ${prize.winner} now supplies it.`
      : prize.role === 'supplier'
        ? `Now the primary supplier of ${prize.commodityLabel} to ${prize.buyer}.`
        : prize.role === 'displaced'
          ? `Displaced as supplier of ${prize.commodityLabel} to ${prize.buyer}.`
          : `Contesting ${prize.buyer}’s market for ${prize.commodityLabel}.`]),
    pestilence && ['Pestilence.', [pestilence.presence, pestilence.originFiction, pestilence.care?.fiction].filter(Boolean).join(' ')],
    flowDrift && ['Trade flow.', `${flowDrift.label}: ${flowDrift.headline} (imports ${flowDrift.inbound}, exports ${flowDrift.outbound}).`],
  ].filter(Boolean);

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Faith and war"
        accent={narrativeMode ? palette.ai : palette.bad}
      />
      {lw.atWar && <ChapterHeadline>This settlement is at war.</ChapterHeadline>}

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

      <Ledger rows={stands} />

      {front.length > 0 && <View style={{ borderTop: `0.75pt solid ${palette.ink}`, paddingTop: 3, marginTop: 2 }}>
        {front.map(([name, words], i) => <Row key={i} first={i === 0} name={name}>{words}</Row>)}
      </View>}

      {/* ── Treaties (ambition-fit-3: the war-room's crown page — the peace engine's treaty table, the exact artifact the vision names) ── */}
      {treaties.length > 0 && (
        <Part title="Treaties">
          {treaties.map((doc, i) => (
            <View key={doc.pairKey} wrap={false} style={{ paddingVertical: 3, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              <Text style={type.body_em}>{doc.title}<Text style={{ fontWeight: 400, color: palette.muted }}>{` · under ${doc.victorName}’s terms · ${doc.complianceState === 'honored' ? 'kept' : doc.complianceState}`}</Text></Text>
              {(doc.terms || []).map((term, j) => (
                <Text key={j} style={type.small}>
                  {`${term.label}${Number.isFinite(term.yearsRemaining) ? ` (${term.yearsRemaining} ${term.yearsRemaining === 1 ? 'year' : 'years'} left)` : ''}${term.strainLine ? ` · ${term.strainLine}` : ''}`}
                </Text>
              ))}
              {doc.frayingLine && <Text style={{ ...type.small, fontStyle: 'italic' }}>{doc.frayingLine}</Text>}
            </View>
          ))}
        </Part>
      )}

      {/* ── Patron deity + faith effects ── */}
      {deity && (
        <Part title={deity.name}>
          {/* W-FAITH F7c: `temper` is the engine derivation off the liveWorld slice (authored wins, else the axes; neutral is null and
              prints nothing) — the retired stored temperamentAxis is gone from it. */}
          <Text style={type.body}>{[deity.rankAxis, deity.alignmentAxis, deity.temper, deity.lawAxis].filter(Boolean).map(cap).join(' · ')}</Text>
          {deity.domain && <Text style={type.body}><Text style={{ color: palette.muted }}>{'Domain: '}</Text>{humanize(deity.domain)}</Text>}
          {effects.length > 0 && <View style={{ marginTop: 4 }}><LabelBlock label="What worship changes" wrap><PlainLines lines={effects} style={type.small} /></LabelBlock></View>}
        </Part>
      )}

      {/* ── Living pantheon: this settlement's own creeds (cults + standings + LEGITIMACY), the patron-contest forecast, and the
            divine mandate. ── */}
      {(livePantheon.length > 1 || cults.length > 0 || contestOdds?.length > 0 || mandate) && (
        <Part title="Pantheon standings">
          {livePantheon.length > 1 && livePantheon.map((d, i) => (
            <Row key={i} first={i === 0} name={`${d.name}${d.isPatron ? ' (patron)' : ''}`}>{`${cap(d.standing)} · ${shareBandLabel(d.share)} · ${legitimacyBand(d.legitimacy)}`}</Row>
          ))}
          <View style={{ marginTop: 4 }}>
            {cults.length > 0 && <LabelBlock first label="Cults:"><Text style={type.body}>{orderByName(cults, (c) => c.name).map((c) => `${c.name}${c.alignmentAxis ? ` (${c.alignmentAxis})` : ''}`).join(', ')}</Text></LabelBlock>}
            {mandate && <LabelBlock first={cults.length === 0} label="Divine mandate:"><Text style={type.body}>{mandate.phrase}</Text></LabelBlock>}
          </View>
          {contestOdds?.length > 0 && (
            <Text style={{ ...type.body, marginTop: 4 }}><Text style={{ fontWeight: 700, color: palette.ink }}>{'A rival faith may take the patron’s place. '}</Text>{`Chances: ${contestOdds.map((o) => `${o.name} ${Math.round(o.odds * 100)}%`).join(', ')}.`}</Text>
          )}
        </Part>
      )}

      {/* ── Realm pantheon standings ── */}
      {pantheon.length > 0 && (
        <Part title="Realm pantheon">
          {pantheon.map((p, i) => (
            <Row key={p.id} first={i === 0} name={p.name}>
              {`${cap(p.tier)} · ${p.seats} settlement${p.seats === 1 ? '' : 's'}${p.tier !== 'major' && p.fromMajor > 0 ? ` · ${p.fromMajor} more to be a major faith` : ''}${p.wins || p.losses ? ` · ${p.wins} won, ${p.losses} lost` : ''}`}
            </Row>
          ))}
        </Part>
      )}

      {/* ── Named realm arcs ── */}
      {realmArcs.length > 0 && <Part title="Faiths and wars"><PlainLines lines={realmArcs} style={type.italic} /></Part>}

      {/* ── Word from the roads (rumors, pdf-1) ── */}
      {rumors.length > 0 && (
        <Part title="Word from the wider realm">
          {rumors.map((r, i) => (
            <View key={r.id} wrap={false} style={{ paddingVertical: 2.6, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              <Text style={type.body_em}>{r.headline}<Text style={{ fontWeight: 400, color: palette.muted }}>{` · ${[r.freshness, r.distance].filter(Boolean).join(', ')}`}</Text></Text>
              {r.detail && <Text style={type.small}>{r.detail}</Text>}
            </View>
          ))}
        </Part>
      )}

      {/* ── What they believe (belief-divergence, pdf-1) ── */}
      {beliefs.length > 0 && (
        <Part title="What it believes of its neighbours">
          {beliefs.map((b, i) => (
            <Row key={i} first={i === 0} name={`${b.subject}: `}>
              {`believed ${[b.strength, b.readiness].filter(Boolean).join(', ')} (${[b.confidence, b.staleness].filter(Boolean).join(', ')})${b.divergence?.length > 0 ? `: ${b.divergence.join('; ')}` : ''}`}
            </Row>
          ))}
        </Part>
      )}
    </PageChrome>
  );
}

export default FaithWar;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
