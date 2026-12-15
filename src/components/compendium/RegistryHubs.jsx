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
import { DOOR } from '../../lib/underDevelopment.js';
import { shownOperations } from '../../lib/underDevelopmentOperations.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';

const KLASS_MEANING = {
  canon: 'writes to your world’s canon',
  macro: 'orchestrates a batch of changes as one intent',
  mechanical: 'moves store or view state without touching canon',
};
const SCOPE_MEANING = {
  save: 'one settlement record',
  campaign: 'a linked campaign world',
  global: 'account-wide state',
};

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
  o.undoToken ? 'reversible' : 'one-way',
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
  const classes = Object.keys(ops.byKlass).map((k) => ({ word: k, id: classAnchor(k), rows: shown.filter((o) => o.klass === k) })).filter((k) => k.rows.length);
  const open = !!q;
  return <>
    <div id="operations" className="cx-anchor" />
    <div className="sg-prose cx-note">
      <p>
        Every operation: the complete list of ways your world can change, each with its class and
        whether it can be undone.
      </p>
    </div>
    <div className="sg-prose cx-note">
      <p>
        The AI works in three stages: an analyst
        <strong> reads </strong> the state, a compiler
        <strong> proposes </strong> a plan or prose, and only these operations
        <strong> write</strong>. Read, propose, write.
      </p>
    </div>
    <div className="sg-prose cx-lead">
      <p><strong>{ops.count}</strong> operations · {ops.exemptCount} pure-UI actions exempt</p>
    </div>
    <div className="cx-filters">
      {filters.map((f) => (
        <Button key={f} onClick={() => setKlass(f)} variant={klass === f ? 'primary' : 'ghost'} size="sm" aria-pressed={klass === f}>
          {f === 'all' ? 'All' : f}{f !== 'all' && ` (${ops.byKlass[f] || 0})`}
        </Button>
      ))}
    </div>
    {/* The klass + scope legends are ALWAYS visible: every class is a head and every row may show its scope,
        so the words cannot go undefined. */}
    <div className="sg-prose cx-note">
      {['canon', 'macro', 'mechanical'].map((k) => (
        <p key={k}><strong>{k}</strong> {KLASS_MEANING[k]}.</p>
      ))}
      <p>
        scope: save = {SCOPE_MEANING.save} · campaign = {SCOPE_MEANING.campaign} · global = {SCOPE_MEANING.global}.
      </p>
    </div>
    <ShowKeysToggle on={showKeys} onChange={setShowKeys} />
    <SectionIndex label="Operations by class" items={classes.map((k) => ({ id: k.id, word: k.word, count: k.rows.length }))} />
    {classes.map((k) => (
      <section key={k.id}>
        <h2 id={k.id}>{k.word}</h2>
        <ul className="cx-roll">
          {k.rows.map((o) => (
            <RollRow key={o.opType} id={`op-${slug(o.opType)}`} name={o.label} open={open}>
              <p>{o.description}</p>
              {showKeys && <p data-key=""><code>{o.opType}</code></p>}
              {showKeys && <p data-key="">scope: {o.targetScope}</p>}
              {showKeys && <p data-key="">{o.receiptRef ? `receipt: ${o.receiptRef}` : 'no receipt'}</p>}
              <p>{o.undoToken ? 'reversible' : 'one-way'}</p>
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
const causalTitle = (n) => `The causal substrate: ${n} variables`;
const causalBody = (n, bands) => `Beneath every settlement sit ${n} live causal variables, each with a score, a band (${bands.join(' / ')}), and named contributors. They are the shared state every other system reads from. Advance time and they shift together.`;
const pressTitle = (n) => `Pressures: ${n} axes`;
const pressBody = (n) => `Above the variables ride ${n} pressures, scored 0\u20131: the directional strain on the settlement, each carrying its own reasons. Pressures turn a static state into a settlement about to do something.`;
const SYSTEMS_HEAD = 'The endgame systems';
const SYSTEMS_NOTE = 'A system runs when a preset\'s rules switch it on.';
const presetsHead = (n) => `The ${n} simulation presets`;
const LIFECYCLE_HEAD = 'Birth and death';
const GOALS_HEAD = 'NPC goals';
const litLine = (s) => (s.dormant ? 'dormant: lit by no preset' : `lit in: ${s.presets.join(', ')}`);
const presetName = (p) => `${p.label}${p.isDefault ? ' · default' : ''}`;
const presetLine = (p) => `intensity: ${p.intensity} · autonomy: ${p.autonomyLabel} · ${p.lights.length === 0 ? 'no endgame systems' : `lights ${p.lights.length}`}`;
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
  const vars = causal.variableEntries.filter((v) => holds(`${v.label}${keyed(v.id)}${v.description}`));
  const showCausal = vars.length > 0 || holds(`${causalTitle(causal.variableCount)}${causalBody(causal.variableCount, causal.bands)}`);
  const pressBlock = `${pressTitle(pressures.count)}${pressBody(pressures.count)}${pressures.entries.map((p) => `${p.label}${keyed(p.id)}${p.description}`).join('')}`;
  const press = holds(pressBlock) ? pressures.entries : [];
  const sys = systems.filter((x) => holds(`${x.label}${keyed(x.flag)}${x.blurb}${litLine(x)}`));
  const showSystems = sys.length > 0 || holds(`${SYSTEMS_HEAD}${SYSTEMS_NOTE}`);
  const pres = presets.filter((p) => holds(`${presetName(p)}${p.summary}${presetLine(p)}`));
  const showPresets = pres.length > 0 || holds(presetsHead(presets.length));
  const remnants = CD.lifecycle.remnants.filter((r) => holds(`${r.label}${r.reading}`));
  const showLifecycle = remnants.length > 0 || holds(`${LIFECYCLE_HEAD}${CD.lifecycle.satellites}`);
  const goals = CD.npcGoals.entries.filter((g) => holds(`${g.label}. ${g.reading}`));
  const showGoals = goals.length > 0 || holds(`${GOALS_HEAD}${CD.npcGoals.note}`);
  const causalId = classAnchor(causalTitle(causal.variableCount));
  const presetKeys = new Set(presets.map((p) => p.id));
  const presetAddress = (k) => (presetKeys.has(k) ? `preset-${slug(k)}` : null);
  return <>
    <div id="living-world" className="cx-anchor" />
    <div className="sg-prose cx-note">
      <p>
        {/* The living world runs on the closed Realm (lib/underDevelopment.js): the mark at the sentence's end. */}
        A settlement is forged; the living world then runs its region for years.
        <UnderDevelopmentMark doors={DOOR.REALM} />{' '}
        These systems wake once a campaign advances. Each is opt-in and off by default. A
        non-campaign save stays byte-identical.
      </p>
    </div>
    <ShowKeysToggle on={showKeys} onChange={setShowKeys} />
    <SectionIndex label="Living World by class" items={[
      ...(showCausal ? [{ id: causalId, word: causalTitle(causal.variableCount), count: vars.length }] : []),
      ...(press.length ? [{ id: 'pressures', word: pressTitle(pressures.count), count: press.length }] : []),
      ...(showSystems ? [{ id: 'systems', word: SYSTEMS_HEAD, count: sys.length }] : []),
      ...(showPresets ? [{ id: 'presets', word: presetsHead(presets.length), count: pres.length }] : []),
      ...(showLifecycle ? [{ id: 'lifecycle', word: LIFECYCLE_HEAD, count: remnants.length }] : []),
      ...(showGoals ? [{ id: 'npc-goals', word: GOALS_HEAD, count: goals.length }] : []),
    ]} />
    {showCausal && (
      <section>
        <h2 id={causalId}>{causalTitle(causal.variableCount)}</h2>
        <p>{causalBody(causal.variableCount, causal.bands)}</p>
        {vars.length > 0 && (
          <ul className="cx-roll">
            {/* Each variable with its authored label (not a split of the snake_case id) and a plain reading of what its
                score captures. */}
            {vars.map((v) => (
              <RollRow key={v.id} name={v.label} open={open}><p>{v.description}</p><KeyLine on={showKeys}>{v.id}</KeyLine></RollRow>))}
          </ul>)}
      </section>)}
    {press.length > 0 && (
      <section>
        <h2 id="pressures">{pressTitle(pressures.count)}</h2>
        <p>{pressBody(pressures.count)}</p>
        <ul className="cx-roll">
          {press.map((p) => (
            <RollRow key={p.id} name={p.label} open={open}><p>{p.description}</p><KeyLine on={showKeys}>{p.id}</KeyLine></RollRow>))}
        </ul>
      </section>)}
    {showSystems && (
      <section>
        <h2 id="systems">{SYSTEMS_HEAD}</h2>
        <p>{SYSTEMS_NOTE}</p>
        {sys.length > 0 && (
          <ul className="cx-roll">
            {sys.map((x) => (
              <RollRow key={x.id} id={`system-${slug(x.id)}`} name={x.label} open={open}>
                <p>{x.blurb}</p><KeyLine on={showKeys}>{x.flag}</KeyLine>
                {/* Each preset it is lit in a link to that preset's row (`litLine`'s words, the search's text). */}
                <p>{x.dormant ? litLine(x) : <>lit in: <NamedList names={x.presets} addressOf={presetAddress} /></>}</p>
              </RollRow>))}
          </ul>)}
      </section>)}
    {showPresets && (
      <section>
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
      </section>)}
    {/* Settlement birth and death (the lifecycle system) + the NPC goal vocabulary. */}
    {showLifecycle && (
      <section>
        <h2 id="lifecycle">{LIFECYCLE_HEAD}</h2>
        {remnants.length > 0 && (
          <ul className="cx-roll">
            {remnants.map((r) => <RollRow key={r.label} name={r.label} open={open}>{r.reading}</RollRow>)}
          </ul>)}
        <p>{CD.lifecycle.satellites}</p>
      </section>)}
    {showGoals && (
      <section>
        <h2 id="npc-goals">{GOALS_HEAD}</h2>
        <p>{CD.npcGoals.note}</p>
        {goals.length > 0 && (
          <ul className="cx-roll">
            {goals.map((g) => <RollRow key={g.id} name={g.label} open={open}>{g.reading}</RollRow>)}
          </ul>)}
      </section>)}
  </>;
}
