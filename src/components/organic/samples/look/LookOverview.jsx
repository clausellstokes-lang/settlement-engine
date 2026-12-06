import { LookPage, SampleSheet, SampleNote, Forms, SheetHead, SectionHead, Entry, ClerksWord, CommaLine, FieldList,
  IndexTabs, Verb, LookRule , SituationRegister, Quotation} from './LookPrimitives.jsx';
import { TOWNS, nodeOf, ownRuns, runsOf, wordsOf, hasFlag } from './townWords.js';
import { landing } from '../../../../copy/landing.js';

/**
 * S1 · THE FRAME WITH OVERVIEW (the LOOK SAMPLES seat, 2026-12-05). The quiet page under the dark header bar and the purple
 * launch skin, which stay by the owner's rulings. Every word on the page is the fixture town's printed Overview, except the
 * frame's own words (read from the source at this lane's tip: OutputContainer's tab labels, the header bar's verbs, the
 * search slip, the first-visit notes of src/copy/en.js, the foot's two verbs), which the sample's note names.
 */

/** The live Overview, read from its outline into the blocks it prints, in its order. */
export function overviewOf(tree) {
  const top = tree;
  const idRow = nodeOf(top, 'overview-identity-row');
  const idRuns = ownRuns(idRow);
  const facts = (idRow?.c || []).filter((x) => !Array.isArray(x) && x.k === 'overview-identity-fact')
    .map((f) => runsOf(f).map((r) => r[0]).filter((t) => t !== '·').join(' '));
  const idLine = ownRuns(nodeOf(top, 'overview-identity-line')).map((r) => r[0]);
  const out = {
    name: idRuns[0]?.[0], kind: idRuns[1]?.[0], facts,
    culture: idLine[0], governedBy: idLine[1], government: idLine[2],
    quote: null, tags: [], place: null, crisis: null, health: null, siteLines: [], tensions: null, origin: null,
  };
  let i = top.indexOf(nodeOf(top, 'overview-identity-line')) + 1;
  for (; i < top.length; i++) {
    const x = top[i];
    if (Array.isArray(x)) { out.tags.push(x[0]); continue; }
    if (x.k === 'p' && !out.quote) { out.quote = runsOf(x).map((r) => r[0]).join(''); continue; }
    if (x.k === 'overview-place') {
      const r = runsOf(x); out.place = { head: r[0][0], words: r.slice(1).map((y) => y[0]).join(' ') }; continue;
    }
    if (x.k === 'overview-crisis-pointer') {
      const r = runsOf(x); out.crisis = { label: r[0][0], name: r[1][0], verb: r[2][0], lines: [] }; continue;
    }
    if (out.crisis && !out.health && (x.k === 'p' || x.k === 'overview-crisis-pressure')) { out.crisis.lines.push({ words: wordsOf(x), i: hasFlag(runsOf(x)[0], 'i') }); continue; }
    if (x.k !== 'p' && nodeOf(x.c, 'button') && runsOf(nodeOf(x.c, 'button')).some((r) => hasFlag(r, 'h'))) {
      // A folding section: its head is the fold's button, its "?" pill beside it, its body the rest.
      const kids = x.c;
      const btn = nodeOf(kids, 'button');
      const head = runsOf(btn)[0][0];
      const pillNode = nodeOf(kids, 'info-pill');
      const pill = pillNode ? wordsOf(nodeOf(pillNode, 'info-pill-text')) : null;
      const body = kids.filter((y) => y !== btn && y !== pillNode);
      if (!out.health) out.health = { head, pill, rows: healthRows(body) };
      else if (!out.tensions) out.tensions = { head, pill, items: tensionItems(body) };
      else out.origin = { head, lines: runsOf(body).map((r) => r[0]) };
      continue;
    }
    if (x.k === 'overview-site-lines') { out.siteLines = runsOf(x).map((r) => r[0]); continue; }
  }
  return out;
}

function healthRows(body) {
  const rows = [];
  for (let j = 0; j < body.length; j++) {
    const y = body[j];
    if (!Array.isArray(y) && y.bl && !y.c.some((z) => !Array.isArray(z) && z.bl)) {
      const r = runsOf(y); rows.push({ label: r[0][0], word: r[1][0], note: r[2]?.[0] || null, stripe: y.bl });
    } else if (!Array.isArray(y) && y.c.some((z) => !Array.isArray(z) && z.bl)) {
      rows.push(...healthRows(y.c));
    } else if (Array.isArray(y) && Array.isArray(body[j + 1]) && body[j + 2] && !Array.isArray(body[j + 2]) && body[j + 2].w != null) {
      rows.push({ label: y[0], word: body[j + 1][0], level: body[j + 2].w }); j += 2;
    }
  }
  return rows;
}

function tensionItems(body) {
  const items = [];
  let cur = null;
  for (let j = 0; j < body.length; j++) {
    const y = body[j];
    if (Array.isArray(y) && y[0] === '▸') { cur = { kind: 'tension', words: null, parties: [] }; items.push(cur); continue; }
    if (Array.isArray(y) && hasFlag(y, 'b') && body[j + 1]?.[0] === 'vs') {
      cur = { kind: 'conflict', a: y[0], vs: 'vs', b: body[j + 2][0], word: body[j + 3][0], words: null }; items.push(cur); j += 3; continue;
    }
    if (!Array.isArray(y) && y.k === 'p') { cur.words = wordsOf(y); continue; }
    if (Array.isArray(y) && cur?.kind === 'tension') cur.parties.push(y[0]);
  }
  return items;
}

function Head({ o, order }) {
  const kind = <span className="lk-cap">{o.kind}</span>;
  const [pop, ...rest] = o.facts;
  const gov = <><span className="lk-head__label">{o.governedBy}</span>{o.government}</>;
  const parts = { kind, population: pop, government: gov, rest: rest.map((f) => <span className="lk-cap">{f}</span>) };
  const lines = (
    <>
      <p className="lk-head__line">{o.culture}{order !== 'book' && <> {gov}</>}</p>
      {o.quote && <p className="lk-head__line lk-i">{o.quote}</p>}
      {o.tags.length > 0 && <CommaLine items={o.tags} />}
    </>
  );
  return <SheetHead name={o.name} parts={parts} order={order} lines={lines} />;
}

function OverviewPage({ o }) {
  return (
    <LookPage main label={`${o.name}: Overview`}>
      <Head o={o} order="today" />
      <section className="lk-block">
        <SectionHead>{o.place.head}</SectionHead>
        <div className="lk-prose"><p className="lk-dropcap">{o.place.words}</p></div>
      </section>
      {o.crisis && (
        <section className="lk-block lk-block--crisis">
          <LookRule variant="rubric" />
          <p className="lk-crisis-line"><ClerksWord>{o.crisis.label}</ClerksWord> <span className="lk-crisis-name">{o.crisis.name}</span> <Verb href="#crisis">{o.crisis.verb}</Verb></p>
          <div className="lk-prose lk-detail">{o.crisis.lines.map((l, k) => <p key={k} className={l.i ? 'lk-i' : undefined}>{l.words}</p>)}</div>
        </section>
      )}
      <section className="lk-block">
        <SectionHead pill={o.health.pill}>{o.health.head}</SectionHead>
        <SituationRegister rows={o.health.rows} measure="none" />
        {o.siteLines.length > 0 && <div className="lk-prose lk-detail lk-site">{o.siteLines.map((t, k) => <p key={k} className="lk-i">{t}</p>)}</div>}
      </section>
      <section className="lk-block">
        <SectionHead pill={o.tensions.pill}>{o.tensions.head}</SectionHead>
        {o.tensions.items.map((t, k) => (t.kind === 'conflict'
          ? <Entry key={k} name={<>{t.a} {t.vs} {t.b}</>} word={t.word}><p>{t.words}</p></Entry>
          : <Entry key={k} name={<span className="lk-entry__plain">{t.words}</span>}><CommaLine items={t.parties} /></Entry>))}
      </section>
      <section className="lk-block">
        <SectionHead>{o.origin.head}</SectionHead>
        <Quotation lines={o.origin.lines} />
      </section>
    </LookPage>
  );
}

const CALLOUTS = [
  ['Why this town hangs together', 'The captain is corrupt because the wall fund is short. Towns hang together when their problems explain each other.'],
  ['Why this is a session', 'If the salt road closes, this town runs out in 11 days. That’s a session. Supply chains aren’t flavor, they’re fuel.'],
  ['Where hooks come from', 'This hook came from the tension above, not a random table. That’s the difference between a simulator and a roller.'],
];

export function LookFrame({ town, o, children, tab = 'overview', group = 'summary', f1 = false, callouts = true, barExtra = null }) {
  const groups = Object.entries(town.frame.groups).map(([id, g]) => ({ id, label: g.label }));
  // F3 (the section list, 2026-12-06) draws the frame round the Systems group's Economics: its sub-tabs are the group's own,
  // in the live order (OutputContainer :: TAB_GROUPS, the fixture's frame.groups), each under its live label.
  const subs = group === 'summary'
    ? [['overview', 'Overview'], ['crisis', 'Crisis', true], ['substrate', 'Foundations'], ['plot_hooks', 'Plot Hooks']]
      .map(([id, label, crisis]) => ({ id, label: town.frame.labels[id] || label, crisis }))
    : town.frame.groups[group].tabs.map((id) => ({ id, label: town.frame.labels[id] }));
  return (
    <div className="lk-frame">
      <div className={f1 ? "lk-bar lk-bar--f1" : "lk-bar"}>
        <Verb>Back</Verb>
        <div className="lk-bar__id"><span className="lk-bar__name">{o.name}</span><span className="lk-bar__sub">{o.kind} · pop. {o.facts[0].replace(/ pop\.$/, '')}</span></div>
        {f1 ? (
          <>
            {/* F1 (the chair's L4): at desk width the three verbs stand in the bar; on a phone they stay behind the live
                header's "⋯" button (aria-label "More draft actions"; its menu "Draft actions", as the live header names them). */}
            <div className="lk-bar__verbs"><Verb>How this was simulated</Verb><Verb>Regenerate draft</Verb><Verb>New Draft</Verb></div>
            <details className="lk-bar__more">
              <summary aria-label="More draft actions"><span aria-hidden="true">⋯</span></summary>
              <div className="lk-bar__menu" role="group" aria-label="Draft actions"><Verb>How this was simulated</Verb><Verb>Regenerate draft</Verb><Verb>New Draft</Verb></div>
            </details>
          </>
        ) : <><Verb>How this was simulated</Verb><Verb>Regenerate draft</Verb><Verb>New Draft</Verb></>}
        {barExtra}
      </div>
      <div className="lk-page lk-page--frame oc-surface" data-look-page="">
        <input className="lk-search" placeholder="Search this dossier" aria-label="Search this dossier" readOnly />
        <IndexTabs groups={groups} active={group} tabs={subs} activeTab={tab} />
        {callouts && <div className="lk-callouts"><FieldList rows={CALLOUTS.map(([label, value]) => ({ label, value }))} /></div>}
        {callouts && <p className="lk-dismiss"><Verb>Got it ×</Verb></p>}
      </div>
      {children}
      <div className="lk-page lk-page--frame oc-surface lk-frame__foot" data-look-page="">
        <Verb>{landing.brief.save}</Verb><Verb launch>Export PDF</Verb>
      </div>
    </div>
  );
}


export default function LookOverview({ townId, f1 = false, part }) {
  if (f1) return <LookOverviewF1 townId={townId} part={part} />;
  const town = TOWNS[townId];
  const o = overviewOf(town.printed.overview.ownerTree);
  const heads = [o.health.head, o.tensions.head, o.origin.head];
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`S1 · The frame with Overview · ${o.name} (${townId}), the owner's page, a pipeline-born fixture town`}>
      <p>The page's words are this town's printed Overview (the fixture's outline, every fold opened). The frame's words are read from the source at the lane's tip, not the fixture: the header bar's verbs, the search slip, the tab labels, the three first-visit notes (src/copy/en.js), and the foot's two verbs (the save verb from the house copy, src/copy/landing.js). The arrow painting above and the site's footer below are unchanged and are not drawn here.</p>
      <p>Below the page: the sheet head in two orders, the situation register's rating in three forms, and the heads in sentence case (each vetoable). The page itself uses today's order, the word alone and today's heads.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`S1 ${townId}`}>
      <LookFrame town={town} o={o}><OverviewPage o={o} /></LookFrame>
      <SampleNote title="The sheet head in two orders (roadmap 6.5)" />
      <div style={{ '--lk-forms': 2 }}>
        <Forms forms={[
          { label: 'Today’s order', body: <LookPage><Head o={o} order="today" /></LookPage> },
          { label: 'Kind and size, government, population (the game books’ order)', body: <LookPage><Head o={o} order="book" /></LookPage> },
        ]} />
      </div>
      <SampleNote title="The rating in three forms (roadmap 6.3): a measure only where the live page draws a bar" />
      <Forms forms={[
        { label: 'The word alone', body: <LookPage><SituationRegister rows={o.health.rows} measure="none" /></LookPage> },
        { label: 'The word with a short track of boxes', body: <LookPage><SituationRegister rows={o.health.rows} measure="boxes" /></LookPage> },
        { label: 'The word with a graduated rule', body: <LookPage><SituationRegister rows={o.health.rows} measure="rule" /></LookPage> },
      ]} />
      <SampleNote title="The heads in sentence case (roadmap 6.4, vetoable)" />
      <div style={{ '--lk-forms': 2 }}>
        <Forms forms={[
          { label: 'Today', body: <LookPage>{heads.map((h) => <SectionHead key={h}>{h}</SectionHead>)}</LookPage> },
          { label: 'Sentence case', body: <LookPage>{heads.map((h) => <SectionHead key={h} headCase="sentence">{h}</SectionHead>)}</LookPage> },
        ]} />
      </div>
    </SampleSheet>
  );
}

/** F1 · the chair's L4 on a new page beside S1 (the S1 pages stay as the owner was shown them). */
function LookOverviewF1({ townId, part }) {
  const town = TOWNS[townId];
  const o = overviewOf(town.printed.overview.ownerTree);
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`F1 · The frame with Overview · ${o.name} (${townId}), after the chair's look (L4); S1 beside it is unchanged`}>
      <p>L4 · On a phone the header bar keeps its three verbs behind the live header's “⋯” button, as today; at desk width they stand in the bar. Open it on a phone to see the menu.</p>
      <p>Beside it: <a href={`./look-overview-${townId}.html`}>S1 as the owner was shown it</a>.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`F1 S1 ${townId}`}>
      <LookFrame town={town} o={o} f1><OverviewPage o={o} /></LookFrame>
    </SampleSheet>
  );
}
