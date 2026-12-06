import { SampleSheet, SampleNote } from './LookPrimitives.jsx';
import { LookFrame, overviewOf } from './LookOverview.jsx';
import { TOWNS } from './townWords.js';
import { Surface } from '../../Manuscript.jsx';

/**
 * samples/look/LookSectionList.jsx — F3, THE SECTION LIST (DOSSIER-LOOK 5, 2026-12-06), a SAMPLE for the owner's judgement
 * ("a bookmark on the left hand side corresponding to the subsections … a jump to dropdown for the phone"). Sample-side only:
 * nothing live imports it (organicFixtureLeak), the live Economics tab is not edited, and the proving ledger is drawn as the
 * F2 pages draw it. The laws (tests/design/organicSectionList.test.jsx):
 *  R1 the entries are the tab's printed heads, in page order, in the heads' own words; one level; no new sentence.
 *  R2 the list is READ FROM WHAT THE PAGE PRINTS: `headsOf` takes the ledger's own markup, so a section a players' page
 *     withholds has no head there, and so no entry and no id.
 *  R3 desk (60rem and wider): the list stands in the sheet's left margin, pinned under the dossier's bar; the margin is
 *     kept whether or not a list is printed, so the reading column stands in the same place on both.
 *  R4 the current section is marked as the reader scrolls: form A by ink and weight; form B by a short rule from the entry
 *     to the sheet's edge (the bookmark).
 *  R5 below 60rem nothing floats: form A, one native select at the head of the tab, in the page's flow; form B, the same
 *     select carried in the dossier's pinned bar once the tab's head has scrolled away. Its label "Jump to" is new words.
 *  R6 each entry is a real link to the head's address; the script opens a shut fold and moves focus to the head.
 *  R7 a named nav, aria-current on the current entry, the select labelled.  R8 not printed.  R9 see the thorp page.
 * The forms are the page's address: `?form=b` draws form B, `?list=none` the sheet with its margin and no list; with no
 * script the page is form A with its list, and the links still land on their heads.
 */

/** The label of the select: NEW WORDS for the owner's veto (old: none, the live tab has no section list). */
export const JUMP_LABEL = 'Jump to';

/** R2 · the heads the page prints, read from its own markup: every section head that carries an address, in page order. */
export function headsOf(html) {
  const out = [];
  for (const m of html.matchAll(/<h2 class="lk-sechead__text" id="([^"]+)">([^<]*)<\/h2>/g)) out.push({ id: m[1], words: unescapeText(m[2]) });
  return out;
}

/** The head's printed words as text (the renderer escapes them again, the same way, where the list prints them). */
function unescapeText(t) {
  return t.replace(/&(lt|gt|quot|#x27|amp);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', '#x27': "'", amp: '&' })[e]);
}

/** The select, at the head of the tab or carried in the bar; its options are the entries, in order. */
function Jump({ heads, where, hidden = false }) {
  const id = `lk-f3-jump-${where}`;
  return (
    <div className={where === 'bar' ? 'lk-f3-barjump' : 'lk-f3-jump'} hidden={hidden}>
      <label className="lk-f3-jump__row" htmlFor={id}>
        <span className="lk-f3-jump__label">{JUMP_LABEL}</span>
        <span className="lk-f3-jump__field">
          <select id={id} className="lk-f3-select" defaultValue={`#${heads[0].id}`}>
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
 * The page's behaviour (R4 to R6), inline so the sample stays one file. It reads the entries from the select's options,
 * marks the current section on scroll (the last head at or above the bar's foot), keeps the select's value with it, carries
 * the select into the bar in form B, and on an entry or a choice opens a shut fold and moves focus to the head. The move
 * itself is the browser's own fragment navigation (so the address changes and the back button returns); it animates only
 * where the reader has not asked for reduced motion (look-f3.css).
 */
export const SECTION_LIST_SCRIPT = `(function () {
  var root = document.currentScript.closest('.lk-f3');
  var q = new URLSearchParams(location.search);
  if (q.get('form') === 'b') { root.classList.remove('lk-f3--a'); root.classList.add('lk-f3--b'); }
  if (q.get('list') === 'none') root.classList.add('lk-f3--nolist');
  var bar = root.querySelector('.lk-bar');
  var flow = root.querySelector('.lk-f3-jump');
  var carried = root.querySelector('.lk-f3-barjump');
  var selects = [].slice.call(root.querySelectorAll('.lk-f3-select'));
  var links = [].slice.call(root.querySelectorAll('.lk-f3-list a'));
  if (!selects.length) return;
  var ids = [].map.call(selects[0].options, function (o) { return o.value.slice(1); });
  var base = bar.offsetHeight, full = base;
  if (carried && root.classList.contains('lk-f3--b')) { carried.hidden = false; full = bar.offsetHeight; carried.hidden = true; }
  // A head is landed on below the bar as it stands when the reader is past the tab's head (form B: with the select in it).
  function setTop() { root.style.setProperty('--lk-f3-top', Math.max(full, bar.offsetHeight) + 'px'); }
  function mark(i) {
    links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    selects.forEach(function (s) { s.selectedIndex = i; });
  }
  function current() {
    var edge = bar.getBoundingClientRect().bottom + 16, i = 0;
    ids.forEach(function (id, k) { var h = document.getElementById(id); if (h && h.getBoundingClientRect().top <= edge) i = k; });
    return i;
  }
  function carry() {
    if (!carried) return;
    var away = root.classList.contains('lk-f3--b') && flow.getBoundingClientRect().bottom < bar.getBoundingClientRect().top + base;
    if (carried.hidden === away) carried.hidden = !away;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; carry(); mark(current()); });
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
    go(id, false);
    setTimeout(function () { go(id, true); mark(ids.indexOf(id)); }, 0);
  });
  selects.forEach(function (s) {
    s.addEventListener('change', function () {
      var id = s.value.slice(1);
      go(id, false);
      location.hash = s.value;
      go(id, true);
      mark(ids.indexOf(id));
    });
  });
  window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (ids.indexOf(id) > -1) go(id, false); });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    var was = carried ? carried.hidden : true;
    if (carried && root.classList.contains('lk-f3--b')) { carried.hidden = true; base = bar.offsetHeight; carried.hidden = false; full = bar.offsetHeight; carried.hidden = was; }
    else { base = full = bar.offsetHeight; }
    setTop(); onScroll();
  });
  if (location.hash && ids.indexOf(location.hash.slice(1)) > -1) go(location.hash.slice(1), false);
  setTop(); carry(); mark(current());
})();`;

/**
 * An F3 page: the frame as S1 draws it (the header bar with L4's verbs, the search slip, the tab strip, the foot; no
 * first-visit callouts), the Systems group's Economics tab on, and the sheet: the list in its margin, the select at the
 * head of the tab, and the proving ledger exactly as rendered (`ledgerHtml`, the F2 pages' render). `list` false draws
 * the sheet with no list (the R9 comparison is also the address `?list=none`).
 */
export function F3Page({ townId, title, ledgerHtml, list = true }) {
  const town = TOWNS[townId];
  const o = overviewOf(town.printed.overview.ownerTree);
  const heads = list ? headsOf(ledgerHtml) : [];
  const name = town.frame.labels.economics;
  return (
    <SampleSheet title={title}>
      <div className="lk-f3 lk-f3--a">
        <LookFrame town={town} o={o} tab="economics" group="systems" f1 callouts={false}
          barExtra={heads.length > 0 ? <Jump heads={heads} where="bar" hidden /> : null}>
          <Surface className="lk-f3-sheet">
            {heads.length > 0 && <SectionList heads={heads} name={name} />}
            {heads.length > 0 && <Jump heads={heads} where="flow" />}
            <div className="lk-f3-column" dangerouslySetInnerHTML={{ __html: ledgerHtml }} />
          </Surface>
        </LookFrame>
        {heads.length > 0 && <script dangerouslySetInnerHTML={{ __html: SECTION_LIST_SCRIPT }} />}
      </div>
    </SampleSheet>
  );
}

/** The F3 page's words for the owner: the samples' index entry (order 1: no note on the page). */
export function F3Note({ townId, state, name, id }) {
  const thorp = townId === 'thorp';
  return (
    <SampleNote title={`F3 · the section list · ${name} (${townId}) · ${state === 'owner' ? 'the owner’s page' : 'the players’ page (stamped, at rest)'} · a sample, unrouted`}>
      <p>The F2 ledger in the dossier’s frame, with a list of the tab’s printed heads in the sheet’s left margin at desk width (60rem and wider), pinned under the dossier’s bar; narrower, one native select at the head of the tab, labelled “{JUMP_LABEL}” (new words, for your veto; today the tab has none). Each entry is a link to its head: it opens a shut fold and moves focus there.{state === 'players' ? ' A section this page withholds has no entry.' : ''}</p>
      <p>Two forms of the current section’s mark: <a href={`./${id}.html`}>A, ink and weight; the select stays at the head of the tab</a> · <a href={`./${id}.html?form=b`}>B, a short rule to the sheet’s edge (the bookmark); the select rides in the bar once the tab’s head has scrolled away</a>{thorp ? <> · <a href={`./${id}.html?list=none`}>the same sheet with no list, the column in its place</a></> : null}.</p>
    </SampleNote>
  );
}
