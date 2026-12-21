/**
 * MakerLink.jsx: A PERSON'S NAME AS ONE LINK TO THEIR SETTLEMENTS (MAKERS 1, (d); the owner's order of about 18:10 UTC on
 * 2026-12-21). Wraps what is drawn for the name (the name, or the picture and the name where they sit together: one stop for
 * the keyboard) in ONE link to `/gallery/by/<public name>`, in the site's existing link form: a real address, a plain click
 * opening the page in place (a modified click is the browser's). A label that is not a public name ("A DM", "Creator", a
 * name that breaks the public name's rule) is drawn as it was, never a link.
 */
import { viewToPath, isPublicName } from '../../lib/routes.js';
import { navigate } from '../../hooks/useRoute.js';

/** A click the house's page links take for themselves: the main button, no modifier key (LegalRibbonRow's rule). */
const plainClick = (e) => !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

/** True when `name` is drawn as a link: a public name, and not the word "Creator". */
export const linksToMaker = (name) => isPublicName(name) && name !== 'Creator';

/** @param {{ name: string, children?: import('react').ReactNode, className?: string, style?: object }} props */
export default function MakerLink({ name, children, className, style }) {
  const inner = children ?? name;
  if (!linksToMaker(name)) return <>{inner}</>;
  return (
    <a
      href={viewToPath('gallery', { maker: name })}
      className={className}
      style={style}
      onClick={(e) => {
        if (!plainClick(e)) return;
        e.preventDefault();
        navigate('gallery', { params: { maker: name } });
      }}
    >
      {inner}
    </a>
  );
}
