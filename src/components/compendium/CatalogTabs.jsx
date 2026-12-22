import { useState, useMemo } from 'react';
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../../generators/lookups.js';
// THE REGISTRY-RENDER LAW: tiers, archetypes and relationships all render from the
// generated drift-contract artifact (tiers from the engine's POPULATION_RANGES;
// archetypes/relationships routed through from the authored catalogData taxonomy).
// A divergent constant fails tests/docs/compendiumDataFreshness.test.js.
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import Button from '../primitives/Button.jsx';
import { SectionIndex, RollGroup, RollRow, RollFacts, NamedList, classAnchor, searchHolder } from './CompendiumRoll.jsx';
import {
  ARCANE_CARDS, CRISES, CROSS_HEAD, CROSS_SYSTEMS, EXPORTS_IMPORTS, SIZE_READING, THREATS, TRADE_ROUTES, axisName, cap, landName, sizeName, sizePeople,
} from '../../domain/compendium/sectionLists.js';
import { REALM_LADDERS } from '../../domain/compendium/searchIndex.js';
// The reader's word for a size (P38, 2026-12-06): the generated artifact keeps the token-cased
// 'Thorp'; what a reader sees is SIZE_LABEL's 'Thorpe', as on Create, the Gallery and the Guide.
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { institutionDisplayName, earlierPrintedNames } from '../../domain/display/institutionDisplayName.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { descPrintedBritish } from '../../domain/display/institutionDescBritish.js';
import { descForEveryCulture } from '../../domain/display/institutionDescPlain.js';
import { institutionAnchor } from './institutionSearchEntries.js';
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import { DOOR } from '../../lib/underDevelopment.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { institutionSizes } from '../../domain/townEdit/institutionSizes.js';
import { sizeSpan, PEOPLE_LABEL, peopleValue, ALL_SIZES } from '../../copy/townFit.js';

// Banded concepts render their full ladder from the generated artifact (every rung
// NAMED + a one-line reading). A tab pulls only the ladders routed to it.
const laddersFor = (tab) => (CD.bandLadders || []).filter((l) => l.tab === tab);

// ── Tab content ─────────────────────────────────────────────────────────────

// The Tiers & Routes page in the sample's `entry-new.html` (SITE-PAGE COMPENDIUM 5): each list a field list of the
// grammar (`dl.sg-fields`, `cx-side`: at 390 a short label beside its value, a long one (`cx-long`) above it), the
// headings keeping their anchors (C3, ONE ORDER: the bare `h2` every section page uses, the room above it the roll's);
// the words as the page printed them.
export function TiersTab({ _search='' }) {
  return <>
    <div id="tiers" className="sg-prose cx-note"><p>A settlement's size sets its population range, the most institutions it can hold, and which kinds of institution it can have.</p></div>
    <dl className="sg-fields cx-side">
      {/* P19 (2026-12-06): each tier row is its own landing, as each institution row is,
          so /compendium/tier-village opens on the Village row (searchIndex.js anchors here). */}
      {CD.tiers.map((t) => (
        <div key={t.id} id={`tier-${t.id}`}><dt>{sizeName(t)}<span className="cx-pop">{sizePeople(t)} pop.</span></dt><dd>{SIZE_READING[t.id] || ''}</dd></div>))}
    </dl>
    <h2 id="trade-routes">Trade routes</h2>
    <dl className="sg-fields cx-side">
      {TRADE_ROUTES.map(([name,desc])=>(<div key={name}><dt>{name}</dt><dd>{desc}</dd></div>))}
    </dl>
    <h2 id="threat">Monster threat</h2>
    <div className="sg-prose cx-note"><p>Chosen in Forge under Regional threat, or rolled when a settlement is forged.</p></div>
    <dl className="sg-fields cx-side">
      {THREATS.map(([name,desc])=>(<div key={name} className="cx-long"><dt>{name}</dt><dd>{desc}</dd></div>))}
    </dl>
    <h2 id="terrain">Terrain</h2>
    <div className="sg-prose cx-note"><p>Terrain shapes which resources lie near, how much food a settlement must import, and which kind of calamity it draws.</p></div>
    <dl className="sg-fields cx-side">
      {orderByName(CD.terrain, landName).map((t)=>(<div key={t.id}><dt>{landName(t)}</dt><dd>{t.reading}</dd></div>))}
    </dl>
  </>;
}

// The Economy page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 11; `CompendiumRoll.jsx`): its line is the
// deck (`REBUILT_SECTIONS.economy`); an index of its classes, each ladder's concept and "Exports and imports"; one
// head a class with its anchor; each ladder's levels (CD.bandLadders) a ruled roll, each level with its reading beside it. The
// words as the page printed them. UNDER A SEARCH a class is shown, whole, when the text it printed before its rebuild
// (the concept, the blurb, each level's name and reading, joined as the browser joined them) holds the typed string,
// as the panel's in-place filter kept or hid each ladder and the card whole; the index counts the rows it shows.
const ladderPrinted = (l) => [l.concept, l.blurb, ...l.levels.map((v) => `${v.name}${v.reading}`)].join('');
export function EconomyTab({ search = '' }) {
  const keeps = searchHolder(search);
  const ladders = laddersFor('economy').filter((l) => keeps(ladderPrinted(l)));
  const [eiHead, eiText] = EXPORTS_IMPORTS;
  // The parts A to Z by heading, one list for the index and the page (LISTS 100). The states of a supply chain are kinds and no
  // scale: A to Z too (LISTS 101); every other ladder keeps its steps.
  const parts = orderByName([
    ...ladders.map((l) => ({ word: l.concept, text: l.blurb, levels: l.id === 'chain-status' ? orderByName(l.levels, (v) => v.name) : l.levels })),
    ...(keeps(`${eiHead}${eiText}`) ? [{ word: eiHead, text: eiText, levels: null }] : []),
  ], (k) => k.word);
  return <>
    <div id="economy" />
    <SectionIndex items={parts.map((k) => ({ id: classAnchor(k.word), word: k.word, count: k.levels ? k.levels.length : null }))} />
    {parts.map((k) => (
      <section key={k.word}>
        <h2 id={classAnchor(k.word)}>{k.word}</h2>
        <p>{k.text}</p>
        {k.levels && (
          <ul className="cx-roll">
            {k.levels.map((v) => (
              <RollRow key={v.name} name={v.name}>{v.reading}</RollRow>))}
          </ul>)}
      </section>))}
  </>;
}

// The Powers page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an index of its
// classes; each archetype category a head and a roll of its archetypes (each folding its condition and its text); the
// two ladders (CD.bandLadders) a head and a roll of their levels; the four lists a head, their note and a roll. The
// category buttons and their "Clear filter" kept; the anchors `archetypes`, `power` and `factions` kept. The words as
// the page printed them. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild: an archetype by
// its own match (its name or text); the two ladders whole, both or neither, as the panel's in-place filter kept the
// block that held them; a list's row when its label and reading, as the browser joined them, hold the typed string.
const POWER_LISTS = () => [
  { head: 'Kinds of power', id: 'factions', rows: CD.factionArchetypes,
    note: "A power's category, not its name, decides its kind. Its kind shapes how it seizes or loses power, its people's roles, and how it answers events." },
  { head: 'Governance stability', rows: CD.governance.labels, after: CD.governance.note },
  { head: 'How power changes hands', rows: CD.powerStructure.transferCauses, note: CD.powerStructure.note },
  { head: 'How corruption moves', rows: CD.corruption.vectors, note: CD.corruption.note },
];
const ladderText = (l) => [l.concept, l.blurb, ...l.levels.map((v) => `${v.name}${v.reading}`)].join('');
// THE ROWS OF OPTIONS ON ONE LINE (CURES AFTER 15, unit (5b); the chair's word of 10:47 UTC on 2026-12-19): at 1440 each row
// stands on one line with 30 px between its options (`compendiumPage.css`), the shared Button's side padding (8 px) cut, found by
// measure on the built site: the Powers row to 0 px a side, the Institutions page's sizes to 1 px a side (the chair's ruling of
// 11:49 UTC). The Button sets its padding inline, so the row passes it (a sheet cannot override it without `!important`, which the
// grammar's law forbids). THE LETTERS WIN (CURES AFTER 16, unit (5c); the chair's words of 12:15, 12:32 and 13:02 UTC): each side's
// padding the smallest that puts every letter of a pressed option, and of an option under the pointer, on ink darker than mid
// grey, at 1440 and at 390, measured on the built site: the Powers row 4 px a side (a pressed option turns grey while the pointer is
// on another of the set: at 4 and 3 "Magic" 2), the Institutions page's sizes 2 px on the left and 4 px on the right (the phone's
// floor; 1440's alone is 1 and 2); both rows then wrap evenly at 1440 (`compendiumPage.css`).
const POWER_OPTION_SIDES = { paddingLeft: 4, paddingRight: 4 };
const SIZE_OPTION_SIDES = { paddingLeft: 2, paddingRight: 4 };
export function PowerTab_({ search='' }) {
  const cats = ['All', ...CD.archetypes.categories];
  const [cat, setCat] = useState('All');
  // Dead-first-click guard: a routed global-search jump (search prop present)
  // must reveal its target regardless of a stale local category filter, or the
  // AND below could land the reader on an empty grid — a dead first click (P8).
  // We derive the effective category instead of mutating state in an effect: an
  // active search forces 'All', and the picker still reflects the user's pick
  // once search clears.
  const effectiveCat = search ? 'All' : cat;
  const filtered = CD.archetypes.entries.filter(a => (effectiveCat==='All'||a.cat===effectiveCat) && (!search||a.name.toLowerCase().includes(search)||a.desc.toLowerCase().includes(search)));
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const groups = CD.archetypes.categories.map((word) => ({ word, id: classAnchor(word), rows: filtered.filter((a) => a.cat === word) })).filter((g) => g.rows.length);
  const allLadders = laddersFor('power');
  const ladders = holds(allLadders.map(ladderText).join('')) ? allLadders : [];
  const lists = POWER_LISTS().map((g) => ({ ...g, id: g.id || classAnchor(g.head), rows: g.rows.filter((r) => holds(`${r.label}${r.reading}`)) }))
    .filter((g) => g.rows.length || holds(`${g.head}${g.note || ''}${g.after || ''}`));
  return <>
    <div className="sg-prose cx-note"><p>No single slider picks an archetype: one appears only when several settings lean far enough its way. A power's strength starts from the institutions it holds, then rises or falls with how the public sees whoever rules.</p></div>
    <SectionIndex label="Powers by class" items={[
      ...groups.map((g) => ({ id: g.id, word: g.word, count: g.rows.length })),
      ...ladders.map((l) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length })),
      ...lists.map((g) => ({ id: g.id, word: g.head, count: g.rows.length })),
    ]} />
    <div data-blot-set className="cx-filters">
      {cats.map(c => <Button key={c} onClick={() => setCat(c)} variant={effectiveCat===c?'primary':'ghost'} size="sm" aria-pressed={effectiveCat===c} style={POWER_OPTION_SIDES}>{c}</Button>)}
    </div>
    {filtered.length === 0 ? (
      <div className="sg-notice">
        <p>No archetype matches this filter.</p>
        <Button onClick={() => setCat('All')} variant="secondary" size="sm">Clear filter</Button>
      </div>
    ) : (
    <div id="archetypes" className="cx-anchor">
      {groups.map((g) => (
        <section key={g.id}>
          <h2 id={g.id}>{g.word}</h2>
          <ul className="cx-roll">
            {g.rows.map((a) => (
              <RollRow key={a.name} name={a.name} open={!!q}><p>{a.cond}</p><p>{a.desc}</p></RollRow>))}
          </ul>
        </section>))}
    </div>
    )}
    {/* How far a criminal interest has taken a seat of power: the capture ladder.
        id="power" so the glossary capture-rung lifeline lands on the ladder itself. */}
    <div id="power" className="cx-anchor">
      {ladders.map((l) => (
        <section key={l.id}>
          <h2 id={classAnchor(l.concept)}>{l.concept}</h2>
          <p>{l.blurb}</p>
          <ul className="cx-roll">
            {l.levels.map((v) => (
              <RollRow key={v.name} name={v.name} open={!!q}>{v.reading}</RollRow>))}
          </ul>
        </section>))}
    </div>
    {lists.map((g) => (
      <section key={g.id}>
        <h2 id={g.id}>{g.head}</h2>
        {g.note && <p>{g.note}</p>}
        {g.rows.length > 0 && (
          <ul className="cx-roll">
            {g.rows.map((r) => (
              <RollRow key={r.label} name={r.label} open={!!q}>{r.reading}</RollRow>))}
          </ul>)}
        {g.after && <p>{g.after}</p>}
      </section>))}
  </>;
}

// The Magic and Religion page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an
// index of its classes; the deity axes a head (anchor `faith`) with the authorship line and its door's mark, a roll of
// the four axes (each folding its lines) and the temper note; each ladder a head and a roll of its levels; Magic a head
// (anchor `magic`, where the global search lands its five entries) and a roll of them; Cultures a head (anchor
// `cultures`), its note and a roll of its names (a name with no text of its own is a plain row). The words as the page
// printed them. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild: each axis, entry, ladder
// (whole) and culture by its own printed text, as the panel's in-place filter kept or hid each of them.
const FAITH_HEAD = 'Deity axes';
// `doors`: what the scale's line waits behind, its mark at the line's end; `children`: what stands in the part after the levels.
function LadderClass({ l, doors, children }) {
  return (
    <section>
      <h2 id={classAnchor(l.concept)}>{l.concept}</h2>
      <p>{l.blurb}{doors && <UnderDevelopmentMark doors={doors} />}</p>
      <ul className="cx-roll">
        {l.levels.map((v) => (
          <RollRow key={v.name} name={v.name}>{v.reading}</RollRow>))}
      </ul>
      {children}
    </section>
  );
}
export function ArcaneTab({ search='' }) {
  const faith = CD.faith;
  const holds = searchHolder(search);
  const axes = faith.axes.filter((a) => holds(`${axisName(a)}${a.lines.join('')}`));
  const showFaith = axes.length > 0 || holds(`${FAITH_HEAD}${faith.authorship}${faith.temperNote}`);
  const ladders = (anchor) => laddersFor('arcane').filter((l) => l.anchor === anchor && holds(ladderText(l)));
  const faithLadders = ladders('faith');
  const magicLadders = ladders('magic');
  const cards = orderByName(ARCANE_CARDS, ([title]) => title).filter(([title, text]) => holds(`${title}${text}`));
  const showMagic = cards.length > 0 || holds('Magic');
  // "Mixed" is none of the cultures: it stands first (LISTS 113).
  const cultures = [...CD.cultures.values.filter((c) => c.id === 'mixed'), ...orderByName(CD.cultures.values.filter((c) => c.id !== 'mixed'), (c) => c.label)].filter((c) => holds(c.label));
  const showCultures = cultures.length > 0 || holds(`Cultures${CD.cultures.note}`);
  const ladderPart = (l) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length, body: <LadderClass key={l.id} l={l} /> });
  // The parts A to Z by heading, one list for the index and the page; what waits on a closed door (the gods) after them (LISTS 111).
  const parts = [
    ...orderByName([
      ...magicLadders.map(ladderPart),
      ...(showMagic ? [{ id: 'magic', word: 'Magic', count: cards.length, body: (
        <section key="magic">
          <h2 id="magic">Magic</h2>
          {cards.length > 0 && (
            <ul className="cx-roll">
              {cards.map(([title, text]) => (
                <RollRow key={title} name={title}><p>{text}</p></RollRow>))}
            </ul>)}
        </section>) }] : []),
      ...(showCultures ? [{ id: 'cultures', word: 'Cultures', count: cultures.length, body: (
        <section key="cultures">
          <h2 id="cultures">Cultures</h2>
          <p>{CD.cultures.note}</p>
          {cultures.length > 0 && (
            <ul className="cx-roll">
              {cultures.map((c) => <RollRow key={c.id} name={c.label} />)}
            </ul>)}
        </section>) }] : []),
    ], (k) => k.word),
    ...orderByName([
      /* THE DEITY AXES (owner doctrine: no premade roster; a custom
          deity is authored on these four axes, projected from DEITY_AXIS_EFFECTS). */
      ...(showFaith ? [{ id: 'faith', word: FAITH_HEAD, count: axes.length, body: (
        <section key="faith">
          <h2 id="faith">{FAITH_HEAD}</h2>
          {/* The entry names custom-content authoring and the living pantheon, both closed (lib/underDevelopment.js): the mark at its end. */}
          <p>{faith.authorship}<UnderDevelopmentMark doors={[DOOR.CUSTOM_CONTENT, DOOR.REALM]} /></p>
          {axes.length > 0 && (
            <ul className="cx-roll">
              {axes.map((a) => (
                <RollRow key={a.id} name={axisName(a)}>{a.lines.map((line, i) => <p key={i}>{line}</p>)}</RollRow>))}
            </ul>)}
          <p>{faith.temperNote}</p>
        </section>) }] : []),
      ...faithLadders.map(ladderPart),
    ], (k) => k.word),
  ];
  return <>
    <SectionIndex items={parts.map(({ id, word, count }) => ({ id, word, count }))} />
    {parts.map((k) => k.body)}
  </>;
}

// The Crises and safety page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an index of its
// parts, A to Z by heading; "Crises" (anchor `stress`), its line and a roll of the crises, each with its two sentences; each scale a
// heading, its line and its levels. "Foundations" holds the five marks a settlement's Foundations page prints and, after them, the
// sixteen things themselves (second pass, rows 1272 and 1354), read from the list the engine keeps. UNDER A SEARCH a crisis and a
// measure are shown by their own text, a scale whole by its text.
const CRISES_LINE = 'Crises make each other worse. When a settlement is both politically fractured and in famine, its powers fight over the food.';
const CRISES_HEAD = 'Crises';
export function StressTab({ search='' }) {
  const holds = searchHolder(search);
  const shown = CRISES.filter((c) => holds(c.name) || holds(c.note) || holds(c.table));
  const showCrises = shown.length > 0 || holds(`${CRISES_HEAD}${CRISES_LINE}`);
  const measures = orderByName(CD.causal.variableEntries, (v) => v.label).filter((v) => holds(`${v.label}${v.description}`));
  // The parts A to Z by heading, one list for the index and the page (LISTS 114).
  const parts = orderByName([
    ...(showCrises ? [{ id: 'stress', word: CRISES_HEAD, count: shown.length, body: (
      <section key="stress">
        <h2 id="stress">{CRISES_HEAD}</h2>
        <p>{CRISES_LINE}</p>
        {shown.length > 0 && (
          <ul className="cx-roll">
            {shown.map((c) => (
              <RollRow key={c.id} name={c.name}><p>{c.note}</p><p>At the table: {c.table}</p></RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...laddersFor('stress').filter((l) => holds(ladderText(l)) || (l.id === 'strain' && measures.length > 0)).map((l) => {
      const things = l.id === 'strain' ? measures : [];
      return { id: classAnchor(l.concept), word: l.concept, count: l.levels.length + things.length, body: (
        <LadderClass key={l.id} l={l} doors={REALM_LADDERS.includes(l.id) ? DOOR.REALM : undefined}>
          {things.length > 0 && (
            <ul className="cx-roll">
              {things.map((v) => <RollRow key={v.id} name={v.label}>{v.description}</RollRow>)}
            </ul>)}
        </LadderClass>) };
    }),
  ], (k) => k.word);
  return <>
    <SectionIndex items={parts.map(({ id, word, count }) => ({ id, word, count }))} />
    {parts.map((k) => k.body)}
  </>;
}

// The Neighbours page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): the
// relationship types a roll under the lead (the lead their paragraph, the anchor `neighbours` on their class; the page
// printed no head over them and none is added), each row folding its effect; "Cross-Settlement Systems" a head and a
// roll, each row folding its line. The words as the page printed them. UNDER A SEARCH the rows shown are the rows the
// page showed before its rebuild: a relationship by its label or effect (the typed string as given) and by its printed
// text (the string trimmed), as the section's own filter and the panel's in-place filter kept it; a system by its
// printed text; a class's head and lead shown when a row shows or they hold the string.
const NEIGHBOUR_LEAD = "Before a settlement is forged, each neighbour's relationship shapes its economy, the weight of its powers, and which institutions it is likely to hold.";
export function NeighbourTab({ search='' }) {
  const holds = searchHolder(search);
  const rels = orderByName(CD.relationships.entries, (r) => r.label)
    .filter((r) => holds(`${r.label}${r.effect}`));
  const showRels = rels.length > 0 || holds(NEIGHBOUR_LEAD);
  const systems = orderByName(CROSS_SYSTEMS, ([label]) => label).filter(([label, desc]) => holds(`${label}${desc}`));
  const showSystems = systems.length > 0 || holds(CROSS_HEAD);
  return <>
    {showRels && (
      <section id="neighbours" className="cx-anchor">
        <p>{NEIGHBOUR_LEAD}</p>
        {rels.length > 0 && (
          <ul className="cx-roll">
            {rels.map((r) => <RollRow key={r.id} name={r.label}>{r.effect}</RollRow>)}
          </ul>)}
      </section>)}
    {showSystems && (
      <section>
        <h2 id={classAnchor(CROSS_HEAD)}>{CROSS_HEAD}</h2>
        {systems.length > 0 && (
          <ul className="cx-roll">
            {systems.map(([label, desc]) => <RollRow key={label} name={label}>{desc}</RollRow>)}
          </ul>)}
      </section>)}
  </>;
}

// H7 — what each institution card adds, every line READ from a registry
// (domain/compendium/institutionFacts.js). A field a registry does not hold prints no line.
// The owner's own nouns label the three: "Backing", "Services", "Flows into"; "Size" is the
// configuration panel's word, and "Priority" names one of the Forge's five.
const tierLabel = (id) => SIZE_LABEL[id] || (CD.tiers.find((t) => t.id === id) || {}).label || null;
// The facts as the field list of the entry's fold (CompendiumRoll.jsx `RollFacts`), in today's order.
// The size is printed once, on the row under the roll's head "Size" (`RollRow`'s `fact`), not here.
// An institution's text (its description) as the page prints it: for every culture, in plain words and the one spelling.
const catalogText = (i) => (i.desc ? descPrintedBritish(descForEveryCulture(i.desc)) : '');
// TOWN FIT 1 (F4, the chair's ruling of 20:19 UTC on 2026-12-18): the row's "Size" prints the institution's span of
// sizes from the catalogue (`institutionSizes`, worded by `copy/townFit.js :: sizeSpan`: "Village", "Town and larger",
// "Hamlet to village"), and the fold's first fact line "People" prints the population a row asks, where it asks one.
/** The catalogue entry's name as an IDENTITY (a size lookup, a React key), never a printed word: the file's one raw read (the label seam's census). */
const nameOf = (inst) => inst.name;
const spanOf = (inst) => { const s = institutionSizes(nameOf(inst)); return s ? sizeSpan(s) : tierLabel(institutionFacts(inst).size); };
const peopleOf = (inst) => { const n = institutionSizes(nameOf(inst))?.population; return typeof n === 'number' ? peopleValue(n) : null; };
/** The filter's sizes, smallest first; null keeps every size. */
const FILTER_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
// The text an institution's card printed before the rebuild, in its order and as the browser joined it (no
// space between parts): its name, "Core" when it always generates, its class, its text, then each fact line
// "<label>: <value>". The search reads it (InstitutionsTab `shown`) so a search shows the rows it showed.
function printedCardText(inst) {
  const f = institutionFacts(inst);
  const lines = [
    ['Size', spanOf(inst)],
    [PEOPLE_LABEL, peopleOf(inst)],
    ['Priority', f.priority],
    ['Backing', f.backing && f.backing.map((b) => cap(b.archetype)).join(', ')],
    ['Services', f.services && f.services.map((n) => institutionDisplayName(n)).join(', ')],
    ['Flows into', f.flowsInto && f.flowsInto.join(', ')],
  ].filter(([, v]) => v).map(([label, v]) => `${label}: ${v}`);
  return [institutionDisplayName(inst), inst.required ? 'Core' : '', inst.category || '', catalogText(inst), ...lines].join('');
}
// A service that bears another institution's printed name is a link to that institution's row (`addressOf`).
function InstitutionFacts({ inst, addressOf }) {
  const f = institutionFacts(inst);
  return <RollFacts rows={[
    [PEOPLE_LABEL, peopleOf(inst)],
    ['Priority', f.priority],
    // The powers named, largest share first — no figures (the owner, X-45: "just simply
    // saying which ones they back in that row is plenty enough").
    ['Backing', f.backing && f.backing.map((b) => cap(b.archetype)).join(', ')],
    ['Services', f.services && f.services.length > 0 && <NamedList names={f.services.map((n) => institutionDisplayName(n))} addressOf={(n) => addressOf(n, inst)} />],
    ['Flows into', f.flowsInto && f.flowsInto.join(', ')],
  ]} />;
}

export function InstitutionsTab({ _config, search }) {
  // Catalog load can throw (the live lookups read generated data). Track the
  // failure explicitly so a load FAILURE is distinguishable from a zero-result
  // SEARCH below — otherwise both render the same "no matches" copy and the
  // reader is told to clear a search that isn't the problem (P10).
  const { catalog, loadFailed } = useMemo(() => {
    try { return { catalog: getFullCatalogWithTierMeta(), loadFailed: false }; }
    catch {
      try { return { catalog: getInstitutionalCatalog('all'), loadFailed: false }; }
      catch { return { catalog: {}, loadFailed: true }; }
    }
  }, []);
  const all = useMemo(() => {
    const seen = new Set();
    return Object.entries(catalog).flatMap(([cat, catData]) =>
      Object.entries(catData||{}).map(([name, props]) => ({ name, category:cat, ...props }))
    ).filter(i => { if(!i.name||seen.has(i.name)) return false; seen.add(i.name); return true; });
  }, [catalog]);
  // THE FILTER BY SIZE (F4): "All sizes" keeps every entry; a size keeps each entry the catalogue lists at that size.
  // The search and the filter narrow together.
  const [size, setSize] = useState(null);
  const pool = useMemo(() => (size ? all.filter((i) => (institutionSizes(i.name)?.sizes || []).includes(size)) : all), [all, size]);
  // An institution's printed name (case folded) to its anchor; an entry never links to itself.
  const anchorByName = useMemo(() => new Map(all.map((i) => [institutionDisplayName(i).toLowerCase(), institutionAnchor(i.name)])), [all]);
  const addressOf = (name, from) => {
    const to = anchorByName.get(String(name).toLowerCase());
    return to && to !== institutionAnchor(from.name) ? to : null;
  };
  const filtered = useMemo(() => {
    // H7 (the owner, 2026-11-10: "the institution page should show ALL institutions"):
    // no first-48 cut and no cap on a search.
    if (!search) return pool;
    const holds = searchHolder(search);
    // §934.13 — the DISPLAYED label is searchable too, or a reader who types the words
    // printed on the card in front of them gets no results. The raw key stays searchable
    // so a DM who knows the engine's spelling still finds the entry.
    return pool.filter(i => holds(i.name) || holds(institutionDisplayName(i)) || holds(catalogText(i)) || holds(i.category) || (i.tags||[]).some(holds) || earlierPrintedNames(i.name).some(holds));
  }, [pool, search]);
  // THE ROWS A SEARCH SHOWS (SITE-PAGE COMPENDIUM 10, unit 1): exactly the rows the page showed before its
  // rebuild. Then each institution was a card the panel's in-place filter kept only when the card's printed text
  // held the typed string; now a class is one block (its heading and its roll), which that filter keeps or hides
  // whole, so the same narrowing is done here: a row the match above keeps is shown only when the card's text
  // (`printedCardText`) holds the string the filter reads (trimmed, case folded).
  const shown = useMemo(() => {
    const holds = searchHolder(search);
    return filtered.filter((i) => holds(printedCardText(i)) || earlierPrintedNames(i.name).some(holds)); // an earlier name still finds its house (row 1305)
  }, [filtered, search]);
  // A catalog-load failure (no data AND nothing was searched) is a real error,
  // not an empty result — surface it as such with a reload affordance (P10).
  // The classes in the catalog's order, each with its rows (the sample's index and headings).
  const classes = useMemo(() => {
    const by = new Map();
    for (const inst of shown) {
      const word = inst.category || '';
      if (!by.has(word)) by.set(word, []);
      by.get(word).push(inst);
    }
    return [...by.entries()].map(([word, rows]) => ({ word, id: classAnchor(word), rows }));
  }, [shown]);
  // The index's count beside each class is the number of rows the page prints under that heading now
  // (the chair's ruling, 2026-12-08): at rest the class's whole count; under a search the rows the
  // search keeps in that class, so the counts add up to the count line's figure.
  if (loadFailed && all.length === 0) {
    return (
      <div role="alert" className="sg-notice">
        <p>The institutions did not load.</p>
        <Button onClick={() => { if (typeof window !== 'undefined') window.location.reload(); }} variant="secondary" size="sm">Reload</Button>
      </div>
    );
  }
  // UNDER A SEARCH the count, the sizes and the line that says nothing was found stand (`data-filter-keep`): the panel's in-place
  // filter would hide each of them, for the typed word is in none (second pass, row 1301).
  return <>
    {/* C3, ONE ORDER ON EVERY SECTION PAGE (CURES AFTER 14): the opening line, then the count line (the load-bearing
        fact, its number bold), then the index by class, then the filter directly above its list. */}
    <div className="sg-prose cx-note">
      <p>A Core institution stands in almost every settlement of its size. Where a priority is named, raising it makes the institution likelier.</p>
    </div>
    <div className="sg-prose cx-lead" data-filter-keep="">
      <p>
        {search
          ? <><strong>{shown.length}</strong> {shown.length === 1 ? 'result' : 'results'}</>
          : <><strong>{pool.length}</strong> institutions</>}
      </p>
    </div>
    {shown.length > 0 && <SectionIndex items={classes.map((k) => ({ id: k.id, word: printedGroupingOf(k.word), count: k.rows.length }))} />}
    <div className="cx-filters" data-filter-keep="">
      {[null, ...FILTER_SIZES].map((id) => (
        <Button key={id || 'all'} onClick={() => setSize(id)} variant={size === id ? 'primary' : 'ghost'} size="sm" aria-pressed={size === id} style={SIZE_OPTION_SIDES}>{id ? tierLabel(id) : ALL_SIZES}</Button>))}
    </div>
    {shown.length === 0 ? (
      <p className="sg-notice" data-filter-keep="">
        {size ? 'No institution of this size matches the search. Choose \u201cAll sizes\u201d to look further.' : 'No institution matches this search. Clear it to see the list.'}
      </p>
    ) : (<>
      {classes.map((k) => (
        <RollGroup key={k.id} id={k.id} heading={printedGroupingOf(k.word)} head="Size">
          {/* id: the global search's landing anchor for this institution (H6). */}
          {orderByName(k.rows, (inst) => institutionDisplayName(inst)).map((inst) => (
            <RollRow key={nameOf(inst)} id={institutionAnchor(nameOf(inst))}
              name={institutionDisplayName(inst)}
              core={inst.required ? 'Core' : null}
              coreTitle="Stands in almost every settlement of its size."
              open={!!search}
              fact={{ label: 'Size', value: spanOf(inst) }}>
              {inst.desc && <p>{catalogText(inst)}</p>}
              <InstitutionFacts inst={inst} addressOf={addressOf} />
            </RollRow>))}
        </RollGroup>
      ))}
    </>)}
  </>;
}
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
