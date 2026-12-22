import { forwardRef } from 'react';
import { LOOK_LINK_STYLE } from '../../design/organic/lookLink.js';

/**
 * primitives/InlineLink: A NAME THAT IS A LINK, the one part under the three links a page draws (EntityLink, RealmEntityLink,
 * InstitutionLink; LINKS 1, point E). It is words of its line: it breaks where they break and begins where they begin (a button
 * dropped whole onto the next line of a phone, and centred its lines). It is read aloud as a link, reached by the keys, and
 * takes the site's one focus ring and one sign under the pointer (styles/a11y.css, `[role="link"]`). A press, by the pointer, by
 * Enter or by Space, does its own work alone: never the card's or the row's around it, nor a fold's whose line holds it. Its
 * travel is a tab's switch or a page in the tab's place, not an address, so it is no `<a href>`.
 *
 * @param {object} props
 * @param {(event: any) => void} props.onPress  what the press does
 * @param {import('react').CSSProperties} [props.style]  the caller's style, last
 * @param {import('react').ReactNode} [props.children]
 */
const InlineLink = forwardRef(function InlineLink({ onPress, style, children, ...rest }, ref) {
  const press = (event) => {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    onPress(event);
  };
  return (
    <span
      {...rest}
      ref={ref}
      role="link"
      tabIndex={0}
      onClick={press}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') press(event); }}
      style={{ ...LOOK_LINK_STYLE, cursor: 'pointer', WebkitTapHighlightColor: 'transparent', ...style }}
    >
      {children}
    </span>
  );
});

export default InlineLink;
