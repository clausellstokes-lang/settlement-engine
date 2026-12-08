/**
 * UnderDevelopment.jsx — THE DOOR every closed page mounts (lib/underDevelopment.js
 * names the doors; the owner's order of 2026-12-06 is quoted there verbatim).
 *
 * It shows the two words "Under development" (the copy registry's
 * `doors.underDevelopment`) and NOTHING else: no icon, no sentence, no date, no link,
 * no form, no upgrade pitch. The pages promise nothing.
 *
 * A LEAF: it imports React's id hook, the copy registry, theme tokens, the shared phone
 * flag, the lettering's outlines and its own stylesheet only, never a closed feature, so mounting it
 * fetches nothing of the page it stands in front of. Every mount takes it lazily (the
 * eager shell, and the Gallery and Compendium chunks, which are lazy themselves), so it
 * and the outlines stay off the first-paint closure.
 *
 * THE LETTERING (`DoorLettering`) is the chair's drawn outlines (W-127, W-135;
 * ./doorLetteringOutline.js, its one importer is this file), in `currentColor` on the
 * door's gold, flat; 520 px wide at a desk and 300 px on a phone, one line, never wider
 * than its panel; a hairline of the same gold above and below, 1 px high, 64 per cent of
 * the lettering's width, fading out at both ends, 26 px from the lettering at a desk and
 * 15 px on a phone. The drawing is one `role="img"` named by its own `<title>` (the copy
 * key's words) through aria-labelledby, so the words are said once.
 *
 * THE GROUND: the theme's gold measures under 3 to 1 on the light grounds of the four
 * pages, so the door stands on one plain panel of the theme's darkest ground (INK),
 * the same on all four. Its corner is the theme's small radius token, set by the door's
 * own stylesheet (../styles/underDevelopment.css, which rides the door's lazy chunk).
 */
import { useId } from 'react';
import { t } from '../copy/index.js';
import { GOLD, INK } from './theme.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { DOOR_LETTERING_PATH, DOOR_LETTERING_VIEWBOX } from './doorLetteringOutline.js';
import Page from './primitives/Page.jsx';
import '../styles/underDevelopment.css';

/** The hairline above and below the lettering: the same gold, fading out at both ends. */
function hairline(gap, side) {
  return {
    display: 'block',
    height: 1,
    width: '64%',
    margin: side === 'above' ? `0 auto ${gap}px` : `${gap}px auto 0`,
    background: 'linear-gradient(90deg, transparent, currentColor, transparent)',
  };
}

/**
 * The lettering: the drawn outlines, named by the words.
 * @param {{ words: string }} props
 */
export function DoorLettering({ words }) {
  const phone = useIsMobile();
  const titleId = useId();
  const gap = phone ? 15 : 26;
  return (
    <span
      data-door-lettering=""
      style={{ display: 'block', width: phone ? 300 : 520, maxWidth: '100%', margin: '0 auto', color: 'currentColor' }}
    >
      <span aria-hidden="true" style={hairline(gap, 'above')} />
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox={DOOR_LETTERING_VIEWBOX}
        fill="currentColor"
        style={{ display: 'block', width: '100%', height: 'auto' }}
      >
        <title id={titleId}>{words}</title>
        <path d={DOOR_LETTERING_PATH} />
      </svg>
      <span aria-hidden="true" style={hairline(gap, 'below')} />
    </span>
  );
}

/**
 * @param {{ door: string, page?: boolean }} props  the door's name (lib/underDevelopment.js
 *   DOOR); `page` sets the door in the shared page frame when it IS the whole page (the Realm).
 */
export default function UnderDevelopment({ door, page = false }) {
  const words = t('doors.underDevelopment');
  const panel = (
    <div
      data-under-development={door}
      style={{
        background: INK,
        color: GOLD,
        padding: 'clamp(40px, 9vw, 88px) 16px',
        textAlign: 'center',
      }}
    >
      <p style={{ margin: 0 }}>
        <DoorLettering words={words} />
      </p>
    </div>
  );
  return page ? <Page>{panel}</Page> : panel;
}
