/**
 * search/SearchPage.jsx: /search, ONE SEARCH FOR THE WHOLE WEBSITE (the owner, 2026-12-25: "the search page opens up to a page
 * where there is at the top a search bar. You type things in there it filters options in the whole website to help you find if you
 * are looking for some things (minus what's specifically in a dossier)"). Linked from the footer of every page.
 *
 * The field stands at the top in the Compendium search's own look and label form (styles/compendiumPage.css), ready to type in.
 * From the second letter on, what answers stands under it, group by group, the group of the best answer first (lib/siteSearch/siteIndex.js);
 * what only belongs to the words stands after the rest of its group under "Related". Before that the page lists
 * the site's pages, each with one short line.
 *
 * WHAT IS TYPED STAYS HERE: no request holds it and nothing counts it. It is kept in the address after the # (lib/searchHash.js), so
 * Back returns to the results and a reload keeps them, and no server sees it. The address is written once the typing rests, and
 * at once when a result is opened; it is written straight to the history, so the rest of the page is not drawn again at each letter.
 *
 * KEYS: the arrows walk the results as links with the browser's own focus, up from the first returns to the field, Enter in the
 * field opens the first, Escape empties the field. The number of results is spoken once the typing rests.
 *
 * Lazy route (AppViews.jsx): the index, the words and the stylesheets arrive with this chunk and never with the first paint.
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-terms.css';
import '../../styles/compendiumPage.css';
import '../../styles/searchPage.css';
import { RELATED_WORD, SEARCH_PAGE as W, fill } from '../../copy/searchPage.js';
import { useAccountKeysShown } from '../account/useAccountSurveyorGate.js';
import { useEnsureSavedSettlementsLoaded } from '../../hooks/useOwnerScopedSaves.js';
import { navigatePath } from '../../hooks/useRoute.js';
import useSampleFork from '../../hooks/useSampleFork.js';
import { useSearchIdeas } from '../../hooks/useSearchIdeas.js';
import { viewToPath } from '../../lib/routes.js';
import { hashOfWords, wordsInHash } from '../../lib/searchHash.js';
import { accountParts, isAsked, makeSite, searchSite, sitePages } from '../../lib/siteSearch/siteIndex.js';
import { cutAtFound } from '../../lib/siteSearch/siteMatch.js';
import { useStore } from '../../store/index.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import Button from '../primitives/Button.jsx';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import IconButton from '../primitives/IconButton.jsx';

/** How long the typing rests before the address is written and the number is spoken. */
const REST = 500;

const plainPress = (e) => !(e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
const plainClick = (e) => !e.defaultPrevented && plainPress(e);

/** When the reader last stepped back or forward. Heard from this page's first visit on: there is no step back to it before that. */
let stepped = -Infinity;
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { stepped = performance.now(); });
const steppedBack = () => performance.now() - stepped < 1000;

/** Write the words to the address, with no new step back and no word to the router: the page is the same page. */
function keepWords(words) {
  const to = viewToPath('search') + hashOfWords(words);
  if (window.location.pathname !== viewToPath('search') || window.location.hash === hashOfWords(words)) return;
  try { window.history.replaceState(window.history.state, '', to); } catch { /* a browser that refuses many writes keeps the last */ }
}

/** A text with its found words marked. */
function Found({ text, asked, inName = false }) {
  return cutAtFound(text, asked, inName).map((c, i) => (c.found ? <mark key={i}>{c.text}</mark> : c.text));
}

/** The kit's button without its box: the row's own look comes from the sheet (styles/searchPage.css), as the links' does. */
const AS_A_ROW = Object.freeze(Object.fromEntries(['display', 'alignItems', 'justifyContent', 'gap', 'width', 'minHeight', 'padding', 'border', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'whiteSpace', '--sf-btn-bg'].map((k) => [k, undefined])));
/** One place, whole as one link: its name, where it stands, its line. A sample settlement has no address: its row is one press, in the same look. */
function Place({ place, line, asked, onOpen, onVisit, busy = null }) {
  const inside = (
    <>
      <span className="sp-head">
        <span className="sp-name">
          {busy && place.sample?.id === busy ? W.opening : asked ? <Found text={place.name} asked={asked} inName /> : place.name}
        </span>
        {place.doors && <UnderDevelopmentMark doors={place.doors} />}
        {place.where && <span className="sp-where">{place.where}</span>}
      </span>
      {line && <span className="sp-line">{asked ? <Found text={line} asked={asked} /> : line}</span>}
    </>
  );
  return (
    <li>
      {place.sample
        ? <Button variant="ghost" className="sp-place" style={AS_A_ROW} onClick={() => onVisit(place)}>{inside}</Button>
        : <a className="sp-place" href={place.href} onClick={(e) => { if (plainClick(e)) { e.preventDefault(); onOpen(place.href); } }}>{inside}</a>}
    </li>
  );
}

/** The site's pages, before a word is typed; drawn once, not again at the first letter. */
const AllPages = memo(function AllPages({ signedIn, keysShown, onOpen }) {
  const pages = useMemo(() => sitePages().filter((p) => p.only !== 'signed-out' || !signedIn), [signedIn]);
  const parts = useMemo(() => accountParts(keysShown).map((p) => ({ ...p, where: '' })), [keysShown]);
  const list = (places) => (
    <ul className="sp-roll">
      {places.map((p) => <Place key={p.href} place={p} line={p.lines[0]} onOpen={onOpen} />)}
    </ul>
  );
  return (
    <>
      <section className="sp-group" aria-labelledby="sp-pages">
        <h2 id="sp-pages">{W.groups.pages}</h2>
        {list(pages)}
      </section>
      <section className="sp-group" aria-labelledby="sp-account">
        <h2 id="sp-account">{W.account}</h2>
        {list(parts)}
      </section>
    </>
  );
});

export default function SearchPage() {
  const user = useStore((s) => s.auth?.user);
  const saves = useStore((s) => s.savedSettlements);
  const signedIn = Boolean(user);
  const unread = useEnsureSavedSettlementsLoaded(user?.id);
  const keysShown = useAccountKeysShown(); // the Account's own answer, so that a part it does not draw is not found
  const site = useMemo(() => makeSite({ signedIn, saves, keysShown }), [signedIn, saves, keysShown]);

  const [query, setQuery] = useState(() => wordsInHash());
  const [opened, setOpened] = useState(/** @type {ReadonlyArray<string>} */ ([])); // the groups whose "Show all" was pressed
  const [spoken, setSpoken] = useState('');
  const field = useRef(/** @type {HTMLInputElement | null} */ (null));
  const results = useRef(/** @type {HTMLDivElement | null} */ (null));
  const held = useRef(query); // the words the address held when this page last read or wrote it

  const ideas = useSearchIdeas(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `ideas`: asked anew once the table of themes is there
  const groups = useMemo(() => searchSite(site, query), [site, query, ideas]);
  const asked = isAsked(query);
  const count = groups.reduce((n, g) => n + g.hits.length + g.related.length, 0);
  const words = query.trim();

  const type = (next) => { setQuery(next); setOpened([]); };

  // Ready to type in on every arrival, and when "Search" is pressed here again: once the site has moved the focus to the page
  // (hooks/useFocusOnViewChange.js), which on a second arrival it does after this. A step back on a phone opens no keyboard.
  useEffect(() => {
    let id = 0;
    const ready = () => { clearTimeout(id); id = window.setTimeout(() => field.current?.focus({ preventScroll: true }), 0); };
    if (!(steppedBack() && window.matchMedia?.('(pointer: coarse)').matches)) ready();
    // the link's own press was handled by the site before it is heard here, so it is prevented already
    const again = (e) => { if (plainPress(e) && e.target.closest?.(`a[href="${viewToPath('search')}"]`)) ready(); };
    window.addEventListener('click', again);
    return () => { clearTimeout(id); window.removeEventListener('click', again); };
  }, []);

  // Once the typing rests: the address keeps the words, and the number is spoken.
  useEffect(() => {
    const id = setTimeout(() => {
      keepWords(words);
      held.current = words;
      setSpoken(!asked ? '' : count === 0 ? W.spokenNone : count === 1 ? W.spokenOne : fill(W.spokenMany, { count }));
    }, REST);
    return () => clearTimeout(id);
  }, [words, asked, count]);

  // The address moved on its own (the footer's link pressed here, a step back on this page, an address typed): the field follows it.
  // A word to the router that moved nothing here leaves the field as it is, for the last letters may not be in the address yet.
  useEffect(() => {
    const follow = () => {
      if (window.location.pathname !== viewToPath('search')) return;
      const now = wordsInHash();
      if (now === held.current) return;
      held.current = now;
      setQuery(now);
      setOpened([]);
    };
    const heard = ['hashchange', 'popstate', 'sf:navigate'];
    for (const name of heard) window.addEventListener(name, follow);
    return () => { for (const name of heard) window.removeEventListener(name, follow); };
  }, []);

  // The words the field holds now are kept first, so that Back finds them.
  const open = useCallback((href) => { keepWords((field.current?.value ?? '').trim()); navigatePath(href); }, []);
  // A sample settlement is visited, by the act of its button elsewhere: no account, nothing saved, and it opens on Forge.
  const { forkSample, busyId, refusal } = useSampleFork({ onNavigate: (view) => open(viewToPath(view)) });
  const press = (/** @type {any} */ place) => (place.sample ? forkSample(place.sample)() : open(place.href));
  const links = () => [.../** @type {NodeListOf<HTMLElement>} */ (results.current?.querySelectorAll('.sp-place, a.sp-more') ?? [])];
  // The button goes with its press; the focus goes on to the first result that was not shown before.
  const next = useRef(/** @type {{ id: string, at: number } | null} */ (null));
  const showAll = (g) => { next.current = { id: g.id, at: g.first }; setOpened((was) => [...was, g.id]); };
  useEffect(() => {
    const to = next.current;
    next.current = null;
    if (to) /** @type {HTMLElement | undefined} */ (results.current?.querySelectorAll(`section[aria-labelledby="sp-${to.id}"] .sp-place`)[to.at])?.focus();
  }, [opened]);
  const empty = () => { type(''); field.current?.focus(); };

  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (e.key === 'Escape') {
      if (query) { e.preventDefault(); empty(); }
      return;
    }
    const inField = e.target === field.current;
    if (inField && e.key === 'Enter') {
      const first = groups[0]?.hits[0] || groups[0]?.related[0];
      if (first) { e.preventDefault(); press(first.place); }
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = links();
    const at = all.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    if (!all.length || (!inField && at === -1) || (inField && e.key === 'ArrowUp')) return;
    e.preventDefault();
    const to = at + (e.key === 'ArrowDown' ? 1 : -1);
    if (to < 0) field.current?.focus();
    else all[Math.min(to, all.length - 1)].focus();
  };

  return (
    <div className="sg">
      {/* The keys are heard from the field and from the results alike: every place they act on is a field, a link or a button of its own. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div className="sg-sheet sp" onKeyDown={onKeyDown}>
        <div className="sg-head">
          <h1>{W.title}</h1>
        </div>
        <div role="search">
          <span id="sp-label" className="sg-label cx-field-label">{W.label}</span>
          <div className="cx-hubsearch cx-field">
            <input
              ref={field}
              id="sp-field"
              type="text"
              className="cx-search"
              aria-labelledby="sp-label"
              aria-controls="sp-results"
              placeholder={W.temporary}
              value={query}
              onChange={(e) => type(e.target.value)}
              maxLength={100}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
            />
            {query && (
              <span className="cx-clear">
                <IconButton glyph="×" label={W.clear} tone="ghost" size="sm" onClick={empty} />
              </span>
            )}
          </div>
          <div role="status" className="sr-only">{spoken}</div>
        </div>

        <div id="sp-results" ref={results}>
          <RefusalNotice refusal={refusal} />
          {!asked && <AllPages signedIn={signedIn} keysShown={keysShown} onOpen={open} />}
          {asked && groups.map((g) => {
            const whole = opened.includes(g.id) || g.first >= g.hits.length;
            return (
              <section key={g.id} className="sp-group" aria-labelledby={`sp-${g.id}`}>
                <h2 id={`sp-${g.id}`}>{W.groups[g.id]}</h2>
                {g.hits.length > 0 && <ul className="sp-roll">
                  {(whole ? g.hits : g.hits.slice(0, g.first)).map((h) => (
                    <Place key={h.place.href} place={h.place} line={h.line} asked={h.asked} onOpen={open} onVisit={press} busy={busyId} />
                  ))}
                </ul>}
                {!whole && (
                  <Button variant="ghost" size="sm" className="sp-all" style={{ paddingLeft: 0 }} aria-label={`${fill(W.showAll, { count: g.hits.length })}: ${W.groups[g.id]}`}
                    onClick={() => showAll(g)}>
                    {fill(W.showAll, { count: g.hits.length })}
                  </Button>
                )}
                {/* what only belongs to the words: after the rest of its group, under one quiet word */}
                {g.related.length > 0 && (
                  <>
                    <p id={`sp-${g.id}-related`} className="sg-label sp-related">{RELATED_WORD}</p>
                    <ul className="sp-roll" aria-labelledby={`sp-${g.id}-related`}>
                      {g.related.map((h) => <Place key={h.place.href} place={h.place} line={h.line} asked={h.asked} onOpen={open} onVisit={press} busy={busyId} />)}
                    </ul>
                  </>
                )}
              </section>
            );
          })}
          {asked && groups.length === 0 && (
            <p className="sp-none">
              {fill(W.none, { words })}{' '}
              <a className="sp-more" href={viewToPath('feedback')} onClick={(e) => { if (plainClick(e)) { e.preventDefault(); open(viewToPath('feedback')); } }}>{W.askHelp}</a>
            </p>
          )}
          {asked && unread && <p className="sp-none">{W.unread}</p>}
          {asked && (
            <p className="sp-gallery">
              <a className="sp-more" href={viewToPath('gallery') + hashOfWords(words)}
                onClick={(e) => { if (plainClick(e)) { e.preventDefault(); open(viewToPath('gallery') + hashOfWords(words)); } }}>
                {fill(W.gallery, { words })}
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
