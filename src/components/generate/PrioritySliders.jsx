/**
 * PrioritySliders — the five priority slider ROWS, extracted from
 * ConfigurationPanel's old SliderPanel.
 *
 * This is pure presentation of the same five config values
 * (priorityEconomy/Military/Magic/Religion/Criminal) the Character archetypes
 * write. It owns NO mode toggle: the Random/Custom decision now lives on the
 * Character card's chip row. The card renders these sliders always-on directly
 * beneath the archetype chips.
 *
 * The Magic slider hides when magic does not exist in the world, the same rule
 * the legacy panel used. When `muted` is true (Random chip active) the rows dim
 * and a calm hint says priorities are rolled per seed; dragging still works and
 * the card exits Random on change.
 *
 * Token-driven, icons-off (the config panel is not the map).
 *
 * ON THE SHEET (SITE-PAGE CREATE G, 2026-12-09; the accepted sample's extra.css E, src/styles/createForms.css): the rows
 * are the page's slider rows, drawn by class (no inline style): the label under the grammar's label voice, each row a
 * grid of its name, its track and its reading at 14 px, the five tracks in the one ink of the instruments (decision 7)
 * in place of five accents; while Random rolls (`muted`) the tracks alone are dimmed, the words at full ink. Every
 * word, name, range, value text and handler stays.
 *
 * @param {{
 *   config: any,
 *   updateConfig: (patch: object) => void,
 *   muted?: boolean,
 *   magicExists?: boolean,
 * }} props
 */

import { priorityBandLabel } from '../../domain/priorityBands.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import '../../styles/inkSlider.css';

// The magnitude is carried by the number text, so colour is never the sole channel (P7); on the sheet the five
// tracks share the one ink of the instruments (the sample's decision 7), so no accent is kept here.
// The rows stand A to Z by their names (LISTS 2, Part 3).
const PRIORITIES = orderByName([
  { key: 'priorityEconomy', label: 'Economy' },
  { key: 'priorityMilitary', label: 'Military' },
  { key: 'priorityMagic', label: 'Magic' },
  { key: 'priorityReligion', label: 'Religion' },
  { key: 'priorityCriminal', label: 'Crime' },
], (p) => p.label);

export default function PrioritySliders({ config, updateConfig, muted = false, magicExists = true }) {
  return (
    <div className="cr-sliders" data-muted={muted ? '' : undefined}>
      <p className="sg-label">Priorities</p>
      {PRIORITIES.map(({ key, label }) => {
        // Hide the magic slider entirely when magic does not exist in this world.
        if (key === 'priorityMagic' && magicExists === false) return null;
        const val = config[key] ?? 50;
        const shown = Math.max(5, val);
        const band = priorityBandLabel(val);
        return (
          <div key={key} className="cr-slider">
            <span>{label}</span>
            <input
              type="range"
              className="ink-slider"
              style={{ '--at': (shown - 5) / 90 }}
              aria-label={label}
              aria-valuetext={`${label} priority: ${band}, setting ${val}`}
              min={5}
              max={95}
              value={shown}
              onChange={e => updateConfig({ [key]: Number(e.target.value) })}
            />
            <span className="cr-val">
              {band.charAt(0) + band.slice(1).toLowerCase()} ({val})
            </span>
          </div>
        );
      })}
    </div>
  );
}
