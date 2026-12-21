import { Fragment } from 'react';
import { slugify } from '../../../../kernel/slugify.js';
import { LookPage, SampleSheet, SampleNote, SectionHead, GroupLabel, Fold, Voice, labelWords } from './LookPrimitives.jsx';
import { TOWNS, nodeOf, ownRuns, runsOf, wordsOf, hasFlag } from './townWords.js';

/**
 * S5 · PEOPLE (the NPCs tab), the owner's page (the LOOK SAMPLES seat, 2026-12-05). Entries under group labels: each person
 * one line across the full measure ("Name, role · house · standing"), the quotation beneath, and the fold whose body holds
 * the opened particulars as run-in lines one size smaller, held to the reading measure. Every word is the fixture town's
 * printed People outline (printed.people.ownerTree); the comma after the name and the interpunct before the house are
 * set by the stylesheet, not added as words.
 */

const isRun = Array.isArray;
const slug = (s) => slugify(s);
/** A label is read as its words alone ("Temperament"); the owner's colon is printed by the kit's labelWords (E-124 point 4). */
const unColon = (label) => label.replace(/\s*:\s*$/, '');

/**
 * UNIT 6, A CARD SAYS A THING ONCE (the owner's order of unit 2, read by the sixteenth chair as a rule, 2026-12-06; his word
 * to build given): the card's rows, less what the card already says.
 *  KIND 2 · the head keeps its standing ("first of Merchant Guilds"); the "Standing" row drops those words and keeps the
 *    rest ("the strongest power here"); where nothing is left, the row does not print. A row that does not open with the
 *    head's standing is kept whole.
 *  KIND 3 · where Temperament and Disposition carry the same word, one row, "Temperament"; where they differ, both print.
 * Only removes: no word is added or changed.
 */
export function onceOnCard(items, standing) {
  const text = (it) => (it.values || []).map((r) => r[0]).join(' ').trim();
  const temper = items.find((it) => it.label === 'Temperament');
  return items.flatMap((it) => {
    if (it.label === 'Disposition' && temper && text(it).toLowerCase() === text(temper).toLowerCase()) return [];
    if (it.label === 'Standing' && standing && it.values?.length === 1 && it.values[0][0].startsWith(standing)) {
      const rest = it.values[0][0].slice(standing.length).replace(/^\s*[,;·]?\s*/, '');
      return rest ? [{ ...it, values: [[rest, ...it.values[0].slice(1)]] }] : [];
    }
    return [it];
  });
}

/** One person's node, read into its line, its quotation and its particulars (in the live order). */
function personOf(node) {
  const kids = node.c;
  const line = nodeOf(kids, 'npc-card-line');
  const lineRuns = ownRuns(line);
  const dot = lineRuns.find((r) => r[0] === '·') || null;
  const standing = dot ? lineRuns[lineRuns.indexOf(dot) + 1]?.[0] ?? null : null;
  const voice = nodeOf(line?.c || [], 'card-voice');
  const by = voice ? nodeOf(voice.c, 'card-voice-by') : null;
  const items = [];
  let cur = null;
  const rest = kids.filter((x) => isRun(x) || (x.k !== 'button' && x.k !== 'npc-card-line'));
  rest.forEach((x, j) => {
    if (!isRun(x)) {
      const r = runsOf(x);
      cur = null;
      if (hasFlag(r[0], 'b')) items.push({ label: unColon(r[0][0]), values: r.slice(1) });
      else items.push({ sentence: r });
      return;
    }
    const nextIsColon = isRun(rest[j + 1]) && rest[j + 1][0] === ':';
    if (hasFlag(x, 'b') || (nextIsColon && !hasFlag(x, 'i'))) {
      cur = { label: unColon(x[0]), values: [] };
      items.push(cur);
    } else if (x[0] === ':' && cur && !cur.values.length) return; // the label's colon, its own run, is read here and printed by labelWords
    else if (cur) cur.values.push(x);
  });
  return {
    id: node.k.replace(/^#/, ''),
    name: runsOf(nodeOf(kids, 'button'))[0][0],
    house: wordsOf(nodeOf(line?.c || [], 'npc-institution-door')),
    dot: dot?.[0] ?? null,
    standing,
    role: wordsOf(nodeOf(line?.c || [], 'npc-role')),
    voice: voice ? { words: ownRuns(voice).map((r) => r[0]).join(' '), by: by ? wordsOf(by) : null } : null,
    items: onceOnCard(items, standing),
  };
}

/** The live People tab, read from its outline into the blocks it prints, in its order. */
export function peopleOf(tree) {
  const pill = nodeOf(tree, 'info-pill');
  const out = { count: tree[0][0], head: tree[1][0], pill: pill ? wordsOf(nodeOf(pill.c, 'info-pill-text')) : null, groups: [] };
  for (const x of tree.slice(2)) {
    if (isRun(x)) continue;
    if (x.k === 'button') {
      const r = ownRuns(x).filter((y) => y[0] !== '▲' && y[0] !== '▼');
      out.groups.push({ name: r[0][0], count: r.slice(1).map((y) => y[0]), people: [] });
    } else if (x.k.startsWith('#dossier-npc-')) out.groups[out.groups.length - 1].people.push(personOf(x));
  }
  return out;
}

/** Runs set side by side, each its own text (a run that opens with punctuation is set close to the one before). */
function Runs({ runs }) {
  return runs.map((r, k) => (
    <Fragment key={k}>
      {k > 0 && !/^[,.;:)]/.test(r[0]) && ' '}
      <span className={hasFlag(r, 'i') ? 'lk-i' : undefined}>{r[0]}</span>
    </Fragment>
  ));
}

function PersonLine({ p }) {
  return (
    <p className="lk-entry__lead lk-people-line">
      <a className="lk-entry__name" href={`#${p.id}`}>{p.name}</a>
      {p.role && <span className="lk-people-role">{p.role}</span>}
      {p.house && <span className="lk-people-house"><a href={`#institution-${slug(p.house)}`} aria-label={`Go to ${p.house}`}>{p.house}</a></span>}
      {p.dot && <> <span className="lk-people-dot">{p.dot}</span> <span className="lk-people-standing">{p.standing}</span></>}
    </p>
  );
}

function Person({ p, open }) {
  const summary = (
    <>
      <PersonLine p={p} />
      {p.voice && (
        <Voice words={p.voice.words} by={p.voice.by} own={p.name} />
      )}
    </>
  );
  return (
    <section id={p.id} className="lk-entry lk-people-person">
      <Fold summary={summary} open={open}>
        <div className="lk-people-fold">
          {p.items.map((it, k) => (it.sentence
            ? <p key={k} className="lk-entry__line lk-people-sentence"><Runs runs={it.sentence} /></p>
            : (
              <p key={k} className="lk-entry__line">
                <span className="lk-entry__label">{labelWords(it.label)}</span>
                {' '}<Runs runs={it.values} />
              </p>
            )))}
        </div>
      </Fold>
    </section>
  );
}

/** The People page itself; each group carries its address (F3: the list takes the groups where the tab has four or more). */
export function PeoplePage({ t, name }) {
  return (
    <LookPage main label={`${name}: People`}>
      <section className="lk-block lk-people">
        <SectionHead pill={t.pill} id="people-figures"><span className="lk-people-count">{t.count}</span> {t.head}</SectionHead>
        <input className="lk-search lk-people-filter" aria-label="Filter by name, role, or power" placeholder="Filter by name, role, or power…" readOnly />
        {t.groups.map((g) => (
          <div className="lk-people-group" id={`people-group-${slug(g.name)}`} key={g.name}>
            <GroupLabel count={g.count.map((c, k) => <span key={k}>{c}</span>)}>{g.name}</GroupLabel>
            {g.people.map((p, k) => <Person key={p.id} p={p} open={k === 0} />)}
          </div>
        ))}
      </section>
    </LookPage>
  );
}

export default function LookPeople({ townId, part }) {
  const town = TOWNS[townId];
  const t = peopleOf(town.printed.people.ownerTree);
  const name = ownRuns(nodeOf(town.printed.overview.ownerTree, 'overview-identity-row'))[0]?.[0] || townId;
  const persons = t.groups.reduce((a, g) => a + g.people.length, 0);
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`S5 · People · ${name} (${townId}), the owner's page, a pipeline-born fixture town`}>
      <p>The page's words are this town's printed People tab (the fixture's outline: {persons} {persons === 1 ? 'person' : 'people'} in {t.groups.length} {t.groups.length === 1 ? 'group' : 'groups'}), in its order of blocks, groups and people. The live page prints every fold opened; here the first person of each group is opened and the rest are closed, their words still on the page.</p>
      <p>Each person is one entry across the full measure: the name (a link to the entry), the role, the house (a link), the standing. The live card prints house · standing, then the role beneath; the line here borrows the game books' order inside an entry ("Name, role · house · standing"). The comma after the name and the interpunct before the house are drawn by the stylesheet; the interpunct before the standing is the page's own. The quotation stands beneath, with no byline: on a person's own card the byline would repeat the name one line above it (a quote spoken by anyone else keeps its byline). The fold holds the particulars as run-in lines one size smaller, held to about 75 characters a line.</p>
      <p>Today's coloured left stripes are not drawn: the group label (small capitals between hairlines, the count after it in the page's own brackets) carries the grouping. The fold arrows (▲ ▼) are glyph-only controls and are dropped; the fold's own mark stands at the line's end. The filter field is a ruled slip; its words (aria-label and placeholder) are read from the source (NPCsTab.jsx), not the fixture. The live head's Reroll verb is not in the fixture and is not drawn.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`S5 ${townId}`}>
      <PeoplePage t={t} name={name} />
    </SampleSheet>
  );
}
