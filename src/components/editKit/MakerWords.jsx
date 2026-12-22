import { createElement, Fragment, useMemo } from 'react';
import EntityLink from '../primitives/EntityLink.jsx';
import { useDossierEntities } from '../dossier/DossierEntityContext.jsx';
import { linkMentions } from '../../domain/dossier/linkMentions.js';
import { withPrintedNames } from '../../domain/editKit/namesPrinted.js';
import { LOOK_LINK_STYLE } from '../../design/organic/lookLink.js';

/**
 * editKit/MakerWords.jsx: THE MAKER'S WORDS, THEIR NAMES LINKS (QUILLS 1, (b)). The cleaned markup drawn as elements, each run of
 * text handed to the name reader the forged prose uses, with the names of the page it stands on: a name written out is a link to
 * its card, the first time it stands in a paragraph, and plain words after that. On a readers' page only what that page holds is
 * linked. No name inside a link of the maker's own is linked again, and none is linked to its own card on that card. Nothing is
 * stored, and the cleaner is not touched: what is handed here has passed it.
 * @param {{ html: string, selfId?: string|null }} props  `html`: markup the site's cleaner has passed
 */
export default function MakerWords({ html, selfId = null }) {
  const { index, scope } = useDossierEntities();
  return useMemo(() => {
    if (typeof DOMParser === 'undefined') return html.replace(/<[^>]*>/g, '');
    /** A run of text, its names links. @param {string} words @param {Set<string>} seen the names this paragraph has linked already */
    const named = (words, seen) => linkMentions(words, withPrintedNames(index), scope, { selfId }).map((seg, i) => {
      if (seg.type !== 'link' || seen.has(seg.id)) return seg.value;
      seen.add(seg.id);
      return <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} />;
    });
    /** @param {Node} node @param {number} key @param {Set<string>} seen @param {boolean} inLink @returns {React.ReactNode} */
    const drawn = (node, key, seen, inLink) => {
      if (node.nodeType === 3) return inLink ? node.nodeValue : <Fragment key={key}>{named(node.nodeValue || '', seen)}</Fragment>;
      if (node.nodeType !== 1) return null;
      const el = /** @type {Element} */ (node);
      const tag = el.tagName.toLowerCase();
      if (tag === 'br') return <br key={key} />;
      const href = tag === 'a' ? el.getAttribute('href') : null;
      const run = PARAGRAPHS.has(tag) ? new Set() : seen;
      return createElement(tag, { key, ...(href ? { href, target: '_blank', rel: 'noopener noreferrer nofollow' } : {}) },
        ...[...el.childNodes].map((child, i) => drawn(child, i, run, inLink || !!href)));
    };
    const top = new Set();
    return [...new DOMParser().parseFromString(html, 'text/html').body.childNodes].map((node, i) => drawn(node, i, top, false));
  }, [html, index, scope, selfId]);
}

/** What begins a paragraph of its own. */
const PARAGRAPHS = new Set(['p', 'li', 'h3', 'h4']);
