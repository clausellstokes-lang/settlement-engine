/**
 * WizardCloseout.jsx — wizard close-out summary.
 *
 * The advanced wizard's final ("Ready to Generate") state used to be a
 * bare button: the user walked through four steps of configuration and
 * got no recap of what they'd set before committing to a generation.
 * This card closes out the flow with a human-readable summary —
 * tier / culture / trade route / threat / magic, any priority emphasis,
 * and a count of manual force/exclude constraints — so the Generate
 * click reads as a confirmation, not a leap into the unknown.
 *
 * Reads config + toggles from the store. The pure summary builder
 * is exported so it can be unit-tested without a DOM.
 */

import { useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { buildRegistry } from '../../lib/customRegistry.js';
import { customContentMayDraw } from '../../lib/customContentDraw.js';

/** Title-case a config enum value; collapse any `random*` value to "Random". */
function humanize(v) {
  if (v == null || v === '') return '–';
  const s = String(v);
  if (/^random/i.test(s)) return 'Random';
  return s
    .split('_')
    .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

// [configKey, label] for the five priority sliders (0–100, 50 = baseline).
const PRIORITY_FIELDS = [
  ['priorityEconomy',  'Economy'],
  ['priorityMilitary', 'Military'],
  ['priorityMagic',    'Magic'],
  ['priorityReligion', 'Religion'],
  ['priorityCriminal', 'Criminal'],
];

// A slider is "emphasized" once it sits meaningfully above the baseline.
const EMPHASIS_THRESHOLD = 65;

/** Count {forced, excluded} across a toggle map. `forceKey` is the
 *  per-entry flag that marks a forced item (`require` for institutions,
 *  `force` for services/goods); exclusion is always `forceExclude`. */
function countConstraints(map, forceKey) {
  let forced = 0;
  let excluded = 0;
  for (const v of Object.values(map || {})) {
    if (!v || typeof v !== 'object') continue;
    if (v[forceKey]) forced++;
    if (v.forceExclude) excluded++;
  }
  return { forced, excluded };
}

/** A config enum is "at default" when unset or a `random*` value — i.e. the
 *  user left it for the simulator to roll. Used to compute the delta-from-
 *  default that the recap leads with. */
function isDefaultEnum(v) {
  return v == null || v === '' || /^random/i.test(String(v));
}

/**
 * Build the close-out summary from the live config + toggle maps. Pure.
 *
 * Ranked around the DELTA from a default roll, not the absolute config — the
 * single highest-signal fact at generate-time is how far the user steered the
 * simulator (P3 emphasize-change). `deltas` collects every deliberate deviation
 * (non-random enums, emphasized priorities, forced/excluded counts, a chosen
 * campaign/deity); when it's empty the config is fully procedural and the recap
 * says so. The baseline enum chips are still returned (`facts`) but as a
 * secondary row — the verification detail, not the focal point.
 *
 * @param {Object} config  — the generation config (configSlice `config`).
 * @param {Object} toggles — { institutionToggles, servicesToggles, goodsToggles, campaignName, deityName }.
 * @returns {{ facts, emphasis, forced, excluded, constraintParts: string[], procedural: boolean, place: string|null }}
 */
export function buildCloseoutSummary(config = {}, toggles = {}) {
  const inst  = countConstraints(toggles.institutionToggles, 'require');
  const svc   = countConstraints(toggles.servicesToggles,    'force');
  const goods = countConstraints(toggles.goodsToggles,       'force');

  const forced   = inst.forced   + svc.forced   + goods.forced;
  const excluded = inst.excluded + svc.excluded + goods.excluded;

  const emphasis = PRIORITY_FIELDS
    .map(([k, label]) => ({ label, value: config[k] ?? 50 }))
    .filter(p => p.value >= EMPHASIS_THRESHOLD)
    .sort((a, b) => b.value - a.value)
    .map(p => p.label);

  // Place-in-Region intent (written by PlaceInRegionCard). The card writes IDs;
  // the resolved display names are threaded in via `toggles` so this stays pure.
  const hasCampaign = !!config.targetCampaignId;
  const hasDeity    = !!config.primaryDeityRef;
  let place = null;
  if (hasCampaign || hasDeity) {
    const parts = [];
    if (hasCampaign) parts.push(toggles.campaignName || 'a campaign');
    if (hasDeity) parts.push(`patron ${toggles.deityName || 'deity'}`);
    place = parts.join(' · ');
  }

  // Manual hard constraints, as a compact human phrase ("3 forced · 2 excluded").
  const constraintParts = [];
  if (forced) constraintParts.push(`${forced} forced`);
  if (excluded) constraintParts.push(`${excluded} excluded`);

  // Non-default enum picks — the user explicitly chose these rather than letting
  // the simulator roll them, so they count as deliberate steering.
  const nonDefaultEnums = [
    ['Size',        config.settType],
    ['Tradition',   config.culture],
    ['Trade route', config.tradeRouteAccess],
    ['Threat',      config.monsterThreat],
  ].filter(([, v]) => !isDefaultEnum(v));
  if (config.contentProfile && config.contentProfile !== 'grounded') {
    nonDefaultEnums.push(['Themes', config.contentProfile]);
  }
  const magicOff = config.magicExists === false;

  const procedural =
    emphasis.length === 0 && forced === 0 && excluded === 0 &&
    nonDefaultEnums.length === 0 && !magicOff && !place;

  return {
    facts: [
      { label: 'Size',        value: humanize(config.settType) },
      { label: 'Tradition',   value: humanize(config.culture) },
      { label: 'Themes',      value: humanize(config.contentProfile || 'grounded') },
      { label: 'Trade route', value: humanize(config.tradeRouteAccess) },
      { label: 'Threat',      value: humanize(config.monsterThreat) },
      { label: 'Magic',       value: magicOff ? 'Off' : 'On' },
    ],
    emphasis: emphasis.length ? emphasis : null,
    forced,
    excluded,
    constraintParts,
    place,
    procedural,
  };
}

export default function WizardCloseout() {
  const storedConfig        = useStore(s => s.config);
  // While the custom content page is closed (lib/customContentDraw.js) a stored patron
  // is not given to the new town, so the summary names none; the stored config is untouched.
  const mayDraw             = customContentMayDraw();
  const config = useMemo(
    () => (mayDraw ? storedConfig : { ...storedConfig, primaryDeityRef: null }),
    [mayDraw, storedConfig],
  );
  const institutionToggles  = useStore(s => s.institutionToggles);
  const servicesToggles     = useStore(s => s.servicesToggles);
  const goodsToggles        = useStore(s => s.goodsToggles);
  const campaigns           = useStore(s => s.campaigns || []);
  const customContent       = useStore(s => s.customContent);

  // Resolve the Place-in-Region intent IDs → display names here (the builder
  // stays pure: it receives names, not the store). Deity names come from the
  // same custom registry PlaceInRegionCard reads.
  const campaignName = config.targetCampaignId
    ? (campaigns.find(c => c.id === config.targetCampaignId)?.name || null)
    : null;
  const deityName = useMemo(() => {
    if (!config.primaryDeityRef) return null;
    try {
      const list = buildRegistry(customContent || {}).listCustom('deities');
      return list.find(d => d.refId === config.primaryDeityRef)?.name || null;
    } catch { return null; }
  }, [config.primaryDeityRef, customContent]);

  const summary = buildCloseoutSummary(config, {
    institutionToggles, servicesToggles, goodsToggles, campaignName, deityName,
  });

  // ON THE SHEET (SITE-PAGE CREATE V, section (f)): the close-out is a section of Create's working sheet, as the
  // constraints' section is: the grammar's h2 ("Your settings", where a tinted band carried it in capitals), the focal
  // line in the sheet's serif, its quieter lines the grammar's help lines, the six facts a plain row of label and value.
  // No card edge, band, ground, chip box or gold ink; nothing under 14 px. "Forge a draft" below stays the one gold
  // action. Every word and the group's name are today's.
  // @enforced-by tests/components/createFormFrame.test.jsx
  return (
    <section role="group" aria-label="Configuration summary" className="cr-section cr-closeout">
      <h2>Your settings</h2>

      <div>
        {/* FOCAL line — the delta from a default roll (P3/P6). What the GM
            deliberately steered is the largest, boldest, top-most fact; the
            baseline facts below are the secondary verification row. When
            nothing deviates, the headline says so outright. */}
        {summary.procedural ? (
          <div className="cr-closeout-focal">
            Fully procedural
            <span className="cr-closeout-sub">
              The simulator decides everything. Steer it with the controls above.
            </span>
          </div>
        ) : (
          <div className="cr-closeout-focal">
            {summary.emphasis && (
              <span>{summary.emphasis.join(' · ')}-led</span>
            )}
            {summary.constraintParts.length > 0 && (
              <span>{summary.emphasis ? ', ' : ''}{summary.constraintParts.join(' · ')}</span>
            )}
            {summary.place && (
              <span className="cr-closeout-sub cr-closeout-place">
                Placed in {summary.place}
              </span>
            )}
            {!summary.emphasis && summary.constraintParts.length === 0 && !summary.place && (
              // Deviated only via non-default enum picks (e.g. a fixed Tier);
              // those are the facts below: name the steering plainly here.
              <span className="cr-closeout-sub cr-closeout-inline">
                Forging from your chosen foundations below.
              </span>
            )}
          </div>
        )}

        {/* Secondary verification row: the baseline enums, each its label and
            its value, beneath the focal delta. */}
        <div className="cr-facts">
          {summary.facts.map(f => (
            <span key={f.label} className="cr-fact">
              <span className="cr-fact-label">{f.label}</span>
              <span className="cr-fact-value">{f.value}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
