/**
 * UnderDevelopment.jsx — THE DOOR every closed page mounts (lib/underDevelopment.js
 * names the doors; the owner's order of 2026-12-06 is quoted there verbatim).
 *
 * It shows the two words "Under development" (the copy registry's
 * `doors.underDevelopment`) and NOTHING else: no icon, no sentence, no date, no link,
 * no form, no upgrade pitch. The pages promise nothing.
 *
 * A LEAF: it imports the copy registry and theme tokens only, never a closed feature,
 * so mounting it fetches nothing of the page it stands in front of. Every mount in the
 * eager shell takes it lazily, so it stays off the first-paint closure.
 *
 * THE LETTERING is ONE swappable child (`DoorLettering`), drawn in `currentColor` on
 * the door's gold, carrying the accessible name "Under development" either way. Until
 * the archaic lettering's outlines arrive it sets the words in the site's own serif.
 *
 * THE GROUND: the theme's gold measures under 3 to 1 on the light grounds of the four
 * pages, so the door stands on one plain panel of the theme's darkest ground (INK),
 * the same on all four.
 */
import { t } from '../copy/index.js';
import { GOLD, INK, serif_ } from './theme.js';
import Page from './primitives/Page.jsx';

/**
 * The lettering: the words in the site's serif. A replacement (inline SVG outlines,
 * fill `currentColor`) keeps the accessible name: role="img" with aria-label={words}.
 * @param {{ words: string }} props
 */
export function DoorLettering({ words }) {
  return (
    <span
      data-door-lettering=""
      style={{
        fontFamily: serif_,
        fontSize: 'clamp(30px, 7vw, 56px)',
        fontWeight: 400,
        letterSpacing: '0.04em',
        lineHeight: 1.15,
        color: 'currentColor',
      }}
    >
      {words}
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
        borderRadius: 4,
      }}
    >
      <p style={{ margin: 0 }}>
        <DoorLettering words={words} />
      </p>
    </div>
  );
  return page ? <Page>{panel}</Page> : panel;
}
