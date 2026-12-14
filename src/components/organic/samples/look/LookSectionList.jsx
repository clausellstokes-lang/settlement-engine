import { SampleSheet, SampleNote } from './LookPrimitives.jsx';
import { LookFrame, overviewOf } from './LookOverview.jsx';
import { TOWNS } from './townWords.js';
import { Surface } from '../../Manuscript.jsx';

/**
 * samples/look/LookSectionList.jsx — F3, THE SECTION LIST, its SECOND CUT (DOSSIER-LOOK 6, 2026-12-06), a SAMPLE built to
 * the sixteenth chair's rulings on the first cut (the owner deferred its open questions to the chair; his veto stands on
 * every word). Sample-side only: nothing live imports it (organicFixtureLeak), no live tab is edited. The laws
 * (tests/design/organicSectionList.test.jsx):
 *  R1 an entry is the head's NAME WITHOUT ITS FIGURE ("Economic flows", "Shadow economy"), taken from the head's own name
 *     where the code holds one (`names`, e.g. the ledger's LEDGER_HEADS, in the device's case), else the printed head; in
 *     page order; one level; no new sentence.
 *  R2 the list is READ FROM WHAT THE PAGE PRINTS: `headsOf` takes the page's own markup, so a section a players' page
 *     withholds has no head there, and so no entry and no address.
 *  R3 desk (60rem and wider): the list stands in the sheet's left margin and pins BY ITSELF under the site's header; the
 *     dossier's bar is not pinned (as on the live page); the margin is kept with or without a list, so the column stands in
 *     one place.
 *  R4 the current section's entry is marked as the reader scrolls: in the names' ink, bold (form A, the one form). WHICH entry
 *     is ONE pure function of numbers, `MARK_SOURCE` (the chair's ruling on LOOK STOP 4, 2026-12-06; SECTION LIST 3): the
 *     last head at or above a line that stands at the band's foot + 96 (R) while a full screen of page remains below, and
 *     within the last screen of scroll moves down evenly to the screen's foot, so that every head is crossed in page order and
 *     the page's end marks the last entry; a page that does not scroll marks its first; the reader's pick is marked while
 *     the page stands where the jump left it, and the first scroll after returns the mark to the line.
 *  R5 below 60rem: one "Jump to" row stands in the flow at the tab's head; it alone docks under the site's header once the
 *     tab's head has scrolled away (sticky: opaque, one hairline under it, over no text); a head jumped to lands whole below
 *     it. Nothing rides in the dossier's bar.
 *  R6 each entry is a real link to the head's address; the script opens a shut fold and moves focus to the head.
 *  R7 a named nav, aria-current on the current entry, the select labelled.  R8 not printed.
 *  R9 THE RULE OF FOUR: a tab prints the list (and the row) only when it prints four section heads or more; where it has
 *     fewer heads and prints FOUR OR MORE GROUP LABELS, the list takes the group labels (the chair's unit 4, 2026-12-06),
 *     each entry the label's own words without its count, read from the page's markup as the heads are (R2).
 *     Where a tab has neither, and holds FOUR OR MORE CATEGORIES and TWELVE OR MORE HOUSES, the list takes its houses'
 *     CATEGORY RUNS (R12, the chair's unit 7, ruled (a), 2026-12-06): the roll's runs in page order (each the category word
 *     its cards print), then the fabric's own printed label; each entry jumps to its run's first card, which carries the
 *     run's address (`institutions-run-<slug>`); nothing new is printed in the body.
 *  R10 the site's header is held in ONE custom property, --lk-site-header (look-f3.css), which the product sets to its
 *     header's height (--sf-header-h, written by components/nav/ArrowHeader.jsx); the sample keeps an empty band there.
 */

/** The label of the select: NEW WORDS for the owner's veto (old: none, the live tab has no section list). */
export const JUMP_LABEL = 'Jump to';

/** R9 · a tab prints the list when it prints this many section heads or more. */
export const LIST_MIN = 4;

/** R2 · the heads the page prints, read from its own markup: every section head that carries an address, in page order. */
export function headsOf(html) {
  const out = [];
  for (const m of html.matchAll(/<h2 class="lk-sechead__text" id="([^"]+)">(.*?)<\/h2>/g)) out.push({ id: m[1], words: unescapeText(m[2].replace(/<[^>]*>/g, '')) });
  return out;
}

/** R9 · the group labels the page prints, read from its own markup: every group that carries an address, in page order. */
export function groupsOf(html) {
  const out = [];
  for (const m of html.matchAll(/ id="([^"]+)"><h3 class="lk-group"><span class="lk-group__text">([^<]*)<\/span>/g)) out.push({ id: m[1], words: unescapeText(m[2]) });
  return out;
}

/** R12 · a tab lists its category runs only with this many categories and this many houses or more. */
export const RUN_MIN_CATEGORIES = 4;
export const RUN_MIN_HOUSES = 12;

/**
 * R12 · the category runs the page prints, read from its own markup: every card that carries a run's address, in page
 * order, its words the category its cards print (the margin word, or the kind beside the name), or, for the first card
 * under a group label, that label; with the page's count of houses and of the categories its cards print.
 */
export function runsOf(html) {
  const runs = [];
  const words = new Set();
  let houses = 0;
  const cards = /(<h3 class="lk-group"><span class="lk-group__text">([^<]*)<\/span><\/h3><div class="lk-inst-roll">)?<section id="([^"]+)" class="lk-entry[^"]*"[^>]*>(?:<div class="lk-entry__key">([^<]*)<\/div>)?<div class="lk-entry__body"><p class="lk-entry__lead">.*?(?:<span class="lk-entry__parts">([^<]*)<\/span>)?<\/p>/g;
  for (const m of html.matchAll(cards)) {
    if (!/^(dossier-institution|institutions-run)-/.test(m[3])) continue;
    houses += 1;
    const kind = unescapeText(m[4] ?? m[5] ?? '');
    if (kind) words.add(kind);
    if (m[3].startsWith('institutions-run-')) runs.push({ id: m[3], words: unescapeText(m[2] ?? kind) });
  }
  return { runs, houses, categories: words.size };
}

/**
 * R1, R9, R12 · the entries: each printed head's own name where the code holds one (`names`, by address), else its printed
 * words; where the page prints fewer than four heads and four or more group labels, the group labels instead.
 */
export function entriesOf(html, names = null) {
  const heads = headsOf(html).map((h) => ({ id: h.id, words: names?.[h.id] ?? h.words }));
  if (heads.length >= LIST_MIN) return heads;
  const groups = groupsOf(html);
  if (groups.length >= LIST_MIN) return groups;
  const r = runsOf(html);
  return r.categories >= RUN_MIN_CATEGORIES && r.houses >= RUN_MIN_HOUSES ? r.runs : heads;
}

/** The head's printed words as text (the renderer escapes them again, the same way, where the list prints them). */
function unescapeText(t) {
  return t.replace(/&(lt|gt|quot|#x27|amp);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', '#x27': "'", amp: '&' })[e]);
}

/** R5 · the "Jump to" row at the head of the tab; its options are the entries, in order. */
function Jump({ heads }) {
  return (
    <div className="lk-f3-jump">
      <label className="lk-f3-jump__row" htmlFor="lk-f3-jump">
        <span className="lk-f3-jump__label">{JUMP_LABEL}</span>
        <span className="lk-f3-jump__field">
          <select id="lk-f3-jump" className="lk-f3-select" defaultValue={`#${heads[0].id}`}>
            {heads.map((h) => <option key={h.id} value={`#${h.id}`}>{h.words}</option>)}
          </select>
        </span>
      </label>
    </div>
  );
}

/** The list in the margin: one level, each entry a link to its head; the first is current until the reader scrolls. */
function SectionList({ heads, name }) {
  return (
    <nav className="lk-f3-list" aria-label={name}>
      <ol className="lk-f3-list__entries">
        {heads.map((h, i) => (
          <li key={h.id}><a href={`#${h.id}`} aria-current={i === 0 ? 'location' : undefined}>{h.words}</a></li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * R4 · WHICH ENTRY IS MARKED: ONE pure function of numbers (SECTION LIST 3, the chair's ruling on LOOK STOP 4). This string
 * is the one definition: the page's script carries it verbatim and the suite runs these very characters
 * (tests/design/organicSectionList.test.jsx :: R13), so there is no hand copy. Its numbers: `y` the scroll's place,
 * `screen` the screen's height, `length` the page's length, `heads` each head's place on the page (in page order), `foot`
 * the band's foot on the screen (on a phone the "Jump to" row's foot, while it shows), `pick` the entry the reader picked
 * (-1 for none).
 * (2) A pick is marked. A page that does not scroll marks its first entry. (1) Else the line stands at the band's foot + 96
 * (R) while a full screen of page remains below the screen; within the last screen of scroll (all of the scroll, on a page
 * shorter than two screens) it moves down evenly and stands at the screen's foot when the page ends. The entry marked is the
 * last head at or above the line (the first entry where none is).
 */
export const MARK_SOURCE = `function markOf(y, screen, length, heads, foot, pick) {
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
}`;

/**
 * The page's behaviour (R4 to R6), inline so the sample stays one file and the select jumps on a phone; SAMPLE PAGES ONLY.
 * It marks the current section on scroll by `MARK_SOURCE` (carried verbatim) and keeps the select's value with it; on an
 * entry or a choice it marks that entry at once, opens a shut fold and moves focus to the head, and the pick stays marked
 * while the page stands where the jump left it (the jump's own motion included, ended where the browser ends it); the
 * first scroll after returns the mark to the line. No timer. The move itself is the browser's own fragment navigation (the
 * address changes, back returns); it animates only where the reader has not asked for reduced motion (look-f3.css).
 * Without script the links still land and the select does nothing.
 */
export const SECTION_LIST_SCRIPT = `(function () {
  var root = document.currentScript.closest('.lk-f3');
  var band = root.querySelector('.lk-f3-site');
  var row = root.querySelector('.lk-f3-jump');
  var select = root.querySelector('.lk-f3-select');
  var links = [].slice.call(root.querySelectorAll('.lk-f3-list a'));
  var ids = [].map.call(select.options, function (o) { return o.value.slice(1); });
  var markOf = ${MARK_SOURCE};
  var pick = -1, from = 0, rest = null;
  function mark(i) {
    links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    select.selectedIndex = i;
  }
  function most() { return document.documentElement.scrollHeight - window.innerHeight; }
  function current() {
    var y = window.scrollY;
    var foot = Math.max(band.getBoundingClientRect().bottom, row.offsetParent ? row.getBoundingClientRect().bottom : 0);
    var heads = ids.map(function (id) { var h = document.getElementById(id); return h ? h.getBoundingClientRect().top + y : Infinity; });
    return markOf(y, window.innerHeight, document.documentElement.scrollHeight, heads, foot, pick);
  }
  function target(k) {
    var h = document.getElementById(ids[k]);
    var to = h.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(h).scrollMarginTop) || 0);
    return Math.max(0, Math.min(most(), to));
  }
  function picked(k) {
    pick = k; from = window.scrollY; rest = null;
    var to = target(k);
    if (Math.abs(to - from) < 1) rest = to;
    mark(k);
  }
  function settle() {
    if (pick < 0) return;
    var y = window.scrollY;
    if (rest === null) {
      var to = target(pick);
      if (Math.abs(y - to) < 1) rest = to;
      else if ((to - from) * (y - from) < 0 || Math.abs(y - from) > Math.abs(to - from) + 1) pick = -1;
      return;
    }
    if (Math.abs(y - rest) >= 1) pick = -1;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; settle(); mark(current()); });
  }
  function go(id, focus) {
    var h = document.getElementById(id);
    if (!h) return;
    var d = h.closest('details');
    if (d && !d.open) d.open = true;
    if (focus) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  root.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.lk-f3-list a') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (ids.indexOf(id) < 0) return;
    go(id, false);
    picked(ids.indexOf(id));
    setTimeout(function () { go(id, true); mark(current()); }, 0);
  });
  select.addEventListener('change', function () {
    var id = select.value.slice(1);
    if (ids.indexOf(id) < 0) return;
    go(id, false);
    picked(ids.indexOf(id));
    if (location.hash === select.value) document.getElementById(id).scrollIntoView();
    else location.hash = select.value;
    go(id, true);
    mark(current());
  });
  window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (ids.indexOf(id) > -1) go(id, false); });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', function () { if (pick > -1 && rest === null) rest = window.scrollY; });
  window.addEventListener('resize', onScroll);
  if (location.hash && ids.indexOf(location.hash.slice(1)) > -1) go(location.hash.slice(1), false);
  mark(current());
})();`;

/**
 * An F3 page: the site's header band (kept empty: the painting is not drawn), then the frame as F1 draws it (the dossier's
 * bar with L4's verbs, unpinned; the search slip; the tab strip with this tab on; the foot), and the sheet: the list in its
 * margin and the "Jump to" row at the head of the tab when the tab prints four heads or more (R9), and the tab's page
 * exactly as rendered (`columnHtml`: the F2 ledger, or the look composition's page), so the list reads what it prints.
 */
export function F3Page({ townId, title, tab, group, columnHtml, names = null }) {
  const town = TOWNS[townId];
  const o = overviewOf(town.printed.overview.ownerTree);
  const heads = entriesOf(columnHtml, names);
  const listed = heads.length >= LIST_MIN;
  return (
    <SampleSheet title={title}>
      <div className="lk-f3">
        <Surface className="lk-f3-site" aria-hidden="true" />
        <LookFrame town={town} o={o} tab={tab} group={group} f1>
          <Surface className="lk-f3-sheet">
            {listed && <SectionList heads={heads} name={town.frame.labels[tab]} />}
            {listed && <Jump heads={heads} />}
            <div className="lk-f3-column" dangerouslySetInnerHTML={{ __html: columnHtml }} />
          </Surface>
        </LookFrame>
        {listed && <script dangerouslySetInnerHTML={{ __html: SECTION_LIST_SCRIPT }} />}
      </div>
    </SampleSheet>
  );
}

/** The F3 page's words for the owner: the samples' index entry (no note on the page). */
export function F3Note({ townId, state, name, tab, heads, groups = 0, runs = null }) {
  const n = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`;
  const byGroups = heads < LIST_MIN && groups >= LIST_MIN;
  const byRuns = !byGroups && heads < LIST_MIN && runs != null && runs.categories >= RUN_MIN_CATEGORIES && runs.houses >= RUN_MIN_HOUSES;
  const listed = heads >= LIST_MIN || byGroups || byRuns;
  if (runs != null) {
    return (
      <SampleNote title={`F3 · the section list (second cut) · ${tab} · ${name} (${townId}) · the owner’s page · a sample, unrouted`}>
        <p>{byRuns
          ? `This tab prints no section head; its ${runs.houses} houses run by category (${runs.categories} categories) and then stand under one group label, so the list takes the category words, exactly as the cards print them, in the page's order, and the group label last: at desk width in the sheet's left margin, pinned under the site's header; narrower, one row labelled “${JUMP_LABEL}” at the head of the tab. Each entry jumps to the first house of its run, which carries the run's address; nothing new is printed in the body; the current entry is in the names' ink, bold. Accent form B.`
          : `This tab prints no section head; its ${n(runs.houses, 'house')} in ${n(runs.categories, 'category')} are fewer than twelve, so it prints no list and no row. Accent form B.`} Within a run only its first house prints the category word; the houses after it print none. The dossier's bar is not pinned, as on the live page.</p>
      </SampleNote>
    );
  }
  return (
    <SampleNote title={`F3 · the section list (second cut) · ${tab} · ${name} (${townId}) · ${state === 'owner' ? 'the owner’s page' : 'the players’ page (stamped, at rest)'} · a sample, unrouted`}>
      <p>{listed
        ? `This tab prints ${byGroups ? `${n(heads, 'section head')} and ${n(groups, 'group label')}, so the list takes its group labels` : `${n(heads, 'section head')}, so it prints the list`}: at desk width (60rem and wider) in the sheet's left margin, pinned by itself under the site's header (the band at the top, kept empty here); narrower, one row labelled “${JUMP_LABEL}” (new words, for your veto) at the head of the tab, which alone stays pinned under the site's header once the tab's head has scrolled away. Each entry is the ${byGroups ? 'group label' : 'head'}'s name without its figure, and a link to it: it opens a shut fold and moves focus there; the current entry is in the names' ink, bold.`
        : `This tab prints ${n(heads, 'section head')}${groups ? ` and ${n(groups, 'group label')}` : ''}, fewer than four, so it prints no list and no row; at desk width the margin stays, so the column stands where it stands on a tab with a list.`}{state === 'players' ? ' A section this page withholds has no entry.' : ''} The dossier's bar is not pinned, as on the live page.</p>
    </SampleNote>
  );
}
