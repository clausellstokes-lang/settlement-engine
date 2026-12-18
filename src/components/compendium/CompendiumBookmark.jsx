// THE COMPENDIUM'S BOOKMARK (TOWN FIT 3, unit B; the owner's word of about 23:30 UTC on 2026-12-18, in the chair's order of
// 23:41 UTC: "Here you can remove the category institutions with the number next to them... because we have the bookmark
// that does the same thing"). A section page's list of classes, drawn as the house's bookmark in the form of the dossier's
// (organic/DossierRail.jsx with organic/SectionList.jsx), as account/AccountNav.jsx draws the Account's in that form: beside
// the sheet where the window holds it, a box whose head line is "Jump to" over the list; narrower, the one row "Jump to"
// docked under the site's header. The dossier's own parts read only the dossier's own heads, so this is the Compendium's
// own drawing of that form; no file of the dossier's rail is changed or imported.
//
// ITS ENTRIES are the items a section hands `SectionIndex` (CompendiumRoll.jsx), in their order, the words alone, no
// count; under the page's search or a section's own filter it lists the classes that hold a row now (an entry whose
// heading the page's in-place filter hides stands no more). The entry whose class is on show is marked as the dossier's
// list marks its own (aria-current, the names' ink, bold). A press is the link's own: the browser lands the heading below
// the site's header and below the docked row where it shows (`compendiumPage.css`, the heads' scroll margin).
// Words: "Jump to" is the dossier's own (SectionList.jsx :: JUMP_LABEL); no other word is new.
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useState } from 'react';
import { JUMP_LABEL } from '../organic/SectionList.jsx';

const BookmarkContext = createContext(null);

/** A section's index hands its items here (CompendiumRoll.jsx :: SectionIndex); outside a bookmark it does nothing. */
export function useBookmarkItems(label, items) {
  const set = useContext(BookmarkContext);
  const key = items.map((i) => `${i.id}\n${i.word}`).join('\n\n');
  useLayoutEffect(() => {
    if (!set) return undefined;
    set({ label, items: items.map(({ id, word }) => ({ id, word })) });
    return () => set(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the items by their words and addresses
  }, [set, label, key]);
}

/**
 * Does a class hold a row now? Its heading is on the page and not hidden by the page's in-place filter, and, where the
 * class draws a roll, a row of it is not hidden (a class of words alone, with no roll, stands with its heading).
 */
const hidden = (el) => { for (let e = el; e; e = e.parentElement) if (e.style?.display === 'none') return true; return false; };
const standing = (id) => {
  if (typeof document === 'undefined') return true;
  const h = document.getElementById(id);
  if (!h || hidden(h)) return false;
  const roll = h.parentElement?.querySelector('ul.cx-roll');
  if (!roll) return true;
  return [...roll.querySelectorAll('li[data-filter-entry]')].some((li) => !hidden(li));
};

/** The class on show: the last heading whose top has passed the dock's foot (and a reading line under it). */
function markedOf(entries, foot) {
  let at = 0;
  entries.forEach((e, i) => {
    const h = document.getElementById(e.id);
    if (h && h.getBoundingClientRect().top - foot <= 96) at = i;
  });
  return at;
}

/**
 * The bookmark round a section page's sheet. `tick` moves when the page's in-place filter has run (CompendiumPanel.jsx),
 * so that the entries are read again from what the page shows.
 * @param {{ tick?: number, children: React.ReactNode }} props
 */
export default function CompendiumBookmark({ tick = 0, children }) {
  const [index, setIndex] = useState(null);
  const set = useCallback((v) => setIndex(v), []);
  const [marked, setMarked] = useState(0);
  const [shown, setShown] = useState(null);
  const selectId = `cx-bm-jump${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const items = useMemo(() => index?.items ?? [], [index]);

  // the classes that hold a row now, read after each render of the page and each run of its filter
  useLayoutEffect(() => {
    const now = items.filter((e) => standing(e.id));
    setShown((was) => (was && was.length === now.length && was.every((e, i) => e.id === now[i].id) ? was : now));
  });
  const entries = shown ?? items;

  useEffect(() => {
    if (!entries.length || typeof window === 'undefined') return undefined;
    let frame = 0;
    const foot = () => {
      const row = document.querySelector('.cx-bm-row');
      const r = row && getComputedStyle(row).display !== 'none' ? row.getBoundingClientRect().bottom : 0;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-header-h')) || 0;
      return Math.max(r, header);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setMarked(markedOf(entries, foot())));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [entries, tick]);

  const at = Math.min(marked, Math.max(0, entries.length - 1));
  const onChoose = (e) => {
    const value = e.target.value;
    if (window.location.hash === value) document.getElementById(value.slice(1))?.scrollIntoView();
    else window.location.assign(value);
  };

  return (
    <BookmarkContext.Provider value={set}>
      {entries.length > 0 && (
        <>
          <div className="cx-bm-pin">
            <div className="cx-bm">
              <p className="cx-bm__head">{JUMP_LABEL}</p>
              <nav className="cx-bm__list" aria-label={index.label}>
                <ol>
                  {entries.map((e, i) => (
                    <li key={e.id}><a href={`#${e.id}`} aria-current={i === at ? 'location' : undefined}>{e.word}</a></li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>
          <div className="cx-bm-row">
            <label className="cx-bm-row__line" htmlFor={selectId}>
              <span className="cx-bm-row__label">{JUMP_LABEL}</span>
              <select id={selectId} className="cx-bm-row__select" value={`#${entries[at].id}`} onChange={onChoose}>
                {entries.map((e) => <option key={e.id} value={`#${e.id}`}>{e.word}</option>)}
              </select>
            </label>
          </div>
        </>
      )}
      {children}
    </BookmarkContext.Provider>
  );
}
