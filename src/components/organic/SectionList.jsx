import '../../styles/a11yLazy.css'; import { usedTool } from '../../lib/usage.js';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Surface } from './Manuscript.jsx';
import './sectionList.css';

/**
 * organic/SectionList.jsx: THE SECTION LIST AS A LIVE COMPONENT OF THE LOOK (LOOK FRAME 1, unit 1, the eighteenth chair,
 * 2026-12-11). The F3 sample's script (in the look's samples directory; its laws R1 to R14 held on the F3 sample pages by
 * tests/design/organicSectionList.test.jsx) promoted to a component the app may import. MOUNTED BY NOTHING: no tab, no
 * twin and no frame renders it yet; the families' lanes mount it after the merge. Its guard is
 * tests/ui/sectionListLive.test.jsx, which holds the same laws here, law by law, with the same words where a law has words.
 *
 * It wraps a tab's page: `<SectionList name="Economics" names={…}>{page}</SectionList>`. It is handed the tab's label (the
 * nav's name), the heads' own names where the code holds them (`names`, by address), and the page. Nothing else: it reads
 * no record.
 *  R1 an entry is the head's NAME WITHOUT ITS FIGURE: `names[id]` where given, else the printed head; page order; one level.
 *     UNIT (d) (EDIT TABS 7; the owner's order of 2026-12-19, "Economic flows is section header. Please do this for all
 *     counterparts accross the dossier", with the chair's line of 09:29 UTC): an entry's words are the name alone (`nameOf`):
 *     no count or note after it, no tally the head marks as chrome (`data-sf-chrome`), no closing mark. The head keeps its words.
 *  R2 WHAT THE LIST READS IS WHAT THE PAGE PRINTS: the entries are read from the page's own rendered elements after each
 *     render and each change of them, so a section a players' page withholds has no head there, no entry and no address.
 *  R3 the desk form (the LIST'S OWN CONTAINER 60rem wide or more, not the window: W-90's third condition): NO MARGIN AND NO
 *     COLUMN IS KEPT FOR THE LIST, with a list or without one (the owner's word, 2026-12-14): the page's column takes the
 *     sheet's whole width. In the rail the list stands in the rail's panel (organic/DossierRail.jsx), which holds the pin, in
 *     the margin the rail's own sheet keeps where the rail stands (FIRST SCREEN 2, T-26 point 2); alone, it stands at the head
 *     of the column. The list pins nothing of its own.
 *  R4 the current entry is marked as the reader scrolls, in the names' ink, bold; WHICH entry is `markOf`, the sample's one
 *     pure function, rule for rule (its guard runs the sample's own characters beside this over the same layouts).
 *  R5 narrower: one "Jump to" row at the head of the tab, which alone docks under the site's header; a head lands below it.
 *     In the rail the row holds the rail's one control "Actions" at its right (`more`), whose lines unfold under the row (`below`), and
 *     stands with no list where it does.
 *  R6 each entry is a real link to the head's address; a pick opens a shut fold and moves focus to the head.
 *  R7 a named nav, aria-current on the current entry, the select labelled.  R8 not printed.
 *  R9 THE RULE OF FOUR: four section heads or more; else four group labels or more; else the houses' category runs where
 *     the page holds four categories or more and twelve houses or more (R12); else no list and no row; but where the rail
 *     hands actions (`more`) the rail and the row stand for them.
 *     ON A DOSSIER PAGE (`dossier`, handed by organic/DossierRail.jsx alone; the owner's words of 2026-12-19, "So every dossier
 *     page should have the section links in the bookmark as well"; EDIT TABS 3, unit J5) THE LIST STANDS WHEREVER THE PAGE
 *     PRINTS ANY PART: where the rule of four lists, the same entries in the same order; else the page's parts in page order
 *     (its section heads and its marked parts, as `partsIn` reads them), however few; where it prints none, its group labels,
 *     however few; where none, the houses' category runs, however few (`dossierEntriesIn`). J6 (the chair's order of 04:19 UTC):
 *     the houses' runs as the Institutions page prints them in place of the runs alone, then the group labels that carry their
 *     address inside the label; and the list stands on every dossier page, its first entry alone where the page draws no other part.
 *  R10 THE SITE'S HEADER IS ONE PROPERTY, --lk-site-header, which whatever header a page has may set on any ancestor; unset,
 *     the product's own header height (--sf-header-h, written by components/nav/ArrowHeader.jsx); with neither, 0 (W-90's
 *     fourth condition).
 *  THE LAST ENTRY OUTSIDE THE PAGE (GALLERY VISITOR 1; X-5 point 2 (b), point 5): a host may hand `tail`, one entry after the
 *     page's own (`{ href, words }`, an address outside the tab's page, such as a Gallery settlement's comments); a pick brings
 *     it into view. It is never the current entry and counts toward no rule of four.
 *  WHAT FOLLOWS THE PAGE IN ITS COLUMN (GALLERY VISITOR 1, unit (50)): a host may hand `after`, drawn in the column after the
 *     tab's page and outside it, so that the rail stands beside it as it does beside the page (a Gallery settlement's lower sheet).
 */

/** The label of the select (the sample's words, on the owner's veto list since DOSSIER-LOOK 6). */
export const JUMP_LABEL = 'Jump to';
/** The list's first entry (X-2 point 3 (b) (ii)): never the current entry. Its address is the one the browser itself reads as the
 * document's top (`#top`, no element carries it). Its words "Pages" (EDIT TABS 3, unit J5, by the owner's words of 2026-12-19, "And a common section link called Tabs which shoots it to the very top" and "Tabs should be renamed to pages";
 * was "Top"); since 2026-12-24 it goes to what it names, the index of the pages, at the top of the window. */
export const TOP_LABEL = 'Pages';
export const TOP_HREF = '#top';
/** R9 · a tab prints the list when it prints this many section heads (or group labels) or more. */
export const LIST_MIN = 4;
/** R12 · a tab lists its category runs only with this many categories and this many houses or more. */
export const RUN_MIN_CATEGORIES = 4;
export const RUN_MIN_HOUSES = 12;

const text = (el) => (el ? el.textContent : '');
/** UNIT (d): a head's printed words without what it marks as chrome (`data-sf-chrome`, a tally beside its name). */
const headText = (el) => {
  if (!el) return '';
  let words = '';
  const walk = el.ownerDocument.createTreeWalker(el, 4);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const chrome = n.parentElement?.closest('[data-sf-chrome]');
    if (!chrome || !el.contains(chrome)) words += n.data;
  }
  return words;
};
/**
 * UNIT (d): A SECTION LINK SHOWS THE SECTION'S NAME AND NOTHING ELSE. The words up to a note after a colon (": 22% of trade
 * unrecorded"), up to a count in brackets and what follows it (" (6 active · 13 disrupted)", " (5) 2 disrupted"), with no closing
 * mark (". ! ? : ; ,") at the end.
 */
export function nameOf(words) {
  let name = String(words ?? '');
  const note = name.indexOf(': ');
  if (note > 0) name = name.slice(0, note);
  const count = name.search(/\s\(\d/);
  if (count > 0) name = name.slice(0, count);
  return name.trim().replace(/[\s.!?:;,]+$/, '');
}

/** R2 · the section heads the page prints: every head that carries an address, in page order. */
export function headsIn(page) {
  return [...page.querySelectorAll('h2.lk-sechead__text[id]')].map((h) => ({ id: h.id, words: headText(h) }));
}

/**
 * A COMMUNITY TAB'S PARTS (GALLERY VISITOR 1, unit (53)): the section heads the page prints and each part that names itself
 * (`data-lk-mark`, its words), in page order.
 */
export function partsIn(page) {
  return [...page.querySelectorAll('h2.lk-sechead__text[id], [id][data-lk-mark]')]
    .map((el) => ({ id: el.id, words: el.getAttribute('data-lk-mark') || headText(el) }));
}

/** R9 · the group labels the page prints: every group whose label opens an element that carries an address. */
export function groupsIn(page) {
  return [...page.querySelectorAll('[id] > h3.lk-group:first-child')].map((g) => ({ id: g.parentElement.id, words: text(g.querySelector('.lk-group__text')) }));
}

/**
 * R12 · the category runs the page prints: every house card in page order; a run's first card carries the run's address,
 * its words the category its cards print (the margin word, or the kind beside the name), or, for the first card of a roll
 * under a group label, that label; with the page's count of houses and of the categories its cards print.
 */
export function runsIn(page) {
  const runs = [];
  const words = new Set();
  let houses = 0;
  for (const card of page.querySelectorAll('section.lk-entry[id]')) {
    if (!/^(dossier-institution|institutions-run)-/.test(card.id)) continue;
    houses += 1;
    const key = card.querySelector(':scope > .lk-entry__key');
    const parts = card.querySelector(':scope > .lk-entry__body > p.lk-entry__lead .lk-entry__parts');
    const kind = text(key ?? parts);
    if (kind) words.add(kind);
    if (!card.id.startsWith('institutions-run-')) continue;
    const roll = card.parentElement;
    const label = roll?.matches('div.lk-inst-roll') && roll.firstElementChild === card ? roll.previousElementSibling : null;
    runs.push({ id: card.id, words: label?.matches('h3.lk-group') ? text(label.querySelector('.lk-group__text')) : kind });
  }
  return { runs, houses, categories: words.size };
}

/** R1, R9, R12 · the entries, from what the page prints. */
export function entriesIn(page, names = null) {
  const heads = headsIn(page).map((h) => ({ id: h.id, words: names?.[h.id] ?? h.words }));
  if (heads.length >= LIST_MIN) return heads;
  const groups = groupsIn(page);
  if (groups.length >= LIST_MIN) return groups;
  const r = runsIn(page);
  return r.categories >= RUN_MIN_CATEGORIES && r.houses >= RUN_MIN_HOUSES ? r.runs : heads;
}

/**
 * R9 ON A DOSSIER PAGE (EDIT TABS 3, unit J5): the rule of four's entries where it lists; else the page's parts, however few;
 * else its group labels, however few; else its category runs, however few; else none. Read from what the page prints (R2).
 */
export function dossierEntriesIn(page, names = null) {
  const listed = entriesIn(page, names);
  if (listed.length >= LIST_MIN) return listed;
  const parts = partsIn(page).map((p) => ({ id: p.id, words: names?.[p.id] ?? p.words }));
  if (parts.length) return parts;
  const groups = groupsIn(page);
  if (groups.length) return groups;
  // J6: the houses' category runs as the Institutions page draws them (the category's word on a run's first card, and the runs that
  // carry a run's address), then the group labels that carry their address inside the label (the NPCs page)
  const runs = houseRunsIn(page);
  return runs.length ? runs : labelledGroupsIn(page);
}

/**
 * J6 (EDIT TABS 3; the chair's order of 04:19 UTC on 2026-12-19, by the owner's words of that night): the group labels whose address
 * stands inside the label (`h3.lk-group .lk-group__text [id]`, as the NPCs page prints its groups), each by its printed label alone
 * (UNIT (d): its printed count is not drawn in the link), in page order.
 */
export function labelledGroupsIn(page) {
  return [...page.querySelectorAll('h3.lk-group .lk-group__text [id]')].map((el) => ({ id: el.id, words: text(el) }));
}

/**
 * J6: the houses' category runs as the Institutions page draws them, in page order: each run that carries a run's address (R12's
 * reading, its words R12's), and each house card that prints its category's word in its margin (`.lk-entry__key`, printed on a
 * run's first card), by that word and the card's own address. Each name once (UNIT (e)): where two places print one name (the
 * fabric's roll printing its first card's class again), the link goes to the first.
 */
export function houseRunsIn(page) {
  const named = new Map(runsIn(page).runs.map((r) => [r.id, r.words]));
  return [...page.querySelectorAll('section.lk-entry[id^="dossier-institution-"], section.lk-entry[id^="institutions-run-"]')]
    .map((card) => ({ id: card.id, words: named.has(card.id) ? named.get(card.id) : text(card.querySelector(':scope > .lk-entry__key')).trim() }))
    // UNIT (e) (EDIT TABS 7; the chair, 10:38 UTC): each name once, the link to the first place that name heads
    .filter((r, i, all) => r.words && all.findIndex((o) => o.words === r.words) === i);
}

/**
 * R4 · WHICH ENTRY IS MARKED: the sample's MARK_SOURCE (SECTION LIST 3), rule for rule. `y` the scroll's place, `screen`
 * the screen's height, `length` the page's length, `heads` each head's place on the page, `foot` the dock's foot on the
 * screen (on a narrow sheet the "Jump to" row's foot, while it shows), `pick` the entry the reader picked (-1 for none).
 */
export function markOf(y, screen, length, heads, foot, pick) {
  if (pick > -1) return pick;
  var most = length - screen;
  if (!(most > 0)) return 0;
  var line = Math.min(screen, foot + 96);
  var span = Math.min(screen, most);
  var t = (y - (most - span)) / span;
  if (t > 0) line += (screen - line) * Math.min(1, t);
  var i = 0;
  for (var k = 0; k < heads.length; k++) if (heads[k] - y <= line) i = k;
  return i;
}

/**
 * A PAGE OF TWO COLUMNS (the page a quill opens: the words and the names, the ready texts beside them): a head that stands no lower than one
 * listed before it stands beside it, so reading down the page never makes it the current entry; a press on its entry does.
 */
export function downThePage(heads) {
  let low = -Infinity;
  return heads.map((h) => (h > low && h < Infinity ? (low = h) : Infinity));
}

/** UNIT (d): each entry of the page by its name alone. */
const named = (entries) => entries.map((e) => ({ id: e.id, words: nameOf(e.words) }));
const same = (a, b) => a.length === b.length && a.every((e, i) => e.id === b[i].id && e.words === b[i].words);
/** The element of the page that carries an address, found inside the page only. */
const headOf = (page, id) => [...page.querySelectorAll('[id]')].find((el) => el.id === id) ?? null;

/**
 * The list and the row round a tab's page. In the rail (organic/DossierRail.jsx, its only user) it is handed two more: `rail`,
 * which draws the margin round the list (handed the list, or null where none stands), and `more`, the row's control at its
 * right, whose presence makes the rail and the row stand though no list does (R9); with it `below`, what that control unfolds,
 * drawn after the row in the page's flow (it scrolls away under the docked row).
 * @param {{ name: string, names?: Record<string, string>|null, rail?: ((list: React.ReactNode) => React.ReactNode)|null, more?: React.ReactNode, below?: React.ReactNode, tail?: { href: string, words: string }|null, after?: React.ReactNode, few?: boolean, dossier?: boolean, pages?: boolean, place?: string|null, children: React.ReactNode }} props
 */
export default function SectionList({ name, names = null, rail = null, more = null, below = null, tail = null, after = null, few = false, dossier = false, pages = true, place = null, onPages = null, children }) {
  const rootRef = useRef(null);
  const pageRef = useRef(null);
  const [entries, setEntries] = useState([]);
  const [marked, setMarked] = useState(0);
  const st = useRef({ pick: -1, from: 0, rest: null, ticking: false });
  // R1 (EDIT TABS 5): the jump field's id stable from mount to mount where the caller hands the list's place (one list per place);
  // a list handed no place keeps a document-unique id
  const autoId = useId();
  const selectId = place ? `lk-sl-jump-${String(place).replace(/[^A-Za-z0-9_-]/g, '')}` : `lk-sl-jump${autoId.replace(/[^A-Za-z0-9_-]/g, '')}`;
  // `few` (GALLERY VISITOR 1, unit (53)): a Community tab's page lists its one or two parts (the host's word; no other page hands it)
  // `dossier` (EDIT TABS 3, unit J5): a dossier page lists whatever parts it prints, however few (R9 on a dossier page)
  // J6: on a dossier page the list stands always, "Pages" alone where the page draws no other part
  // `pages` false (row 1208): a page with no rows of pages above it, a part's editing page or a page of the town's editor, lists its own
  // sections alone, without the line "Pages"; the owner's words of 2026-12-22: "don't forget to include the section links In the bookmark for the edit and adding pages"
  const listed = dossier ? pages || entries.length > 0 : entries.length >= (few ? 1 : LIST_MIN);
  const stands = listed || !!more;
  const ids = entries.map((e) => e.id);
  const idsRef = useRef(ids);
  useLayoutEffect(() => { idsRef.current = ids; });
  const idsKey = ids.join('\n');

  // R2 · read what the page prints, before paint, and again whenever its elements or addresses change.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;
    const read = () => setEntries((was) => { const now = named(few ? partsIn(page) : dossier ? dossierEntriesIn(page, names) : entriesIn(page, names)); return same(was, now) ? was : now; });
    read();
    if (typeof MutationObserver === 'undefined') return undefined;
    const watch = new MutationObserver(read);
    watch.observe(page, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['id', 'class'] });
    return () => watch.disconnect();
  }, [names, few, dossier]);

  /** The dock's foot on the screen: the "Jump to" row's foot while it shows, else the dock itself (the site's header), read
   * from what pins the list: the rail round it (the margin's element), or the list itself where it stands alone. */
  const footOf = useCallback(() => {
    const root = rootRef.current;
    const row = root?.querySelector('.lk-sl-jump');
    const list = root?.querySelector('.lk-sl-list');
    const shown = (el) => el && getComputedStyle(el).display !== 'none';
    const pin = list ? list.closest('.lk-sl-sheet > *') : null;
    const dockEl = shown(row) ? row : pin;
    const dock = dockEl ? parseFloat(getComputedStyle(dockEl).top) || 0 : 0;
    return Math.max(dock, shown(row) ? row.getBoundingClientRect().bottom : 0);
  }, []);

  const current = useCallback(() => {
    const page = pageRef.current;
    const y = window.scrollY;
    const heads = downThePage(idsRef.current.map((id) => { const h = headOf(page, id); return h ? h.getBoundingClientRect().top + y : Infinity; }));
    return markOf(y, window.innerHeight, document.documentElement.scrollHeight, heads, footOf(), st.current.pick);
  }, [footOf]);

  const target = useCallback((k) => {
    const h = headOf(pageRef.current, idsRef.current[k]);
    const most = document.documentElement.scrollHeight - window.innerHeight;
    const to = h.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(h).scrollMarginTop) || 0);
    return Math.max(0, Math.min(most, to));
  }, []);

  /** R6 · open a shut fold round the head; move focus to it where asked. */
  const go = useCallback((id, focus) => {
    const h = headOf(pageRef.current, id);
    if (!h) return;
    const d = h.closest('details');
    if (d && !d.open) d.open = true;
    if (focus) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }, []);

  const picked = useCallback((k) => {
    const s = st.current;
    s.pick = k; s.from = window.scrollY; s.rest = null;
    const to = target(k);
    if (Math.abs(to - s.from) < 1) s.rest = to;
    setMarked(k);
  }, [target]);

  // R4, R6 · the mark follows the scroll; the reader's pick holds while the page stands where the jump left it.
  useEffect(() => {
    if (!listed) return undefined;
    const s = st.current;
    const settle = () => {
      if (s.pick < 0) return;
      const y = window.scrollY;
      if (s.rest === null) {
        const to = target(s.pick);
        if (Math.abs(y - to) < 1) s.rest = to;
        else if ((to - s.from) * (y - s.from) < 0 || Math.abs(y - s.from) > Math.abs(to - s.from) + 1) s.pick = -1;
        return;
      }
      if (Math.abs(y - s.rest) >= 1) s.pick = -1;
    };
    let frame = 0;
    const onScroll = () => {
      if (s.ticking) return;
      s.ticking = true;
      frame = requestAnimationFrame(() => { s.ticking = false; settle(); setMarked(current()); });
    };
    const onEnd = () => { if (s.pick > -1 && s.rest === null) s.rest = window.scrollY; };
    const onHash = () => { const id = window.location.hash.slice(1); if (idsRef.current.includes(id)) go(id, false); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', onEnd);
    window.addEventListener('resize', onScroll);
    window.addEventListener('hashchange', onHash);
    onHash();
    onScroll();
    return () => {
      cancelAnimationFrame(frame);
      s.ticking = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onEnd);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', onHash);
    };
  }, [listed, idsKey, current, target, go]);

  const onEntry = (id) => {
    const k = ids.indexOf(id);
    if (k < 0) return;
    go(id, false); usedTool('bookmark', 'section');
    picked(k);
    setTimeout(() => { go(id, true); setMarked(current()); }, 0);
  };

  const onChoose = (e) => {
    const value = e.target.value;
    if (value === TOP_HREF) { pressPages(); return; }
    if (tail && value === tail.href) { usedTool('bookmark', 'below'); toTail(); return; }
    const id = value.slice(1);
    const k = ids.indexOf(id);
    if (k < 0) return;
    go(id, false); usedTool('bookmark', 'section');
    picked(k);
    if (window.location.hash === value) headOf(pageRef.current, id).scrollIntoView();
    else window.location.assign(value); // the browser's own fragment navigation (the address changes; back returns)
    go(id, true);
    setMarked(current());
  };

  /** "Pages", the first entry: the index of the dossier's pages comes to the top of the window, close under the site's header (its own scroll margin,
   * styles/organicChrome.css), as the list's own jumps move (the page's own scroll behaviour, so reduced motion is honoured); the address stays, and the
   * keyboard's focus goes to the selected tab of the panel the list stands in. A page with no such index goes to its very top. */
  const toPages = () => {
    st.current.pick = -1;
    const panel = rootRef.current?.closest('[role="tabpanel"]');
    const by = panel?.getAttribute('aria-labelledby');
    const tab = (by && document.getElementById(by))
      || (panel?.id && document.querySelector(`[role="tab"][aria-selected="true"][aria-controls="${panel.id}"]`))
      || document.querySelector('[role="tab"][aria-selected="true"]');
    const index = tab?.closest('.lk-tabs');
    // gone to by number: brought into view it would stand lower on a made draft, by the room Create keeps above every jump (GenerateWizard.jsx)
    const room = index ? parseFloat(getComputedStyle(index).scrollMarginTop) || 0 : 0;
    window.scrollTo(0, index ? index.getBoundingClientRect().top + window.scrollY - room : 0);
    tab?.focus({ preventScroll: true });
  };
  // Row 460: while a search stands the pages are not drawn, so "Pages" ends the search first (`onPages`, handed while one stands). The index is gone
  // to by the second frame, when it stands there again: the kit lets it fade back, and an unseen tab takes no focus.
  const pressPages = () => {
    usedTool('bookmark', 'top');
    if (!onPages) { toPages(); return; }
    onPages();
    requestAnimationFrame(() => requestAnimationFrame(toPages));
  };
  const onTop = (e) => { e.preventDefault(); pressPages(); };
  /** The entry outside the page: its element brought into view, its focus taken where it can hold one. */
  const toTail = () => {
    st.current.pick = -1;
    const el = tail && document.getElementById(tail.href.slice(1));
    if (!el) return;
    el.scrollIntoView({ block: 'start' });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  const onTail = (e) => { e.preventDefault(); usedTool('bookmark', 'below'); toTail(); };

  const at = Math.min(marked, Math.max(0, entries.length - 1));
  const list = listed ? (
    <nav className="lk-sl-list" aria-label={name}>
      <ol className="lk-sl-list__entries">
        {pages && <li className="lk-sl-list__top"><a href={TOP_HREF} onClick={onTop}>{TOP_LABEL}</a></li>}
        {entries.map((h, i) => (
          <li key={h.id}><a href={`#${h.id}`} aria-current={i === at ? 'location' : undefined} onClick={() => onEntry(h.id)}>{h.words}</a></li>
        ))}
        {tail && <li className="lk-sl-list__tail"><a href={tail.href} onClick={onTail}>{tail.words}</a></li>}
      </ol>
    </nav>
  ) : null;
  return (
    <Surface className="lk-sl">
      <div className="lk-sl-sheet" ref={rootRef}>
        {rail ? (stands && rail(list)) : list}
        {stands && (
          <div className="lk-sl-jump">
            {listed && (
              <label className="lk-sl-jump__row" htmlFor={selectId}>
                <span className="lk-sl-jump__label">{JUMP_LABEL}</span>
                <span className="lk-sl-jump__field">
                  <select id={selectId} className="lk-sl-select" value={entries.length ? `#${entries[at].id}` : TOP_HREF} onChange={onChoose}>
                    {pages && <option value={TOP_HREF}>{TOP_LABEL}</option>}
                    {entries.map((h) => <option key={h.id} value={`#${h.id}`}>{h.words}</option>)}
                    {tail && <option value={tail.href}>{tail.words}</option>}
                  </select>
                </span>
              </label>
            )}
            {more}
          </div>
        )}
        {stands && below}
        <div className="lk-sl-column" ref={pageRef}>{children}{after}</div>
      </div>
    </Surface>
  );
}
