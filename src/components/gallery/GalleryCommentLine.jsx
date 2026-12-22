import { useEffect, useId, useRef, useState } from 'react';

import { fetchGalleryCommentMentionNames } from '../../lib/galleryCommentReplies.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/** An @ being typed just before the caret: '@' at the start or after a character a name cannot hold, then a name's characters. */
const TYPING_NAME = /(^|[^A-Za-z0-9_])@([A-Za-z0-9_]{0,24})$/;
const MAX_OFFERED = 8;

/**
 * GalleryCommentLine (COMMUNITY REPLIES 1, R2; the chair's ruling (b) of 08:35 UTC on 2026-12-16): the ruled line a comment or a
 * reply is written on. Typing @ offers, by public name, the people the server allows to be named on this settlement (its
 * commenters shown on the page and its maker, by their consent; the caller left out): only those, read once a line from
 * `list_gallery_comment_mention_names`. There is no list of the site's people. The offered name under the keyboard is drawn in
 * the kit's black blot; Enter or Tab writes it in, Escape closes the list. A commenter shown as "A DM" is never offered.
 */
export default function GalleryCommentLine({ value, onChange, dossierId, placeholder, rows = 1, focusOnOpen = false }) {
  const [names, setNames] = useState(null);
  const [typing, setTyping] = useState(null);
  const [active, setActive] = useState(0);
  const askedRef = useRef(false);
  const lineRef = useRef(null);
  // A reply line takes the keyboard when the reader's own press of Reply opens it, its caret after the @name it starts with.
  useEffect(() => {
    const line = lineRef.current;
    if (!focusOnOpen || !line) return;
    line.focus();
    line.setSelectionRange(line.value.length, line.value.length);
  }, [focusOnOpen]);
  const listId = useId();

  const offered = typing && Array.isArray(names)
    ? orderByName(names, (n) => n).filter((n) => n.toLowerCase().startsWith(typing.text.toLowerCase())).slice(0, MAX_OFFERED)
    : [];

  const onInput = (event) => {
    const next = event.target.value;
    const caret = Number.isInteger(event.target.selectionStart) ? event.target.selectionStart : next.length;
    onChange(next);
    const m = TYPING_NAME.exec(next.slice(0, caret));
    if (!m) { setTyping(null); return; }
    setTyping({ start: caret - m[2].length - 1, end: caret, text: m[2] });
    setActive(0);
    if (!askedRef.current && dossierId) {
      askedRef.current = true;
      fetchGalleryCommentMentionNames(dossierId).then(setNames).catch(() => setNames([]));
    }
  };

  const choose = (name) => {
    if (!typing) return;
    onChange(`${value.slice(0, typing.start)}@${name} ${value.slice(typing.end)}`);
    setTyping(null);
  };

  const onKeyDown = (event) => {
    if (!offered.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((a) => (a + 1) % offered.length); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((a) => (a - 1 + offered.length) % offered.length); }
    else if (event.key === 'Enter' || event.key === 'Tab') { event.preventDefault(); choose(offered[active] || offered[0]); }
    else if (event.key === 'Escape') { event.preventDefault(); setTyping(null); }
  };

  return (
    <div className="gv-mention-host">
      <textarea
        ref={lineRef}
        className="gv-comments__line"
        value={value}
        onChange={onInput}
        onKeyDown={onKeyDown}
        onBlur={() => setTyping(null)}
        rows={rows}
        maxLength={2000}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-controls={offered.length ? listId : undefined}
      />
      {offered.length > 0 && (
        <div id={listId} role="listbox" aria-label="People you can mention" className="gv-mention">
          {offered.map((name, i) => (
            // the keyboard chooses from the line (arrows, Enter, Tab); a pointer chooses here
            <div key={name} role="option" aria-selected={i === active} tabIndex={-1}
              className={i === active ? 'gv-mention__name gv-mention__name--on' : 'gv-mention__name'}
              onMouseDown={(event) => { event.preventDefault(); choose(name); }}>
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
