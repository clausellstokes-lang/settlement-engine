/**
 * e2e/support/paperEnd.js: WHERE A PAGE'S LAST LINE STANDS AND WHERE ITS PAPER ENDS (the owner's orders of 2026-12-25, "the bottom of
 * the paper should only be as low as the text", "make sure to correct this for every page on the site"; styles/siteWash.css, EVERY
 * PAPER ENDS WITH ITS TEXT). Runs IN THE PAGE (page.evaluate(paperEnd)); it changes nothing. Not a spec file.
 * @returns {{ kind: string, last: number, lastWords: string, end: number | null, main: number, foot: number, box: number | null, tall: number, over: number | null, under: number | null, held: boolean }}
 * every length in px from the document's head: the bottom of the last thing a reader sees in the sheet, the paper's end, main's end and the
 * footer's head; `box` the foot of the bookmark, which stands beside the sheet and is no line of it. A settlement's sheet has three more:
 * `over` the room from the site's header to its card, `under` the room from its card to the footer, and `held`: the page is as tall as the
 * window leaves it, so its paper is held longer than its text (EQUAL ROOM OVER AND UNDER A SETTLEMENT'S SHEET).
 */
export function paperEnd() {
  const main = document.querySelector('main#main-content');
  const wash = document.querySelector('.page-wash');
  let last = -Infinity; let lastWords = '';
  const take = (r, words) => { if (r.width > 1.5 && r.height > 1.5 && r.bottom > last) { last = r.bottom; lastWords = words; } };
  const seen = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest('aside.lk-dr, .lk-dr-pin, [data-top-pull], .wash-clear');
  const pinned = (el) => { for (let e = el; e && e !== main; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed') return true; } return false; };
  const texts = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let n = texts.nextNode(); n; n = texts.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement || !seen(n.parentElement) || pinned(n.parentElement)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) take(r, n.textContent.trim().slice(-40));
  }
  for (const el of main.querySelectorAll('button, [role="button"], input, select, textarea, img, svg, canvas, iframe')) if (seen(el) && !pinned(el)) take(el.getBoundingClientRect(), `<${el.tagName.toLowerCase()}>`);
  /** A layer drawn by a box's own ::before or ::after, by its used place in the box that places it. */
  const drawn = (el, part, host) => {
    const s = getComputedStyle(el, part);
    if (s.content === 'none' || s.content === 'normal') return null;
    return host.getBoundingClientRect().top + host.clientTop + parseFloat(s.top) + parseFloat(s.height);
  };
  let end = null;
  const card = main.querySelector('.dossier-ground');
  const dossier = wash?.dataset.sheet === 'dossier';
  const gone = main.querySelector('.gv-gone__wash'); // a shared settlement that is no longer there: a paper of its own on the Gallery's painting
  if (gone) end = drawn(gone, '::before', gone);
  else if (dossier && card) {
    let place = card; while (place && getComputedStyle(place).position === 'static') place = place.parentElement;
    end = drawn(card, '::after', place);
  } else if (wash && !dossier) {
    const sheet = main.querySelector('.sg:not(.sg .sg)');
    end = (sheet && drawn(sheet, '::before', sheet)) ?? drawn(main, '::before', main);
  }
  const box = [...main.querySelectorAll('aside.lk-dr')].filter((b) => b.checkVisibility() && getComputedStyle(b.parentElement).position !== 'static').map((b) => b.getBoundingClientRect().bottom + scrollY);
  // under the footer the page keeps the room of the bar at the window's foot (640 to 1023 px, App.jsx): that is no part of the page above it
  const bar = parseFloat(getComputedStyle(document.querySelector('.parchment-bg')).paddingBottom) || 0;
  const flow = document.documentElement.scrollHeight - Math.round((document.querySelector('.parchment-bg > footer')?.getBoundingClientRect().height ?? 0) + bar);
  const inView = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-footer-inset')) || 0; // the footer's part in view, pinned at the desk
  const held = flow <= window.innerHeight - inView + 1; const rooms = dossier && card ? card.getBoundingClientRect() : null;
  // the footer is read at its place in the flow, the end of the page: at the desk it is pinned to the window's foot
  const at = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v + scrollY));
  return { over: rooms ? Math.round(rooms.top - main.getBoundingClientRect().top) : null, under: rooms ? Math.round(flow - rooms.bottom - scrollY) : null, held,
    kind: wash ? wash.dataset.sheet : 'no paper', last: at(last), lastWords, end: at(end), main: at(main.getBoundingClientRect().bottom),
    foot: flow, box: box.length ? Math.round(Math.max(...box)) : null, tall: document.documentElement.scrollHeight };
}
