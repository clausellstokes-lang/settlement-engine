// The Compendium's section body in the site grammar (the accepted sample's `section-new.html`):
// built ONCE here for every section that takes it. A section page is an index by class (`SectionIndex`),
// one h2 per class with its anchor (`RollGroup`), and its entries as anchored rows of a ruled roll
// (`RollRow`), each name above its text (an institution's row alone folds its text); an entry's facts are a field
// list (`RollFacts`).
// The look is `src/styles/compendiumPage.css` (rule C); no element here carries a style of its own.
import { Fragment } from 'react';
import JumpTo from '../nav/JumpTo.jsx';
import { classAnchor } from '../../domain/compendium/sectionLists.js';
import { entryAt } from '../../domain/compendium/searchIndex.js';
import { RELATED_WORD } from '../../copy/searchPage.js';
//
// SEARCH: each section keeps its own rows by the one list search (compendiumSearchList.js :: sectionSearch), the best first, and marks what it
// has kept with `data-filter-keep`; the panel (CompendiumPanel.jsx) then hides the notes that no longer speak of what is asked. A row is a
// `data-filter-entry`.

export { classAnchor };

/**
 * What only BELONGS to the words typed in "Search this section" (SEARCH IDEAS, 2026-12-25): at most five entries of the page, last, under the
 * site's one quiet word for them, each with its text as a row of the page has it.
 * @param {{ entries: ReadonlyArray<{ id: string, term: string, text: string }> }} p
 */
export function RelatedRows({ entries }) {
  if (!entries.length) return null;
  return (
    <section data-filter-keep="" data-related="">
      <p className="sg-label cx-related">{RELATED_WORD}</p>
      <ul className="cx-roll">
        {entries.map((e) => <RollRow key={e.id} name={e.term}>{e.text || null}</RollRow>)}
      </ul>
    </section>
  );
}

/**
 * The index: one link to each class's heading, in the page's order. An item's `count` (a figure the
 * section computes from its rows, never a literal) prints beside its link, as the sample prints it.
 * It is the site's own row of ways to a page's sections (nav/JumpTo.jsx). Its items narrow with the search, so it is kept by the
 * panel's in-place filter (`data-filter-keep`): its links and counts are already the search's. A part the search has emptied to its
 * bare heading (`count` 0) is not offered; one whose line is left without its rows is, with no count (`countLeft`). With fewer
 * than two it draws nothing.
 */
export function SectionIndex({ items }) {
  return (
    <JumpTo items={items.filter(({ count }) => count !== 0)} data-filter-keep="" />
  );
}

/** The count of a part that has a line of its own: its rows, or none where the search has left the line alone. @param {unknown[]} rows */
export const countLeft = (rows) => rows.length || null;

/**
 * One class: its heading (anchored) and its ruled roll of rows. `head` is the word over the rows' fact
 * column (the sample's "Size"): drawn for the eye only, since each row's fact carries the same word as
 * its own label for a screen reader (`RollRow`), so a reader of the list hears it once per row. Its rows are the search's already
 * (InstitutionsTab `shown`), so the panel's in-place filter leaves it whole.
 */
export function RollGroup({ id, heading, head, children }) {
  return (
    <section data-filter-keep="">
      <h2 id={id}>{heading}</h2>
      <ul className="cx-roll">
        {head && <li className="cx-rollhead" aria-hidden="true"><span className="sg-label">{head}</span></li>}
        {children}
      </ul>
    </section>
  );
}

/**
 * One entry of a roll. A row with a `fact` (`{ label, value }`: an institution and its size) folds its text under its name: its summary
 * carries the name, the Core mark with its title, and the fact, spoken "<name>, core. <label>: <value>"; `open` opens the fold (a
 * search in progress, so what matched is shown). Every other row prints its name above its text, as Size and
 * region does, with nothing to press. A name with no text of its own is a plain row. `mark`: a closed door's two words, after the name and its word.
 */
export function RollRow({ id, name, core, coreTitle, mark, open, fact, children }) {
  const word = core && <><span className="sr-only">{`, ${fact ? core.toLowerCase() : core}`}</span><span aria-hidden="true" className="cx-core" title={coreTitle}>{core}</span></>;
  const title = <><span className="cx-name">{name}</span>{word}{mark}</>;
  if (children == null) return <li id={id} data-filter-entry=""><span className="cx-plain">{title}</span></li>;
  if (!fact) return <li id={id} data-filter-entry="" className="cx-pair"><span>{title}</span><div className="cx-body">{children}</div></li>;
  return (
    <li id={id} data-filter-entry="">
      <details className="cx-fold" open={open || undefined}>
        <summary>
          <span className="cx-row">
            <span>{title}</span>
            {fact.value && <span className="cx-fact" data-inst-fact={fact.label}><span className="sr-only">{`. ${fact.label}: `}</span>{fact.value}</span>}
          </span>
        </summary>
        <div className="cx-body">{children}</div>
      </details>
    </li>
  );
}

/** An entry's facts: label beside value, in the order given; a fact with no value prints no line. */
export function RollFacts({ rows }) {
  const kept = rows.filter(([, value]) => value);
  if (!kept.length) return null;
  return (
    <dl className="cx-facts">
      {kept.map(([label, value]) => (
        <div key={label} data-inst-fact={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

/**
 * A name that another entry bears (the site's roadmap, 4.E Add 4: a link wherever one entry names another): a link to
 * that entry's address on the page (`#<id>`, so landing opens its fold through the panel's hash listener); a name with
 * no address (`to` empty) stays words. The link's text is the name the page printed.
 */
export function NamedEntry({ to, children }) {
  return to ? <a href={`#${to}`}>{children}</a> : <>{children}</>;
}

/** Names joined as the page printed them (", "), each a link where `addressOf(name)` gives it an address. */
export function NamedList({ names, addressOf }) {
  return names.map((n, i) => <Fragment key={`${i}-${n}`}>{i ? ', ' : ''}<NamedEntry to={addressOf(n)}>{n}</NamedEntry></Fragment>);
}

/** Landing on a row's address opens its fold, so the entry's text stands under the heading it landed on. */
export function revealFold(el) {
  if (!el) return;
  const fold = el.matches?.('details.cx-fold') ? el : el.querySelector?.(':scope > details.cx-fold');
  if (fold && !fold.open) fold.open = true;
}

/**
 * The element a hash names on the page: the one that carries the id; else, for an entry whose row carries none, the row that prints
 * the entry's name, the first after the heading the entry stands under.
 * @param {string} anchor @returns {Element | null}
 */
export function landingOf(anchor) {
  const own = document.getElementById(anchor);
  if (own) return own;
  const entry = entryAt(anchor);
  if (!entry) return null;
  const part = entry.part ? document.getElementById(entry.part) : null;
  const names = [...document.querySelectorAll('.cx-roll .cx-name, .sg-fields dt')];
  const row = names.find((n) => (n.firstChild?.textContent || '').trim() === entry.term
    && (!part || part.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING));
  return row ? row.closest('li, .sg-fields > div') : part;
}

/** Opens the page at an entry, its text in view: at once, as every arrival at a part (about/useAboutHashScroll.js). A slow scroll ran on after
 * a Back pressed in its middle, and the page gone back to lost the reader's place. @param {string} anchor */
export function landOn(anchor) {
  const el = landingOf(anchor);
  revealFold(el);
  if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'start' });
}

/** The frame's per-section settings for a section rebuilt in this form: its deck. */
export const REBUILT_SECTIONS = {
  institutions: { deck: 'Every institution a settlement can hold, with the powers it backs, the services it can offer, and what it needs and makes.' },
  economy: { deck: 'How a settlement makes its living, feeds itself, and trades.' },
};
