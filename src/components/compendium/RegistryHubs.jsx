/**
 * compendium/RegistryHubs.jsx — the Operations and Living-World-Systems hubs.
 *
 * Both render entirely from the generated drift-contract artifact
 * (domain/compendium/generated/compendiumData.generated.js), so the public
 * Compendium can never diverge from the engine. THE OPERATION REGISTRY is the
 * headline trust artifact (adjudication 1): every operation, its class, its scope,
 * its receipt — rendered from the REAL shape (klass/targetScope/receiptRef/
 * undoToken), never an invented per-op schema. The read/propose/write story is told
 * as the S-stage architecture, not as a per-op access enum.
 */

import { useState, useMemo } from 'react';
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { slug } from './registrySlug.js';
import { SectionIndex, RelatedRows, RollRow, NamedList, classAnchor, countLeft } from './CompendiumRoll.jsx';
import { sectionSearch } from './compendiumSearchList.js';
import { useSearchIdeas } from '../../hooks/useSearchIdeas.js';
import Button from '../primitives/Button.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';
import { DOOR } from '../../lib/underDevelopment.js';
import { shownOperations } from '../../lib/underDevelopmentOperations.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';

const KLASS_MEANING = {
  canon: 'changes your canon',
  macro: 'makes a batch of changes as one act',
  mechanical: 'changes what is stored or shown, never canon',
};
const SCOPE_MEANING = {
  save: 'one settlement',
  campaign: 'one campaign',
  global: 'your whole account',
};
// A class's word as a heading or a control prints it: sentence case (T-49 point 3 (c)); the data keeps its key.
const klassWord = (k) => k.charAt(0).toUpperCase() + k.slice(1);

// ── THE OPERATION REGISTRY (public) ──────────────────────────────────────────
// H9 — KEYS BEHIND A TOGGLE (the chair's ruling on the owner's "apply your suggestions"):
// the internal identifiers (the camelCase operation names, the snake_case variable and
// pressure keys, the system flags, the receipt and scope chips) are hidden by default
// behind ONE toggle per page, labelled "Show keys"; the plain names and descriptions stay.
function ShowKeysToggle({ on, onChange }) {
  return (
    <div className="cx-filters">
      <Button variant={on ? 'primary' : 'ghost'} size="sm" aria-pressed={on} onClick={() => onChange(!on)}>
        Show keys
      </Button>
    </div>
  );
}

// What an operation's row prints that its entry does not hold: its class, whether it can be undone and, when they are shown, its keys.
const opLines = (o, keys) => [
  klassWord(o.klass), o.undoToken ? 'Can be undone' : 'Cannot be undone',
  ...(keys ? [o.opType, `scope: ${o.targetScope}`, o.receiptRef ? `receipt: ${o.receiptRef}` : 'no receipt'] : []),
];

// The Operations page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): the page's
// two lines as notes; the count line as the lead; the class buttons, the legend and the keys' toggle kept; an index of
// its classes (each class word with its count, which the count line's tally carried); each class (canon, macro,
// mechanical) a head and a roll of its operations, each row at its address (`op-<key>`) folding its description, its
// keys when shown, and whether it can be undone. The words as the page printed them. UNDER A SEARCH the operations it finds, the best first
// (compendiumSearchList.js :: sectionSearch).
export function OperationsHub({ search = '' }) {
  // WHILE A DOOR IS SHUT ITS OPERATIONS DO NOT PRINT (N-122 point 5 (b)): the rows, the count and the class counts
  // read the operations that print; they come back with the door (lib/underDevelopmentOperations.js).
  const ops = useMemo(() => {
    const entries = shownOperations(CD.operations.entries);
    const byKlass = Object.fromEntries(Object.keys(CD.operations.byKlass).map((k) => [k, entries.filter((o) => o.klass === k).length]));
    return { ...CD.operations, entries, count: entries.length, byKlass };
  }, []);
  const [klass, setKlass] = useState('all');
  const [showKeys, setShowKeys] = useState(false);
  const filters = ['all', 'canon', 'macro', 'mechanical'];
  const ideas = useSearchIdeas(!!search);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `ideas`: asked anew once the table of themes is there
  const find = useMemo(() => sectionSearch('operations', search, [], new Map(ops.entries.map((o) => [`op-${slug(o.opType)}`, opLines(o, showKeys)])), showKeys ? ' keys' : ''), [search, ideas, ops.entries, showKeys]);
  const shown = useMemo(
    () => find.rows(ops.entries.filter((o) => klass === 'all' || o.klass === klass), (o) => `op-${slug(o.opType)}`),
    [ops.entries, klass, find],
  );
  const classes = Object.keys(ops.byKlass).map((k) => ({ word: k, id: classAnchor(k), rows: find.on ? shown.filter((o) => o.klass === k) : orderByName(shown.filter((o) => o.klass === k), (o) => o.label) })).filter((k) => k.rows.length);
  const open = find.on;
  return <>
    <div id="operations" className="cx-anchor" />
    <div className="sg-prose cx-note">
      <p>
        Every change that can be made to your settlements, campaigns, and account, with its class and
        whether it can be undone.
      </p>
    </div>
    <div className="sg-prose cx-note">
      <p>
        The Surveyor reads a settlement or campaign and proposes a plan or prose; only these
        operations change it.
      </p>
    </div>
    {/* The klass + scope legends are ALWAYS visible: every class is a head and every row may show its scope,
        so the words cannot go undefined. C3, ONE ORDER (CURES AFTER 14): the legends stand with the opening lines; then the
        count line, the index by class, and the filters directly above the list, no figure in them. */}
    <div className="sg-prose cx-note">
      {['canon', 'macro', 'mechanical'].map((k) => (
        <p key={k}><strong>{klassWord(k)}</strong> {KLASS_MEANING[k]}.</p>
      ))}
      <p>
        Scope: save = {SCOPE_MEANING.save} · campaign = {SCOPE_MEANING.campaign} · global = {SCOPE_MEANING.global}.
      </p>
    </div>
    <div className="sg-prose cx-lead">
      <p><strong>{ops.count}</strong> operations</p>
    </div>
    <SectionIndex items={classes.map((k) => ({ id: k.id, word: klassWord(k.word), count: k.rows.length }))} />
    <div data-blot-set className="cx-filters">
      {filters.map((f) => (
        <Button key={f} onClick={() => setKlass(f)} variant={klass === f ? 'primary' : 'ghost'} size="sm" aria-pressed={klass === f}>
          {f === 'all' ? 'All' : klassWord(f)}
        </Button>
      ))}
    </div>
    <ShowKeysToggle on={showKeys} onChange={setShowKeys} />
    {classes.map((k) => (
      <section key={k.id} data-filter-keep="">
        <h2 id={k.id}>{klassWord(k.word)}</h2>
        <ul className="cx-roll">
          {k.rows.map((o) => (
            <RollRow key={o.opType} id={`op-${slug(o.opType)}`} name={o.label} open={open}>
              <p>{o.description}</p>
              {showKeys && <p data-key=""><code>{o.opType}</code></p>}
              {showKeys && <p data-key="">scope: {o.targetScope}</p>}
              {showKeys && <p data-key="">{o.receiptRef ? `receipt: ${o.receiptRef}` : 'no receipt'}</p>}
              <p>{o.undoToken ? 'Can be undone' : 'Cannot be undone'}</p>
            </RollRow>))}
        </ul>
      </section>))}
    <RelatedRows entries={find.related} />
  </>;
}

// ── THE LIVING WORLD — pressures, systems, presets (the sixteen measures stand on Crises and safety: second pass, row 1354) ──
// The Living World page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): the page's
// lead as a note (its Realm mark kept) and the keys' toggle; an index of its classes; each class (the
// pressures, the endgame systems, the presets, birth and death, NPC goals) a head (its anchor kept), its
// paragraph and a roll, each row folding its own words and its key when the keys are shown. The words as the page
// printed them. UNDER A SEARCH the rows it finds, the best first, and a class's head where a row shows or the head is found
// (compendiumSearchList.js :: sectionSearch).
const PRESSURE_HEAD = 'Pressures';
const PRESSURE_BODY = 'The strains that push a settlement to act, each with its own causes.';
const SYSTEMS_HEAD = 'Systems';
const PRESETS_HEAD = 'Presets';
const LIFECYCLE_HEAD = 'Birth and death';
const GOALS_HEAD = 'NPC goals';
const litLine = (s) => (s.dormant ? 'Runs in no preset' : `Runs in: ${orderByName(s.presets.map(presetLabel), (n) => n).join(', ')}`);
const presetName = (p) => `${p.label}${p.isDefault ? ' (the default)' : ''}`;
// One name and its value to a line, as the facts of an institution stand.
const presetLines = (p) => [`How eventful the realm is: ${p.intensityLabel}`, `Who decides: ${p.autonomyLabel}`, `Systems: ${p.lights.length || 'none'}`];
// A preset named by its key (a system's "Runs in") prints the preset's own name.
const presetLabel = (k) => (CD.presets.find((p) => p.id === k) || {}).label || k;
export function SystemsHub({ search = '' }) {
  const { pressures, systems, presets } = CD;
  const printed = new Map([...systems.map((x) => [`system-${slug(x.id)}`, [litLine(x)]]), ...presets.map((p) => [`preset-${slug(p.id)}`, [presetName(p), ...presetLines(p)]])]);
  const find = sectionSearch('living', search, [
    { id: 'head-pressures', name: PRESSURE_HEAD, text: PRESSURE_BODY }, { id: 'head-systems', name: SYSTEMS_HEAD }, { id: 'head-presets', name: PRESETS_HEAD },
    { id: 'head-lifecycle', name: LIFECYCLE_HEAD, text: CD.lifecycle.satellites }, { id: 'head-goals', name: GOALS_HEAD, text: CD.npcGoals.note },
  ], printed);
  const open = find.on;
  // Every list A to Z by the name printed (LISTS 123 to 125).
  const press = find.rows(orderByName(pressures.entries, (p) => p.label), (p) => `pressure-${slug(p.id)}`);
  const showPressures = press.length > 0 || find.has('head-pressures');
  const sys = find.rows(orderByName(systems, (x) => x.label), (x) => `system-${slug(x.id)}`);
  const showSystems = sys.length > 0 || find.has('head-systems');
  const pres = find.rows(orderByName(presets, (p) => p.label), (p) => `preset-${slug(p.id)}`);
  const showPresets = pres.length > 0 || find.has('head-presets');
  const remnants = find.rows(orderByName(CD.lifecycle.remnants, (r) => r.label), (r) => `remnant-${slug(r.label)}`);
  const showLifecycle = remnants.length > 0 || find.has('head-lifecycle');
  const goals = find.rows(orderByName(CD.npcGoals.entries, (g) => g.label), (g) => `goal-${slug(g.id)}`);
  const showGoals = goals.length > 0 || find.has('head-goals');
  const presetKeys = new Set(presets.map((p) => p.id));
  const presetIdByLabel = new Map(presets.map((p) => [p.label, p.id]));
  const presetAddress = (name) => { const k = presetIdByLabel.get(name) || name; return presetKeys.has(k) ? `preset-${slug(k)}` : null; };
  // The parts A to Z by heading, one list for the index and the page (LISTS 122).
  const parts = orderByName([
    ...(showPressures ? [{ id: 'pressures', word: PRESSURE_HEAD, count: press.length, body: (
      <section key="pressures" data-filter-keep="">
        <h2 id="pressures">{PRESSURE_HEAD}</h2>
        <p>{PRESSURE_BODY}</p>
        {press.length > 0 && <ul className="cx-roll">
          {press.map((p) => (
            <RollRow key={p.id} name={p.label} open={open}><p>{p.description}</p></RollRow>))}
        </ul>}
      </section>) }] : []),
    ...(showSystems ? [{ id: 'systems', word: SYSTEMS_HEAD, count: sys.length, body: (
      <section key="systems" data-filter-keep="">
        <h2 id="systems">{SYSTEMS_HEAD}</h2>
        {sys.length > 0 && (
          <ul className="cx-roll">
            {sys.map((x) => (
              <RollRow key={x.id} id={`system-${slug(x.id)}`} name={x.label} open={open}>
                <p>{x.blurb}</p>
                {/* Each preset it is lit in a link to that preset's row (`litLine`'s words, the search's text). */}
                <p>{x.dormant ? litLine(x) : <>Runs in: <NamedList names={orderByName(x.presets.map(presetLabel), (n) => n)} addressOf={presetAddress} /></>}</p>
              </RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...(showPresets ? [{ id: 'presets', word: PRESETS_HEAD, count: pres.length, body: (
      <section key="presets" data-filter-keep="">
        <h2 id="presets">{PRESETS_HEAD}</h2>
        {pres.length > 0 && (
          <ul className="cx-roll">
            {/* The summary + the distinguishing axes (intensity, autonomy) give a DM a basis to choose among the four
                otherwise-identical "quiet" presets. */}
            {pres.map((p) => (
              <RollRow key={p.id} id={`preset-${slug(p.id)}`} name={presetName(p)} open={open}>
                <p>{p.summary}</p>{presetLines(p).map((line) => <p key={line}>{line}</p>)}
              </RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...(showLifecycle ? [{ id: 'lifecycle', word: LIFECYCLE_HEAD, count: countLeft(remnants), body: (
      <section key="lifecycle" data-filter-keep="">
        <h2 id="lifecycle">{LIFECYCLE_HEAD}</h2>
        <p>{CD.lifecycle.satellites}</p>
        {remnants.length > 0 && (
          <ul className="cx-roll">
            {remnants.map((r) => <RollRow key={r.label} name={r.label} open={open}>{r.reading}</RollRow>)}
          </ul>)}
      </section>) }] : []),
    ...(showGoals ? [{ id: 'npc-goals', word: GOALS_HEAD, count: countLeft(goals), body: (
      <section key="npc-goals" data-filter-keep="">
        <h2 id="npc-goals">{GOALS_HEAD}</h2>
        <p>{CD.npcGoals.note}</p>
        {goals.length > 0 && (
          <ul className="cx-roll">
            {goals.map((g) => <RollRow key={g.id} name={g.label} open={open}>{g.reading}</RollRow>)}
          </ul>)}
      </section>) }] : []),
  ], (k) => k.word);
  return <>
    <div id="living-world" className="cx-anchor" />
    <div className="sg-prose cx-note">
      <p>The living world is what happens in a campaign’s realm as time passes. The campaign’s simulation rules decide which of these systems run, and a preset sets them all at once. A settlement outside a campaign never changes by itself.</p>
      {/* The living world runs on the closed Realm (lib/underDevelopment.js): the mark on a line of its own. */}
      <UnderDevelopmentMark doors={DOOR.REALM} block />
    </div>
    <SectionIndex items={parts.map(({ id, word, count }) => ({ id, word, count }))} />
    {parts.map((k) => k.body)}
    <RelatedRows entries={find.related} />
  </>;
}
