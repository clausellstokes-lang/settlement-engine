import { useState, useMemo } from 'react';
import { curly } from '../../domain/display/townText.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../../generators/lookups.js';
// THE REGISTRY-RENDER LAW: tiers, archetypes and relationships all render from the
// generated drift-contract artifact (tiers from the engine's POPULATION_RANGES;
// archetypes/relationships routed through from the authored catalogData taxonomy).
// A divergent constant fails tests/docs/compendiumDataFreshness.test.js.
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import Button from '../primitives/Button.jsx';
import { SectionIndex, RollGroup, RollRow, RollFacts, NamedList, RelatedRows, classAnchor, countLeft } from './CompendiumRoll.jsx';
import {
  CRISES, CROSS_HEAD, CROSS_SYSTEMS, CULTURE_HEAD, EXPORTS_IMPORTS, GODS_HEAD, GOODS_AND_SERVICES, PLACES_OF_PEOPLE, PRICES_HEAD, PRICES_TEXT, PRICE_MOVERS, RESOURCES, RESOURCES_HEAD,
  RESOURCES_TEXT, SIZE_READING, THREATS, TIES_OF_PEOPLE, TRADE_ROUTES, WORKS_HEAD, WORKS_TEXT, cap, landName,
  CRISES_HEAD, CRISES_LINE, DEFENSIVE_POSTURE, MAGICAL_CAPABILITY, POWERS_AFTER, POWERS_HEAD, SHADOW_ECONOMY, TERRAIN_HEAD, TERRAIN_LINE, TRADE_ROUTES_HEAD, TIES_OF_POWERS, TIES_OF_POWERS_AFTER, TIES_OF_POWERS_HEAD, TIES_OF_POWERS_NOTE,
  sizeName, sizePeople,
} from '../../domain/compendium/sectionLists.js';
import { REALM_LADDERS } from '../../domain/compendium/searchIndex.js';
// The reader's word for a size (P38, 2026-12-06): the generated artifact keeps the token-cased
// 'Thorp'; what a reader sees is SIZE_LABEL's 'Thorpe', as on Create, the Gallery and the Guide.
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { institutionDisplayName, institutionHouseLabel, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { institutionAnchor, institutionText as catalogText } from './institutionSearchEntries.js';
import { institutionLine, sectionSearch } from './compendiumSearchList.js';
import { slug } from './registrySlug.js';
import { useSearchIdeas } from '../../hooks/useSearchIdeas.js';
import { institutionFacts, backingNames } from '../../domain/compendium/institutionFacts.js';
import { DOOR } from '../../lib/underDevelopment.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { institutionSizes } from '../../domain/townEdit/institutionSizes.js';
import { sizeSpan, PEOPLE_LABEL, peopleValue, ALL_SIZES } from '../../copy/townFit.js';

// Banded concepts render their full ladder from the generated artifact (every rung
// NAMED + a one-line reading). A tab pulls only the ladders routed to it.
const laddersFor = (tab) => (CD.bandLadders || []).filter((l) => l.tab === tab);

// What a row prints beside its entry's text, handed to "Search this section": what each resource needs and gives, what each crisis makes dear and cheap.
const factWords = (rows) => (rows || []).flat().filter((x) => typeof x === 'string');
const resourceFacts = (r) => [['Land', r.land], ['Gives', r.gives]];
const RESOURCES_PRINTED = new Map(RESOURCES.map((r) => [r.id, factWords(resourceFacts(r))]));
const CRISES_PRINTED = new Map(CRISES.map((c) => [`stress-${slug(c.id)}`, factWords(CD.crisisPrices[c.id])]));

// ── Tab content ─────────────────────────────────────────────────────────────

// The Tiers & Routes page in the sample's `entry-new.html` (SITE-PAGE COMPENDIUM 5): each list a field list of the
// grammar (`dl.sg-fields`, `cx-side`: a name above its text), the headings keeping their anchors (C3, ONE ORDER: the bare `h2`
// every section page uses, the room above it the roll's); the words as the page printed them. An index of its four parts, as every
// page with parts has (the owner, 2026-12-25). UNDER A SEARCH the rows it finds, best first; a part whose own word is asked for
// stands whole; the index offers no part that is not there.
const LAND_PARTS = [{ id: 'head-sizes', name: 'Sizes' }, { id: 'head-threat', name: 'Regional threat' }];
export function TiersTab({ search='' }) {
  const find = sectionSearch('tiers', search, LAND_PARTS);
  const parts = [
    // P19 (2026-12-06): each tier row is its own landing, as each institution row is,
    // so /compendium/tier-village opens on the Village row (searchIndex.js anchors here).
    { id: 'sizes', entry: 'head-sizes', head: 'Sizes', rows: CD.tiers.map((t) => ({ key: t.id, id: `tier-${t.id}`, find: `tier-${slug(t.label)}`, name: sizeName(t), under: `population ${sizePeople(t)}`, reading: SIZE_READING[t.id] || '' })) },
    { id: 'trade-routes', entry: 'size-trade-routes', head: TRADE_ROUTES_HEAD, rows: TRADE_ROUTES.map(([name, reading]) => ({ key: name, find: `route-${slug(name)}`, name, reading })) },
    { id: 'threat', entry: 'head-threat', head: 'Regional threat', note: 'How dangerous the country around a settlement is. More danger makes walls, a militia and a siege more likely.',
      rows: THREATS.map(([name, reading]) => ({ key: name, find: `threat-${slug(name)}`, name, reading })) },
    { id: 'terrain', entry: 'size-terrain', head: TERRAIN_HEAD, note: TERRAIN_LINE,
      rows: orderByName(CD.terrain, landName).map((t) => ({ key: t.id, find: `terrain-${slug(t.id)}`, name: landName(t), reading: t.reading })) },
  ].map((k) => {
    const rows = find.rows(k.rows, (r) => r.find);
    return { ...k, rows: find.on && find.has(k.entry) && !rows.length ? k.rows : rows };
  }).filter((k) => k.rows.length > 0);
  return <>
    <div id="tiers" className="sg-prose cx-note"><p>A settlement’s size sets its population and which institutions it can have.</p></div>
    <SectionIndex items={parts.map((k) => ({ id: k.id, word: k.head, count: k.rows.length }))} />
    {parts.map((k) => (
      <section key={k.id} data-filter-keep="">
        <h2 id={k.id}>{k.head}</h2>
        {k.note && <div className="sg-prose cx-note"><p>{k.note}</p></div>}
        <dl className="sg-fields cx-side">
          {k.rows.map((r) => (
            <div key={r.key} id={r.id} data-filter-entry=""><dt>{r.name}{r.under && <span className="cx-pop">{r.under}</span>}</dt><dd>{r.reading}</dd></div>))}
        </dl>
      </section>))}
    <RelatedRows entries={find.related} />
  </>;
}

// The Economy page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 11; `CompendiumRoll.jsx`): its line is the
// deck (`REBUILT_SECTIONS.economy`); an index of its classes, each ladder's concept and "Exports and imports"; one
// head a class with its anchor; each ladder's levels (CD.bandLadders) a ruled roll, each level with its reading under it. The
// words as the page printed them. UNDER A SEARCH (compendiumSearchList.js ::
// sectionSearch) a scale is shown whole where it or one of its levels is found, a resource by itself, the best first; the index counts the
// rows it shows; what only belongs to the words stands last (`RelatedRows`).
export function EconomyTab({ search = '' }) {
  const find = sectionSearch('economy', search, [], RESOURCES_PRINTED);
  const ladders = laddersFor('economy').filter(find.scale);
  const [eiHead, eiText] = EXPORTS_IMPORTS;
  const [gsHead, gsTexts] = GOODS_AND_SERVICES;
  // each resource by its own text, as an institution is kept; the head's line stays over them
  const resources = find.rows(RESOURCES, (r) => r.id)
    .map((r) => ({ id: r.id, name: r.name, reading: <><p>{r.desc}</p><RollFacts rows={resourceFacts(r)} /></> }));
  // The parts A to Z by heading, one list for the index and the page (LISTS 100). The states of a supply chain are kinds and no
  // scale: A to Z too (LISTS 101); every other ladder keeps its steps.
  const parts = orderByName([
    ...ladders.map((l) => ({ word: l.concept, text: l.blurb, levels: [...(l.id === 'chain-status' ? orderByName(l.levels, (v) => v.name) : l.levels), ...(l.after || [])] })),
    ...(find.has('econ-exports-imports') ? [{ word: eiHead, text: eiText, levels: null }] : []),
    ...(find.has('econ-goods-services') ? [{ word: gsHead, text: gsTexts, levels: null }] : []),
    ...(find.has('econ-prices') || PRICE_MOVERS.some(([name]) => find.has(`price-${slug(name)}`)) ? [{ word: PRICES_HEAD, text: PRICES_TEXT, levels: PRICE_MOVERS.map(([name, reading]) => ({ name, reading })) }] : []),
    ...(find.has('econ-shadow-economy') ? [{ word: SHADOW_ECONOMY[0], text: SHADOW_ECONOMY[1], levels: null }] : []),
    ...(resources.length || find.has('econ-resources') ? [{ word: RESOURCES_HEAD, text: RESOURCES_TEXT, levels: resources }] : []),
  ], (k) => k.word);
  return <>
    <div id="economy" />
    <SectionIndex items={parts.map((k) => ({ id: classAnchor(k.word), word: k.word, count: k.levels ? countLeft(k.levels) : null }))} />
    {parts.map((k) => (
      <section key={k.word} data-filter-keep="" data-filter-entry={k.levels ? undefined : ''}>
        <h2 id={classAnchor(k.word)}>{k.word}</h2>
        {[k.text].flat().map((text) => <p key={text}>{text}</p>)}
        {k.levels && (
          <ul className="cx-roll">
            {k.levels.map((v) => (
              <RollRow key={v.name} id={v.id} name={v.name}>{v.reading}</RollRow>))}
          </ul>)}
      </section>))}
    <RelatedRows entries={find.related} />
  </>;
}

// The Powers page (`CompendiumRoll.jsx`; sheet 11, rows 1376 to 1389): an index of its parts, then each part a head, its line and a
// ruled roll, every row folding its text. The priorities stand first (row 1295), then the parts A to Z by heading; every roll A to Z but the ladders,
// which keep their steps; how power changes hands waits on the Realm and stands last (LISTS 102). The anchors `archetypes`, `power` and `factions` kept.
// UNDER A SEARCH: a row shows by its own name or text, a ladder whole, by its own words; a part whose line holds the word keeps its head.
// THE GOVERNMENTS (ONE 15): a power's ways of ruling A to Z, each with its names, the smaller size first. A way a power
// never takes prints no line.
// The two a crisis brings stand after the power's own ways, one line each.
const waysOf = (row) => [...orderByName(row.ways, (w) => w.way).map((w) => [w.way, w.names.map((n) => `${curly(n.name)} (${sizeSpan(n)})`).join(', ')]),
  ...(row.crisis || []).map((c) => [c.name, c.when])];
const waysText = (row) => waysOf(row).map(([way, names]) => `${way}${names}`).join('');
const named = (entries, of) => entries.map((a) => ({ label: a.name, reading: a.desc, id: `${of}-${a.address || slug(a.name)}` }));
const labelled = (rows, of) => rows.map((r) => ({ ...r, id: `${of}-${slug(r.label)}` }));
const POWER_LISTS = () => [
  { head: 'Archetypes', id: 'archetypes', rows: named(CD.archetypes.entries, 'arch'), note: CD.archetypes.note },
  { head: 'When priorities combine', rows: named(CD.priorityTurns.entries, 'turn'), note: CD.priorityTurns.note },
  { head: POWERS_HEAD, entry: 'powers-all', id: 'factions', rows: labelled(CD.powers.rows, 'power'), after: labelled(POWERS_AFTER, 'power'), note: CD.powers.note },
  { head: 'Governments', rows: CD.governments.rows.map((r) => ({ ...r, id: `government-${slug(r.id)}`, reading: waysText(r), facts: waysOf(r) })), note: CD.governments.note },
  { head: PLACES_OF_PEOPLE[0], entry: 'people-places', rows: [], note: PLACES_OF_PEOPLE[1] },
  { head: TIES_OF_PEOPLE[0], entry: 'people-ties', rows: CD.ties.map((t) => ({ ...t, id: `tie-${t.address}` })), note: TIES_OF_PEOPLE[1] },
  { head: TIES_OF_POWERS_HEAD, entry: 'powers-ties', rows: labelled(TIES_OF_POWERS, 'powers-tie'), after: labelled(TIES_OF_POWERS_AFTER, 'powers-tie'), note: TIES_OF_POWERS_NOTE },
  { head: 'Stability', rows: labelled(CD.governance.labels, 'governance'), note: CD.governance.note },
  { head: 'How corruption moves', rows: labelled(CD.corruption.vectors, 'corruption'), note: CD.corruption.note },
  { head: 'How power changes hands', last: true, rows: CD.powerStructure.transferCauses.map((r) => ({ ...r, id: `transfer-${slug(r.id)}` })), note: CD.powerStructure.note, doors: [DOOR.REALM] },
].map((g) => ({ ...g, rows: [...orderByName(g.rows, (r) => r.label), ...(g.after || [])] }));

export function PowerTab_({ search='' }) {
  const all = useMemo(() => POWER_LISTS().map((g) => ({ ...g, entry: g.entry || `head-${slug(g.head)}` })), []);
  const find = sectionSearch('power', search, all.filter((g) => g.entry.startsWith('head-')).map((g) => ({ id: g.entry, name: g.head, text: g.note })),
    new Map(all.flatMap((g) => g.rows).filter((x) => x.facts).map((x) => [x.id, x.facts.map(([way]) => way)]))); // a government's names are its entry's already
  const ladders = laddersFor('power').filter(find.scale);
  const lists = all.map((g) => ({ ...g, id: g.id || classAnchor(g.head), rows: find.rows(g.rows, (r) => r.id) }))
    .filter((g) => g.rows.length || find.has(g.entry));
  const isFirst = (g) => g.ladder === 'priority'; // row 1295: what every archetype is told in stands first
  const sorted = orderByName([
    ...ladders.map((l) => ({ id: classAnchor(l.concept), head: l.concept, note: l.blurb, ladder: l.id, rows: l.levels.map((v) => ({ label: v.name, reading: v.reading })) })),
    ...lists.filter((g) => !g.last),
  ], (g) => g.head);
  const parts = [...sorted.filter(isFirst), ...sorted.filter((g) => !isFirst(g)), ...lists.filter((g) => g.last)];
  return <>
    <div className="sg-prose cx-note"><p>A power’s strength comes from the institutions that back it. It rises or falls with how the people see whoever rules, and a little with how well its own people stand together. In most crises some institutions turn part of their backing to another power, such as the Military in a siege.</p></div>
    <SectionIndex items={parts.map((g) => ({ id: g.id, word: g.head, count: countLeft(g.rows) }))} />
    {/* id="power" stands on the ladder of crime and the hall, so the glossary's capture-rung lifeline lands on the ladder itself. */}
    {parts.map((g) => (
      <section key={g.id} data-filter-keep="" data-filter-entry={g.rows.length ? undefined : ''}>
        {g.ladder === 'capture' && <div id="power" className="cx-anchor" />}
        <h2 id={g.id}>{g.head}</h2>
        {g.note && <p>{g.note}{g.doors && <UnderDevelopmentMark doors={g.doors} block />}</p>}
        {g.rows.length > 0 && (
          <ul className="cx-roll">
            {g.rows.map((r) => (
              <RollRow key={r.label} name={r.label}>{r.facts ? <RollFacts rows={r.facts} /> : r.reading}</RollRow>))}
          </ul>)}
      </section>))}
    <RelatedRows entries={find.related} />
  </>;
}

// THE ROWS OF OPTIONS ON ONE LINE (CURES AFTER 15, unit (5b); the chair's word of 10:47 UTC on 2026-12-19): at 1440 each row
// stands on one line with 30 px between its options (`compendiumPage.css`), the shared Button's side padding (8 px) cut, found by
// measure on the built site: the Institutions page's sizes to 1 px a side (the chair's ruling of
// 11:49 UTC). The Button sets its padding inline, so the row passes it (a sheet cannot override it without `!important`, which the
// grammar's law forbids). THE LETTERS WIN (CURES AFTER 16, unit (5c); the chair's words of 12:15, 12:32 and 13:02 UTC): each side's
// padding the smallest that puts every letter of a pressed option, and of an option under the pointer, on ink darker than mid
// grey, at 1440 and at 390, measured on the built site: the Institutions page's sizes 2 px on the left and 4 px on the right (the phone's
// floor; 1440's alone is 1 and 2); the row then wraps evenly at 1440 (`compendiumPage.css`).
const SIZE_OPTION_SIDES = { paddingLeft: 2, paddingRight: 4 };

// The Magic and Religion page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an
// index of its classes; the deity axes a head (anchor `faith`) with the authorship line and its door's mark, a roll of
// the four axes (each folding its lines) and the temper note; each ladder a head and a roll of its levels; Magic a head
// (anchor `magic`, where the global search lands its five entries) and a roll of them; Cultures a head (anchor
// `cultures`), its note and a roll of its names (a name with no text of its own is a plain row). The words as the page
// printed them. UNDER A SEARCH the rows shown are the rows the page showed before its rebuild: each axis, entry, ladder
// (whole) and culture by its own printed text, as the panel's in-place filter kept or hid each of them.
// `doors`: what the scale's line waits behind; its mark at the line's end, or with `own` on a line of its own.
// `children`: what stands in the part after the levels.
function LadderClass({ l, doors, own, children }) {
  return (
    <section data-filter-keep="">
      <h2 id={classAnchor(l.concept)}>{l.concept}</h2>
      <p>{l.blurb}{doors && !own && <UnderDevelopmentMark doors={doors} />}</p>
      {doors && own && <p><UnderDevelopmentMark doors={doors} block /></p>}
      <ul className="cx-roll">
        {l.levels.map((v) => (
          <RollRow key={v.name} name={v.name}>{v.reading}</RollRow>))}
      </ul>
      {/* one block, so that the panel's in-place filter keeps the scale whole */}
      {l.after && (<div>
        {l.afterHead && <h3>{l.afterHead}</h3>}
        <ul className="cx-roll">
          {l.after.map((v) => <RollRow key={v.name} name={v.name}>{v.reading}</RollRow>)}
        </ul>
      </div>)}
      {children}
    </section>
  );
}
export function ArcaneTab({ search='' }) {
  const faith = CD.faith;
  const find = sectionSearch('arcane', search);
  const axes = find.rows(faith.axes, (a) => `axis-${slug(a.id)}`);
  const showFaith = axes.length > 0 || find.has('arcane-gods');
  const ladders = (id) => laddersFor('arcane').filter((l) => l.id === id && find.scale(l));
  const showMagic = find.has(`arcane-${slug(WORKS_HEAD)}`);
  // A to Z by the name printed; "Mixed", which is none of them, last.
  const cultures = find.rows([...orderByName(CD.cultures.values.filter((c) => c.id !== 'mixed'), (c) => c.label), ...CD.cultures.values.filter((c) => c.id === 'mixed')], (c) => `culture-${slug(c.id)}`);
  const showCultures = cultures.length > 0 || find.has('arcane-cultures');
  const ladderPart = (l, doors) => ({ id: classAnchor(l.concept), word: l.concept, count: l.levels.length, body: <LadderClass key={l.id} l={l} doors={doors} own /> });
  // The parts in an order that means something: what stands in every settlement first, the gods, which wait on a closed door, last.
  const parts = [
    ...ladders('magic-level').map((l) => ladderPart(l)),
    ...ladders('magic-rows').map((l) => ladderPart(l)),
    ...ladders('magic-legality').map((l) => ladderPart(l)),
    ...ladders('magic-reliance').map((l) => ladderPart(l)),
    ...(find.has('arcane-magical-capability') ? [{ id: classAnchor(MAGICAL_CAPABILITY[0]), word: MAGICAL_CAPABILITY[0], count: null, body: (
      <section key="capability" data-filter-keep="" data-filter-entry="">
        <h2 id={classAnchor(MAGICAL_CAPABILITY[0])}>{MAGICAL_CAPABILITY[0]}</h2>
        <p>{MAGICAL_CAPABILITY[1]}</p>
      </section>) }] : []),
    ...(showMagic ? [{ id: 'magic', word: WORKS_HEAD, count: null, body: (
      <section key="magic" data-filter-keep="" data-filter-entry="">
        <h2 id="magic">{WORKS_HEAD}</h2>
        <p>{WORKS_TEXT}</p>
      </section>) }] : []),
    ...(showCultures ? [{ id: 'cultures', word: CULTURE_HEAD, count: countLeft(cultures), body: (
      <section key="cultures" data-filter-keep="">
        <h2 id="cultures">{CULTURE_HEAD}</h2>
        <p>{CD.cultures.note}</p>
        {cultures.length > 0 && (
          <ul className="cx-roll cx-names">
            {cultures.map((c) => <RollRow key={c.id} name={c.label} />)}
          </ul>)}
      </section>) }] : []),
    /* THE GODS (owner doctrine: no premade roster; a custom deity is authored, projected from DEITY_AXIS_EFFECTS). */
    ...(showFaith ? [{ id: 'faith', word: GODS_HEAD, count: countLeft(axes), body: (
      <section key="faith" data-filter-keep="">
        <h2 id="faith">{GODS_HEAD}</h2>
        {/* Custom content and the living pantheon are both closed (lib/underDevelopment.js): the mark on a line of its own. */}
        <p>{faith.authorship}<UnderDevelopmentMark doors={[DOOR.CUSTOM_CONTENT, DOOR.REALM]} block /></p>
        {axes.length > 0 && (
          <ul className="cx-roll">
            {axes.map((a) => (
              <RollRow key={a.id} name={a.label}>{a.lines.map((line, i) => <p key={i}>{line}</p>)}</RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...ladders('pantheon-rank').map((l) => ladderPart(l, DOOR.REALM)),
  ];
  return <>
    <SectionIndex items={parts.map(({ id, word, count }) => ({ id, word, count }))} />
    {parts.map((k) => k.body)}
    <RelatedRows entries={find.related} />
  </>;
}

// The Crises and safety page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): an index of its
// parts, A to Z by heading; "Crises" (anchor `stress`), its line and a roll of the crises, each with its two sentences; each scale a
// heading, its line and its levels. "Foundations" holds the five marks a settlement's Foundations page prints and, after them, the
// sixteen things themselves (second pass, rows 1272 and 1354), read from the list the engine keeps. UNDER A SEARCH a crisis and a
// measure are shown by their own text, a scale whole by its text.
export function StressTab({ search='' }) {
  const find = sectionSearch('stress', search, [], CRISES_PRINTED);
  const shown = find.rows(CRISES, (c) => `stress-${slug(c.id)}`);
  const showCrises = shown.length > 0 || find.has('stress-crises');
  const measures = find.rows(orderByName(CD.causal.variableEntries, (v) => v.label), (v) => `measure-${slug(v.id)}`);
  // The parts A to Z by heading, one list for the index and the page (LISTS 114).
  const parts = orderByName([
    ...(showCrises ? [{ id: 'stress', word: CRISES_HEAD, count: countLeft(shown), body: (
      <section key="stress" data-filter-keep="">
        <h2 id="stress">{CRISES_HEAD}</h2>
        <p>{CRISES_LINE}</p>
        {shown.length > 0 && (
          <ul className="cx-roll">
            {shown.map((c) => (
              <RollRow key={c.id} name={c.name}><p>{c.note}</p><p>At the table: {c.table}</p><RollFacts rows={CD.crisisPrices[c.id]} /></RollRow>))}
          </ul>)}
      </section>) }] : []),
    ...(find.has('stress-defensive-posture') ? [{ id: classAnchor(DEFENSIVE_POSTURE[0]), word: DEFENSIVE_POSTURE[0], count: null, body: (
      <section key="posture" data-filter-keep="" data-filter-entry="">
        <h2 id={classAnchor(DEFENSIVE_POSTURE[0])}>{DEFENSIVE_POSTURE[0]}</h2>
        <p>{DEFENSIVE_POSTURE[1]}</p>
      </section>) }] : []),
    ...laddersFor('stress').filter((l) => find.scale(l) || (l.id === 'strain' && measures.length > 0)).map((l) => {
      const things = l.id === 'strain' ? measures : [];
      return { id: classAnchor(l.concept), word: l.concept, count: l.levels.length + (l.after || []).length + things.length, body: (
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
    <RelatedRows entries={find.related} />
  </>;
}

// The Neighbours page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): the
// relationship types a roll under the lead (the lead their paragraph, the anchor `neighbours` on their class; the page
// printed no head over them and none is added), each row folding its effect; "Cross-Settlement Systems" a head and a
// roll, each row folding its line. The words as the page printed them. UNDER A SEARCH the rows shown are the rows the
// page showed before its rebuild: a relationship by its label or effect (the typed string as given) and by its printed
// text (the string trimmed), as the section's own filter and the panel's in-place filter kept it; a system by its
// printed text; a class's head and lead shown when a row shows or they hold the string.
const NEIGHBOUR_LEAD = 'How two settlements of one campaign can stand to each other, and what passes between them.';
export function NeighbourTab({ search='' }) {
  const find = sectionSearch('neighbour', search, [{ id: 'head-ties', name: 'Neighbours', text: NEIGHBOUR_LEAD }, { id: 'head-across', name: CROSS_HEAD }]);
  const rels = find.rows(orderByName(CD.relationships.entries, (r) => r.label), (r) => `rel-${slug(r.id)}`);
  const showRels = rels.length > 0 || find.has('head-ties');
  const systems = find.rows(orderByName(CROSS_SYSTEMS, ([label]) => label), ([label]) => `xset-${slug(label)}`);
  const showSystems = systems.length > 0 || find.has('head-across');
  return <>
    {showRels && (
      <section id="neighbours" className="cx-anchor" data-filter-keep="">
        <p>{NEIGHBOUR_LEAD}</p>
        {/* The ties open with the Realm (lib/underDevelopment.js): the mark on a line of its own. */}
        <p><UnderDevelopmentMark doors={DOOR.REALM} block /></p>
        {rels.length > 0 && (
          <ul className="cx-roll">
            {rels.map((r) => <RollRow key={r.id} name={r.label}>{r.effect}</RollRow>)}
          </ul>)}
      </section>)}
    {showSystems && (
      <section data-filter-keep="">
        <h2 id={classAnchor(CROSS_HEAD)}>{CROSS_HEAD}</h2>
        {systems.length > 0 && (
          <ul className="cx-roll">
            {systems.map(([label, desc]) => <RollRow key={label} name={label}>{desc}</RollRow>)}
          </ul>)}
      </section>)}
    <RelatedRows entries={find.related} />
  </>;
}

// H7 — what each institution card adds, every line READ from a registry
// (domain/compendium/institutionFacts.js). A field a registry does not hold prints no line.
// The owner's own nouns label "Backs", "Services" and "Flows into", "Needs" and "Makes" stand before the last; "Size" is the
// configuration panel's word, and "Priority" names one of the Forge's five.
const tierLabel = (id) => SIZE_LABEL[id] || (CD.tiers.find((t) => t.id === id) || {}).label || null;
// The facts as the field list of the entry's fold (CompendiumRoll.jsx `RollFacts`), in today's order.
// The size is printed once, on the row under the roll's head "Size" (`RollRow`'s `fact`), not here.
// TOWN FIT 1 (F4, the chair's ruling of 20:19 UTC on 2026-12-18): the row's "Size" prints the institution's span of
// sizes from the catalogue (`institutionSizes`, worded by `copy/townFit.js :: sizeSpan`: "Village", "Town and larger",
// "Hamlet to village"), and the fold's first fact line "People" prints the population a row asks, where it asks one.
/** The catalogue entry's name as an IDENTITY (a size lookup, a React key), never a printed word: the file's one raw read (the label seam's census). */
const nameOf = (inst) => inst.name;
/** Its sizes, and beside them the ones at which it is Core, where that is not every one: "Village to town, Core in a town". */
const spanOf = (inst) => {
  const s = institutionSizes(nameOf(inst));
  const { size, core } = institutionFacts(inst);
  if (!s) return tierLabel(size);
  const inSome = core && core.length < s.sizes.length ? `, Core in a ${core.map((c) => tierLabel(c).toLowerCase()).join(' and a ')}` : '';
  return `${sizeSpan(s)}${inSome}`;
};
const peopleOf = (inst) => { const n = institutionSizes(nameOf(inst))?.population; return typeof n === 'number' ? peopleValue(n) : null; };
/** The filter's sizes, smallest first; null keeps every size. */
const FILTER_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
// A service that bears another institution's printed name is a link to that institution's row (`addressOf`).
function InstitutionFacts({ inst, addressOf }) {
  const f = institutionFacts(inst);
  /** The row of one that takes what this one makes, by its own name, whatever marks its printed name carries; none for this one itself. */
  const rowOfTaker = (n) => {
    const to = institutionAnchor(f.flowsInto.find((t) => nameMarkPrinted(t.printed) === n).name);
    return to === institutionAnchor(nameOf(inst)) ? null : to;
  };
  return <RollFacts rows={[
    [PEOPLE_LABEL, peopleOf(inst)],
    // "Priority": the apple pass, row 104, ruled by the chair at 12:18 UTC on 2026-12-19 (the search's text above keeps its words)
    ['Priority', f.priority && cap(f.priority)],
    // The powers named, no figures (the owner, X-45: "just simply saying which ones they back in that row is plenty enough"); no
    // share is printed, so each run stands A to Z by the word printed (LISTS 1, rows 9 to 11)
    ['Backs', f.backing && backingNames(f.backing).join(', ')],
    ['Services', f.services && f.services.length > 0 && <NamedList names={orderByName(f.services.map((n) => institutionDisplayName(n)), (w) => w)} addressOf={(n) => addressOf(n, inst)} />],
    ['Needs', f.needs],
    ['Makes', f.makes],
    ['Flows into', f.flowsInto && <NamedList names={f.flowsInto.map((t) => nameMarkPrinted(t.printed))} addressOf={rowOfTaker} />],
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
  const anchorByName = useMemo(() => new Map(all.flatMap((i) => [institutionDisplayName(i), institutionHouseLabel(i)].map((n) => [n.toLowerCase(), institutionAnchor(i.name)]))), [all]);
  const addressOf = (name, from) => {
    const to = anchorByName.get(String(name).toLowerCase());
    return to && to !== institutionAnchor(from.name) ? to : null;
  };
  // THE ROWS A SEARCH SHOWS (H7; SEARCH IDEAS, 2026-12-25): every house the one list search finds, by its printed, stored and earlier names, by
  // another word for it, by its text and the facts of its fold; no first-48 cut and no cap.
  const ideas = useSearchIdeas(!!search);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `ideas`: asked anew once the table of themes is there
  const find = useMemo(() => sectionSearch('institutions', search), [search, ideas]);
  const shown = useMemo(() => find.rows(pool, (i) => institutionAnchor(i.name)), [pool, find]);
  const related = useMemo(() => { const here = new Set(pool.map((i) => institutionAnchor(i.name))); return find.related.filter((e) => here.has(e.id)).map((e) => ({ ...e, text: institutionLine(e.id) })); }, [pool, find]);
  // A catalog-load failure (no data AND nothing was searched) is a real error,
  // not an empty result — surface it as such with a reload affordance (P10).
  // The classes from A to Z, each with its rows (the sample's index and headings); under a search the best match's class first.
  const classes = useMemo(() => {
    const by = new Map();
    for (const inst of shown) {
      const word = inst.category || '';
      if (!by.has(word)) by.set(word, []);
      by.get(word).push(inst);
    }
    const kept = [...by.entries()]; // under a search the class that holds the best match stands first, as its rows do (the owner's word of 2026-12-25: "sorted appropriately by relevance")
    return (find.on ? kept : orderByName(kept, ([word]) => printedGroupingOf(word))).map(([word, rows]) => ({ word, id: classAnchor(word), rows }));
  }, [shown, find.on]);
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
      <p>A Core institution stands in almost every settlement of its size. Only a mill can be missing, where people live on fish, game, their herds or maize. Where a priority is named, raising it makes the institution likelier.</p>
    </div>
    {/* Where only related entries stand no "0 results" is said over them (SEARCH IDEAS). */}
    {!(find.on && shown.length === 0 && related.length > 0) && <div className="sg-prose cx-lead" data-filter-keep="">
      <p>
        {find.on
          ? <><strong>{shown.length}</strong> {shown.length === 1 ? 'result' : 'results'}</>
          : <><strong>{pool.length}</strong> institutions</>}
      </p>
    </div>}
    {shown.length > 0 && <SectionIndex items={classes.map((k) => ({ id: k.id, word: printedGroupingOf(k.word), count: k.rows.length }))} />}
    <div data-blot-set className="cx-filters" data-filter-keep="">
      {[null, ...FILTER_SIZES].map((id) => (
        <Button key={id || 'all'} onClick={() => setSize(id)} variant={size === id ? 'primary' : 'ghost'} size="sm" aria-pressed={size === id} style={SIZE_OPTION_SIDES}>{id ? tierLabel(id) : ALL_SIZES}</Button>))}
    </div>
    {shown.length === 0 && related.length > 0 ? null : shown.length === 0 ? (
      <p className="sg-notice" data-filter-keep="">
        {size ? 'No institution of this size matches the search. Choose \u201cAll sizes\u201d to look further.' : 'No institution matches this search. Clear it to see the list.'}
      </p>
    ) : (<>
      {classes.map((k) => (
        <RollGroup key={k.id} id={k.id} heading={printedGroupingOf(k.word)} head="Size">
          {/* id: the global search's landing anchor for this institution (H6). */}
          {/* A to Z by the printed name; under a search the best match first */}
          {(find.on ? k.rows : orderByName(k.rows, (inst) => nameMarkPrinted(institutionHouseLabel(inst)))).map((inst) => (
            <RollRow key={nameOf(inst)} id={institutionAnchor(nameOf(inst))}
              name={nameMarkPrinted(institutionHouseLabel(inst))}
              core={inst.required ? 'Core' : null}
              coreTitle="Stands in almost every settlement of its size."
              open={find.on}
              fact={{ label: 'Size', value: spanOf(inst) }}>
              {inst.desc && <p>{catalogText(inst)}</p>}
              <InstitutionFacts inst={inst} addressOf={addressOf} />
            </RollRow>))}
        </RollGroup>
      ))}
    </>)}
    <RelatedRows entries={related} />
  </>;
}
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
