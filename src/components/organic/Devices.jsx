import '../../styles/a11yLazy.css';
import { curlyNode } from './curlyNode.js'; import { townPrinted } from '../../domain/display/townPrinted.js';
import { Children, useLayoutEffect, useRef } from 'react';
import { DossierSelf, useDossierEntities } from '../dossier/DossierEntityContext.jsx';
import Rule from './Rule.jsx';
import Button from '../primitives/Button.jsx';
import { slugify } from '../../kernel/slugify.js';
import { DEVICE_CHOICES, headIn, orderParticulars, accentOf, boxesFor, TOTAL_WORD } from '../../design/organic/deviceChoices.js';

/**
 * components/organic/Devices.jsx — THE DOSSIER'S DEVICES (the roadmap's section 3), the house's ledger kit, promoted from
 * the look samples (foundation F1, 2026-12-05). Each is the typeset form of one kind of matter: the sheet head, the
 * section head with its kept "?" pill, the group label, the entry (with its margin key and the clerk's word), the field
 * list, the account, the schedule (with its phone form), the roll and the comma line, marks with their key, the rules,
 * the index tabs, the rating (with its measure), the situation register, the quotation, the feint field, the fold, the verb.
 *
 * Every style is a class in src/styles/organicDevices.css (prefix `lk-`, the ledger kit), on five sizes of writing
 * (--lk-t1 title · --lk-t2 head · --lk-t3 reading · --lk-t4 detail · --lk-t5 label), Lora for what is read as a sentence
 * and Nunito for labels and controls. A device sets no colour or size of its own and adds no word: every string is passed
 * in (the one mark a device adds is the owner's colon after a label, labelWords below). The owner's open choices are PROPS whose defaults live in design/organic/deviceChoices.js :: DEVICE_CHOICES.
 * Lazy: nothing in the eager first-paint graph imports this module or its stylesheet (tests/design/organicVars.test.js).
 */

const cx = (...a) => a.filter(Boolean).join(' ');

/**
 * EVERY NAME IS A LINK (LINKS 1, point C; the owner's words of 2026-12-22): a string handed to a device that prints a name, a
 * sentence or a value goes through the dossier's one linker, which the page hands down (`useDossierEntities().Mention`); off a
 * settlement's page there is none and the string prints as it is. `structural` marks a row or a chip: a name standing alone.
 * What is handed as drawn matter is the caller's own.
 */
function Named({ text, structural }) {
  const { Mention } = useDossierEntities();
  return Mention ? <Mention text={text} structural={structural} /> : curlyNode(text); // the curly mark turns here too: curlyNode cannot see into this element
}
const named = (/** @type {any} */ node, structural = false) => {
  if (typeof node === 'string') return node ? <Named text={node} structural={structural} /> : node;
  return Array.isArray(node) ? Children.map(node, (c) => (typeof c === 'string' ? named(c, structural) : c)) : node;
};

/**
 * 1 · THE SHEET HEAD. The town's name, then its particulars as one formula line (each particular a run, set apart by the
 * interpunct), then any further lines (the governing line, the quoted character) as passed. Given `parts` ({ kind,
 * population, government, rest }) instead of `particulars`, the formula follows `order` (deviceChoices :: orderParticulars).
 */
export function SheetHead({ name, particulars: given = [], parts = null, order = DEVICE_CHOICES.headOrder, lines = null,
  controls = null }) {
  const particulars = parts ? orderParticulars(parts, order) : given;
  return curlyNode(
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

/**
 * A section's head at the head size. No "?" stands beside it (the owner's order of 2026-12-21: "Remove the ? And their
 * associated text"): a `pill` handed by an older caller is not read. A head given as a string is spelled by `headCase`
 * (deviceChoices :: headIn).
 */
export function SectionHead({ children, as: Tag = 'h2', id, headCase = DEVICE_CHOICES.headCase }) {
  return curlyNode(
    <div className="lk-sechead">
      <Tag className="lk-sechead__text" id={id}>{typeof children === 'string' ? headIn(children, headCase) : children}</Tag>
    </div>
  );
}

/**
 * Where the opened words of a "?" lie (unit K1, E-39 point 4): under the "?" (above it where the window has no room
 * below), as wide as the words ask or the window less its edges, moved left or right so that the whole of them lies
 * inside the window. A pure function of three boxes in the window's pixels: the "?", the words, the window.
 * @param {{ left: number, right: number, top: number, bottom: number }} pill
 * @param {{ width: number, height: number }} tip
 * @param {{ width: number, height: number }} view
 */
export function pillTipPlace(pill, tip, view, gap = 6, edge = 8) {
  const width = Math.max(0, Math.min(tip.width, view.width - 2 * edge));
  const left = Math.min(Math.max(pill.left, edge), Math.max(edge, view.width - edge - width));
  const below = pill.bottom + gap;
  const above = pill.top - gap - tip.height;
  const top = below + tip.height <= view.height - edge || above < edge ? below : above;
  return { left, top: Math.max(edge, Math.min(top, view.height - edge - tip.height)), width };
}

/**
 * The house's Button with every inline mark of its box unset (the flows' filter words do the same, EconomicsLedger.jsx ::
 * AS_WORDS), so that the kit's sheet alone draws the "?" and the button draws nothing of its own.
 */
const AS_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

/** 2 · THE GROUP LABEL. Small capitals between two hairlines; a count, when the page prints one, after it. */
export function GroupLabel({ children, count = null }) {
  return curlyNode(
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
 * form asks for one; `crisis` gives the one rubric rule. Parted from the next entry by a hairline. Given `kind`, the
 * ACCENT form decides where the kind and the edge go (deviceChoices :: accentOf): `todayStripe` is the live card's colour,
 * `keyed` form C's one keyed colour, drawn only on an entry with a clerk's word. `testId` carries a switched tab's old card
 * mark on the entry itself, beside its address (T-19 point 2 (d)); absent, the entry draws none.
 */
export function Entry({ id, name, href, particulars: givenParts = null, word = null, wordInk = null, margin: givenMargin = null,
  stripe: givenStripe = null, kind, accent = DEVICE_CHOICES.accent, todayStripe = null, keyed, crisis = false,
  children = null, lines = [], className = '', testId }) {
  const placed = kind !== undefined || todayStripe != null || keyed ? accentOf({ kind, status: word, todayStripe, ...(keyed ? { keyed } : {}) }, accent) : null;
  const particulars = placed ? placed.particulars : givenParts;
  const margin = placed ? placed.margin : givenMargin;
  const stripe = placed ? placed.stripe : givenStripe;
  const style = stripe ? { '--lk-stripe': stripe } : undefined;
  return curlyNode(
    <DossierSelf anchor={id}>
    <section id={id} data-testid={testId} className={cx('lk-entry', margin != null && 'lk-entry--keyed', stripe && 'lk-entry--striped',
      crisis && 'lk-entry--crisis', className)} style={style}>
      {margin != null && <div className="lk-entry__key">{margin}</div>}
      <div className="lk-entry__body">
        <p className="lk-entry__lead">
          {href ? <a className="lk-entry__name" href={href}>{name}</a> : <span className="lk-entry__name">{named(name, true)}</span>}
          {word && <> <ClerksWord ink={wordInk}>{word}</ClerksWord></>}
          {particulars && <span className="lk-entry__parts">{named(particulars)}</span>}
        </p>
        {children && <div className="lk-entry__desc">{named(children)}</div>}
        {lines.map((l, i) => (
          <p className="lk-entry__line" key={i}>
            <span className="lk-entry__label">{labelWords(l.label)}</span> {named(l.value)}
          </p>
        ))}
      </div>
    </section>
    </DossierSelf>
  );
}

/**
 * THE OWNER'S COLON (his word of 2026-12-12, ruled by the eighteenth chair, E-124 point 4; it reverses the sixteenth
 * chair's unit 5). A capitals label that its value follows on the same line ends in ONE colon, set against its last letter
 * in the label's own type, then one space, then the value ("Wants: ...", "Temperament: Patient"). It is part of the
 * printed words, so a copied card, a print and a reader of the screen all carry it. Written here and nowhere else: the
 * entry's lines, the field list and the situation register print their labels through it, and every other look site that
 * prints such a label calls it. A label alone on its line takes none (a group's label, a head, a margin key, the clerk's
 * word, a fold's label: those devices never call it). NO WORD IS EXEMPT: the ledger's "Via" takes its colon as "From" and
 * "Outputs" beside it do (the chair's correction of 18:36 UTC). A colon already ending the words is not doubled; an empty
 * label stays empty.
 */
export function labelWords(label) {
  if (typeof label !== 'string') return label;
  const words = label.replace(/\s*:\s*$/, '');
  return words.trim() === '' ? words : `${words}:`;
}

/** 9 · THE CLERK'S WORD. A status said once, as a rubric word beside the name; in the second ink where `ink` is "quiet". */
export function ClerksWord({ children, ink = null }) {
  return curlyNode(<span className={cx('lk-word', ink === 'quiet' && 'lk-word--quiet')}>{children}</span>);
}

/** 4 · THE FIELD LIST. Label at the left in rubric small capitals, value at the right, a hairline between rows. */
export function FieldList({ rows }) {
  return curlyNode(
    <dl className="lk-fields">
      {rows.map((r, i) => (
        <div className="lk-fields__row" key={i}>
          <dt className="lk-fields__label">{labelWords(r.label)}</dt>
          <dd className="lk-fields__value">{named(r.value, true)}{r.note && <span className="lk-fields__note">{named(r.note)}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * 5 · THE ACCOUNT. For sums only: items with their figures at the line's end and a leader between, the unit once in the
 * head, the total under a double rule as wide as the figures, a closing sentence in words. `total == null` prints no total
 * (a players' page). `totalForm` ('figure' | 'word' | 'none', deviceChoices) sets the label ('none' prints no total);
 * an explicit `totalLabel` wins.
 */
export function Account({ unit = null, rows, total = null, totalForm = DEVICE_CHOICES.total, totalLabel: given, closing = null,
  caption }) {
  const totalLabel = given !== undefined ? given : totalForm === 'word' ? TOTAL_WORD : null;
  const shownTotal = totalForm === 'none' ? null : total; // the owner's 'none': no total, whatever the account is handed
  return curlyNode(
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
                <span className="lk-account__name">{named(r.name, true)}</span>
                {r.mark && <span className="lk-mark">{r.mark}</span>}
                {r.note && <span className="lk-account__note">{named(r.note)}</span>}
              </th>
              <td className="lk-account__fig">{r.figure}</td>
            </tr>
          ))}
        </tbody>
        {shownTotal != null && (
          <tfoot>
            <tr className="lk-account__total">
              <th scope="row" className="lk-account__item">{totalLabel && <span className="lk-account__name">{totalLabel}</span>}</th>
              <td className="lk-account__fig lk-account__fig--total">{shownTotal}</td>
            </tr>
          </tfoot>
        )}
      </table>
      {closing && <p className="lk-account__closing">{named(closing)}</p>}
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
                return curlyNode(
                  <Cell key={c.key} scope={j === 0 ? 'row' : undefined} data-label={c.label}
                    className={cx(j === 0 ? 'lk-schedule__lead' : 'lk-schedule__td', c.num && 'lk-num')}>
                    {named(r[c.key], true)}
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

/**
 * 7 · THE ROLL. Short names in three, two or one columns by width, each able to carry a mark. `beside`: the roll is one more row of
 * a field list (4): its label in the label column with the owner's colon, its names starting where the values start.
 */
export function Roll({ items, label = null, beside = false }) {
  return curlyNode(
    <div className={cx('lk-roll', beside && 'lk-roll--beside')}>
      {label && <p className="lk-roll__label">{beside ? labelWords(label) : label}</p>}
      <ul className="lk-roll__list">
        {items.map((it, i) => (
          <li key={i} className="lk-roll__item">{named(it.name ?? it, true)}{it.mark && <span className="lk-mark">{it.mark}</span>}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 7 · THE COMMA LINE. Plain words on one line, parted by commas (the words' own punctuation is not added to them). `inLine`: the words of a
 * card's labelled line, which is a paragraph already, so no second one is drawn inside it.
 */
export function CommaLine({ items, label = null, inLine = false }) {
  const Line = inLine ? 'span' : 'p';
  return curlyNode(
    <Line className="lk-comma">
      {label && <span className="lk-comma__label">{label}</span>}
      {items.map((it, i) => <span key={i} className="lk-comma__item">{named(it, true)}</span>)}
    </Line>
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
export function DeviceRule({ variant = 'single' }) {
  if (variant === 'rubric') return <div className="lk-rule-rubric" aria-hidden="true" />;
  return <div className="lk-rule"><Rule variant={variant} /></div>;
}

/**
 * 13 · THE INDEX TABS. The four groups as tabs cut into the top edge; the sub-tabs as plain words with a drawn underline;
 * no icons. `launch` names the sub-tabs that wear the purple launch skin (the owner's X-32/X-36/X-39); a tab's `tone`
 * ('launch' | 'crisis', as the live strips carry it) or its `crisis` flag says the same. HANDED ADDRESSES it draws anchors,
 * as it always has. HANDED A SELECTION (`onGroup`, `onTab`; unit K2) a row gives what the live strips give: a tablist
 * named as the live one, each tab a real button (the house's, its box unset) with role tab, aria-selected, the live ids
 * (`{idPrefix}-group-{id}`, `{idPrefix}-tab-{id}` with aria-controls `{idPrefix}-panel-{id}`) and a roving tabIndex; the
 * arrow keys (wrapping), Home and End select and move the focus on the next frame; the selected sub-tab is brought into
 * view in its row, by the row's own sideways scroll alone, at mount and when the selection changes. The tones change the
 * drawing only, as they do live.
 */
const TAB_KEYS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
function onTabKeys(ids, current, pick, idOf) {
  return (e) => {
    const i = ids.indexOf(current);
    if (i < 0) return;
    let j;
    if (TAB_KEYS[e.key]) j = (i + TAB_KEYS[e.key] + ids.length) % ids.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = ids.length - 1;
    else return;
    e.preventDefault();
    pick(ids[j]);
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => { document.getElementById(idOf(ids[j]))?.focus(); });
    }
  };
}

export function IndexTabs({ groups, active, tabs, activeTab, launch = [], onGroup = null, onTab = null, idPrefix = 'sf' }) {
  const subsRef = useRef(null);
  const groupsRef = useRef(null);
  const subClass = (t) => cx('lk-tabs__sub', t.id === activeTab && 'is-on', (t.crisis || t.tone === 'crisis') && 'is-crisis',
    (launch.includes(t.id) || t.tone === 'launch') && 'is-launch');
  // THE ROW ALONE MOVES (LOOK CHROME 2, T-34 point 3): the selected sub-tab is brought into view by the row's own sideways
  // scroll, never by the platform's call into view (which also moves the window), and only when the selection changes and
  // once at mount: never on a re-render that changes no selection, whatever the handler's identity.
  const live = !!onTab;
  // GALLERY VISITOR 1, unit (53): the main tabs' row, where it scrolls (a phone's row of five), brings its chosen tab into view alike.
  useLayoutEffect(() => {
    for (const row of [subsRef.current, groupsRef.current]) {
      const on = live && row ? row.querySelector('[aria-selected="true"]') : null;
      if (!on) continue;
      const r = row.getBoundingClientRect();
      const t = on.getBoundingClientRect();
      // CLEAR OF THE FADE: an edge with tabs beyond it fades over 2.5rem (organicDevices.css), so the chosen page is brought in past
      // that; at the row's own end the scroll stops of itself and nothing fades.
      const fade = row === subsRef.current ? 2.5 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) : 0;
      if (t.left < r.left + fade) row.scrollLeft -= r.left + fade - t.left;
      else if (t.right > r.right - fade) row.scrollLeft += Math.min(t.right - r.right + fade, Math.max(0, t.left - r.left - fade));
    }
  }, [live, activeTab, active]);
  // THE ROW SHOWS WHERE TABS LIE PAST ITS EDGE (CURES LOOK B 1, unit (20)): on the live row, the side with tabs beyond the
  // edge is marked (`data-more-start`, `data-more-end`) and the sheet fades that edge into the paper; a side with nothing
  // beyond it is not marked. Look only: written straight to the row, no render, no tab's word, order or role moved.
  useLayoutEffect(() => {
    const rows = [subsRef.current, groupsRef.current].filter(Boolean);
    if (!live || !rows.length) return undefined;
    const marks = rows.map((row) => {
      const mark = () => {
        const max = row.scrollWidth - row.clientWidth;
        const at = Math.abs(row.scrollLeft);
        row.toggleAttribute('data-more-start', max > 1 && at > 1);
        row.toggleAttribute('data-more-end', max > 1 && at < max - 1);
      };
      mark();
      row.addEventListener('scroll', mark, { passive: true });
      return [row, mark];
    });
    const all = () => marks.forEach(([, mark]) => mark());
    const seen = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(all) : null;
    if (seen) rows.forEach((row) => seen.observe(row)); else window.addEventListener('resize', all);
    return () => {
      marks.forEach(([row, mark]) => row.removeEventListener('scroll', mark));
      if (seen) seen.disconnect(); else window.removeEventListener('resize', all);
    };
  }, [live, tabs.length, activeTab, groups.length, active]);
  if (!onGroup && !onTab) {
    return (
      <nav className="lk-tabs" aria-label="Dossier sections">
        <div className="lk-tabs__groups" role="tablist">
          {groups.map((g) => (
            <a key={g.id} role="tab" aria-selected={g.id === active} className={cx('lk-tabs__group', g.id === active && 'is-on')} href={`#${g.id}`}>{g.label}</a>
          ))}
        </div>
        <div data-blot-set className="lk-tabs__subs" role="tablist">
          {tabs.map((t) => (
            <a key={t.id} role="tab" aria-selected={t.id === activeTab} className={subClass(t)} href={`#${t.id}`}>{t.label}</a>
          ))}
        </div>
      </nav>
    );
  }
  const groupId = (id) => `${idPrefix}-group-${id}`;
  const tabId = (id) => `${idPrefix}-tab-${id}`;
  const tab = (key, on, className, id, onClick, label, controls) => (
    <Button key={key} role="tab" id={id} aria-selected={on} aria-controls={controls} tabIndex={on ? 0 : -1}
      className={cx(className, 'lk-tabs__tab--act')} style={AS_DRAWN} onClick={onClick}>{label}</Button>
  );
  return (
    <div className="lk-tabs">
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- roving tabIndex lives on the child tabs (WAI-ARIA tabs pattern, as the live strips); the tablist forwards the arrow keys but is not itself a focus stop */}
      <div className="lk-tabs__groups" role="tablist" aria-label="Dossier sections" ref={groupsRef}
        onKeyDown={onGroup ? onTabKeys(groups.map((g) => g.id), active, onGroup, groupId) : undefined}>
        {groups.map((g) => tab(g.id, g.id === active, cx('lk-tabs__group', g.id === active && 'is-on'), groupId(g.id),
          onGroup ? () => onGroup(g.id) : undefined, g.label))}
      </div>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- roving tabIndex lives on the child tabs (WAI-ARIA tabs pattern, as the live strips); the tablist forwards the arrow keys but is not itself a focus stop */}
      <div data-blot-set className="lk-tabs__subs" role="tablist" aria-label="Dossier pages" ref={subsRef}
        onKeyDown={onTab ? onTabKeys(tabs.map((t) => t.id), activeTab, onTab, tabId) : undefined}>
        {tabs.map((t) => tab(t.id, t.id === activeTab, subClass(t), tabId(t.id), onTab ? () => onTab(t.id) : undefined,
          t.label, `${idPrefix}-panel-${t.id}`))}
      </div>
    </div>
  );
}

/**
 * 14 · THE RATING WORD and its measure, by the owner's choice `measure`: 'none' (the word alone), 'boxes' (the word with
 * a short track of five boxes, filled to the level), 'rule' (the word with a graduated rule filled to the level). `level`
 * is the live bar's filled width in per-cent terms; a measure is drawn only where the live page draws a bar.
 */
export function Rating({ word, level = null, measure = DEVICE_CHOICES.measure }) {
  const shown = level == null || measure === 'none' ? null
    : measure === 'boxes'
      ? (
        <span className="lk-track" data-look-bar="track" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => <span key={i} className={cx('lk-track__box', i < boxesFor(level) && 'is-full')} />)}
        </span>
      )
      : (
        <span className="lk-scale" data-look-bar="rule" aria-hidden="true">
          <span className="lk-scale__fill" style={{ '--lk-level': `${level}%` }} />
        </span>
      );
  return <span className="lk-rating"><span className="lk-rating__word">{word}</span>{shown}</span>;
}

/**
 * THE SITUATION REGISTER: label (rubric small capitals), the rating (word, and its measure by `measure`), the sentence
 * where there is one; a hairline between rows; on a phone each row stacks.
 */
export function SituationRegister({ rows, measure = DEVICE_CHOICES.measure }) {
  return curlyNode(
    <table className="lk-situation">
      <tbody>
        {rows.map((r) => (
          <tr key={r.label}>
            <th scope="row">{labelWords(r.label)}</th>
            <td><Rating word={r.word} level={r.level ?? null} measure={measure} /></td>
            <td className="lk-situation__note">{named(r.note)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** THE QUOTATION: indented italic lines, no rule at its left. */
export function Quotation({ lines }) {
  return curlyNode(<blockquote className="lk-quote">{lines.map((t, k) => <p key={k}>{named(t)}</p>)}</blockquote>);
}

/**
 * THE FEINT FIELD: a writing field on feint rules (in slate inside an `lk-slate` block), its hint as the placeholder.
 * Handed a `value` and an `onChange` (LOOK NOTES C 1, T-24 point 5 (a), additive) it is the caller's controlled field;
 * handed neither, it is drawn exactly as before. Handed `grow` (CURES LOOK 3, the owner's words of 2026-12-16: the notes "should
 * theoretically be infinite and extend the bottom of the paper") it grows with its text: no scroll inside it and no drag handle,
 * its height its text's, never less than its rows; handed `maxLength`, it stops there. Without them, as before.
 */
export function FeintField({ className = '', labelledBy, placeholder, rows = 8, value, onChange, onBlur, grow = false, maxLength }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!grow || !el) return undefined;
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [grow, value]);
  return <textarea ref={ref} className={cx('lk-feint', grow && 'lk-feint--grow', className)} aria-labelledby={labelledBy}
    placeholder={placeholder} rows={rows} value={value} onChange={onChange} onBlur={onBlur} maxLength={maxLength} />;
}

const LABEL = Object.freeze({ letter: 8.5, gap: 8 }); // a label's letters at 14 px, and the least air between two, in pixels
/** The narrowest line each form is drawn on, in pixels (the page's own container rule at 40rem parts the two). */
const LINE = Object.freeze({ phone: 256, desk: 560 });

/**
 * Each label's row: 1, 2, ... below the line, -1, -2, ... above it, so that no two in a row meet, nor the line's own first and
 * last words, which stand in the first row above. @param {ReadonlyArray<{ at: number, chars?: number }>} points
 * @param {number} width the line's own width @param {string} from @param {string} to @returns {number[]}
 */
export function rowsOf(points, width, from, to) {
  const half = (chars) => (chars * LABEL.letter + LABEL.gap) / 2;
  /** @type {Record<number, Array<[number, number]>>} */
  const taken = { [-1]: [[-16, String(from).length * 11], [width + 16 - String(to).length * 12, width + 16]] };
  const order = points.map((p, k) => k).sort((a, b) => points[a].at - points[b].at);
  const rows = points.map(() => 1);
  let before = null;
  for (const k of order) {
    const x = points[k].at * width; const h = half(points[k].chars ?? 4);
    const free = (row) => (taken[row] || []).every(([a, b]) => x + h <= a || x - h >= b);
    const close = before && x - before.x < h + before.h;
    const first = close && before.row > 0 ? -1 : 1;
    let row = first;
    for (let n = 1; !free(row); n += 1) row = (Math.floor(n / 2) + 1) * (n % 2 ? -first : first);
    (taken[row] ||= []).push([x - h, x + h]);
    rows[k] = row; before = { x, h, row };
  }
  return rows;
}

/**
 * THE TIMELINE (the chair's L3): one plain ruled line from its first word to its last, a tick and its label at each point,
 * no colour; `points` = [{ at, label, chars }] with `at` from 0 (the left end) to 1 (the right) and `chars` the letters of its
 * label; `legend` = plain words beneath it. NO LABEL STANDS ON ANOTHER: where two stand close they are set above and below the
 * line by turns, as the printed dossier sets them, and a third that still meets one of them stands one row further out. The
 * rows are worked out for a phone's line and for a desk's, and the sheet draws the one that fits (`rowsOf`).
 */
export function Timeline({ from, to, points, legend = [] }) {
  const phone = rowsOf(points, LINE.phone, from, to);
  const desk = rowsOf(points, LINE.desk, from, to);
  const room = { '--lk-up-phone': Math.max(1, ...phone.map((r) => -r)) - 1, '--lk-down-phone': Math.max(1, ...phone) - 1,
    '--lk-up-desk': Math.max(1, ...desk.map((r) => -r)) - 1, '--lk-down-desk': Math.max(1, ...desk) - 1 };
  return curlyNode(
    <figure className="lk-timeline" style={room}>
      <div className="lk-timeline__track">
        <span className="lk-timeline__end lk-timeline__end--from">{from}</span>
        {points.map((p, k) => (
          <span key={k} className="lk-timeline__tick" style={{ '--lk-at': `${Math.round(p.at * 1000) / 10}%`, '--lk-row-phone': phone[k], '--lk-row-desk': desk[k] }}>{p.label}</span>
        ))}
        <span className="lk-timeline__end lk-timeline__end--to">{to}</span>
      </div>
      {legend.length > 0 && <CommaLine items={legend} />}
    </figure>
  );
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

/**
 * A FOLD OPENED (NO FOLDS 1; the owner's words of 2026-12-21: "Remember there are no collapsible in the dossier."): what a
 * fold held, always shown. A summary given as words is a quiet label in the kit's form for a label (`lk-entry__label`); a
 * summary given as an entry's line stands as that line. No control, no mark, no border; the fold's class names stay, so a
 * sheet that places the summary or the body still matches.
 */
export function Unfolded({ summary, children }) {
  return curlyNode(
    <div className="lk-fold lk-fold--open">
      {typeof summary === 'string'
        ? <p className="lk-fold__summary lk-entry__label">{summary}</p>
        : <div className="lk-fold__summary">{summary}</div>}
      <div className="lk-fold__body">{children}</div>
    </div>
  );
}

/**
 * A SECTION OF A SETTLEMENT'S PAGE (F2, the proving Economics tab, 2026-12-05). IT DOES NOT FOLD (CURES AFTER 12, unit C7; the
 * owner's words of 2026-12-19: "sections in the dossier itself are collapsible. They should not be. Remove those."; Z-15 point
 * 5): a plain heading at the head size (no "?" beside it: the owner's order of 2026-12-21), over a body that always stands. The
 * head is no control and draws no fold's mark. The head's line and the body keep their class names (`lk-secfold__summary`,
 * `lk-secfold__body`) so that a sheet placing a mark in the head's line still matches, and the heading keeps its id (the
 * bookmark's section links go to it). An `open` handed by a tab is no longer read: every section stands open.
 */
export function SectionFold({ head, id, headCase = DEVICE_CHOICES.headCase, children }) {
  return curlyNode(
    <div className="lk-secfold">
      <div className="lk-sechead lk-secfold__summary">
        <h2 className="lk-sechead__text" id={id}>{typeof head === 'string' ? headIn(head, headCase) : head}</h2>
      </div>
      <div className="lk-secfold__body">{children}</div>
    </div>
  );
}

/**
 * A HINT'S PANEL STAYS INSIDE THE WINDOW (unit K6, E-71 point 5 (c)): when a verb's hint is shown (a pointer in, the focus
 * in), it is placed by the "?"'s own measure (`pillTipPlace`, its horizontal part): as wide as its words or the window less
 * 8 px a side, moved left or right so that the whole panel lies 8 px inside the window. Where it fits as it stands it keeps
 * no offset and its own width, so the sheet's own values hold (`left: 0`, `max-width: 18rem`). The main verb's hint, static
 * under the verb, is never placed.
 * @param {{ currentTarget: HTMLElement }} event
 */
function placeHint(event) {
  const line = event.currentTarget;
  const tip = line && line.querySelector(':scope > .lk-verb__hint');
  if (!tip || typeof window === 'undefined') return;
  tip.style.removeProperty('--lk-hint-width');
  tip.style.removeProperty('--lk-hint-x');
  const q = line.getBoundingClientRect();
  const r = tip.getBoundingClientRect();
  const at = pillTipPlace(q, { width: r.width, height: r.height }, { width: window.innerWidth, height: window.innerHeight });
  if (at.width < r.width) tip.style.setProperty('--lk-hint-width', `${at.width}px`);
  if (at.left !== q.left) tip.style.setProperty('--lk-hint-x', `${at.left - q.left}px`);
}

/**
 * A quiet text control (a verb the page offers), set as an instrument, never a box. HANDED AN ADDRESS (`href`) it draws
 * an anchor, as it always has. HANDED AN ACTION (`onAction`, unit K2) it draws a real button with the same drawing (the
 * house's Button, its box unset, as the "?" is), and it can carry what the live rail and bar carry: `disabled` and `busy`
 * (inert, and no spinner: a busy verb's words are the caller's); `main` (the heaviest verb); `hint`, its description under the live
 * rail's own name `{id}-hint`, shown under the main verb and on hover or focus for the rest; `cost`, said beside it;
 * `note`, a state said in words beside it ("Available at launch"), small, in the launch hue, no box; `pressed` (one of a
 * selection); `expanded` and `controls` (what opens a set); `haspopup`. Cost, note and hint are its description; its
 * name is its words alone.
 */
export function Verb({ children, launch = false, href = '#', onAction = null, id = null, main = false, hint = null,
  cost = null, note = null, disabled = false, busy = false, pressed, expanded, controls, haspopup }) {
  const words = <span className="lk-verb__text">{children}</span>;
  if (!onAction) return <a className={cx('lk-verb', launch && 'lk-verb--launch')} href={href}>{words}</a>;
  const name = id || `verb-${slugify(typeof children === 'string' ? children : String(hint || note || 'verb'), { max: 48 })}`;
  const parts = [cost && ['cost', cost], note && ['note', note], hint && ['hint', typeof hint === 'string' ? townPrinted(hint) : hint]].filter(Boolean);
  const button = (
    <Button className={cx('lk-verb', 'lk-verb--act', launch && 'lk-verb--launch', main && 'lk-verb--main')} style={AS_DRAWN}
      onClick={onAction} disabled={disabled || busy} aria-pressed={pressed} aria-expanded={expanded}
      aria-controls={controls} aria-haspopup={haspopup}
      aria-describedby={parts.length ? parts.map(([k]) => `${name}-${k}`).join(' ') : undefined}>{words}</Button>
  );
  if (!parts.length) return button;
  return (
    <span className={cx('lk-verbline', main && 'lk-verbline--main')} onPointerEnter={hint && !main ? placeHint : undefined}
      onFocus={hint && !main ? placeHint : undefined}>
      {button}
      {parts.map(([k, v]) => <span key={k} id={`${name}-${k}`} className={`lk-verb__${k}`}>{v}</span>)}
    </span>
  );
}
