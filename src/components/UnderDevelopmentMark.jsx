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
 * with the theme's small gap, which is a space, so it goes where the words take a line of their own
 * and they begin at that line's left edge (sheet 7, row 755); the two words never split across lines. `block` sets it as
 * its own short line (under a heading). No icon, no box, no pill, no tooltip, no link,
 * no capitals.
 *
 * `NotYetWords` is that drawing alone: the other mark that says "not yet" takes it too (pricing/AvailableAtLaunchMark.jsx).
 *
 * A LEAF: it imports the registry, the copy and the theme, and nothing of a closed feature.
 */
import { doorClosed } from '../lib/underDevelopment.js';
import { t } from '../copy/index.js';
import { GOLD_B, GOLD_TXT_PAINTED, SP } from './theme.js';
import '../styles/notYetMark.css';

/**
 * The words of a mark, as every mark of the kind is drawn. The space before them is drawn by styles/notYetMark.css.
 * @param {{ children: import('react').ReactNode, ground?: 'light' | 'dark', block?: boolean }} props any other prop rides the words' span
 */
export function NotYetWords({ children, ground = 'light', block = false, ...rest }) {
  const style = {
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontWeight: 'inherit',
    fontStyle: 'italic',
    color: ground === 'dark' ? GOLD_B : GOLD_TXT_PAINTED,
    whiteSpace: 'nowrap',
    textTransform: 'none',
  };
  if (block) return <span {...rest} style={{ ...style, display: 'block', marginTop: SP.xs }}>{children}</span>;
  return <span {...rest} className="not-yet" style={style}>{children}</span>;
}

/**
 * @param {{ doors?: string | readonly string[], closed?: boolean, ground?: 'light' | 'dark', block?: boolean }} props
 *   `doors`: one registry name (lib/underDevelopment.js DOOR) or a list; the mark shows
 *   while ANY is closed. `closed`: a thing with no door of its own (the Surveyor, lib/launchGate.js
 *   surveyorButtonShown) is closed; the caller reads its switch. `ground`: the ground it is set on. `block`: its own line.
 */
export default function UnderDevelopmentMark({ doors = [], closed = false, ground = 'light', block = false }) {
  const names = Array.isArray(doors) ? doors : [doors];
  if (!closed && !names.some((name) => doorClosed(name))) return null;
  return <NotYetWords data-under-development-mark="" ground={ground} block={block}>{t('doors.underDevelopment')}</NotYetWords>;
}
