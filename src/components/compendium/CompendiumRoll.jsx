// The Compendium's section body in the site grammar (the accepted sample's `section-new.html`):
// built ONCE here for every section that takes it. A section page is an index by class (`SectionIndex`),
// one h2 per class with its anchor (`RollGroup`), and its entries as anchored rows of a ruled roll
// (`RollRow`), each row folding the entry's own text; an entry's facts are a field list (`RollFacts`).
// The look is `src/styles/compendiumPage.css` (rule C); no element here carries a style of its own.
import { Fragment } from 'react';
import { slugify } from '../../kernel/slugify.js';
//
// SEARCH: the panel's in-place filter (CompendiumPanel.jsx, `data-compendium-filter-root`) keeps or hides
// each child of the page whole. A class is a `section` (its h2 and its roll: two children), so a search
// for a class's own word keeps the whole class, as today's cards each printing their class did; a row is
// a `data-filter-entry`, shown whole or hidden whole.

/** The id of a class's heading: `class-<word>` (the index's links land here). */
export const classAnchor = (word) => `class-${slugify(word)}`;

/**
 * The index: one link to each class's heading, in the page's order. An item's `count` (a figure the
 * section computes from its rows, never a literal) prints beside its link, as the sample prints it.
 * An index whose items narrow with the search (every section's but the A to Z's, which passes `whole`) is kept by the
 * panel's in-place filter (`data-filter-keep`): its links and counts are already the search's. With no items it is not
 * kept, and the filter hides it as before.
 */
export function SectionIndex({ label, items, whole = false }) {
  return (
    <nav className="sg-index" aria-label={label} data-filter-keep={whole || !items.length ? undefined : ''}>
      {items.map(({ id, word, count }) => (
        <span key={id} className="cx-ix"><a href={`#${id}`}>{word}</a>
          {count != null && <span className="cx-count">{count}</span>}</span>
      ))}
    </nav>
  );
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
  economy: { reading: true, deck: 'How prosperity is produced, traded, and stressed.' },
  powers: { reading: true },
  'magic-and-religion': { reading: true },
  stress: { reading: true },
  calamity: { reading: true },
  neighbours: { reading: true },
  operations: { reading: true },
  'living-world': { reading: true },
  'a-z': { reading: true },
};
