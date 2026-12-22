/**
 * Overview — chapter 01. Systems Health Dashboard + crises + situation.
 *
 * Dense, character-sheet style. Mirrors OverviewTab.jsx with full parity:
 *   - Identity strip
 *   - Active crises (chips + per-crisis hook + summary)
 *   - Systems Health Dashboard (5 score bars, prosperity/safety, food)
 *   - Tensions & Conflicts: label and parties (description: History, or here without it; hooks: Plot Hooks)
 *   - Situation prose (arrival scene + pressure sentence in AI mode)
 *   - Settlement origin
 *   - Prominent relationship
 *   - Geography (terrainAdvantages, terrainCriticals, nearbyResources)
 *   - Warnings & coherence notes
 *   - Institutions panel with category distribution + counts
 */
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { View, Text } from '@react-pdf/renderer';
// The Systems Health vintage, the byte-for-byte twin of the screen's ? pill (X-42; the G5 vintage law).
import { SYSTEMS_HEALTH_VINTAGE } from '../../copy/sectionHelp.js';
import { tensionNameOf } from '../../domain/display/historyKindNames.js';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import {
  ChapterBand, ChapterHeadline, StatStrip, ThreeCol, BulletList, HairRule,
} from '../primitives/Dense.jsx';
import { overviewHeadline, overviewTone } from '../lib/headlines.js';
import { StackedBar } from '../primitives/Visuals.jsx';
import { Pill } from '../primitives/Pill.jsx';
import { BarMeter } from '../primitives/BarMeter.jsx';
import { Callout } from '../primitives/Callout.jsx';
import { type, palette, space, pt, swatch } from '../theme.js';
import {
  cap, foodFigure, label, noteText, hookText, finite, safePct, humanize, safe,
  prominentPair, prominentType,
} from '../lib/format.js';
import { statusCase } from '../../domain/display/labelCase.js';
import { stabilityPrinted } from '../../domain/display/stabilityWords.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site
import { proseToPlainText } from '../primitives/ProseText.jsx';
import { StateProse } from '../primitives/StateProse.jsx';
import { factsOf } from '../../domain/facts/factsOf.js';
import { safetyQualifierLed } from '../../domain/display/safetyShown.js'; import { prosperityInCrisisLed } from '../../domain/display/prosperityInCrisis.js'; // COHERENCE-UPKEEP-6 (ruling D(iii)): the sentence led by the word it explains
export function Overview({ settlement, narrativeMode, vm, stateProse, historyPrinted = true }) {
  // ONE HOME PER EXPORT (the chair's B4 ruling (2), 2026-11-09): with History in the variant, the tension
  // descriptions and the historical character live there; without it (campaign_state), here in full.
  const historyAt = 'History & founding (17)';
  const o = vm.overview;
  const id = vm.identity;

  const populationFmt = id.population ? formatCount(id.population) : null;
  const ageFmt = id.age ? `${id.age} yr${id.age === 1 ? '' : 's'}` : null;

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        eyebrow="01"
        title="Overview"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone={overviewTone(o)}>
        {overviewHeadline(o, id)}
      </ChapterHeadline>

      {/* ── Thesis (AI mode only) ─────────────────────────────────── */}
      {o.thesis && (
        <Callout tone="ai" kicker="THESIS">
          <Text style={{ ...type.italic, color: palette.ink, fontSize: pt['10.5'] }}>
            {proseToPlainText(o.thesis)}
          </Text>
        </Callout>
      )}

      {/* ── Situation prose: arrival scene + pressure sentence (AI mode) ──
          pdf-export-3: the overview slice carried these two most-atmospheric
          passages but NO chapter rendered them — the docblock above promised
          them, the paid AI export dropped them. Mirrors OverviewTab. Raw/
          non-AI mode ⇒ both null ⇒ renders nothing ⇒ byte-identical. */}
      {(o.arrivalScene || o.pressureSentence) && (
        <Callout tone="ai" kicker="SITUATION">
          {o.arrivalScene && (
            <Text style={{ ...type.italic, color: palette.ink, fontSize: pt['10.5'], marginBottom: o.pressureSentence ? 4 : 0 }}>
              {proseToPlainText(o.arrivalScene)}
            </Text>
          )}
          {o.pressureSentence && (
            <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9.5'] }}>
              {proseToPlainText(o.pressureSentence)}
            </Text>
          )}
        </Callout>
      )}

      {/* ── Identity strip ───────────────────────────────────────── */}
      <StatStrip
        stats={[
          { label: 'Population', value: populationFmt, sublabel: id.tier },
          { label: 'Age',        value: ageFmt, sublabel: id.terrain },
          // RUNG 3 (ODQ §934.22 item 4). `cap` only lifts the FIRST character, so a frozen
          // Title-Case band ('Very Safe', 'Enforced Order') printed here exactly as its
          // producer declares it while the screen's own tiles were cased. One rung, one case.
          { label: 'Prosperity', value: statusCase(o.prosperity), tone: o.prosperityTone },
          { label: 'Safety',     value: statusCase(o.safety), tone: o.safetyTone },
          { label: 'Stability',  value: statusCase(stabilityPrinted(o.stability)) },
        ]}
      />
      {/* The Prosperity tile's label, where a crisis in force lowered it, says what the place is in
          ordinary years (the chair's ruling 1(a), REVIEW-UPKEEP-2): the vm's one sentence. */}
      {o.prosperityInCrisis && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{prosperityInCrisisLed(o.prosperityInCrisis)}</Text>
      )}{o.safety && vm.safetyQualifier && <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{safetyQualifierLed(vm.safetyQualifier)}</Text> /* PAGE-1 SAFETY: the Safety tile's owner's line, only in the DM's own document (vm.safetyQualifier); one line so the banked rows below keep their address */}

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="overview" />

      {/* ── Active crises ─────────────────────────────────────────── */}
      {o.stress.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <Text style={{ ...type.label, color: palette.bad, fontSize: pt['8'], marginBottom: 3 }}>
            ACTIVE CRISES
          </Text>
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

      {/* ── Systems Health Dashboard ─────────────────────────────── */}
      {hasSystemsHealth(o) && (
        <>
      <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 1, marginTop: 4 }}>
        SYSTEMS HEALTH
      </Text>
      {/* G5 first-survey framing (Wave R-2, atlas queue #28 remainder): the
          score bars, Viability and Defense statuses are generation-frozen; the
          caption is the byte-for-byte twin of OverviewTab's Systems Health
          caption, with the same declared-live Food Security carve-out
          (FROZEN_VS_LIVE grammar). One string, vetoable. */}
      <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.muted, fontStyle: 'italic', marginBottom: 4 }}>
        {SYSTEMS_HEALTH_VINTAGE}
      </Text>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <View style={{ flex: 1 }}>
          {/* defense score bars — only render numeric entries (engine may
              include object-shaped fields like magicDependency that aren't
              0-100 scores) */}
          {/* X-13 (2026-10-30): military and internal are CUT here as on screen; Foundations
              and the Defense chapter carry the same reading. */}
          {orderByName(Object.entries(o.defenseScores || {}), ([key]) => cap(humanizeKey(key)))
            .filter(([key]) => !PRINT_CUT_SCORES.has(key))
            .map(([key, val]) => [key, scoreNum(val)])
            .filter(([, n]) => n != null)
            .map(([key, n]) => (
              <BarMeter
                key={`def-${key}`}
                label={cap(humanizeKey(key))}
                value={n}
                sublabel={`${Math.round(n)}/100`}
                tone={toneForScore(n)}
                height={4}
              />
            ))}
        </View>
        <View style={{ flex: 1 }}>
          {/* Enforcement ratio + food balance bar */}
          {o.safetyRatio != null && (
            <View style={{ marginBottom: 6 }}>
              <Text style={{ ...type.label, fontSize: pt['8'], color: palette.ink }}>Enforcement ratio</Text>
              <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second }}>
                {enforcementWords(o.safetyRatio, settlement ? factsOf(settlement).guardPresence : true, settlement ? criminalsStandHere(settlement?.economicState?.safetyProfile) || factsOf(settlement).crime !== 'none' : true)}
              </Text>
            </View>
          )}
          {o.foodBalance && (o.foodBalance.production != null || o.foodBalance.deficit != null) && (
            <View style={{ marginBottom: 6 }}>
              <FoodBalanceBar fb={settlement ? foodBlockShown(settlement, o.foodBalance) : o.foodBalance} settlement={settlement} />{/* TAIL-EXPORTS-PDF batch 1 (ruling E1): the tab's food row (foodCarrier.js), as the Economics chapter's block */}
            </View>
          )}
          {o.viabilityVerdict && (
            <View>
              <Text style={{ ...type.label, fontSize: pt['8'], color: palette.ink }}>Outlook</Text>
              <Text style={{ ...type.body, fontSize: pt['9'], color: palette[verdictTone(o.viabilityVerdict)] || palette.muted }}>
                {cap(o.viabilityVerdict)}
              </Text>
            </View>
          )}
        </View>
      </View>
        </>
      )}

      {/* ── Tensions & Conflicts ──────────────────────────────────── */}
      {(o.tensions.length > 0 || o.conflicts.length > 0) && (
        <View style={{ marginTop: space.sm }}>
          <Text style={{ ...type.label, color: palette.warn, fontSize: pt['8'], marginBottom: 3 }}>
            TENSIONS & CONFLICTS
          </Text>
          {historyPrinted && o.tensions.some((t) => t.description) ? <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginBottom: 3 }}>
            {`Each tension in full: ${historyAt}.`}</Text> : null}
          {o.tensions.map((t, i) => (
            <View
              key={`t-${i}`}
              style={{
                marginBottom: 5,
                paddingLeft: 6,
                borderLeft: `2pt solid ${palette.warn}`,
                paddingTop: 1,
                paddingBottom: 2,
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
                <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 1 }}>{t.description}</Text>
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
                paddingLeft: 6,
                borderLeft: `2pt solid ${palette.bad}`,
                paddingTop: 1,
                paddingBottom: 2,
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
                  <Text style={{ color: palette.faint }}>Issue: </Text>
                  {c.issue}
                </Text>
              )}
              {c.description && (
                <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 1 }}>
                  {c.description}
                </Text>
              )}
              {c.stakes && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], fontStyle: 'italic', marginTop: 1 }}>
                  Stakes: {c.stakes}
                </Text>
              )}
              {/* VERIFIER N6 (X-2): a conflict's hooks print in the Plot Hooks chapter only, as on screen. */}
            </View>
          ))}
        </View>
      )}

      {/* ── Character / origin ────────────────────────────────────── */}
      {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the historical character prints once per export, on
          the History lead where the variant has it (here, the label and the chapter), else here. */}
      {(o.settlementReason || o.character) && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            {/* THE OWNER'S VETO 3 (2026-11-09, "No." to the ORIGIN heading): the prior label stands, whichever lines print under it. */}
            CHARACTER & ORIGIN
          </Text>
          {o.character && !historyPrinted ? <Text style={{ ...type.prose, fontSize: pt['9.5'] }}>{o.character}</Text> : null}
          {o.character && historyPrinted ? (
            <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'] }}>{`Historical character: ${historyAt}.`}</Text>
          ) : null}
          {o.settlementReason ? <Text style={{ ...type.body, fontSize: pt['9'], marginTop: 3 }}>
            <Text style={{ color: palette.muted }}>Settlement Origin: </Text>{/* TAIL-EXPORTS-PDF-3 (ruling E23): the origin line says where, not why: the heading the Overview tab prints over it */}
            {o.settlementReason}
          </Text> : null}
        </View>
      )}

      {/* ── Prominent relationship ────────────────────────────────── */}
      {o.prominentRelationship && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.cool, fontSize: pt['8'], marginBottom: 3 }}>
            NOTABLE CONNECTION
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
            <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10'], marginRight: 4 }}>
              {prominentPair(o.prominentRelationship) || 'Notable pair'}
            </Text>
            <Pill tone="cool">{prominentType(o.prominentRelationship) || 'linked'}</Pill>
          </View>
          {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; B4): the tie's own line prints in Relationships (14). */}
        </View>
      )}

      {/* ── Geography ─────────────────────────────────────────────── */}
      {/* THE RESOURCE LABEL SEAM (ODQ §934.22 item 2). These three lists are
        * `resourceAnalysis`'s own persisted strings and they arrive as a MIX: authored
        * phrases, bare lower-case commodity words, and raw RESOURCE_DATA keys. `humanize`
        * could only GUESS a spelling from the key ('Hot Springs Mineral'), which agreed with
        * neither the catalogue ('Mineral Hot Springs') nor the screen. The seam is the
        * catalogue, and it cases every value the same way. */}
      {(o.geography?.terrainAdvantages?.length > 0 || o.geography?.terrainCriticals?.length > 0 || o.geography?.nearbyResources?.length > 0) && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.good, fontSize: pt['8'], marginBottom: 3 }}>
            GEOGRAPHY & RESOURCES
          </Text>
          <ThreeCol
            a={
              <View>
                <Text style={{ ...type.label, fontSize: pt['7.5'], color: palette.muted }}>ADVANTAGES</Text>
                <BulletList
                  items={o.geography.terrainAdvantages}
                  tone="good"
                  emptyText="None"
                  itemRender={(it) => goodNamePrinted(resourceDisplayName(it))}
                />
              </View>
            }
            b={
              <View>
                <Text style={{ ...type.label, fontSize: pt['7.5'], color: palette.bad }}>CRITICALS</Text>
                <BulletList
                  items={o.geography.terrainCriticals}
                  tone="bad"
                  emptyText="None"
                  itemRender={(it) => goodNamePrinted(resourceDisplayName(it))}
                />
              </View>
            }
            c={
              <View>
                <Text style={{ ...type.label, fontSize: pt['7.5'], color: palette.muted }}>NEARBY</Text>
                <BulletList
                  items={o.geography.nearbyResources?.slice(0, 6) || []}
                  tone="muted"
                  emptyText="None recorded"
                  itemRender={(it) => goodNamePrinted(resourceDisplayName(it))}
                />
              </View>
            }
          />
        </View>
      )}

      {/* ⛔ NO QUARTERS BLOCK BEFORE THE PLAT (X-47, the owner, 2026-11-03: "No districts or
          taverns until we get the PLAT working"). The view model keeps `o.quarters` for the
          plat to read; no text surface prints a quarter's name. tests/pdf/quartersNotPrinted.test.jsx */}

      {/* ── Warnings ───────────────────────────────────────────── */}
      {(o.warnings?.length > 0 || o.coherenceNotes?.length > 0 || o.structuralSuggestions?.length > 0) && (
        <View style={{ marginTop: space.sm }}>
          <HairRule />
          {/* G5: all three merged sources (warnings, coherenceNotes,
              structuralSuggestions) are generation-frozen records. Since X-8
              (2026-10-30) the chapter says the vintage once, in the Systems
              Health caption, as the screen's Overview does; this header is bare. */}
          <Text style={{ ...type.label, color: palette.warn, fontSize: pt['8'], marginBottom: 3 }}>
            WARNINGS & NOTES
          </Text>
          <BulletList
            items={[
              ...(o.warnings || []),
              ...(o.coherenceNotes || []),
              ...(o.structuralSuggestions || []),
            ]}
            tone="warn"
            emptyText="None"
            itemRender={(it) => noteText(it)}
          />
        </View>
      )}

      {/* ── Institutions snapshot ─────────────────────────────── */}
      {o.categoryDistribution?.length > 0 && (
        <View style={{ marginTop: space.sm }} wrap={false}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            INSTITUTIONS · {o.institutionsCount} TOTAL
          </Text>
          <StackedBar
            segments={o.categoryDistribution.map(c => ({
              name: c.category,
              value: c.count,
              category: c.category,
            }))}
            height={6}
            showLabels
          />
        </View>
      )}
    </PageChrome>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────────

function toneForScore(v) {
  if (v == null) return 'muted';
  if (v >= 70) return 'good';
  if (v >= 40) return 'warn';
  return 'bad';
}

// Systems-health block has data if there's at least one numeric defense score
// or any of the side-bar fields (enforcement ratio, food balance, viability).
function hasSystemsHealth(o) {
  if (!o) return false;
  const anyScore = Object.values(o.defenseScores || {}).some(v => {
    if (typeof v === 'number') return Number.isFinite(v);
    if (v && typeof v === 'object') {
      return [v.score, v.value, v.level, v.rating].some(n => typeof n === 'number' && Number.isFinite(n));
    }
    return false;
  });
  return anyScore
    || o.safetyRatio != null
    || o.viabilityVerdict
    || (o.foodBalance && (o.foodBalance.production != null || o.foodBalance.deficit != null));
}

/** The score bars the Overview no longer draws (owner addendum X-13): Foundations reads the same thing. */
const PRINT_CUT_SCORES = new Set(['military', 'internal']);

// Defense scores may arrive as numbers or as { score, value, level, ... }
// objects (the engine sometimes wraps a score with extra metadata). Extract
// the numeric value or return null for things that aren't really scores
// (booleans, strings, etc.).
function scoreNum(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (v && typeof v === 'object') {
    const candidates = [v.score, v.value, v.level, v.rating];
    for (const c of candidates) {
      if (typeof c === 'number' && Number.isFinite(c)) return c;
    }
    return null;
  }
  return null;
}

// camelCase → "Camel Case"
function humanizeKey(k) {
  if (!k || typeof k !== 'string') return String(k || '');
  return k
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .toLowerCase();
}

function severityTone(s) {
  const k = String(s || '').toLowerCase();
  if (k === 'critical' || k === 'high' || k === 'severe') return 'bad';
  if (k === 'medium' || k === 'moderate' || k === 'warning') return 'warn';
  if (k === 'low' || k === 'mild') return 'muted';
  return 'muted';
}

function verdictTone(v) {
  const k = String(v || '').toLowerCase();
  if (k === 'viable' || k === 'coherent') return 'good';
  if (k === 'marginal') return 'warn';
  if (k === 'notviable' || k === 'notcoherent') return 'bad';
  return 'muted';
}

function FoodBalanceBar({ fb, settlement = null }) {
  const prod = finite(fb?.production, 0);
  const need = finite(fb?.need, 0);
  const rawKnown = prod > 0 || need > 0;
  const max = Math.max(prod, need, 1);
  const prodPct = safePct((prod / max) * 100);
  const needPct = safePct((need / max) * 100);
  return (
    <View>
      <Text style={{ ...type.label, fontSize: pt['8'], color: palette.ink }}>Food balance</Text>
      {rawKnown ? (
      <View style={{ marginTop: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 1 }}>
          <Text style={{ ...type.caption, fontSize: pt['7.5'], width: 40 }}>Produced</Text>
          <View style={{ flex: 1, height: 4, backgroundColor: swatch['#F0E8D8'], borderRadius: 1 }}>
            <View style={{ width: `${prodPct}%`, height: '100%', backgroundColor: palette.good }} />
          </View>
          <Text style={{ ...type.caption, fontSize: pt['7.5'], marginLeft: 4 }}>{foodFigure(prod)}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ ...type.caption, fontSize: pt['7.5'], width: 40 }}>Needed</Text>
          <View style={{ flex: 1, height: 4, backgroundColor: swatch['#F0E8D8'], borderRadius: 1 }}>
            <View style={{ width: `${needPct}%`, height: '100%', backgroundColor: palette.bad }} />
          </View>
          <Text style={{ ...type.caption, fontSize: pt['7.5'], marginLeft: 4 }}>{foodFigure(need)}</Text>
        </View>
      </View>
      ) : (
        <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.muted, fontStyle: 'italic', marginTop: 2 }}>Produced / needed: not calculated</Text>
      )}
      {fb?.deficit > 0 && (
        <Text style={{ ...type.caption, color: palette.bad, fontSize: pt['8'], marginTop: 1 }}>
          Deficit: {foodFigure(fb.deficit)}
          {fb.coveragePct != null ? ` · imports cover ${fb.coveragePct}% of gap` : ''}
          {/* ODQ §934.20 — the magical channel, on the same line as the trade one, so
              the chapter's deficit and its coverage add up. Appended as its own node:
              the coverage clause above is frozen byte-for-byte by the prose-numerics
              baseline, and this clause carries no numeral of its own — the offset
              prints through `smart`, the lb/day idiom the Deficit figure already uses. */}
          {fb.magicOffset != null ? ` · ${churchLineShown(fb.magicChannel, settlement)} provision covers ${foodFigure(fb.magicOffset)}` : ''}
        </Text>
      )}
      {fb?.surplus > 0 && (
        <Text style={{ ...type.caption, color: palette.good, fontSize: pt['8'], marginTop: 1 }}>
          Surplus: {foodFigure(fb.surplus)}
        </Text>
      )}
    </View>
  );
}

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
import { criminalsStandHere } from '../../domain/display/shadowEconomyShown.js'; // TAIL-EXPORTS-PDF batch 1
import { foodBlockShown } from '../../domain/display/foodCarrier.js'; import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 2, U1b (3): the druid's channel word by culture; // TAIL-EXPORTS-PDF batch 1 (ruling E1): one home for the food row
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 173; at the end of the file, so no cited line moves

/** The quarrels worst first, equal ones A to Z by the parties printed (LISTS 173, as the page). */
const INTENSITY_STEPS = ['high', 'moderate', 'low'];
function worstFirst(conflicts) {
  const step = (c) => { const at = INTENSITY_STEPS.indexOf(String(c?.intensity || '').toLowerCase()); return at < 0 ? INTENSITY_STEPS.length : at; };
  return orderByName(conflicts, (c) => (Array.isArray(c.parties) ? c.parties.map(label).filter(Boolean).join(' vs ') : 'Conflict')).sort((a, b) => step(a) - step(b));
}
