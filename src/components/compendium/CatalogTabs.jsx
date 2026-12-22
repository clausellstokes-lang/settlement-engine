import { useState, useMemo } from 'react';
import { EMPTY_VALUE } from '../theme.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../../generators/lookups.js';
// THE REGISTRY-RENDER LAW: tiers, archetypes and relationships all render from the
// generated drift-contract artifact (tiers from the engine's POPULATION_RANGES;
// archetypes/relationships routed through from the authored catalogData taxonomy).
// A divergent constant fails tests/docs/compendiumDataFreshness.test.js.
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import Button from '../primitives/Button.jsx';
import { SectionIndex, RollGroup, RollRow, RollFacts, NamedList, classAnchor } from './CompendiumRoll.jsx';
import { formatCount } from '../../domain/formatNumber.js';
// The reader's word for a size (P38, 2026-12-06): the generated artifact keeps the token-cased
// 'Thorp'; what a reader sees is SIZE_LABEL's 'Thorpe', as on Create, the Gallery and the Guide.
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { institutionDisplayName } from '../../domain/display/institutionDisplayName.js';
import { orderByName } from '../../design/organic/lookOrder.js';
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

// Per-tier display metadata: the population BANDS render from CD.tiers (the engine
// POPULATION_RANGES, corrected: the old inline bands were wrong, e.g. Thorp 20-80 vs
// the engine's then 8-60; since X-46 car 1 the owner's historical table, Thorp 5-30). Only the institution-count
// prose stays authored here. One colour for the tiers (the chair's ruling on the sample): no tier ink.
const TIER_META = {
  thorp:      { desc:'Single institution. Subsistence only.' },
  hamlet:     { desc:'2-3 institutions. Local subsistence. Minimal trade.' },
  village:    { desc:'4-6 institutions. Surplus production begins. Weekly market.' },
  town:       { desc:'7-10 institutions. Specialization appears. Guilds form.' },
  city:       { desc:'11-14 institutions. Full institutional diversity. Politics between the powers.' },
  metropolis: { desc:'15+ institutions. All systems active. Complex power dynamics.' },
};
const TRADE_ROUTES = [['Road','Standard land access. Moderate trade volume.'],['Crossroads','Multiple road intersections. Higher institution diversity.'],['Port','Sea or river access. Maritime exports, fishing, naval institutions.'],['River','Inland waterway. Cheaper bulk movement. Mill and granary likely.'],['Mountain Pass','Strategic chokepoint. Toll and garrison institutions likely.'],['Isolated','No trade route. Subsistence by necessity.']];
const THREATS = [['Safe heartland','Monsters are rumour. Civilian institutions dominate and the militia is law enforcement.'],['Active frontier','A managed, active threat. Walls and garrison are elevated; raids and patrols are routine.'],['Embattled region','Active war or monster pressure. The militia is the most important institution, and crisis conditions hold.']];

// The Tiers & Routes page in the sample's `entry-new.html` (SITE-PAGE COMPENDIUM 5): each list a field list of the
// grammar (`dl.sg-fields`, `cx-side`: at 390 a short label beside its value, a long one (`cx-long`) above it), the
// headings keeping their anchors (C3, ONE ORDER: the bare `h2` every section page uses, the room above it the roll's);
// the words as the page printed them.
export function TiersTab({ _search='' }) {
  return <>
    <div id="tiers" className="sg-prose cx-note"><p>A settlement's size sets its population range, the most institutions it can hold, and which kinds of institution it can have.</p></div>
    <dl className="sg-fields cx-side">
      {CD.tiers.map((t)=>{
        const meta = TIER_META[t.id] || { desc:'' };
        // The top tier is open ("15,000+", X-46 car 1b): its `max` is the roll's body, never a ceiling.
        const pop = t.id === 'metropolis' ? `${formatCount(t.min)}+` : `${formatCount(t.min)}–${formatCount(t.max)}`;
        // P19 (2026-12-06): each tier row is its own landing, as each institution row is,
        // so /compendium/tier-village opens on the Village row (searchIndex.js anchors here).
        return (
          <div key={t.id} id={`tier-${t.id}`}><dt>{SIZE_LABEL[t.id] || t.label}<span className="cx-pop">{pop} pop.</span></dt><dd>{meta.desc}</dd></div>);
      })}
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
      {CD.terrain.map((t)=>(<div key={t.id}><dt>{cap(t.id)}</dt><dd>{t.reading}</dd></div>))}
    </dl>
  </>;
}

// The Economy page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 11; `CompendiumRoll.jsx`): its line is the
// deck (`REBUILT_SECTIONS.economy`); an index of its classes, each ladder's concept and then "Exports & Imports"; one
// head a class with its anchor; each ladder's levels (CD.bandLadders) a ruled roll, each level folding its reading. The
// words as the page printed them. UNDER A SEARCH a class is shown, whole, when the text it printed before its rebuild
// (the concept, the blurb, each level's name and reading, joined as the browser joined them) holds the typed string,
// as the panel's in-place filter kept or hid each ladder and the card whole; the index counts the rows it shows.
const EXPORTS_IMPORTS = ['Exports and imports', "Exports are what a settlement makes beyond its needs; imports fill what its own supply chains cannot. A trade dependency is vulnerable when it leans on open trade routes that a siege or blockade would cut. It is critical when it is already under stress or isolated, living on stockpiles. Import capacity follows the trade route: highest for a port, then a crossroads, a river, and a road, and lowest when isolated."];
const ladderPrinted = (l) => [l.concept, l.blurb, ...l.levels.map((v) => `${v.name}${v.reading}`)].join('');
export function EconomyTab({ search = '' }) {
  const q = String(search || '').trim().toLowerCase();
  const keeps = (printed) => !q || printed.toLowerCase().includes(q);
  const ladders = laddersFor('economy').filter((l) => keeps(ladderPrinted(l)));
  const [eiHead, eiText] = EXPORTS_IMPORTS;
  const card = keeps(`${eiHead}${eiText}`);
  return <>
    <div id="economy" />
    <SectionIndex label="Economy by class" items={[
      ...ladders.map((l) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length })),
      ...(card ? [{ id: classAnchor(eiHead), word: eiHead, count: null }] : []),
    ]} />
    {ladders.map((l) => (
      <section key={l.id}>
        <h2 id={classAnchor(l.concept)}>{l.concept}</h2>
        <p>{l.blurb}</p>
        <ul className="cx-roll">
          {l.levels.map((v) => (
            <RollRow key={v.name} name={v.name} open={!!q}>{v.reading}</RollRow>))}
        </ul>
      </section>))}
    {card && (
      <section>
        <h2 id={classAnchor(eiHead)}>{eiHead}</h2>
        <p>{eiText}</p>
      </section>)}
  </>;
}

// The Powers page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an index of its
// classes; each archetype category a head and a roll of its archetypes (each folding its condition and its text); the
// two ladders (CD.bandLadders) a head and a roll of their levels; the four lists a head, their note and a roll. The
// category buttons and their "Clear filter" kept; the anchors `archetypes`, `power` and `factions` kept. The words as
// the page printed them. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild: an archetype by
// its own match (its name or text); a ladder whole, by its own words; a list's row when its label and reading, as the browser joined them, hold the typed string.
// THE GOVERNMENTS (ONE 15): a power's ways of ruling A to Z, each with its names, the smaller size first. A way a power
// never takes prints no line.
const waysOf = (row) => orderByName(row.ways, (w) => w.way).map((w) => [w.way, w.names.map((n) => `${n.name} (${sizeSpan(n)})`).join(', ')]);
const waysText = (row) => waysOf(row).map(([way, names]) => `${way}${names}`).join('');
const POWER_LISTS = () => [
  { head: 'Governments', rows: orderByName(CD.governments.rows, (r) => r.label).map((r) => ({ ...r, reading: waysText(r), facts: waysOf(r) })), note: CD.governments.note },
  { head: 'Kinds of power', id: 'factions', rows: [...orderByName(CD.factionArchetypes.filter((r) => r.id !== 'other'), (r) => r.label), ...CD.factionArchetypes.filter((r) => r.id === 'other')],
    note: "A power's category, not its name, decides its kind. Its kind shapes how it seizes or loses power, its people's roles, and how it answers events." },
  { head: 'Governance stability', rows: orderByName(CD.governance.labels, (r) => r.label), after: CD.governance.note },
  { head: 'How corruption moves', rows: orderByName(CD.corruption.vectors, (r) => r.label), note: CD.corruption.note },
  { head: 'How power changes hands', last: true, rows: orderByName(CD.powerStructure.transferCauses, (r) => r.label), note: CD.powerStructure.note },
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
  const cats = ['All', ...orderByName(CD.archetypes.categories, (word) => word)];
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
  const groups = orderByName(CD.archetypes.categories, (word) => word)
    .map((word) => ({ word, id: classAnchor(word), rows: orderByName(filtered.filter((a) => a.cat === word), (a) => a.name) })).filter((g) => g.rows.length);
  const ladders = laddersFor('power').filter((l) => holds(ladderText(l)));
  const lists = POWER_LISTS().map((g) => ({ ...g, id: g.id || classAnchor(g.head), rows: g.rows.filter((r) => holds(`${r.label}${r.reading}`)) }))
    .filter((g) => g.rows.length || holds(`${g.head}${g.note || ''}${g.after || ''}`));
  // The archetypes first, then the parts A to Z by heading, one list for the index and the page; what waits on the Realm last
  // (LISTS 102). Each ladder keeps its steps.
  const parts = orderByName([
    ...ladders.map((l) => ({ id: classAnchor(l.concept), head: l.concept, note: l.blurb, ladder: l.id, rows: l.levels.map((v) => ({ label: v.name, reading: v.reading })) })),
    ...lists.filter((g) => !g.last),
  ], (g) => g.head).concat(lists.filter((g) => g.last));
  return <>
    <div className="sg-prose cx-note"><p>No single slider picks an archetype: one appears only when several settings lean far enough its way. A power's strength starts from the institutions it holds, then rises or falls with how the public sees whoever rules.</p></div>
    <SectionIndex label="Powers by class" items={[
      ...groups.map((g) => ({ id: g.id, word: g.word, count: g.rows.length })),
      ...parts.map((g) => ({ id: g.id, word: g.head, count: g.rows.length })),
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
    {/* id="power" stands on the capture ladder, so the glossary's capture-rung lifeline lands on the ladder itself. */}
    {parts.map((g) => (
      <section key={g.id}>
        {g.ladder === 'capture' && <div id="power" className="cx-anchor" />}
        <h2 id={g.id}>{g.head}</h2>
        {g.note && <p>{g.note}</p>}
        {g.rows.length > 0 && (
          <ul className="cx-roll">
            {g.rows.map((r) => (
              <RollRow key={r.label} name={r.label} open={!!q}>{r.facts ? <RollFacts rows={r.facts} /> : r.reading}</RollRow>))}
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
const ARCANE_CARDS = [
  ['Magic as Economic Buffer', 'High Magic acts as a buffer against deficits. When the magic dial permits, four traditions can substitute for missing production, druidic strongest, then divine, arcane, and alchemical. Magical transport carries necessities through a blockade: a teleportation circle at full strength, an airship at half.'],
  ['Magic Suppression', 'Religion 65+ with Magic 38 or less triggers Heresy Suppression. Magic goods suppressed.'],
  ['Arcane-Criminal Ecosystem', 'Magic 52+ and Criminal 58+ creates an Arcane Black Market archetype.'],
  ['Religion & Governance', 'Religion 72+ with low Military produces Theocracy. With strong Crime produces Religious Fraud.'],
  ['Magic & Faith Unified', 'Magic 70+ and Religion 65+ produces Mage Theocracy. Arcane clergy governs.'],
];
const FAITH_HEAD = 'Deity axes';
function LadderClass({ l, open }) {
  return (
    <section>
      <h2 id={classAnchor(l.concept)}>{l.concept}</h2>
      <p>{l.blurb}</p>
      <ul className="cx-roll">
        {l.levels.map((v) => (
          <RollRow key={v.name} name={v.name} open={open}>{v.reading}</RollRow>))}
      </ul>
    </section>
  );
}
export function ArcaneTab({ search='' }) {
  const faith = CD.faith;
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const axisName = (a) => `${a.label}${a.derived ? ' (derived)' : ''}`;
  const axes = faith.axes.filter((a) => holds(`${axisName(a)}${a.lines.join('')}`));
  const showFaith = axes.length > 0 || holds(`${FAITH_HEAD}${faith.authorship}${faith.temperNote}`);
  const ladders = (anchor) => laddersFor('arcane').filter((l) => l.anchor === anchor && holds(ladderText(l)));
  const faithLadders = ladders('faith');
  const magicLadders = ladders('magic');
  const cards = ARCANE_CARDS.filter(([title, text]) => holds(`${title}${text}`));
  const showMagic = cards.length > 0 || holds('Magic');
  const cultures = CD.cultures.values.filter((c) => holds(c.label));
  const showCultures = cultures.length > 0 || holds(`Cultures${CD.cultures.note}`);
  const open = !!q;
  return <>
    <SectionIndex label="Magic and religion by class" items={[
      ...(showFaith ? [{ id: 'faith', word: FAITH_HEAD, count: axes.length }] : []),
      ...faithLadders.map((l) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length })),
      ...(showMagic ? [{ id: 'magic', word: 'Magic', count: cards.length }] : []),
      ...magicLadders.map((l) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length })),
      ...(showCultures ? [{ id: 'cultures', word: 'Cultures', count: cultures.length }] : []),
    ]} />
    {/* THE DEITY AXES lead the tab (owner doctrine: no premade roster; a custom
        deity is authored on these four axes, projected from DEITY_AXIS_EFFECTS). */}
    {showFaith && (
      <section>
        <h2 id="faith">{FAITH_HEAD}</h2>
        {/* The entry names custom-content authoring and the living pantheon, both closed (lib/underDevelopment.js): the mark at its end. */}
        <p>{faith.authorship}<UnderDevelopmentMark doors={[DOOR.CUSTOM_CONTENT, DOOR.REALM]} /></p>
        {axes.length > 0 && (
          <ul className="cx-roll">
            {axes.map((a) => (
              <RollRow key={a.id} name={axisName(a)} open={open}>{a.lines.map((line, i) => <p key={i}>{line}</p>)}</RollRow>))}
          </ul>)}
        <p>{faith.temperNote}</p>
      </section>)}
    {faithLadders.map((l) => <LadderClass key={l.id} l={l} open={open} />)}
    {showMagic && (
      <section>
        <h2 id="magic">Magic</h2>
        {cards.length > 0 && (
          <ul className="cx-roll">
            {cards.map(([title, text]) => (
              <RollRow key={title} name={title} open={open}><p>{text}</p></RollRow>))}
          </ul>)}
      </section>)}
    {magicLadders.map((l) => <LadderClass key={l.id} l={l} open={open} />)}
    {showCultures && (
      <section>
        <h2 id="cultures">Cultures</h2>
        <p>{CD.cultures.note}</p>
        {cultures.length > 0 && (
          <ul className="cx-roll">
            {cultures.map((c) => <RollRow key={c.id} name={c.label} />)}
          </ul>)}
      </section>)}
  </>;
}

// The Stress page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an index of its
// classes; "Stresses Compound" a head (anchor `stress`), its line and a roll of the stress types (each folding its note
// and its "At the table" line); "Reading a Settlement" a head over the six ladders, each a head of the next rank, its
// blurb and a roll of its levels. The words as the page printed them. UNDER A SEARCH the rows shown are the rows the
// page showed before its rebuild: a stress by its own match (its name, note or table line); each ladder whole by its
// own printed text, as the panel's in-place filter kept or hid each ladder.
const STRESS_LINE = 'Stresses compound: under Famine and Political Fracture at once, the powers fight over the food.';
const STRESS_HEAD = 'Stresses';
const READING_HEAD = 'Reading a settlement';
export function StressTab({ search='' }) {
  const stresses = Object.values(STRESS_TYPE_MAP || {});
  const list = stresses.length > 0 ? stresses : [
    { label:'Famine', description:'Food supply failure. Grain exports collapse. Safety degrades.' },
    { label:'Plague', description:'Disease active. Population loss. Social trust collapsed.' },
    { label:'Siege', description:'Military encirclement. Imports cut. All resources redirected to defence.' },
    { label:'Political Fracture', description:'Governance contested. Multiple powers claim legitimacy.' },
  ];
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const open = !!q;
  const shown = list.filter(s=>!search||(s.label||'').toLowerCase().includes(search)||(s.viabilityNote||s.description||s.desc||'').toLowerCase().includes(search)||(s.crisisHook||'').toLowerCase().includes(search));
  const showStress = shown.length > 0 || holds(`${STRESS_HEAD}${STRESS_LINE}`);
  const ladders = laddersFor('stress').filter((l) => holds(ladderText(l)));
  const showReading = ladders.length > 0 || holds(READING_HEAD);
  return <>
    <SectionIndex label="Stress and stability by class" items={[
      ...(showStress ? [{ id: 'stress', word: STRESS_HEAD, count: shown.length }] : []),
      ...ladders.map((l) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length })),
    ]} />
    {showStress && (
      <section>
        <h2 id="stress">{STRESS_HEAD}</h2>
        <p>{STRESS_LINE}</p>
        {shown.length > 0 && (
          <ul className="cx-roll">
            {shown.map(s => (
              <RollRow key={s.label||s.id} name={s.label} open={open}>
                {/* The mechanical body is the stress type's viabilityNote (what it does to the
                    settlement); the crisisHook is the ready-at-the-table scene. */}
                <p>{s.viabilityNote||s.description||s.desc||EMPTY_VALUE}</p>
                {s.crisisHook && <p>At the table: {s.crisisHook}</p>}
              </RollRow>))}
          </ul>)}
      </section>)}
    {/* How the resulting state reads: the settlement-stability and capacity-strain ladders. */}
    {showReading && (
      <section>
        <h2 id={classAnchor(READING_HEAD)}>{READING_HEAD}</h2>
        <div>
          {ladders.map((l) => (
            <section key={l.id}>
              <h3 id={classAnchor(l.concept)}>{l.concept}</h3>
              <p>{l.blurb}</p>
              <ul className="cx-roll">
                {l.levels.map((v) => (
                  <RollRow key={v.name} name={v.name} open={open}>{v.reading}</RollRow>))}
              </ul>
            </section>))}
        </div>
      </section>)}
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
const CROSS_HEAD = 'Between linked settlements';
const CROSS_SYSTEMS = [['NPC Contacts','Named NPCs from both settlements paired by category and relationship type.'],['Cross-Settlement Conflicts','Disputes drawn from the two settlements and their relationship: market contests, border incursions, intelligence operations.'],['Bidirectional Cascade','Renaming an NPC or power propagates to all linked partner records.'],['Delink Cleanup','Removing a link removes all cross-settlement contacts and conflicts from both settlements.']];
export function NeighbourTab({ search='' }) {
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const open = !!q;
  const rels = CD.relationships.entries.filter(r=>!search||r.label.toLowerCase().includes(search)||r.effect.toLowerCase().includes(search))
    .filter((r) => holds(`${r.label}${r.effect}`));
  const showRels = rels.length > 0 || holds(NEIGHBOUR_LEAD);
  const systems = CROSS_SYSTEMS.filter(([label, desc]) => holds(`${label}${desc}`));
  const showSystems = systems.length > 0 || holds(CROSS_HEAD);
  return <>
    {showRels && (
      <section id="neighbours" className="cx-anchor">
        <p>{NEIGHBOUR_LEAD}</p>
        {rels.length > 0 && (
          <ul className="cx-roll">
            {rels.map((r) => <RollRow key={r.id} name={r.label} open={open}>{r.effect}</RollRow>)}
          </ul>)}
      </section>)}
    {showSystems && (
      <section>
        <h2 id={classAnchor(CROSS_HEAD)}>{CROSS_HEAD}</h2>
        {systems.length > 0 && (
          <ul className="cx-roll">
            {systems.map(([label, desc]) => <RollRow key={label} name={label} open={open}>{desc}</RollRow>)}
          </ul>)}
      </section>)}
  </>;
}

// H7 — what each institution card adds, every line READ from a registry
// (domain/compendium/institutionFacts.js). A field a registry does not hold prints no line.
// The owner's own nouns label the three: "Backing", "Services", "Flows into"; "Size" is the
// configuration panel's word, and "Priority slider" is the page's own lead ("the matching
// priority slider band").
const tierLabel = (id) => SIZE_LABEL[id] || (CD.tiers.find((t) => t.id === id) || {}).label || null;
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
// The facts as the field list of the entry's fold (CompendiumRoll.jsx `RollFacts`), in today's order.
// The size is printed once, on the row under the roll's head "Size" (`RollRow`'s `fact`), not here.
// An institution's catalogue text (its description), read in one place for the search's two readers.
const catalogText = (i) => i.desc || '';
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
    ['Priority slider', f.priority && cap(f.priority)],
    ['Backing', f.backing && f.backing.map((b) => cap(b.archetype)).join(', ')],
    ['Services', f.services && f.services.join(', ')],
    ['Flows into', f.flowsInto && f.flowsInto.join(', ')],
  ].filter(([, v]) => v).map(([label, v]) => `${label}: ${v}`);
  return [institutionDisplayName(inst), inst.required ? 'Core' : '', inst.category || '', catalogText(inst), ...lines].join('');
}
// A service that bears another institution's printed name is a link to that institution's row (`addressOf`).
function InstitutionFacts({ inst, addressOf }) {
  const f = institutionFacts(inst);
  return <RollFacts rows={[
    [PEOPLE_LABEL, peopleOf(inst)],
    // "Priority": the apple pass, row 104, ruled by the chair at 12:18 UTC on 2026-12-19 (the search's text above keeps its words)
    ['Priority', f.priority && cap(f.priority)],
    // The powers named, no figures (the owner, X-45: "just simply saying which ones they back in that row is plenty enough"); no
    // share is printed, so each run stands A to Z by the word printed (LISTS 1, rows 9 to 11)
    ['Backing', f.backing && orderByName(f.backing.map((b) => cap(b.archetype)), (w) => w).join(', ')],
    ['Services', f.services && f.services.length > 0 && <NamedList names={orderByName(f.services, (w) => w)} addressOf={(n) => addressOf(n, inst)} />],
    ['Flows into', f.flowsInto && orderByName(f.flowsInto.map((good) => String(goodNamePrinted(good))), (w) => w).join(', ')],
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
    const q = search.toLowerCase();
    // §934.13 — the DISPLAYED label is searchable too, or a reader who types the words
    // printed on the card in front of them gets no results. The raw key stays searchable
    // so a DM who knows the engine's spelling still finds the entry.
    return pool.filter(i => (i.name||'').toLowerCase().includes(q) || institutionDisplayName(i).toLowerCase().includes(q) || catalogText(i).toLowerCase().includes(q) || (i.category||'').toLowerCase().includes(q) || (i.tags||[]).some(t=>(t||'').toLowerCase().includes(q)));
  }, [pool, search]);
  // THE ROWS A SEARCH SHOWS (SITE-PAGE COMPENDIUM 10, unit 1): exactly the rows the page showed before its
  // rebuild. Then each institution was a card the panel's in-place filter kept only when the card's printed text
  // held the typed string; now a class is one block (its heading and its roll), which that filter keeps or hides
  // whole, so the same narrowing is done here: a row the match above keeps is shown only when the card's text
  // (`printedCardText`) holds the string the filter reads (trimmed, case folded).
  const shown = useMemo(() => {
    const q = String(search || '').trim().toLowerCase();
    if (!q) return filtered;
    return filtered.filter((i) => printedCardText(i).toLowerCase().includes(q));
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
        <p>The institutions could not load.</p>
        <Button onClick={() => { if (typeof window !== 'undefined') window.location.reload(); }} variant="secondary" size="sm">Reload</Button>
      </div>
    );
  }
  return <>
    {/* C3, ONE ORDER ON EVERY SECTION PAGE (CURES AFTER 14): the opening line, then the count line (the load-bearing
        fact, its number bold), then the index by class, then the filter directly above its list. */}
    <div className="sg-prose cx-note">
      <p>Each institution appears more or less often as its priority slider moves. A Core institution always appears at its size.</p>
    </div>
    <div className="sg-prose cx-lead">
      <p>
        {search
          ? <><strong>{shown.length}</strong> results</>
          : <><strong>{pool.length}</strong> institutions</>}
      </p>
    </div>
    {filtered.length > 0 && <SectionIndex label="Institutions by class" items={classes.map((k) => ({ id: k.id, word: printedGroupingOf(k.word), count: k.rows.length }))} />}
    <div className="cx-filters">
      {[null, ...FILTER_SIZES].map((id) => (
        <Button key={id || 'all'} onClick={() => setSize(id)} variant={size === id ? 'primary' : 'ghost'} size="sm" aria-pressed={size === id} style={SIZE_OPTION_SIDES}>{id ? tierLabel(id) : ALL_SIZES}</Button>))}
    </div>
    {filtered.length === 0 ? (
      <p className="sg-notice">
        No institution matches this search. Clear it to see the list.
      </p>
    ) : (<>
      {classes.map((k) => (
        <RollGroup key={k.id} id={k.id} heading={printedGroupingOf(k.word)} head="Size">
          {/* id: the global search's landing anchor for this institution (H6). */}
          {k.rows.map((inst) => (
            <RollRow key={nameOf(inst)} id={institutionAnchor(nameOf(inst))}
              name={institutionDisplayName(inst)}
              core={inst.required ? 'Core' : null}
              coreTitle="Always appears at this size."
              open={!!search}
              fact={{ label: 'Size', value: spanOf(inst) }}>
              {inst.desc && <p>{inst.desc}</p>}
              <InstitutionFacts inst={inst} addressOf={addressOf} />
            </RollRow>))}
        </RollGroup>
      ))}
    </>)}
  </>;
}
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
