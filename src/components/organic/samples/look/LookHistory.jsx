import { LookPage, SampleSheet, SampleNote, SheetHead, SectionHead, Entry, FieldList, CommaLine, Timeline, Voice } from './LookPrimitives.jsx';
import { TOWNS, sectionsOf, hasFlag } from './townWords.js';

/**
 * S4 · HISTORY, the owner's page (the LOOK SAMPLES seat, 2026-12-05). The dated annals: the tensions as entries, the
 * founding as a field list, the events as annals with the date in the margin. Every word on the page is the fixture
 * town's printed History (`printed.history.owner`, flat runs), in the live tab's order; `record.history` only checks the
 * structure (how many tensions, how many events). The live tab's timeline strip is not drawn: the annals carry its
 * figures in their margin, and the words that leave the page are listed in the sample's note, computed from the runs.
 */

const GLYPHS = ['▲', '▼'];
const plain = (r) => !hasFlag(r, 'b') && !hasFlag(r, 'i') && !hasFlag(r, 'h');

/** The live History, read from its runs into the blocks it prints, in its order. */
export function historyOf(runs, rec) {
  const secs = sectionsOf(runs);
  const [top, ...rest] = secs;
  const t = top.runs;
  const head = { name: t[0][0], age: t[1][0], ageWord: t[2][0], quote: t.filter((r) => hasFlag(r, 'i')).map((r) => r[0]) };
  const out = { head, tensions: null, founding: null, events: null };
  for (const s of rest) {
    const rs = s.runs.filter((r) => !GLYPHS.includes(r[0]));
    if (/^Current Tensions/.test(s.head)) out.tensions = { head: s.head, items: tensionsOf(rs) };
    else if (s.head === 'Founding') out.founding = { head: s.head, ...foundingOf(rs) };
    else if (/^Major Historical Events/.test(s.head)) out.events = { head: s.head, ...eventsOf(rs) };
  }
  // The structure, checked against `record.history` (a mismatch is a parsing fault, not a page to print).
  const want = [rec.currentTensions.length, rec.historicalEvents.length];
  const got = [out.tensions?.items.length ?? 0, out.events?.items.length ?? 0];
  if (want[0] !== got[0] || want[1] !== got[1]) throw new Error(`LookHistory: runs read as ${got}, record holds ${want}`);
  return out;
}

function tensionsOf(rs) {
  const items = [];
  for (let j = 0; j < rs.length; j++) {
    const r = rs[j];
    if (hasFlag(r, 'b')) { items.push({ name: r[0], words: null, quote: null, by: null, parties: [] }); continue; }
    const cur = items[items.length - 1];
    if (cur.words == null) { cur.words = r[0]; continue; }
    if (hasFlag(r, 'i')) { cur.quote = r[0]; cur.by = rs[j + 1][0]; j += 1; continue; }
    cur.parties.push(r[0]);
  }
  return items;
}

function foundingOf(rs) {
  const rows = [];
  const lines = [];
  for (let j = 0; j < rs.length; j++) {
    const r = rs[j];
    // UNIT 5 (the sixteenth chair, 2026-12-06): the label's colon run is read and not printed (one form for a label).
    if (hasFlag(r, 'b') && rs[j + 1]?.[0] === ':') { rows.push({ label: r[0], value: rs[j + 2][0] }); j += 2; continue; }
    if (hasFlag(r, 'i')) lines.push(r[0]);
  }
  return { rows, lines };
}

/** The timeline's words (everything before the first event), then each event, then the closing italic sentence(s). */
function eventsOf(rs) {
  const first = rs.findIndex((r, j) => plain(r) && rs[j + 1] && hasFlag(rs[j + 1], 'b'));
  const strip = rs.slice(0, first).map((r) => r[0]);
  const items = [];
  const closing = [];
  let j = first;
  while (j < rs.length) {
    if (hasFlag(rs[j], 'i')) { closing.push(rs[j][0]); j += 1; continue; }
    const ev = { name: rs[j][0], marks: [], words: null, date: [], era: null };
    j += 1;
    while (j < rs.length && hasFlag(rs[j], 'b')) { ev.marks.push(rs[j][0]); j += 1; }
    ev.words = rs[j][0]; j += 1;
    while (j < rs.length && hasFlag(rs[j], 'b')) { ev.date.push(rs[j][0]); j += 1; }
    ev.era = rs[j][0]; j += 1;
    items.push(ev);
  }
  return { strip, items, closing };
}

function Quoted({ parts }) {
  // The live line prints the quotation marks as their own runs: kept as their own nodes, so no word moves.
  return <p className="lk-head__line lk-i lk-history-character">{parts.map((p, k) => <span key={k}>{p}</span>)}</p>;
}

function HistoryPage({ h, timeline = null }) {
  const { head, tensions, founding, events } = h;
  return (
    <LookPage main label={`${head.name}: History`}>
      <SheetHead name={head.name} particulars={[<>{head.age} {head.ageWord}</>]} lines={head.quote.length > 0 && <Quoted parts={head.quote} />} />
      <section className="lk-block lk-history-tensions">
        <SectionHead id="history-tensions">{tensions?.head}</SectionHead>
        {tensions?.items.map((t, k) => (
          <Entry key={k} name={t.name}>
            <p>{t.words}</p>
            {t.quote && (
              <Voice words={t.quote} by={t.by} />
            )}
            {t.parties.length > 0 && <CommaLine items={t.parties} />}
          </Entry>
        ))}
      </section>
      <section className="lk-block lk-history-founding">
        <SectionHead id="history-founding">{founding?.head}</SectionHead>
        {founding && (
          <FieldList rows={founding.rows.map((r) => ({ label: r.label, value: r.value }))} />
        )}
        {founding?.lines.length > 0 && (
          <div className="lk-prose lk-detail lk-history-after">{founding.lines.map((l, k) => <p key={k} className="lk-i">{l}</p>)}</div>
        )}
      </section>
      <section className="lk-block lk-history-events">
        <SectionHead id="history-events">{events?.head}</SectionHead>
        {timeline && <Timeline {...timeline} />}
        <div className="lk-history-annals">
          {events?.items.map((ev, k) => {
            const [kind, scale] = ev.marks;
            const margin = (
              <>
                <span className="lk-history-date">{ev.date.map((d, i) => <span key={i}>{d}</span>)}</span>
                <span className="lk-history-era">{ev.era}</span>
              </>
            );
            return (
              <Entry key={k} name={ev.name} word={kind} margin={margin} className="lk-history-annal"
                particulars={scale && <span className="lk-history-scale">{scale}</span>}>
                <p>{ev.words}</p>
              </Entry>
            );
          })}
        </div>
        {events?.closing.length > 0 && (
          <div className="lk-prose lk-detail lk-history-after lk-keyed-run">{events.closing.map((l, k) => <p key={k} className="lk-i">{l}</p>)}</div>
        )}
      </section>
    </LookPage>
  );
}

/**
 * F1 (the chair's L3): the live strip kept as a timeline: one ruled line from its first word to its second, a tick and its
 * age at each event (placed by the town's age), the kind words beneath as plain words (their colour key is the owner's).
 */
export function timelineOf(strip, age) {
  if (!strip?.length) return null;
  const [from, to, ...rest] = strip;
  const points = [];
  let i = 0;
  for (; i + 1 < rest.length && /^\d+$/.test(rest[i]) && rest[i + 1] === 'y'; i += 2) {
    points.push({ at: Math.max(0, Math.min(1, 1 - Number(rest[i]) / age)), label: <><span>{rest[i]}</span><span>{rest[i + 1]}</span></> });
  }
  return { from, to, points, legend: rest.slice(i) };
}

export default function LookHistory({ townId, f1 = false, part }) {
  if (f1) return <LookHistoryF1 townId={townId} part={part} />;
  const town = TOWNS[townId];
  const h = historyOf(town.printed.history.owner, town.record.history);
  // The strip's words as it prints them: a figure and its "y" read as one label ("90y").
  const strip = (h.events?.strip || []).reduce((a, w) => (w === 'y' && a.length ? [...a.slice(0, -1), `${a[a.length - 1]}y`] : [...a, w]), []);
  const ranged = town.record.history.currentTensions.every((t) => Array.isArray(t.severity) && new Set(t.severity).size > 1);
  const hasQuote = h.tensions?.items.some((t) => t.quote);
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`S4 · History · ${h.head.name} (${townId}), the owner's page, a pipeline-born fixture town`}>
      <p>The page's words are this town's printed History (every fold open), in the live tab's order: the head, Current Tensions, Founding, Major Historical Events and its closing sentence. The live head is the same size as the Overview's identity band, so it is set as the sheet head.</p>
      <p>Tensions are entries: the tension's name as the lead-in, its description one size smaller, {hasQuote ? 'the quotation and its speaker beneath, ' : ''}the parties as one comma line. {ranged ? 'No severity word prints, as on the live page (each tension holds more than one). ' : ''}Founding is a field list; its labels print without the live colon (one form for a label: the capitals part a label from its value). Events are annals: the date and its era in the margin (folding in above the entry on a phone), the event's name as the head, its kind as the rubric word and its scale beside it.</p>
      <p>Not drawn: the timeline strip above the events. Its words leave the page: {strip.map((w) => `“${w}”`).join(', ')}. The figures are those of the margin dates; the kind words are each event's rubric word; “Founded” and “Now” (the strip's two ends) have no place in the annals. The fold arrows (▲ ▼) are dropped, and the closed folds' lasting effects stay closed, as on the live page.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`S4 ${townId}`}>
      <HistoryPage h={h} />
    </SampleSheet>
  );
}

/** F1 · the chair's L3 on a new page beside S4 (the S4 pages stay as the owner was shown them). */
function LookHistoryF1({ townId, part }) {
  const town = TOWNS[townId];
  const h = historyOf(town.printed.history.owner, town.record.history);
  const timeline = timelineOf(h.events?.strip, town.record.history.age);
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`F1 · History · ${h.head.name} (${townId}), the owner's page, after the chair's look (L3); S4 beside it is unchanged`}>
      <p>L3 · The live tab's timeline strip is kept, as one plain ruled line from its first word to its last with a tick and its age at each event (placed by the town's age, {town.record.history.age} years), no coloured squares. Its colour key's kind words stay beneath it as plain words until the owner rules on them.</p>
      <p>Beside it: <a href={`./look-history-${townId}.html`}>S4 as the owner was shown it</a>.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`F1 S4 ${townId}`}>
      <HistoryPage h={h} timeline={timeline} />
    </SampleSheet>
  );
}
