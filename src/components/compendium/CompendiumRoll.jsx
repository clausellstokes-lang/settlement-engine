// The Compendium's section body in the site grammar (the accepted sample's `section-new.html`):
// built ONCE here for every section that takes it. A section page is an index by class (`SectionIndex`),
// one h2 per class with its anchor (`RollGroup`), and its entries as anchored rows of a ruled roll
// (`RollRow`), each row folding the entry's own text; an entry's facts are a field list (`RollFacts`).
// The look is `src/styles/compendiumPage.css` (rule C); no element here carries a style of its own.
import { Fragment } from 'react';
import { slugify } from '../../kernel/slugify.js';
import { useBookmarkItems } from './CompendiumBookmark.jsx';
//
// SEARCH: the panel's in-place filter (CompendiumPanel.jsx, `data-compendium-filter-root`) keeps or hides
// each child of the page whole. A class is a `section` (its h2 and its roll: two children), so a search
// for a class's own word keeps the whole class, as today's cards each printing their class did; a row is
// a `data-filter-entry`, shown whole or hidden whole.

/** The id of a class's heading: `class-<word>` (the index's links land here). */
export const classAnchor = (word) => `class-${slugify(word)}`;

/**
 * The index: its items, one to each class's heading, in the page's order, HANDED TO THE PAGE'S BOOKMARK
 * (CompendiumBookmark.jsx; TOWN FIT 3, unit B, the owner's word in the chair's order of 23:41 UTC on 2026-12-18: the row
 * of classes with their counts goes, the bookmark doing the same thing). It draws nothing in the sheet. An item's
 * `count` is no longer printed (the bookmark's entries are the words alone; the count line keeps the page's figure);
 * `whole` (the A to Z's) is kept in the call's shape and changes nothing: the bookmark lists the classes that hold a row
 * now on every page.
 */
// eslint-disable-next-line no-unused-vars -- `whole` stays in the callers' shape (their files are not this unit's)
export function SectionIndex({ label, items, whole = false }) {
  useBookmarkItems(label, items);
  return null;
}

/**
 * One class: its heading (anchored) and its ruled roll of rows. `head` is the word over the rows' fact
 * column (the sample's "Size"): drawn for the eye only, since each row's fact carries the same word as
 * its own label for a screen reader (`RollRow`), so a reader of the list hears it once per row.
 */
export function RollGroup({ id, heading, head, children }) {
  return (
    <section>
      <h2 id={id}>{heading}</h2>
      <ul className="cx-roll">
        {head && <li className="cx-rollhead" aria-hidden="true"><span className="sg-label">{head}</span></li>}
        {children}
      </ul>
    </section>
  );
}

/**
 * One entry: an anchored row whose summary carries the name (and the Core mark, with its title), and whose
 * fold holds the entry's own text. `open` opens the fold (a search in progress, so what matched is shown).
 * `fact` (`{ label, value }`) prints one fact on the row, under the roll's head of the same word; its label
 * is hidden from the eye (the head shows it) and kept for a screen reader, so the row is heard as
 * "<label> <value>", no less than the fold's field list said it.
 */
export function RollRow({ id, name, core, coreTitle, open, fact, children }) {
  const title = <>
    <span className="cx-name">{name}</span>
    {core && <span className="cx-core" title={coreTitle}>{core}</span>}
  </>;
  // A name with no text of its own (no children) is a plain row: nothing to fold.
  if (children == null) return <li id={id} data-filter-entry=""><span className="cx-plain">{title}</span></li>;
  return (
    <li id={id} data-filter-entry="">
      <details className="cx-fold" open={open || undefined}>
        <summary>
          {fact ? (
            <span className="cx-row">
              <span>{title}</span>
              {fact.value && <span className="cx-fact" data-inst-fact={fact.label}><span className="sr-only">{`${fact.label} `}</span>{fact.value}</span>}
            </span>
          ) : title}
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

/** The frame's per-section settings for a section rebuilt in this form: its sheet and its deck. */
export const REBUILT_SECTIONS = {
  institutions: { reading: true, deck: 'Every institution a settlement can hold, and what selects it.' },
  tiers: { reading: true },
  economy: { reading: true, deck: 'How prosperity is made, traded, and stressed.' },
  powers: { reading: true },
  'magic-and-religion': { reading: true },
  stress: { reading: true },
  calamity: { reading: true },
  neighbours: { reading: true },
  operations: { reading: true },
  'living-world': { reading: true },
  'a-z': { reading: true },
};
