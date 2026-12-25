/**
 * A PRESS THAT LEADS TO A PLACE ON A DOSSIER'S PAGE brings that place clear of what docks at the window's head: the site's header and, under 80rem, the
 * row of "Actions". A place with an address of its own lands so by the page's sheet; a card or a row may carry none, so it is marked here and
 * the same sheet, the bookmark's own, reads the mark (`data-lands`).
 * @param {Element | null | undefined} el
 */
export function bringTo(el) {
  el?.setAttribute?.('data-lands', '');
  el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}
