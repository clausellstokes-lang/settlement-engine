/**
 * CharacterPresetCard — the "Character" card in the Create flow, now the single
 * home of BOTH the archetype chips and the five priority sliders.
 *
 * Archetypes and sliders were always the SAME five config values
 * (priorityEconomy/Military/Magic/Religion/Criminal, plus monsterThreat on a
 * preset). archetypePatch(key) writes them; the sliders write them; the active
 * archetype is DERIVED by exact-matching the live values. This card reconciles
 * the two surfaces into one: archetype chips on top, the sliders always visible
 * directly underneath in the same parchment card.
 *
 * Three-state chip model (Advanced only):
 *   • Random  — randomSliderMode === true, chosen by hand. The generator rolls
 *               priorities per seed and ignores the stored values.
 *   • <archetype> — not Random AND the live values exactly match one of the 17
 *               presets. Picking a chip applies its full patch. With nothing
 *               pressed (randomSliderMode null) this is Balanced, the default.
 *   • Custom  — not Random AND either the GM clicked the Custom
 *               chip (customSlidersExplicit) or the live values match no preset.
 *
 * The explicit-Custom flag exists because the live values can exactly match a
 * preset at the moment Custom is clicked — the default 50s equal `balanced`, and
 * picking any archetype leaves its values behind — so a purely derived Custom
 * could light up the matched preset instead and the click would feel ignored.
 * customSlidersExplicit lets the Custom click win over any preset match; any
 * archetype pick or Random clears it, and a slider drag leaves it as-is.
 *
 * Basic mode (advanced === false): archetype chips only, no Random/Custom chips,
 * no sliders; while Random is chosen (in Advanced) no archetype is marked there. The Arcane group + the Magic slider hide when
 * magic does not exist in the world.
 *
 * Reads config + updateConfig + setRandomSliderMode + randomSliderMode from the
 * store. The archetype label feeds nothing in the generator; only the priorities
 * do, so consolidating the surfaces is byte-identical to generation.
 */

import { useStore } from '../../store/index.js'; import { usedTool } from '../../lib/usage.js';
import { ARCHETYPES, ARCHETYPE_GROUPS, archetypePatch } from './characterPresets.js';
import Button from '../primitives/Button.jsx';
import PrioritySliders from './PrioritySliders.jsx';
import { crInkChip } from './crChip.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/** The one read of an archetype's description: the chip's title, on both paths. */
function archetypeTitle(a) { return a.desc; }

/** The groups as drawn (LISTS 2, Part 3): Neutral first, it holds the form's own choice; the others A to Z, their names A to Z. */
const GROUPS_DRAWN = [
  ...ARCHETYPE_GROUPS.filter((g) => g.label === 'Neutral'),
  ...orderByName(ARCHETYPE_GROUPS.filter((g) => g.label !== 'Neutral'), (g) => g.label),
].map((g) => ({ label: g.label, archetypes: orderByName(g.keys.flatMap((key) => ARCHETYPES.filter((a) => a.key === key)), (a) => a.name) }));

const RANDOM_KEY = '__random__';
const CUSTOM_KEY = '__custom__';

/**
 * Infer which archetype (if any) the current sliders match — so reopening the
 * panel shows the active character selected rather than always "Custom". Exact
 * match on the five priority values; otherwise null ("Custom"). Where magic does
 * not exist its own value is forged as none and is not read.
 * @param {any} config
 */
export function activeArchetypeKey(config) {
  return ARCHETYPES.find(a =>
    (config.priorityEconomy ?? 50) === a.e &&
    (config.priorityMilitary ?? 50) === a.m &&
    (config.magicExists === false || (config.priorityMagic ?? 50) === a.mg) &&
    (config.priorityReligion ?? 50) === a.r &&
    (config.priorityCriminal ?? 50) === a.c,
  )?.key || null;
}

/**
 * The single active chip across the three states:
 *   Random when randomSliderMode is on; else Custom when the GM explicitly chose
 *   it (customSlidersExplicit); else the matched archetype; else Custom.
 *
 * An explicit Custom click means "I am hand-tuning" and ALWAYS wins (short of
 * Random), so the Custom chip is reliable even when the live values exactly match
 * a preset — the default 50s (which equal `balanced`) or the values left behind
 * right after picking an archetype. Any archetype pick or Random clears the flag;
 * dragging off a preset yields Custom by derivation regardless. Without this,
 * "pick an archetype, then click Custom" would leave that archetype lit and the
 * click would feel ignored.
 * @param {any} config
 * @param {boolean} randomSliderMode
 * @param {boolean} [customSlidersExplicit]
 */
export function activeChipKey(config, randomSliderMode, customSlidersExplicit = false) {
  if (randomSliderMode === true) return RANDOM_KEY;
  if (customSlidersExplicit) return CUSTOM_KEY;
  return activeArchetypeKey(config) || CUSTOM_KEY;
}

/**
 * @param {{ advanced?: boolean }} [props]
 *   advanced — when true, prepend a Random chip and append a Custom chip to the
 *     grouped archetype chips, and render the always-on priority sliders beneath.
 *     Basic (false, the default) renders archetypes only, as before.
 */
export default function CharacterPresetCard({ advanced = false } = {}) {
  const config = useStore(s => s.config);
  const updateConfig = useStore(s => s.updateConfig);
  const setRandomSliderMode = useStore(s => s.setRandomSliderMode);
  const randomSliderMode = useStore(s => s.randomSliderMode);
  const customSlidersExplicit = useStore(s => s.customSlidersExplicit);
  const setCustomSlidersExplicit = useStore(s => s.setCustomSlidersExplicit);

  const magicExists = config.magicExists !== false;
  // In Basic there is no Random chip, so the active chip is the matched archetype, or
  // none while Random is chosen. In Advanced, Random/Custom join the derivation.
  const active = advanced
    ? activeChipKey(config, randomSliderMode, customSlidersExplicit)
    : (randomSliderMode === true ? null : activeArchetypeKey(config));

  const apply = (key) => {
    const patch = archetypePatch(key);
    if (!patch) return; usedTool('forge_form', 'change', { part: 'archetype' });
    // Picking a character means explicit sliders — leave random mode if it was on,
    // so the chosen shape actually takes effect. An archetype pick also clears any
    // explicit-Custom intent, so the chosen chip (not Custom) lights up.
    setRandomSliderMode?.(false);
    setCustomSlidersExplicit?.(false);
    updateConfig(patch);
  };

  // Random clears explicit-Custom intent so returning from Custom→Random→Custom
  // re-derives cleanly.
  const chooseRandom = () => {
    setRandomSliderMode?.(true);
    setCustomSlidersExplicit?.(false);
  };
  // Custom enters manual mode WITHOUT touching slider values, so the GM tunes
  // from wherever the priorities currently sit. The explicit flag makes the Custom
  // chip win even when the priorities sit at the default 50s (which exact-match the
  // `balanced` archetype).
  const chooseCustom = () => {
    setRandomSliderMode?.(false);
    setCustomSlidersExplicit?.(true);
  };

  // A slider drag implicitly leaves Random and lands on Custom (or re-matches an
  // archetype). The card re-derives the active chip automatically. The explicit
  // flag is left untouched: a drag to a real preset still wins (flag only breaks
  // the `balanced` tie), and a deliberate drag back to 50s stays Custom.
  const handleSliderChange = (patch) => {
    if (randomSliderMode !== false) setRandomSliderMode?.(false);
    updateConfig(patch);
  };

  // ON THE SHEET (SITE-PAGE CREATE C, 2026-12-08; Advanced at a desk SITE-PAGE CREATE G, 2026-12-09): both paths are a
  // section of Create's working sheet: the grammar's h2 over its two lines, each group under the grammar's label, the
  // archetypes as the page's square chips (src/components/generate/crChip.js; the chosen one inked AND heavier,
  // `aria-pressed` as before). The card's box, its fill and its edge go; every word, handler and title stays. No tick
  // before the chosen name (the sample's ruling (2), SITE-PAGE CREATE D): its weight and `aria-pressed` tell it, beside
  // its ink. Advanced at a desk (`advanced`) adds, in today's order, Random before the groups, Custom after them and
  // the five sliders under them (PrioritySliders on the sheet).
  // @enforced-by tests/components/createFormFrame.test.jsx, tests/components/createAdvancedCensus.test.jsx
  const chip = (key, on, onClick, title, name) => (
    <Button key={key} aria-pressed={on} onClick={onClick} title={title} {...crInkChip(on)}>
      {name}
    </Button>
  );
  return (
    <section className="cr-section" aria-labelledby="cr-character" data-blot-set="">
      <h2 id="cr-character">Archetype</h2>
      {advanced && (
        <div className="cr-groupbox">
          <div data-blot-set className="cr-chips">
            {chip(RANDOM_KEY, active === RANDOM_KEY, chooseRandom, undefined, 'Random')}
          </div>
        </div>
      )}
      {GROUPS_DRAWN.filter(g => magicExists || g.label !== 'Arcane').map(({ label, archetypes }) => (
        <div key={label} className="cr-groupbox">
          <p className="sg-label cr-group" data-kind="">{label}</p>
          <div data-blot-set className="cr-chips">
            {archetypes.map(a => chip(a.key, active === a.key, () => apply(a.key), archetypeTitle(a), a.name))}
          </div>
        </div>
      ))}
      {advanced && (
        <div className="cr-groupbox">
          <div data-blot-set className="cr-chips">
            {chip(CUSTOM_KEY, active === CUSTOM_KEY, chooseCustom, undefined, 'Custom')}
          </div>
        </div>
      )}
      {advanced && (
        <PrioritySliders
          config={config}
          updateConfig={handleSliderChange}
          muted={active === RANDOM_KEY}
          magicExists={magicExists}
        />
      )}
    </section>
  );
}
