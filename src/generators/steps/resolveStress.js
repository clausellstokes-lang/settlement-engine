/**
 * Step 3: resolveStress
 *
 * Generates stress events and threads stress types into effectiveConfig.
 *
 * Stress-resolution step for the settlement generation pipeline.
 */

import { registerStep } from '../pipeline.js';
import { buildStressEntry, generateStress } from '../stressGenerator.js';
import { recordTrace } from '../../domain/trace.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import {
  allowsGeneratedContent,
  resolveGenerationContentProfile,
} from '../../domain/generationContentProfile.js';
import {
  isGeneratorOwnedEntity,
} from '../../domain/generationOwnership.js';

registerStep('resolveStress', {
  deps: ['resolveConfig', 'resolveResources'],
  reads: ['effectiveConfig', 'generationContentProfile'], // ctx keys this step consumes that another step produces (A+ generators.3 data-flow contract)
  provides: ['stress', 'stressTypes'],
  mutates: ['effectiveConfig'], // stamps derived stress keys onto effectiveConfig (A+ P1.7)
  phase: 'config',
}, (ctx) => {
  const { tier, effectiveConfig, population } = ctx;
  const config = ctx.config || {};

  let stress = generateStress({ name: '', tier, institutions: [] }, effectiveConfig);
  let stressTypes = stress
    ? (Array.isArray(stress) ? stress.map(s => s.type) : [stress.type]).filter(Boolean)
    : [];

  // Thread into effectiveConfig for downstream
  effectiveConfig.stressType = stressTypes[0] || effectiveConfig.stressType || null;
  effectiveConfig.stressTypes = stressTypes.length ? stressTypes
    : effectiveConfig.stressType ? [effectiveConfig.stressType]
    : effectiveConfig.stressTypes || [];
  effectiveConfig.intendedStressTypes = [
    ...(config.stressTypes || []),
    ...(config.stressType ? [config.stressType] : []),
    ...(config.selectedStressesRandom === false
      ? (config.selectedStresses || [])
      : []),
  ].filter(Boolean);
  effectiveConfig._population = population;

  // Tier 2.1 — emit one trace per active stressor so downstream consumers
  // (PipelineRail, AI grounding, the "what's pressuring this town?"
  // viewer) can answer why famine/plague/siege is in play. The intended
  // vs effective distinction matters: a stressor the user requested but
  // the simulator declined to apply (e.g. an incompatibility) becomes
  // an explicit "declined" trace so the discrepancy is visible.
  const intendedSet = new Set(effectiveConfig.intendedStressTypes || []);
  // The stress generator returns the same catalog-shaped object for a random
  // roll and a direct player selection. Stamp the latter before any profile or
  // confirmation pass so downstream ownership checks can distinguish them.
  // This is a pure projection and consumes no additional RNG.
  const stampForcedStress = entry => (
    intendedSet.has(entry?.type)
      ? {
          ...entry,
          source: 'forced',
          forcedByConfig: true,
        }
      : entry
  );
  if (Array.isArray(stress)) {
    stress = stress.map(stampForcedStress);
  } else if (stress) {
    stress = stampForcedStress(stress);
  }
  for (const stressType of stressTypes) {
    const wasIntended = intendedSet.has(stressType);
    recordTrace(ctx, {
      targetType: 'stressor',
      targetId:   `stressor.${stressType}`,
      step:       'resolveStress',
      result:     wasIntended ? 'applied' : 'emergent',
      causes: [
        wasIntended
          ? { source: 'userConfig', effect: 'applied',
              reason: `Stressor "${stressType}" was selected by user config.` }
          : { source: 'stressGenerator', effect: 'derived',
              reason: `Engine derived "${stressType}" from tier=${tier}/threat/economy heuristics.` },
      ],
      downstreamEffects: [
        { target: 'foodSecurity',     effect: 'context' },
        { target: 'publicOrder',      effect: 'context' },
        { target: 'factionDynamics',  effect: 'context',
          reason: 'Stressors feed into faction wants/fears and threat modeling.' },
      ],
    });
  }
  // Surface declined-intent stressors too — these are the cases where
  // the user asked for X but the engine returned Y (or nothing). Without
  // a trace here, the discrepancy is invisible.
  for (const intended of intendedSet) {
    if (!stressTypes.includes(intended)) {
      recordTrace(ctx, {
        targetType: 'stressor',
        targetId:   `stressor.${intended}`,
        step:       'resolveStress',
        result:     'declined',
        causes: [
          { source: 'stressGenerator', effect: 'rejected',
            reason: `User-requested "${intended}" was incompatible with this tier or other stressors.` },
        ],
      });
    }
  }

  // ── Editor event overlay (config.stressorEdits) ──────────────────────────
  // Re-apply the authored stressor deltas on top of whatever the mode above
  // rolled — the same post-roll overlay discipline as resolveResources'
  // resourceEdits. APPLY_STRESSOR entries re-join the container (upsert by
  // type: authored beats generation, the rule the condition layer already
  // applies), and RESOLVE_STRESSOR's `resolved` suppression list keeps a
  // resolved CONFIG-FORCED crisis from re-rolling straight back and
  // re-minting a fresh GENERATION condition once the eased
  // config.eventConditions record expires. Runs after the rolls and the
  // declined-intent traces (those describe the roll honestly), consuming NO
  // rng — a config without edits generates byte-identically.
  const stressorEdits = config.stressorEdits || {};
  const editsAdded = Array.isArray(stressorEdits.added) ? stressorEdits.added : [];
  const editsResolved = Array.isArray(stressorEdits.resolved) ? stressorEdits.resolved : [];
  if (editsAdded.length || editsResolved.length) {
    const lower = (v) => String(v || '').toLowerCase();
    const resolvedSet = new Set(editsResolved.map(lower).filter(Boolean));
    // The matchesEntry tolerance (mutate.js): type match, display-name
    // fallback for untyped legacy entries.
    const isResolved = (st) =>
      resolvedSet.has(lower(st?.type)) || (!st?.type && resolvedSet.has(lower(st?.name)));
    let entries = Array.isArray(stress) ? [...stress] : stress ? [stress] : [];
    for (const st of entries) {
      if (!isResolved(st)) continue;
      recordTrace(ctx, {
        targetType: 'stressor',
        targetId:   `stressor.${st.type || lower(st.name)}`,
        step:       'resolveStress',
        result:     'resolved_by_event',
        causes: [{ source: 'event', effect: 'suppressed',
                   reason: `A RESOLVE_STRESSOR event ended "${st.label || st.name || st.type}" — the re-rolled stressor stays resolved.` }],
      });
    }
    entries = entries.filter(st => !isResolved(st));
    const ofTheCatalogue = (authored) => {
      if (!Object.hasOwn(STRESS_TYPE_MAP, authored.type)) return authored;
      const made = { ...buildStressEntry('', authored.type, STRESS_TYPE_MAP[authored.type], null), source: 'forced', forcedByConfig: true, ...authored };
      if (authored.summary != null) delete made.summaryRoll;
      return made;
    };
    for (const authored of editsAdded) {
      const type = authored?.type;
      if (!type || resolvedSet.has(lower(type))) continue;
      const idx = entries.findIndex(st => lower(st?.type) === lower(type)
        || (!st?.type && lower(st?.name) === lower(authored.name || authored.label)));
      // Upsert: a type the mode also rolled refreshes to the authored
      // severity/label/source (the live applyStressor upsert), keeping the
      // rolled entry's icon/colour/summary.
      // A catalogue crisis that joins carries what a forged one of its type carries, by the forge's own maker and with
      // no draw; the author's own fields stand over it. A custom one stays as authored (SAMPLE CURES S4).
      entries = idx === -1
        ? [...entries, ofTheCatalogue(authored)]
        : entries.map((st, i) => {
            if (i !== idx) return st;
            const merged = { ...st, ...authored };
            // F8: when the event authors its OWN summary, it wins — drop the
            // rolled entry's summaryRoll token copied in from `st` so
            // assembleSettlement's name re-render can't overwrite the authored
            // prose. When the event authors no summary (the common upsert — it
            // refreshes severity/label only), keep summaryRoll so the rolled
            // entry's provisional summary is still re-rendered with the real name.
            if (authored.summary != null) delete merged.summaryRoll;
            return merged;
          });
      recordTrace(ctx, {
        targetType: 'stressor',
        targetId:   `stressor.${type}`,
        step:       'resolveStress',
        result:     'applied',
        causes: [{ source: 'event', effect: 'authored by editor event',
                   reason: `"${authored.label || authored.name || type}" was authored with an APPLY_STRESSOR event and re-applied from config.stressorEdits.` }],
      });
    }
    // Preserve generateStress's output shape convention (null / bare object /
    // array — assembleSettlement dual-writes the result verbatim).
    stress = entries.length === 0 ? null : entries.length === 1 ? entries[0] : entries;
    // Re-thread the edited set. Only CATALOG types enter the stressType /
    // stressTypes channel — every consumer compares against STRESS_TYPE_MAP
    // keys (and stressConfirmPass's re-weighting indexes the map directly,
    // which would throw on a custom type), so a custom authored stressor
    // ('dragon_tax') rides the container only, exactly as it does on the
    // live settlement.
    stressTypes = entries.map(e => e?.type).filter(t => t && STRESS_TYPE_MAP[t]);
    effectiveConfig.stressType = stressTypes[0] || null;
    effectiveConfig.stressTypes = stressTypes;
  }

  // Theme boundaries govern what the GENERATOR may introduce. They run after
  // the editor overlay so every generated path is covered, but the overlay's
  // event/custom provenance is also visible here: authored crises are player
  // premises, not generator suggestions, and therefore survive even when they
  // sit outside the selected generation profile.
  const contentProfile = ctx.generationContentProfile
    || resolveGenerationContentProfile(effectiveConfig);
  const contentEntries = Array.isArray(stress) ? stress : stress ? [stress] : [];
  const excludedByProfile = contentEntries.filter(
    entry => (
      isGeneratorOwnedEntity(entry)
      && !allowsGeneratedContent(contentProfile, entry)
    ),
  );
  if (excludedByProfile.length) {
    for (const entry of excludedByProfile) {
      recordTrace(ctx, {
        targetType: 'stressor',
        targetId: `stressor.${entry?.type || 'sensitive_theme'}`,
        step: 'resolveStress',
        result: 'declined',
        causes: [{
          source: `contentProfile.${contentProfile.id}`,
          effect: 'excluded',
          reason: `"${entry?.label || entry?.type || 'Sensitive theme'}" is outside the selected generated-theme boundaries.`,
        }],
      });
    }
    const permitted = contentEntries.filter(
      entry => (
        !isGeneratorOwnedEntity(entry)
        || allowsGeneratedContent(contentProfile, entry)
      ),
    );
    stress = permitted.length === 0 ? null : permitted.length === 1 ? permitted[0] : permitted;
    stressTypes = permitted
      .map(entry => entry?.type)
      .filter(type => type && STRESS_TYPE_MAP[type]);
    effectiveConfig.stressType = stressTypes[0] || null;
    effectiveConfig.stressTypes = stressTypes;
  }

  return { stress, stressTypes };
});
