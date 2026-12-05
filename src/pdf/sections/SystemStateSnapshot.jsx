/**
 * SystemStateSnapshot — PDF chapter showing the four-dimension state.
 *
 * Renders in both draft and canon PDFs. In draft, it's a "current state
 * of the design" snapshot. In canon, it's "where the settlement stands
 * right now in the campaign" — paired with the Timeline chapter so the
 * DM has both the current pressures and the recent history at hand.
 *
 * Bands and colors come from domain/state/bands.js — same source as the
 * UI's SystemStateBar — so the PDF and screen never disagree.
 *
 * ⚠ AND NEITHER DO THEY DISAGREE ABOUT THE CASE OF THE WORD (the label-ladder PDF lane,
 * 2026-09-18). Both band words below were printed through `.toUpperCase()` while the screen
 * had descended rung 3 to sentence case, so a DM read "Adequate" on the tab and "ADEQUATE"
 * in the document they paid for. Each now routes through the SAME function its own screen
 * twin routes through — `tokenCase` for the substrate pill (`SubstrateTab`'s `BandPill`),
 * `statusCase` for the dimension card (`SystemStateBar`'s `DimensionRow`) — so the two
 * surfaces cannot drift again without the shared leaf moving under both of them.
 */
import { View, Text } from '@react-pdf/renderer';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, HairRule } from '../primitives/Dense.jsx';
import { type, palette, space, pt, swatch } from '../theme.js';
import { BAND_COLOR, BAND_HINT, dimensionScaleNote } from '../../domain/state/bands.js';
import { causalBandWord, deriveCausalState, SYSTEM_VARIABLES } from '../../domain/causalState.js';
import { activeConditionWords, conditionsSentence } from '../../domain/display/conditionWords.js';
import { foundationBandShown } from '../../domain/display/foundationBandShown.js';
import { humanize } from '../lib/format.js';
import { statusCase, tokenCase } from '../../domain/display/labelCase.js'; import { dimensionLinesShown } from '../../domain/display/systemStateLinesShown.js'; // AR-2: the lines as the page prints them

// Substrate band → tone color. Mirrors the screen's causal band coloring
// (surplus/adequate green-ish, strained/critical/collapsed warm→red) so the
// PDF and screen never disagree on what a band means.
const CAUSAL_BAND_COLOR = {
  surplus:   palette.good,
  adequate:  palette.muted,
  strained:  palette.warn,
  critical:  palette.bad,
  collapsed: palette.bad,
};
// Polarity-aware ordering: float the pressured bands (collapsed/critical/
// strained) to the top, the same "pressuresOn first" sort the dossier uses.
const BAND_RANK = { collapsed: 0, critical: 1, strained: 2, adequate: 3, surplus: 4 };

// Labels + descriptions only; polarity comes from bands.js DIM_POLARITY (the
// single source the band word is oriented by), so print and screen cannot drift.
const DIM_META = {
  resilience:       { label: 'Resilience',        desc: 'Can the settlement absorb shocks?' },
  volatility:       { label: 'Volatility',        desc: 'How close is internal conflict?' },
  externalThreat:   { label: 'External Threat',   desc: 'Pressure from outside.' },
  resourcePressure: { label: 'Resource Pressure', desc: 'Are key materials strained?' },
};
const DIM_ORDER = ['resilience', 'volatility', 'externalThreat', 'resourcePressure'];

export function SystemStateSnapshot({ settlement, narrativeMode, vm, causalDetail = false }) {
  const state = vm?.systemState;
  if (!state) {
    // No SystemState (e.g. legacy save) — render the chapter shell with
    // a polite explanatory note rather than failing the whole PDF.
    return (
      <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
        <ChapterBand
          eyebrow="03"
          title="Current State"
          accent={narrativeMode ? palette.ai : palette.gold}
        />
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No picture of how this settlement stands was saved with it; save it again to add one.
        </Text>
      </PageChrome>
    );
  }

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        eyebrow="03"
        title="Current State"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub="Four dimensions, scored 0-100, banded for quick reads"
      />
      <ChapterHeadline tone="gold">
        How healthy and how stressed the settlement is right now.
      </ChapterHeadline>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: space.sm }}>
        {DIM_ORDER.map(key => (
          <DimensionCard key={key} dimKey={key} dim={state[key]} settlement={vm?.active || settlement} />
        ))}
      </View>

      {/* ── Optional causal substrate (Engine altitude / Campaign State) ──── */}
      {/* Default (4-dim) export NEVER reaches this — the 4-dim output above is
          byte-identical. Only the Campaign State variant passes causalDetail. */}
      {causalDetail && <CausalSubstrate settlement={settlement} vm={vm} />}
    </PageChrome>
  );
}

/**
 * The 16-variable causal substrate grid — band-pill per variable with the
 * top "why" contributor, pressured bands first. Reads deriveCausalState (the
 * SAME 16-var substrate the screen's Substrate sub-tab uses) so the printed
 * grid and the screen agree.
 */
function CausalSubstrate({ settlement, vm }) {
  const causal = deriveCausalState(vm?.active || settlement);
  const conditionWords = activeConditionWords(vm?.active || settlement);
  const rows = SYSTEM_VARIABLES
    .map(name => {
      const v = causal.variables[name] || {};
      const top = (v.contributors || []).find(c => c?.reason)?.reason || null;
      return { name, band: foundationBandShown(vm?.active || settlement, name, v.band || 'adequate'), score: v.score ?? 50, why: top }; // BAR5-BAND: the Foundations' one reading
    })
    .sort((a, b) => (BAND_RANK[a.band] ?? 5) - (BAND_RANK[b.band] ?? 5));

  return (
    <View style={{ marginTop: space.md }} wrap={false}>
      <HairRule />
      <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
        FOUNDATIONS
      </Text>
      {/* UX consolidation 2026-10-30 (RULINGS-T2 T2-25, RULINGS-CROSS X-12) print parity: the
          screen's title and its sub-line; the engine-speak caption is cut (R1). THE TRIM (the
          owner, 2026-11-01, ODQ §934.103; R4): the conditions sentence prints only when the
          reading folds a condition in, naming it, exactly as the screen does. */}
      <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'], fontStyle: 'italic', marginBottom: 4 }}>
        What is holding, what is strained
      </Text>
      {conditionWords.length > 0 && (
        <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'], fontStyle: 'italic', marginBottom: 4 }}>
          {conditionsSentence(conditionWords)}
        </Text>
      )}
      {rows.map(row => {
        const color = CAUSAL_BAND_COLOR[row.band] || palette.muted;
        return (
          <View key={row.name} style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
            <Text style={{ ...type.body, fontSize: pt['8'], color: palette.ink, width: 150 }}>
              {humanize(row.name)}
            </Text>
            {/* The POLARITY-CORRECT word, not the raw band. A lower-is-better
                variable bands off the inverted score, so criminal_opportunity at
                maximal crime carries band 'collapsed' — which a reader takes to
                mean the crime collapsed. causalBandWord re-phrases exactly those
                bands as problem terms (Rampant / Acute / Elevated); the other 15
                variables are unchanged. The colour was already correct. */}
            <Text style={{ ...type.label_em, fontSize: pt['7.5'], color, width: 60 }}>
              {tokenCase(causalBandWord(row.name, row.band))}
            </Text>
            <Text style={{ ...type.caption, fontSize: pt['7'], color: palette.faint, width: 22 }}>{row.score}</Text>
            {row.why && (
              <Text style={{ ...type.caption, fontSize: pt['7'], color: palette.muted, flex: 1, lineHeight: 1.3 }}>
                {row.why}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

function DimensionCard({ dimKey, dim, settlement }) {
  const meta = DIM_META[dimKey];
  if (!dim || !meta) return null;
  // AR-2: the drivers and risks as the page prints the record (the screen twin reads the same leaf)
  const { drivers, risks } = dimensionLinesShown(dimKey, dim, settlement);
  const color = BAND_COLOR[dim.band] || palette.muted;
  // THE BAR DRAWS THE NUMBER IT PRINTS (see bands.js dimensionScaleNote): the run below is
  // `dim.value`, the same expression the figure beside the label reads, and the caption
  // carries the scale note where the dimension runs the other way.
  const scaleNote = dimensionScaleNote(dimKey);

  return (
    <View
      wrap={false}
      style={{
        width: '50%',
        padding: 6,
      }}
    >
      <View style={{
        padding: 6,
        border: `0.4pt solid ${palette.border}`,
        borderLeft: `2.5pt solid ${color}`,
        borderRadius: 2,
        backgroundColor: palette.card,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
          <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10'] }}>
            {meta.label}
          </Text>
          <Text style={{ flex: 1 }} />
          <Text style={{ ...type.label_em, color, fontSize: pt['9'] }}>
            {statusCase(dim.band)}
          </Text>
          <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginLeft: 4 }}>
            {dim.value}
          </Text>
        </View>
        {/* Bar */}
        <View style={{ height: 3, backgroundColor: swatch['#E7D7B8'], marginBottom: 4 }}>
          <View style={{ width: `${dim.value}%`, height: '100%', backgroundColor: color }} />
        </View>
        <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'], fontStyle: 'italic', marginBottom: 3 }}>
          {meta.desc}{scaleNote ? ` (${scaleNote})` : ''} {BAND_HINT[dim.band]}
        </Text>
        {drivers.length > 0 && (
          <View style={{ marginBottom: 2 }}>
            <Text style={{ ...type.label, color: palette.gold, fontSize: pt['7'] }}>DRIVERS</Text>
            {drivers.slice(0, 3).map((d, i) => (
              <Text key={i} style={{ ...type.body, fontSize: pt['7.5'], color: palette.ink, lineHeight: 1.4 }}>
                • {d}
              </Text>
            ))}
          </View>
        )}
        {risks.length > 0 && (
          <View>
            <Text style={{ ...type.label, color: palette.bad, fontSize: pt['7'] }}>RISKS</Text>
            {risks.slice(0, 3).map((r, i) => (
              <Text key={i} style={{ ...type.body, fontSize: pt['7.5'], color: palette.ink, lineHeight: 1.4 }}>
                • {riskShown(r, settlement)}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

export default SystemStateSnapshot;

/**
 * PDF-CURE AR-25b (the fifteenth chair's ruling, 2026-12-04): THE THREAT LINE NAMES A CRISIS BY ITS LABEL. The risk
 * "Active threat: <names>" is composed by `domain/state/deriveSystemState.js` from `t.name || t.type`; a stored stressor
 * carries its reader's word as `label`, so the line printed the raw key ("under_siege", "plague_onset"). Each name that
 * is exactly a stressor's type prints as the page's stress line prints it (`OverviewTab.jsx`: `v.label || v.type`); any
 * other risk, and any name no stressor of the record holds, prints as it stands.
 * @param {unknown} risk @param {any} settlement @returns {unknown}
 */
function riskShown(risk, settlement) {
  const m = typeof risk === 'string' ? /^Active threat: (.+)$/.exec(risk) : null;
  if (!m) return risk;
  const stressors = [settlement?.stressors ?? settlement?.stress ?? []].flat().filter((x) => x && typeof x === 'object');
  const byType = new Map(stressors.map((st) => [String(st.type || ''), st]));
  return `Active threat: ${m[1].split(', ').map((name) => { const st = byType.get(name); return st ? String(st.label || st.type) : name; }).join(', ')}`;
}
