/**
 * hooks/sameAddress.js: A LINK TO WHERE ONE STANDS CHANGES NO HISTORY. A press on a link to a part of the page whose address the page
 * already has (a "Jump to" button pressed twice) makes the browser REPLACE the entry one stands on, and by the standard the new one
 * holds no `history.state`: whoever counts the entries of a page by their state (useScreenSteps.js, compendium/frontPageBehind.js) then
 * took it for one entry more, and went back one too far. Such a press goes to the part again, as the browser would, and leaves the
 * history alone. A press with a modifier key or another button, a link to another window and a download stay the browser's.
 * @enforced-by tests/hooks/sameAddress.test.jsx
 */

/** Scrolls to the part an address names, opens what folds it away, and puts the keyboard there. @param {string} hash */
function goToPart(hash) {
  const id = hash.slice(1);
  let named = id;
  try { named = decodeURIComponent(id); } catch { /* read as it is written */ }
  const el = document.getElementById(id) || document.getElementById(named);
  if (!el) { if (!id || id.toLowerCase() === 'top') window.scrollTo(0, 0); return; }
  for (let up = el.parentElement; up; up = up.parentElement) if (up instanceof HTMLDetailsElement) up.open = true;
  el.scrollIntoView();
  el.focus({ preventScroll: true });
  if (document.activeElement === el || el.hasAttribute('tabindex')) return;
  // a heading takes no focus: the next Tab goes on from it all the same, as after the browser's own jump
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  el.blur();
  el.removeAttribute('tabindex');
}

/** @param {MouseEvent} e */
function onClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || !link.href.includes('#') || link.href !== window.location.href) return;
  if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  e.preventDefault();
  goToPart(link.hash);
}

/** Keeps the history as it is under such a press, from now on; asked for twice it is one listener, after the page's own. */
export const keepSameAddress = () => document.addEventListener('click', onClick);
