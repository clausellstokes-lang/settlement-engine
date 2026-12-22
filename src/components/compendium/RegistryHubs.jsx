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
import { SectionIndex, RollRow, NamedList, classAnchor } from './CompendiumRoll.jsx';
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

// The Operations page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): the page's
// two lines as notes; the count line as the lead; the class buttons, the legend and the keys' toggle kept; an index of
// its classes (each class word with its count, which the count line's tally carried); each class (canon, macro,
// mechanical) a head and a roll of its operations, each row at its address (`op-<key>`) folding its description, its
// keys when shown, and whether it can be undone. The words as the page printed them. UNDER A SEARCH the rows shown are
// the rows the page showed before its rebuild: an operation when the text its card printed (its label, its class, its
// key when shown, its description, its scope and receipt when shown, then "reversible" or "one-way", joined as the
// browser joined them) holds the typed string, as the panel's in-place filter kept or hid each card.
const opPrinted = (o, keys) => [
  o.label, o.klass, keys ? o.opType : '', o.description,
  keys ? `scope: ${o.targetScope}` : '', keys ? (o.receiptRef ? `receipt: ${o.receiptRef}` : 'no receipt') : '',
  o.undoToken ? 'Can be undone' : 'Cannot be undone',
].join('');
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
  const q = String(search || '').trim().toLowerCase();
  const shown = useMemo(
    () => ops.entries.filter((o) => (klass === 'all' || o.klass === klass) && (!q || opPrinted(o, showKeys).toLowerCase().includes(q))),
    [ops.entries, klass, q, showKeys],
  );
  const classes = Object.keys(ops.byKlass).map((k) => ({ word: k, id: classAnchor(k), rows: orderByName(shown.filter((o) => o.klass === k), (o) => o.label) })).filter((k) => k.rows.length);
  const open = !!q;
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
    <SectionIndex label="Operations by class" items={classes.map((k) => ({ id: k.id, word: klassWord(k.word), count: k.rows.length }))} />
    <div data-blot-set className="cx-filters">
      {filters.map((f) => (
        <Button key={f} onClick={() => setKlass(f)} variant={klass === f ? 'primary' : 'ghost'} size="sm" aria-pressed={klass === f}>
          {f === 'all' ? 'All' : klassWord(f)}
        </Button>
      ))}
    </div>
    <ShowKeysToggle on={showKeys} onChange={setShowKeys} />
    {classes.map((k) => (
      <section key={k.id}>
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
  </>;
}

// ── THE LIVING WORLD — the causal substrate, pressures, systems, presets ──────
// The Living World page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): the page's
// lead as a note (its Realm mark kept) and the keys' toggle; an index of its classes; each class (the causal
// substrate, the pressures, the endgame systems, the presets, birth and death, NPC goals) a head (its anchor kept), its
// paragraph and a roll, each row folding its own words and its key when the keys are shown. The words as the page
// printed them. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild: a variable, a system, a
// preset, a remnant and a goal each by the text its card or row printed (joined as the browser joined it, the key in it
// when shown); the pressures all or none, by the text of their block (its card and every pressure), as the panel's
// in-place filter kept or hid that block whole.
const causalTitle = (n) => `The ${n} measures`;
const causalBody = (n, bands) => `Beneath every settlement sit ${n} measures, each with a score, a band (${bands.join(' / ')}), and the named causes that move it. Every other system reads them. As time advances they shift together.`;
const pressTitle = (n) => `The ${n} pressures`;
const pressBody = (n) => `Above the measures sit ${n} pressures, each scored from 0 to 1 with its own reasons: the strains that push a settlement to act.`;
const SYSTEMS_HEAD = 'The endgame systems';
const SYSTEMS_NOTE = 'A system runs when a preset\'s rules switch it on.';
const presetsHead = (n) => `The ${n} presets`;
const LIFECYCLE_HEAD = 'Birth and death';
const GOALS_HEAD = 'NPC goals';
const litLine = (s) => (s.dormant ? 'Runs in no preset' : `Runs in: ${orderByName(s.presets.map(presetLabel), (n) => n).join(', ')}`);
const presetName = (p) => `${p.label}${p.isDefault ? ' · default' : ''}`;
const presetLine = (p) => `Intensity ${p.intensity} · autonomy ${p.autonomyLabel} · ${p.lights.length === 0 ? 'no endgame systems' : `${p.lights.length} endgame systems`}`;
// A preset named by its key (a system's "Runs in") prints the preset's own name.
const presetLabel = (k) => (CD.presets.find((p) => p.id === k) || {}).label || k;
function KeyLine({ on, children }) {
  return on ? <p data-key=""><code>{children}</code></p> : null;
}
export function SystemsHub({ search = '' }) {
  const { causal, pressures, systems, presets } = CD;
  const [showKeys, setShowKeys] = useState(false);
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const open = !!q;
  const keyed = (k) => (showKeys ? k : '');
  // Every list A to Z by the name printed (LISTS 123 to 125).
  const vars = orderByName(causal.variableEntries, (v) => v.label).filter((v) => holds(`${v.label}${keyed(v.id)}${v.description}`));
  const showCausal = vars.length > 0 || holds(`${causalTitle(causal.variableCount)}${causalBody(causal.variableCount, causal.bands)}`);
  const pressBlock = `${pressTitle(pressures.count)}${pressBody(pressures.count)}${pressures.entries.map((p) => `${p.label}${keyed(p.id)}${p.description}`).join('')}`;
  const press = holds(pressBlock) ? orderByName(pressures.entries, (p) => p.label) : [];
  const sys = orderByName(systems, (x) => x.label).filter((x) => holds(`${x.label}${keyed(x.flag)}${x.blurb}${litLine(x)}`));
  const showSystems = sys.length > 0 || holds(`${SYSTEMS_HEAD}${SYSTEMS_NOTE}`);
  const pres = orderByName(presets, (p) => p.label).filter((p) => holds(`${presetName(p)}${p.summary}${presetLine(p)}`));
  const showPresets = pres.length > 0 || holds(presetsHead(presets.length));
  const remnants = orderByName(CD.lifecycle.remnants, (r) => r.label).filter((r) => holds(`${r.label}${r.reading}`));
  const showLifecycle = remnants.length > 0 || holds(`${LIFECYCLE_HEAD}${CD.lifecycle.satellites}`);
  const goals = orderByName(CD.npcGoals.entries, (g) => g.label).filter((g) => holds(`${g.label}. ${g.reading}`));
  const showGoals = goals.length > 0 || holds(`${GOALS_HEAD}${CD.npcGoals.note}`);
  const causalId = classAnchor(causalTitle(causal.variableCount));
  const presetKeys = new Set(presets.map((p) => p.id));
  const presetIdByLabel = new Map(presets.map((p) => [p.label, p.id]));
  const presetAddress = (name) => { const k = presetIdByLabel.get(name) || name; return presetKeys.has(k) ? `preset-${slug(k)}` : null; };
  // The parts A to Z by heading, one list for the index and the page (LISTS 122).
  const parts = orderByName([
    ...(showCausal ? [{ id: causalId, word: causalTitle(causal.variableCount), count: vars.length, body: (
      <section key={causalId}>
        <h2 id={causalId}>{causalTitle(causal.variableCount)}</h2>
        <p>{causalBody(causal.variableCount, causal.bands)}</p>
        {vars.length > 0 && (
          <ul className="cx-roll">
            {/* Each variable with its authored label (not a split of the snake_case id) and a plain reading of what its
                score captures. */}
            {vars.map((v) => (
              <RollRow key={v.id} name={v.label} open={open}><p>{v.description}</p><KeyLine on={showKeys}>{v.id}</KeyLine></RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...(press.length > 0 ? [{ id: 'pressures', word: pressTitle(pressures.count), count: press.length, body: (
      <section key="pressures">
        <h2 id="pressures">{pressTitle(pressures.count)}</h2>
        <p>{pressBody(pressures.count)}</p>
        <ul className="cx-roll">
          {press.map((p) => (
            <RollRow key={p.id} name={p.label} open={open}><p>{p.description}</p><KeyLine on={showKeys}>{p.id}</KeyLine></RollRow>))}
        </ul>
      </section>) }] : []),
    ...(showSystems ? [{ id: 'systems', word: SYSTEMS_HEAD, count: sys.length, body: (
      <section key="systems">
        <h2 id="systems">{SYSTEMS_HEAD}</h2>
        <p>{SYSTEMS_NOTE}</p>
        {sys.length > 0 && (
          <ul className="cx-roll">
            {sys.map((x) => (
              <RollRow key={x.id} id={`system-${slug(x.id)}`} name={x.label} open={open}>
                <p>{x.blurb}</p><KeyLine on={showKeys}>{x.flag}</KeyLine>
                {/* Each preset it is lit in a link to that preset's row (`litLine`'s words, the search's text). */}
                <p>{x.dormant ? litLine(x) : <>Runs in: <NamedList names={orderByName(x.presets.map(presetLabel), (n) => n)} addressOf={presetAddress} /></>}</p>
              </RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...(showPresets ? [{ id: 'presets', word: presetsHead(presets.length), count: pres.length, body: (
      <section key="presets">
        <h2 id="presets">{presetsHead(presets.length)}</h2>
        {pres.length > 0 && (
          <ul className="cx-roll">
            {/* The summary + the distinguishing axes (intensity, autonomy) give a DM a basis to choose among the four
                otherwise-identical "quiet" presets. */}
            {pres.map((p) => (
              <RollRow key={p.id} id={`preset-${slug(p.id)}`} name={presetName(p)} open={open}>
                <p>{p.summary}</p><p>{presetLine(p)}</p>
              </RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...(showLifecycle ? [{ id: 'lifecycle', word: LIFECYCLE_HEAD, count: remnants.length, body: (
      <section key="lifecycle">
        <h2 id="lifecycle">{LIFECYCLE_HEAD}</h2>
        {remnants.length > 0 && (
          <ul className="cx-roll">
            {remnants.map((r) => <RollRow key={r.label} name={r.label} open={open}>{r.reading}</RollRow>)}
          </ul>)}
        <p>{CD.lifecycle.satellites}</p>
      </section>) }] : []),
    ...(showGoals ? [{ id: 'npc-goals', word: GOALS_HEAD, count: goals.length, body: (
      <section key="npc-goals">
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
      <p>
        {/* The living world runs on the closed Realm (lib/underDevelopment.js): the mark at the sentence's end. */}
        A settlement is forged; the living world then runs its region for years.
        <UnderDevelopmentMark doors={DOOR.REALM} />{' '}
        These systems start once a campaign advances, and each is off until a campaign&apos;s preset
        switches it on. The living world never changes a settlement outside a campaign.
      </p>
    </div>
    <SectionIndex label="Living world by class" items={parts.map(({ id, word, count }) => ({ id, word, count }))} />
    {/* C3, ONE ORDER (CURES AFTER 14): the keys' toggle directly above the list, after the index. */}
    <ShowKeysToggle on={showKeys} onChange={setShowKeys} />
    {parts.map((k) => k.body)}
  </>;
}
