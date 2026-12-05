import { Surface } from '../../Manuscript.jsx';
import Rule from '../../Rule.jsx';

/**
 * samples/look/LookPrimitives.jsx — the devices of the dossier redesign's roadmap (section 3), written once by one author
 * for the look samples (the LOOK SAMPLES seat, 2026-12-05). Sample code: nothing live imports it
 * (tests/design/organicFixtureLeak.test.js), so none of it reaches the app's bundle.
 *
 * Every style is a class in look.css; these components set no colour or size. A sheet carries at most five sizes of
 * writing (look.css: --lk-t1 title · --lk-t2 head · --lk-t3 reading · --lk-t4 detail · --lk-t5 label), Lora for what is read
 * as a sentence and Nunito for labels and controls. Nothing here adds a word: every string is passed in from a fixture
 * town's printed runs, and the sample's own apparatus lives only in <SampleNote>, outside the page.
 */

const cx = (...a) => a.filter(Boolean).join(' ');

/** The sample sheet: the notes for the owner beside the page(s) it shows. */
export function SampleSheet({ title, children }) {
  return <div className="lk-sheet" data-look-sheet={title}>{children}</div>;
}

/** The sample's own words for the owner (what is shown, which form, what is not the fixture's). Never part of a page. */
export function SampleNote({ title, children }) {
  return (
    <aside className="lk-note" data-look-note="">
      {title && <p className="lk-note__title">{title}</p>}
      {children}
    </aside>
  );
}

/** Several forms of the same block side by side (a row at desk width, a stack on a phone), each under its form label. */
export function Forms({ forms }) {
  return (
    <div className="lk-forms">
      {forms.map((f) => (
        <div className="lk-forms__one" key={f.label}>
          <p className="lk-note__form" data-look-note="">{f.label}</p>
          {f.body}
        </div>
      ))}
    </div>
  );
}

/**
 * One dossier page: the quiet sheet, a container for its own queries. `main` marks THE page of a sample (the one whose
 * words are checked against the fixture's runs); a comparison's pages are not main.
 */
export function LookPage({ children, className = '', label, main = false }) {
  return (
    <Surface as="article" className={cx('lk-page', className)} data-look-page={main ? 'main' : ''} aria-label={label}>
      {children}
    </Surface>
  );
}

/**
 * 1 · THE SHEET HEAD. The town's name, then its particulars as one formula line (each particular a run, set apart by the
 * interpunct), then any further lines (the governing line, the quoted character) as passed.
 */
export function SheetHead({ name, particulars = [], lines = null, controls = null }) {
  return (
    <header className="lk-head">
      <h1 className="lk-head__name">{name}</h1>
      {particulars.length > 0 && (
        <p className="lk-head__formula">
          {particulars.map((p, i) => <span className="lk-head__part" key={i}>{p}</span>)}
        </p>
      )}
      {lines}
      {controls && <div className="lk-head__controls">{controls}</div>}
    </header>
  );
}

/** A section's head at the head size, with its "?" pill beside it when the live page prints one (the pills stay). */
export function SectionHead({ children, pill = null, as: Tag = 'h2', id }) {
  return (
    <div className="lk-sechead">
      <Tag className="lk-sechead__text" id={id}>{children}</Tag>
      {pill && <InfoPill text={pill} />}
    </div>
  );
}

/** The circled "?" pill, kept by the owner's ruling (X-42): the circle painted, the plain words in its tip. */
export function InfoPill({ text }) {
  return (
    <span className="lk-pill">
      <span className="lk-pill__q" aria-label="What this shows" role="img">?</span>
      <span className="lk-pill__tip" role="tooltip">{text}</span>
    </span>
  );
}

/** 2 · THE GROUP LABEL. Small capitals between two hairlines; a count, when the page prints one, after it. */
export function GroupLabel({ children, count = null }) {
  return (
    <h3 className="lk-group">
      <span className="lk-group__text">{children}</span>
      {count != null && <span className="lk-group__count">{count}</span>}
    </h3>
  );
}

/**
 * 3 · THE ENTRY. A bold lead-in name at reading size, its particulars run in, the clerk's word beside the name, the
 * description one size smaller beneath, then the run-in lines (label, value). 10 · THE MARGIN KEY: `margin` sits in the
 * margin column beside the entry and folds in above it on a phone. `stripe` (a colour) keeps a coloured left edge where a
 * form asks for one; `crisis` gives the one rubric rule. Parted from the next entry by a hairline.
 */
export function Entry({ id, name, href, particulars = null, word = null, margin = null, stripe = null, crisis = false,
  children = null, lines = [], className = '' }) {
  const style = stripe ? { '--lk-stripe': stripe } : undefined;
  return (
    <section id={id} className={cx('lk-entry', margin != null && 'lk-entry--keyed', stripe && 'lk-entry--striped',
      crisis && 'lk-entry--crisis', className)} style={style}>
      {margin != null && <div className="lk-entry__key">{margin}</div>}
      <div className="lk-entry__body">
        <p className="lk-entry__lead">
          {href ? <a className="lk-entry__name" href={href}>{name}</a> : <span className="lk-entry__name">{name}</span>}
          {word && <> <ClerksWord>{word}</ClerksWord></>}
          {particulars && <span className="lk-entry__parts">{particulars}</span>}
        </p>
        {children && <div className="lk-entry__desc">{children}</div>}
        {lines.map((l, i) => (
          <p className="lk-entry__line" key={i}>
            <span className="lk-entry__label">{l.label}</span> {l.value}
          </p>
        ))}
      </div>
    </section>
  );
}

/** 9 · THE CLERK'S WORD. A status said once, as a rubric word beside the name. */
export function ClerksWord({ children }) {
  return <span className="lk-word">{children}</span>;
}

/** 4 · THE FIELD LIST. Label at the left in rubric small capitals, value at the right, a hairline between rows. */
export function FieldList({ rows }) {
  return (
    <dl className="lk-fields">
      {rows.map((r, i) => (
        <div className="lk-fields__row" key={i}>
          <dt className="lk-fields__label">{r.label}</dt>
          <dd className="lk-fields__value">{r.value}{r.note && <span className="lk-fields__note">{r.note}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * 5 · THE ACCOUNT. For sums only: items with their figures at the line's end and a leader between, the unit once in the
 * head, the total under a double rule as wide as the figures, a closing sentence in words. `total == null` prints no total
 * (a players' page). `totalLabel` null prints the figure alone under the rule.
 */
export function Account({ unit = null, rows, total = null, totalLabel = null, closing = null, caption }) {
  return (
    <div className="lk-account">
      <table className="lk-account__table">
        {caption && <caption className="lk-visually-hidden">{caption}</caption>}
        {unit && (
          <thead>
            <tr><th className="lk-account__unit" colSpan={2} scope="col">{unit}</th></tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="lk-account__row">
              <th scope="row" className="lk-account__item">
                <span className="lk-account__name">{r.name}</span>
                {r.mark && <span className="lk-mark">{r.mark}</span>}
                {r.note && <span className="lk-account__note">{r.note}</span>}
              </th>
              <td className="lk-account__fig">{r.figure}</td>
            </tr>
          ))}
        </tbody>
        {total != null && (
          <tfoot>
            <tr className="lk-account__total">
              <th scope="row" className="lk-account__item">{totalLabel && <span className="lk-account__name">{totalLabel}</span>}</th>
              <td className="lk-account__fig lk-account__fig--total">{total}</td>
            </tr>
          </tfoot>
        )}
      </table>
      {closing && <p className="lk-account__closing">{closing}</p>}
    </div>
  );
}

/**
 * 6 · THE SCHEDULE. A real table where the matter is tabular: head row in small capitals, hairlines between rows, no
 * vertical rules, no shading, figures right-aligned. Its phone form: a list of name and figure (two columns) stays a table;
 * anything wider becomes entries (each row an entry, its cells run-in lines under the column's label).
 */
export function Schedule({ columns, rows, caption }) {
  const wide = columns.length > 2;
  return (
    <div className={cx('lk-schedule', wide && 'lk-schedule--wide')}>
      <table className="lk-schedule__table">
        {caption && <caption className="lk-visually-hidden">{caption}</caption>}
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={cx('lk-schedule__th', c.num && 'lk-num')}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c, j) => {
                const Cell = j === 0 ? 'th' : 'td';
                return (
                  <Cell key={c.key} scope={j === 0 ? 'row' : undefined} data-label={c.label}
                    className={cx(j === 0 ? 'lk-schedule__lead' : 'lk-schedule__td', c.num && 'lk-num')}>
                    {r[c.key]}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 7 · THE ROLL. Short names in three, two or one columns by width, each able to carry a mark. */
export function Roll({ items, label = null }) {
  return (
    <div className="lk-roll">
      {label && <p className="lk-roll__label">{label}</p>}
      <ul className="lk-roll__list">
        {items.map((it, i) => (
          <li key={i} className="lk-roll__item">{it.name ?? it}{it.mark && <span className="lk-mark">{it.mark}</span>}</li>
        ))}
      </ul>
    </div>
  );
}

/** 7 · THE COMMA LINE. Plain words on one line, parted by commas (the words' own punctuation is not added to them). */
export function CommaLine({ items, label = null }) {
  return (
    <p className="lk-comma">
      {label && <span className="lk-comma__label">{label}</span>}
      {items.map((it, i) => <span key={i} className="lk-comma__item">{it}</span>)}
    </p>
  );
}

/** 8 · MARKS WITH THEIR KEY. Each mark printed where it is used, its meaning beside it. */
export function MarkKey({ marks }) {
  return (
    <p className="lk-key">
      {marks.map(([mark, meaning], i) => (
        <span key={i} className="lk-key__item"><span className="lk-mark lk-mark--key">{mark}</span> {meaning}</span>
      ))}
    </p>
  );
}

/** 12 · THE RULES: hairline, single, double, swelled (the house's pre-baked marks), and the one rubric rule. */
export function LookRule({ variant = 'single' }) {
  if (variant === 'rubric') return <div className="lk-rule-rubric" aria-hidden="true" />;
  return <div className="lk-rule"><Rule variant={variant} /></div>;
}

/**
 * 13 · THE INDEX TABS. The four groups as tabs cut into the top edge; the sub-tabs as plain words with a drawn underline;
 * no icons. `launch` names the sub-tabs that wear the purple launch skin (the owner's X-32/X-36/X-39).
 */
export function IndexTabs({ groups, active, tabs, activeTab, launch = [] }) {
  return (
    <nav className="lk-tabs" aria-label="Dossier sections">
      <div className="lk-tabs__groups" role="tablist">
        {groups.map((g) => (
          <a key={g.id} role="tab" aria-selected={g.id === active} className={cx('lk-tabs__group', g.id === active && 'is-on')} href={`#${g.id}`}>{g.label}</a>
        ))}
      </div>
      <div className="lk-tabs__subs" role="tablist">
        {tabs.map((t) => (
          <a key={t.id} role="tab" aria-selected={t.id === activeTab}
            className={cx('lk-tabs__sub', t.id === activeTab && 'is-on', t.crisis && 'is-crisis', launch.includes(t.id) && 'is-launch')}
            href={`#${t.id}`}>{t.label}</a>
        ))}
      </div>
    </nav>
  );
}

/**
 * 14 · THE RATING WORD and its measure, in the form the owner is shown: 'word' (the word alone), 'track' (the word with a
 * short track of five boxes, filled to the level), 'rule' (the word with a graduated rule filled to the level). `level` is
 * the live bar's filled width in per cent, read from the fixture; a measure is drawn only where the live page draws a bar.
 */
export function Rating({ word, level = null, form = 'word' }) {
  const measure = level == null || form === 'word' ? null
    : form === 'track'
      ? (
        <span className="lk-track" data-look-bar="track" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => <span key={i} className={cx('lk-track__box', i < Math.round(level / 20) && 'is-full')} />)}
        </span>
      )
      : (
        <span className="lk-scale" data-look-bar="rule" aria-hidden="true">
          <span className="lk-scale__fill" style={{ '--lk-level': `${level}%` }} />
        </span>
      );
  return <span className="lk-rating"><span className="lk-rating__word">{word}</span>{measure}</span>;
}

/** A fold: the live page's opened control, here a <details> whose summary is the entry's line. */
export function Fold({ summary, children, open = false }) {
  return (
    <details className="lk-fold" open={open}>
      <summary className="lk-fold__summary">{summary}</summary>
      <div className="lk-fold__body">{children}</div>
    </details>
  );
}

/** A quiet text control (a verb the page offers), set as an instrument, never a box. */
export function Verb({ children, launch = false, href = '#' }) {
  return <a className={cx('lk-verb', launch && 'lk-verb--launch')} href={href}><span className="lk-verb__text">{children}</span></a>;
}
