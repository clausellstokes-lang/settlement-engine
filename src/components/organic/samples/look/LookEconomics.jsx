import { LookPage, SampleSheet, SampleNote, Forms, SectionHead, ClerksWord, FieldList, Account, Schedule, Roll,
  CommaLine, MarkKey, Rating, GroupLabel } from './LookPrimitives.jsx';
import { TOWNS, hasFlag, wholeShares } from './townWords.js';
import { slugify } from '../../../../kernel/slugify.js';

/**
 * S3 · ECONOMICS (the LOOK SAMPLES seat, 2026-12-05). The live Economics tab, block by block in its order, set in the
 * roadmap's devices: the head a field list; Income Sources an account; the trade lists rolls; Food Security an account;
 * Economic Flows a schedule; the owner's Shadow Economy as it prints. Two states: 'owner' (printed.economics.owner) and
 * 'players' (printed.economics.players, the stamped page). Every word on the main page is a run of that state; the
 * figures that are not runs (the owner's sum, the players' shares) are computed here from the rows the page prints.
 */

const B = (r) => !!r && hasFlag(r, 'b');
const I = (r) => !!r && hasFlag(r, 'i');
const T = (r) => (r ? r[0] : '');
const FOLD = ['▲', '▼'];
const NUM = /^[\d,]+$/;
const FIELD = ['From', 'Via', 'Outputs'];
/** The icon glyphs the live page sets before a standing word or a filter word (dropped: no icons on the page). */
const unglyph = (s) => s.replace(/^[✓○]\s*/, '');
const sentence = (r) => !!r && /\.$/.test(T(r)) && T(r).includes(' ');

/**
 * Where the frozen runs alone cannot say it: the imports the live tab draws in the terrain's red (read from the live tab's
 * shot of the same town; the fixture keeps no terrain list), and how many trailing runs of a town's Food Security block the
 * live tab prints after the place of Economic Flows (EconomicsTab.jsx :: craftReasonLine, drawn under the flows; a town
 * without flows keeps it in the run list after the food lines).
 */
const AFTER_FLOWS = { city: 0, thorp: 1 };

/** The tab's flat runs, cut at its section heads; the "?" pill's words kept with its head, the fold glyphs dropped. */
function sectionsOf(runs) {
  const out = [{ head: null, pill: null, runs: [] }];
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    if (hasFlag(r, 'h')) {
      if (FOLD.includes(T(r))) continue;
      if (T(r) === '?') { out[out.length - 1].pill = T(runs[i + 1]); i++; continue; }
      out.push({ head: T(r), pill: null, runs: [] });
      continue;
    }
    out[out.length - 1].runs.push(r);
  }
  return out;
}

function headOf(runs) {
  const h = { rating: null, ratingNote: null, rows: [], under: [] };
  const lastItalic = runs.map(I).lastIndexOf(true);
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    if (i === lastItalic) { h.under.push(T(r)); continue; }
    if (B(r) && !h.rating) { h.rating = T(r); if (I(runs[i + 1])) { h.ratingNote = T(runs[i + 1]); i++; } continue; }
    if (B(r)) { h.rows.push({ label: T(r), value: T(runs[i + 1]), labelled: true }); i++; continue; }
    h.rows.push({ label: '', value: T(r) });
  }
  return h;
}

function incomeOf(runs) {
  const rows = []; let closing = null;
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    if (B(r) && NUM.test(T(r)) && T(runs[i + 1]) === '%') {
      const row = { figure: T(r), unit: '%', word: null, name: null, about: null };
      i += 2;
      if (B(runs[i]) && B(runs[i + 1]) && !NUM.test(T(runs[i + 1]))) { row.word = T(runs[i]); i++; }
      row.name = T(runs[i]);
      if (runs[i + 1] && !B(runs[i + 1]) && !I(runs[i + 1])) { row.about = T(runs[i + 1]); i++; }
      rows.push(row);
      continue;
    }
    if (I(r)) closing = T(r);
  }
  return { rows, closing };
}

function tradeOf(runs, marks = null) {
  const t = { exports: null, imports: null, keyLine: null, emptyImports: null, need: null, posture: null, local: null };
  const local = runs.findIndex((r) => B(r) && T(r) === 'Produced locally');
  const body = local < 0 ? runs : runs.slice(0, local);
  const postureAt = body.map(I).lastIndexOf(true);
  let list = null;
  for (let i = 0; i < body.length; i++) {
    const r = body[i];
    if (i === postureAt) { t.posture = T(r); continue; }
    if (B(r)) { list = { label: T(r), items: [] }; t[T(r) === 'Exports' ? 'exports' : 'imports'] = list; continue; }
    if (I(r)) { if (list && !list.items.length) t.emptyImports = T(r); else t.keyLine = T(r); list = null; continue; }
    if (/:$/.test(T(r))) {
      const items = []; let j = i + 1;
      for (; j < body.length && T(body[j]) !== '.' && !I(body[j]) && !B(body[j]); j++) items.push(T(body[j]));
      t.need = { label: T(r), items, stop: T(body[j]) === '.' ? '.' : null };
      i = T(body[j]) === '.' ? j : j - 1; list = null; continue;
    }
    if (list) list.items.push({ name: T(r), mark: list.label === 'Imports' && marks?.terrain.includes(T(r)) ? TERRAIN_MARK : null });
  }
  if (local >= 0) t.local = { label: T(runs[local]), items: runs.slice(local + 1).map(T) };
  return t;
}

function foodOf(runs) {
  const f = { rows: [], unit: null, lines: [], tail: [] };
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    if (I(r)) { f.tail.push(T(r)); continue; }
    if (/:$/.test(T(r)) && NUM.test(T(runs[i + 1]))) {
      f.rows.push({ name: T(r), figure: T(runs[i + 1]), need: f.rows.length > 0 && !f.rows.some((x) => x.need) });
      i++; if (T(runs[i + 1]) && !NUM.test(T(runs[i + 1])) && T(runs[i + 1]) !== '+' && !/:$/.test(T(runs[i + 1])) && !sentence(runs[i + 1])) { f.unit = T(runs[i + 1]); i++; }
      continue;
    }
    if (T(r) === '+' && NUM.test(T(runs[i + 1]))) {
      const words = []; let j = i + 2;
      for (; j < runs.length && T(runs[j]) !== '+' && !/:$/.test(T(runs[j])) && !sentence(runs[j]); j++) words.push(T(runs[j]));
      f.rows.push({ name: words.join(' '), plus: '+', figure: T(runs[i + 1]) });
      i = j - 1; continue;
    }
    f.lines.push(T(r));
  }
  return f;
}

function flowsOf(sec) {
  const runs = sec.runs;
  const f = { head: sec.head, pill: sec.pill, filters: [], groups: [{ label: null, rows: [] }], closing: null };
  let i = 0;
  for (; i < runs.length && /\(\d+\)$/.test(T(runs[i])); i++) f.filters.push({ words: unglyph(T(runs[i])), on: B(runs[i]) });
  const chainAt = (k) => B(runs[k]) && B(runs[k + 1]) && B(runs[k + 2]) && B(runs[k + 3]) && FIELD.includes(T(runs[k + 3]));
  const serviceAt = (k) => B(runs[k]) && B(runs[k + 1]) && runs[k + 2] && !B(runs[k + 2]) && B(runs[k + 3]) && /:$/.test(T(runs[k + 4]));
  const lastItalic = I(runs[runs.length - 1]) ? runs.length - 1 : -1;
  let row = null;
  const group = () => f.groups[f.groups.length - 1];
  while (i < runs.length) {
    const r = runs[i];
    if (i === lastItalic) { f.closing = T(r); i++; continue; }
    if (chainAt(i)) {
      row = { name: T(r), kind: T(runs[i + 1]), word: unglyph(T(runs[i + 2])), From: null, Via: null, Outputs: [], extra: [] };
      group().rows.push(row); i += 3;
      while (B(runs[i]) && FIELD.includes(T(runs[i]))) {
        const label = T(runs[i]); i++;
        if (label !== 'Outputs') { row[label] = T(runs[i]); i++; continue; }
        for (; i < runs.length && !B(runs[i]) && !I(runs[i]) && T(runs[i]) !== 'Contributes to' && !sentence(runs[i]); i++) row.Outputs.push(T(runs[i]));
      }
      continue;
    }
    if (serviceAt(i)) {
      row = { name: T(r), kind: T(runs[i + 1]), tag: T(runs[i + 2]), word: unglyph(T(runs[i + 3])), From: null, Via: T(runs[i + 5]), Outputs: [], extra: [] };
      group().rows.push(row); i += 6;
      for (; i < runs.length && !B(runs[i]) && !I(runs[i]) && i !== lastItalic; i++) row.Outputs.push(T(runs[i]));
      continue;
    }
    if (B(r) && serviceAt(i + 1)) { f.groups.push({ label: T(r), rows: [] }); i++; continue; }
    if (T(r) === 'Contributes to' && row) {
      row.extra.push({ kind: 'share', parts: runs.slice(i, i + 5).map(T) }); i += 5; continue;
    }
    if (row) row.extra.push({ kind: I(r) ? 'italic' : 'plain', words: T(r) });
    i++;
  }
  return f;
}

function shadowOf(sec, after) {
  const runs = sec.runs; const s = { head: sec.head, figure: null, unit: null, label: null, note: null, roll: null, after };
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    if (NUM.test(T(r)) && T(runs[i + 1]) === '%') { s.figure = T(r); s.unit = '%'; s.label = T(runs[i + 2]); i += 2; continue; }
    if (I(r)) { s.note = T(r); continue; }
    if (B(r) && !s.roll) { s.roll = { label: T(r), name: T(runs[i + 1]), word: T(runs[i + 3]) }; i += 3; continue; }
    s.after.push(T(r));
  }
  return s;
}

/** The live Economics tab of one state, read from its runs into the blocks it prints, in its order. */
export function economicsOf(townId, state, f1 = false) {
  const town = TOWNS[townId];
  const secs = sectionsOf(town.printed.economics[state]);
  const out = { name: town.record.name, head: headOf(secs[0].runs), blocks: [] };
  for (const sec of secs.slice(1)) {
    if (sec.head === 'Income Sources') out.blocks.push({ kind: 'income', head: sec.head, ...incomeOf(sec.runs) });
    else if (sec.head === 'Trade Profile') out.blocks.push({ kind: 'trade', head: sec.head, ...tradeOf(sec.runs, f1 ? town.printed.economics.importMarks?.[state] : null) });
    else if (sec.head === 'Food Security') out.blocks.push({ kind: 'food', head: sec.head, ...foodOf(sec.runs) });
    else if (sec.head.startsWith('Economic Flows')) out.blocks.push({ kind: 'flows', ...flowsOf(sec) });
    else out.blocks.push({ kind: 'shadow', ...shadowOf(sec, []) });
  }
  if (!out.blocks.some((b) => b.kind === 'flows')) {
    // The frame law: the city's head, no count, nothing under it; the craft line the live tab draws after it follows it.
    const food = out.blocks.find((b) => b.kind === 'food');
    const moved = food && AFTER_FLOWS[townId] ? food.tail.splice(food.tail.length - AFTER_FLOWS[townId]) : [];
    out.blocks.splice(out.blocks.indexOf(food) + 1, 0, { kind: 'flows', head: 'Economic Flows', empty: true, closing: moved.join(' ') || null });
  }
  return out;
}

const slug = (s) => slugify(s);

/** F1 (the chair's L2): the mark of an import the terrain cannot produce, keyed where it is used by the page's own words. */
const TERRAIN_MARK = '*';

/** F1 (the chair's L1): the head flush left: the rating word at head size, its sentences beneath, the field list for the
 *  labelled field only. */
function HeadF1({ h }) {
  return (
    <section className="lk-block lk-economics-head lk-economics-head--f1">
      <p className="lk-economics-rating">{h.rating}</p>
      {h.ratingNote && <p className="lk-economics-sub lk-i">{h.ratingNote}</p>}
      {h.rows.filter((r) => !r.labelled).map((r) => <p key={r.value} className="lk-economics-sub">{r.value}</p>)}
      <FieldList rows={h.rows.filter((r) => r.labelled).map((r) => ({ label: r.label, value: <span className="lk-cap">{r.value}</span> }))} />
      {h.under.map((t) => <p key={t} className="lk-economics-under">{t}</p>)}
    </section>
  );
}

function Head({ h }) {
  const rows = [
    { label: '', value: <Rating word={h.rating} measure="none" />, note: h.ratingNote },
    ...h.rows.map((r) => ({ label: r.label, value: r.labelled ? <span className="lk-cap">{r.value}</span> : r.value })),
  ];
  return (
    <section className="lk-block lk-economics-head">
      <FieldList rows={rows} />
      {h.under.map((t) => <p key={t} className="lk-economics-under">{t}</p>)}
    </section>
  );
}

function IncomeAccount({ b, state, total = 'alone' }) {
  const figures = state === 'players' ? wholeShares(b.rows.map((r) => Number(r.figure))).map(String) : b.rows.map((r) => r.figure);
  const sum = b.rows.reduce((a, r) => a + Number(r.figure), 0);
  const rows = b.rows.map((r, k) => ({
    name: <>{r.name}{r.word && <> <ClerksWord>{r.word}</ClerksWord></>}</>,
    note: r.about, figure: figures[k],
  }));
  return (
    <Account unit={b.rows[0]?.unit} rows={rows} closing={b.closing}
      total={state === 'players' ? null : String(sum)} totalForm={total} />
  );
}

function Trade({ b }) {
  return (
    <>
      {b.exports && <Roll label={b.exports.label} items={b.exports.items} />}
      {b.imports && <Roll label={b.imports.label} items={b.imports.items} />}
      {b.emptyImports && <p className="lk-economics-line lk-i">{b.emptyImports}</p>}
      {b.keyLine && (b.imports?.items.some((it) => it.mark === TERRAIN_MARK)
        ? <MarkKey marks={[[TERRAIN_MARK, b.keyLine]]} />
        : <p className="lk-key">{b.keyLine}</p>)}
      {b.need && (
        <p className="lk-economics-line">
          <span>{b.need.label}</span> {b.need.items.map((t, k) => <span key={k}>{t}</span>)}{b.need.stop && <span>{b.need.stop}</span>}
        </p>
      )}
      {b.posture && <p className="lk-economics-line lk-economics-posture lk-i">{b.posture}</p>}
      {b.local && <div className="lk-economics-local"><Roll label={b.local.label} items={b.local.items} /></div>}
    </>
  );
}

function Food({ b }) {
  const rows = b.rows.map((r) => ({
    name: r.need ? <span className="lk-economics-need">{r.name}</span> : r.name,
    figure: r.plus ? <><span>{r.plus}</span> <span>{r.figure}</span></> : r.figure,
  }));
  return (
    <>
      <div className="lk-economics-food"><Account unit={b.unit} rows={rows} /></div>
      <div className="lk-prose lk-detail lk-economics-lines">{b.lines.map((t) => <p key={t}>{t}</p>)}</div>
      <div className="lk-prose lk-detail lk-economics-lines">{b.tail.map((t) => <p key={t} className="lk-i">{t}</p>)}</div>
    </>
  );
}

const COLUMNS = [
  { key: 'flow', label: '' }, { key: 'kind', label: '' }, { key: 'word', label: '' },
  { key: 'From', label: 'From' }, { key: 'Via', label: 'Via' }, { key: 'Outputs', label: 'Outputs' },
];

function flowRow(r) {
  return {
    flow: <strong className="lk-economics-flowname">{r.name}</strong>,
    kind: r.tag ? <>{r.kind} <span className="lk-secondary">{r.tag}</span></> : r.kind,
    word: <ClerksWord>{r.word}</ClerksWord>,
    From: r.From, Via: r.Via,
    Outputs: (r.Outputs.length > 0 || r.extra.length > 0) ? (
      <>
        {r.Outputs.length > 0 && <CommaLine items={r.Outputs} />}
        {r.extra.map((x, k) => (x.kind === 'share'
          ? <p key={k} className="lk-economics-share"><span>{x.parts[0]}</span> <strong>{x.parts[1]}</strong> <span>{x.parts[2]}</span> <span>{x.parts[3]}</span><span>{x.parts[4]}</span></p>
          : <p key={k} className={x.kind === 'italic' ? 'lk-economics-rownote lk-i' : 'lk-economics-rownote'}>{x.words}</p>))}
      </>
    ) : null,
  };
}

function Flows({ b }) {
  if (b.empty) return null;
  return (
    <>
      <p className="lk-economics-filters">
        {b.filters.map((f) => (
          <a key={f.words} href={`#flows-${slug(f.words)}`} aria-current={f.on ? 'true' : undefined}
            className={f.on ? 'lk-economics-filter is-on' : 'lk-economics-filter'}>{f.words}</a>
        ))}
      </p>
      {b.groups.map((g, k) => (
        <div key={k} className="lk-economics-flows">
          {g.label && <GroupLabel>{g.label}</GroupLabel>}
          <Schedule columns={COLUMNS} rows={g.rows.map(flowRow)} />
        </div>
      ))}
    </>
  );
}

function Shadow({ b }) {
  return (
    <>
      <FieldList rows={[{ label: b.label, value: <span className="lk-strong"><span>{b.figure}</span><span>{b.unit}</span></span>, note: b.note }]} />
      {b.roll && <Roll label={b.roll.label} items={[<>{b.roll.name} <ClerksWord>{b.roll.word}</ClerksWord></>]} />}
    </>
  );
}

function EconomicsPage({ e, state, main = true, f1 = false }) {
  return (
    <LookPage main={main} label={`${e.name}: Economics`} className="lk-economics">
      {f1 ? <HeadF1 h={e.head} /> : <Head h={e.head} />}
      {e.blocks.map((b) => (
        <section key={b.kind} className={`lk-block lk-economics-${b.kind}`}>
          <SectionHead pill={b.pill || null}>{b.head}</SectionHead>
          {b.kind === 'income' && <IncomeAccount b={b} state={state} />}
          {b.kind === 'trade' && <Trade b={b} />}
          {b.kind === 'food' && <Food b={b} />}
          {b.kind === 'flows' && <Flows b={b} />}
          {b.kind === 'shadow' && <Shadow b={b} />}
          {(b.kind === 'flows' || b.kind === 'shadow') && (b.closing || b.after?.length > 0) && (
            <div className="lk-prose lk-detail lk-economics-lines">
              {b.closing && <p className="lk-i">{b.closing}</p>}
              {(b.after || []).map((t) => <p key={t}>{t}</p>)}
            </div>
          )}
        </section>
      ))}
    </LookPage>
  );
}

export default function LookEconomics({ townId, state = 'owner', f1 = false, part }) {
  if (f1) return <LookEconomicsF1 townId={townId} state={state} part={part} />;
  const e = economicsOf(townId, state);
  const income = e.blocks.find((b) => b.kind === 'income');
  const trade = e.blocks.find((b) => b.kind === 'trade');
  const owner = state === 'owner';
  const flows = !e.blocks.find((b) => b.kind === 'flows')?.empty;
  const shadow = e.blocks.some((b) => b.kind === 'shadow');
  const criminal = income?.rows.some((r) => r.word);
  const marked = !!trade?.keyLine;
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`S3 · Economics · ${e.name} (${townId}), ${owner ? 'the owner’s page' : 'the players’ page (stamped)'}`}>
      <p>The page’s words are this town’s printed Economics ({owner ? 'the owner’s' : 'the players’'} runs), every fold opened, in the live order of blocks. Dropped: the fold arrows{flows ? ', the ✓ and ○ glyphs before a standing word and a filter word' : ''}{shadow ? ', and the “·” between a criminal chain and its standing word' : ''}.</p>
      <p>The head is a field list. Only “Trade” has a printed label; the prosperity word, the complexity line and the yield sentence sit in rows whose label cell is empty, and the italic sentence is a line under the list.</p>
      {owner
        ? <p>Income Sources is an account: the “%” printed beside each figure today is set once, as the head of the figure column;{criminal ? ' “Criminal” is a clerk’s word beside its row’s name;' : ''} under the double rule, the sum of the printed figures, the figure alone (the word “Total” is shown below as a vetoable form).</p>
        : <p>Income Sources is an account with its unit line under the head and no total. Its shares are computed in the sample from the live figures of the rows this page prints, in whole numbers summing to 100 (largest remainder, townWords.js :: wholeShares): the live helper comes from the FIGURES lane (lane/figures-2026-12-05); this sample computes its own.</p>}
      <p>{trade?.local ? 'Exports, imports and local produce are rolls.' : 'Exports and imports are rolls; this thorp prints no local produce, so that roll is absent.'}{marked ? ' The live tab draws the imports its terrain cannot produce in red, keyed “Terrain cannot produce”; the frozen runs do not record which imports those are, so none is marked here and the key line stands as the live tab prints it (the fixture tool can keep the mark when the owner wants it).' : ''} The live tab marks re-exported transit goods in blue with the key “Blue = re-exported transit goods”; neither sample town has transit goods, so no dagger appears in either roll. The key in both forms is shown below.</p>
      <p>Food Security is an account, “lbs/day” once in its head, a single rule setting the need apart from what comes in.</p>
      {flows
        ? <p>Economic Flows is a schedule (entries on a phone), in two parts as the live tab prints them: the flows, then the “Service economy” group. A column has a head only where the runs give a label (From, Via, Outputs); a service’s “Via:” is set in the Via column. The filter words are plain-word tabs, the one shown underlined. The “Contributes to” lines and the sentences stay with their row, under its outputs.</p>
        : <p>This thorp prints no Economic Flows: by the frame law its head is printed in the city’s words, without a count, with nothing of its own under it. The italic line under it is the one the live tab draws after the place of the flows (the craft line), kept in that order.</p>}
      {shadow && <p>Shadow Economy keeps its blocks: the off-book share as a field row, its sentence beneath; the criminal chain a roll, its standing a clerk’s word; the closing line after it.</p>}
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`S3 ${townId} ${state}`}>
      <EconomicsPage e={e} state={state} />
      {owner && income && (
        <>
          <SampleNote title="The total under the double rule, in two forms (vetoable): the page uses the figure alone" />
          <div style={{ '--lk-forms': 2 }}>
            <Forms forms={[
              { label: 'With the word “Total”', body: <LookPage><IncomeAccount b={income} state={state} total="word" /></LookPage> },
              { label: 'The figure alone (the page’s form)', body: <LookPage><IncomeAccount b={income} state={state} /></LookPage> },
            ]} />
          </div>
        </>
      )}
      {trade && (
        <>
          <SampleNote title="The key to re-exported transit goods, in two forms (vetoable): today’s words, and the dagger with its key. Today’s words are read from EconomicsTab.jsx, not the frozen runs." />
          <div style={{ '--lk-forms': 2 }}>
            <Forms forms={[
              { label: 'Today', body: <LookPage><p className="lk-key">Blue = re-exported transit goods</p></LookPage> },
              { label: 'The dagger as a mark with its key', body: <LookPage><MarkKey marks={[['†', 're-exported transit goods']]} /></LookPage> },
            ]} />
          </div>
        </>
      )}
    </SampleSheet>
  );
}

/** F1 · the chair's L1 and L2 on a new page beside S3 (the S3 pages stay as the owner was shown them). */
function LookEconomicsF1({ townId, state, part }) {
  const e = economicsOf(townId, state, true);
  const marked = e.blocks.find((b) => b.kind === 'trade')?.imports?.items.filter((it) => it.mark).map((it) => it.name) || [];
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`F1 · Economics · ${e.name} (${townId}), the owner’s page, after the chair’s look (L1, L2); S3 beside it is unchanged`}>
      <p>L1 · The head is set flush left: the rating word at the head size, its sentence beneath, then the base and yield lines as plain lines; the field list keeps only the field the page labels (Trade). No empty label column.</p>
      <p>L2 · {marked.length
        ? `The imports the live tab draws in red carry a mark of their own (“${TERRAIN_MARK}”, not the dagger), keyed where it is used by the page’s own words “Terrain cannot produce”: ${marked.join(', ')} (recorded by the fixture tool from the live tab’s colours, printed.economics.importMarks).`
        : 'This town has no import its terrain cannot produce, so no mark and no key line appear (the fixture tool records none, printed.economics.importMarks).'}</p>
      <p>Beside it: <a href={`./look-economics-${townId}.html`}>S3 as the owner was shown it</a>.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`F1 S3 ${townId} ${state}`}>
      <EconomicsPage e={e} state={state} f1 />
    </SampleSheet>
  );
}
