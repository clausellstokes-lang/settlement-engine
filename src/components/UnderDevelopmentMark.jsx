/**
 * UnderDevelopmentMark.jsx — THE MARK: the two words "Under development" set beside a
 * line that names a closed thing (lib/underDevelopment.js names the doors; the owner's
 * order of 2026-12-06 is quoted there verbatim).
 *
 * It renders NOTHING while every door it names is open; while ANY of them is closed it
 * renders the two words of the copy key `doors.underDevelopment` as real text, read in
 * reading order. Removing a door's name from the registry removes every mark that names
 * only that door, with no other change.
 *
 * THE LOOK: the surrounding line's own face and size (inherited), italic, in ONE gold per
 * ground, so the two words look the same wherever they stand — `ground` 'light' (the
 * default) takes GOLD_TXT_PAINTED (gold-900, gold text on painted light grounds); 'dark'
 * takes GOLD_B (gold-400). Each was measured in Chromium at 4.5:1 or better at the 5th
 * percentile of the pixels behind the mark at every site (2026-12-06). After the line's text
 * with the theme's small gap; the two words never split across lines. `block` sets it as
 * its own short line (under a heading). No icon, no box, no pill, no tooltip, no link,
 * no capitals.
 *
 * A LEAF: it imports the registry, the copy and the theme, and nothing of a closed feature.
 */
import { doorClosed } from '../lib/underDevelopment.js';
import { t } from '../copy/index.js';
import { GOLD_B, GOLD_TXT_PAINTED, SP } from './theme.js';

/**
 * @param {{ doors?: string | readonly string[], closed?: boolean, ground?: 'light' | 'dark', block?: boolean }} props
 *   `doors`: one registry name (lib/underDevelopment.js DOOR) or a list; the mark shows
 *   while ANY is closed. `closed`: a thing with no door of its own (the Surveyor, lib/launchGate.js
 *   surveyorButtonShown) is closed; the caller reads its switch. `ground`: the ground it is set on. `block`: its own line.
 */
export default function UnderDevelopmentMark({ doors = [], closed = false, ground = 'light', block = false }) {
  const names = Array.isArray(doors) ? doors : [doors];
  if (!closed && !names.some((name) => doorClosed(name))) return null;
  const style = {
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontWeight: 'inherit',
    fontStyle: 'italic',
    color: ground === 'dark' ? GOLD_B : GOLD_TXT_PAINTED,
    whiteSpace: 'nowrap',
    textTransform: 'none',
  };
  if (block) {
    return (
      <span data-under-development-mark="" style={{ ...style, display: 'block', marginTop: SP.xs }}>
        {t('doors.underDevelopment')}
      </span>
    );
  }
  return (
    <span data-under-development-mark="" style={{ ...style, marginInlineStart: SP.sm }}>
      {t('doors.underDevelopment')}
    </span>
  );
}
