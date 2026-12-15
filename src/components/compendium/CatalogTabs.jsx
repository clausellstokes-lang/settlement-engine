import { useState, useMemo } from 'react';
import { GOLD, GOLD_TXT, INK, BODY, MUTED as MUT, SECOND as SEC, BORDER as BOR, serif_, FS, SP, swatch, EMPTY_VALUE, ANCHOR_OFFSET } from '../theme.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes';
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../../generators/lookups.js';
// THE REGISTRY-RENDER LAW: tiers, archetypes and relationships all render from the
// generated drift-contract artifact (tiers from the engine's POPULATION_RANGES;
// archetypes/relationships routed through from the authored catalogData taxonomy).
// A divergent constant fails tests/docs/compendiumDataFreshness.test.js.
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { Tag, Row, Card, BandLadder } from './primitives.jsx';
import Button from '../primitives/Button.jsx';
import { SectionIndex, RollGroup, RollRow, RollFacts, classAnchor } from './CompendiumRoll.jsx';
import { formatCount } from '../../domain/formatNumber.js';
// The reader's word for a size (P38, 2026-12-06): the generated artifact keeps the token-cased
// 'Thorp'; what a reader sees is SIZE_LABEL's 'Thorpe', as on Create, the Gallery and the Guide.
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { institutionDisplayName } from '../../domain/display/institutionDisplayName.js';
import { institutionAnchor } from './institutionSearchEntries.js';
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { DOOR } from '../../lib/underDevelopment.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';

// Gold-as-TEXT clears AA only at the darker token (#7A5A1A, 6.16:1 on card); the
// lighter #a0762a passes as a fill/border but FAILS as text (3.98:1). The Tag
// label and the tier/route/threat name cells render this value as coloured TEXT,
// so it must clear AA as text.
const ECON_TXT = swatch['#7A5A1A'];
// Archetypes + relationships render from the generated artifact CD (see import
// block above). CAT_COLORS stays here — it's display-only.
const CAT_COLORS = { Economic:ECON_TXT, Military:'#8b1a1a', Religious:'#1a4a2a', Magic:'#3a1a7a', Criminal:'#4a1a4a', Balanced:'#1a3a7a' };

// Banded concepts render their full ladder from the generated artifact (every rung
// NAMED + a one-line reading). A tab pulls only the ladders routed to it.
const laddersFor = (tab) => (CD.bandLadders || []).filter((l) => l.tab === tab);

// ── Tab content ─────────────────────────────────────────────────────────────

// Section sub-heading inside the prose/row tabs. Builds hierarchy from multiple
// channels (FS.xl serif + weight + the section's domain accent + a left rule) so
// a heading reads as a level ABOVE its child cards (P4) rather than sitting a
// pixel over the card titles.
function SectionHeading({ id, accent=INK, children }) {
  return (
    <div id={id} style={{ fontFamily:serif_, fontSize:FS.xl, fontWeight:700, color:accent, borderLeft:`3px solid ${accent}`, paddingLeft:8, margin:`${SP.xl}px 0 ${SP.sm}px` }}>
      {children}
    </div>
  );
}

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
const THREATS = [['Safe Heartland','Monsters are rumor. Civilian institutions dominate and the militia is law enforcement.'],['Active Frontier','A managed, active threat. Walls and garrison are elevated; raids and patrols are routine.'],['Embattled Region','Active war or monster pressure. The militia is the most important institution, and crisis conditions hold.']];

// The Tiers & Routes page in the sample's `entry-new.html` (SITE-PAGE COMPENDIUM 5): each list a field list of the
// grammar (`dl.sg-fields`, `cx-side`: at 390 a short label beside its value, a long one (`cx-long`) above it), the
// headings `h2.cx-sec` keeping their anchors; the words as the page printed them.
export function TiersTab({ _search='' }) {
  return <>
    <div id="tiers" className="sg-prose cx-note"><p>Tier determines the maximum institution count, population band, and available institution categories.</p></div>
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
    <h2 className="cx-sec" id="trade-routes">Trade Route Access</h2>
    <dl className="sg-fields cx-side">
      {TRADE_ROUTES.map(([name,desc])=>(<div key={name}><dt>{name}</dt><dd>{desc}</dd></div>))}
    </dl>
    <h2 className="cx-sec" id="threat">Monster Threat</h2>
    <div className="sg-prose cx-note"><p>The regional threat, set when a settlement is forged. It has three arms (heartland, frontier, plagued).</p></div>
    <dl className="sg-fields cx-side">
      {THREATS.map(([name,desc])=>(<div key={name} className="cx-long"><dt>{name}</dt><dd>{desc}</dd></div>))}
    </dl>
    <h2 className="cx-sec" id="terrain">Terrain</h2>
    <div className="sg-prose cx-note"><p>Terrain steers which resources are nearby, how far a settlement leans on imported food, and which calamity flavour it draws.</p></div>
    <dl className="sg-fields cx-side">
      {CD.terrain.map((t)=>(<div key={t.id}><dt>{t.id}</dt><dd>{t.reading}</dd></div>))}
    </dl>
  </>;
}

// The Economy page on the Institutions page's pattern (SITE-PAGE COMPENDIUM 11; `CompendiumRoll.jsx`): its line is the
// deck (`REBUILT_SECTIONS.economy`); an index of its classes, each ladder's concept and then "Exports & Imports"; one
// head a class with its anchor; each ladder's levels (CD.bandLadders) a ruled roll, each level folding its reading. The
// words as the page printed them. UNDER A SEARCH a class is shown, whole, when the text it printed before its rebuild
// (the concept, the blurb, each level's name and reading, joined as the browser joined them) holds the typed string,
// as the panel's in-place filter kept or hid each ladder and the card whole; the index counts the rows it shows.
const EXPORTS_IMPORTS = ['Exports & Imports', "Exports are a settlement's surplus production; imports are the gaps its own chains cannot cover. Each trade dependency is graded vulnerable (it leans on open trade routes, so a siege or blockade would disrupt its supply) or critical (already under stress or effectively isolated, running on stockpiles). Import capacity follows the trade route: highest for a port, then crossroads, river, and road, and lowest when isolated."];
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

export function PowerTab_({ search='' }) {
  const mobile = useIsMobile();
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
  return <>
    <p style={{ fontSize:FS.sm, color:SEC, lineHeight:1.6, margin:'0 0 12px' }}>Archetypes are never picked: no single slider names one, and an archetype appears only once several world inputs have settled far enough into the shape it needs. A power's strength starts from the institutions it holds, then rises or falls with how the public sees the ruling seat.</p>
    <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:12 }}>
      {cats.map(c => <Button key={c} onClick={() => setCat(c)} variant={effectiveCat===c?'primary':'ghost'} size="sm" aria-pressed={effectiveCat===c}>{c}</Button>)}
    </div>
    {filtered.length === 0 ? (
      <div style={{ padding:'20px 16px', textAlign:'center' }}>
        <div style={{ fontSize:FS.sm, color:BODY, marginBottom:10 }}>No archetypes match the current filter.</div>
        <Button onClick={() => setCat('All')} variant="secondary" size="sm">Clear filter</Button>
      </div>
    ) : (
    <div id="archetypes" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:8 }}>
      {filtered.map(a => (
        <div key={a.name} style={{ border:`1px solid ${BOR}`, borderLeft:`3px solid ${CAT_COLORS[a.cat]||GOLD}`, padding:'10px 12px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
            <span style={{ fontFamily:serif_, fontSize:FS.md, fontWeight:700, color:INK, flex:1 }}>{a.name}</span>
            <Tag label={a.cat} color={CAT_COLORS[a.cat]||GOLD}/>
          </div>
          <div style={{ fontSize:chromeFontSize(FS.xxs, mobile), color:MUT, fontStyle:'italic', marginBottom:4 }}>{a.cond}</div>
          <div style={{ fontSize: proseFontSize(FS['11.5'], mobile), color:SEC, lineHeight:1.5 }}>{a.desc}</div>
        </div>))}
    </div>
    )}
    {/* How far a criminal interest has taken a seat of power: the capture ladder.
        id="power" so the glossary capture-rung lifeline lands on the ladder itself. */}
    <div id="power" style={{ marginTop:16, scrollMarginTop:ANCHOR_OFFSET }}>
      {laddersFor('power').map((l) => (
        <BandLadder key={l.id} concept={l.concept} blurb={l.blurb} levels={l.levels} accent={CAT_COLORS.Criminal} />))}
    </div>
    <SectionHeading id="factions" accent={INK}>Kinds of power</SectionHeading>
    <p style={{ fontSize:proseFontSize(FS.xs, mobile), color:MUT, fontStyle:'italic', margin:'0 0 8px' }}>A power's category, not its name, decides its kind. These drive coup logic, power profiles, NPC roles, and event responses.</p>
    {CD.factionArchetypes.map((f)=>(<Row key={f.id} label={f.label} lw={110}>{f.reading}</Row>))}
    <SectionHeading accent={INK}>Governance stability</SectionHeading>
    {CD.governance.labels.map((g)=>(<Row key={g.label} label={g.label} lw={130}>{g.reading}</Row>))}
    <p style={{ fontSize:proseFontSize(FS.xs, mobile), color:MUT, fontStyle:'italic', margin:'8px 0 0' }}>{CD.governance.note}</p>
    <SectionHeading accent={INK}>How power changes hands</SectionHeading>
    <p style={{ fontSize:proseFontSize(FS.xs, mobile), color:MUT, fontStyle:'italic', margin:'0 0 8px' }}>{CD.powerStructure.note}</p>
    {CD.powerStructure.transferCauses.map((c)=>(<Row key={c.id} label={c.label} lw={130}>{c.reading}</Row>))}
    <SectionHeading accent={INK}>How corruption moves</SectionHeading>
    <p style={{ fontSize:proseFontSize(FS.xs, mobile), color:SEC, lineHeight:1.55, margin:'0 0 8px' }}>{CD.corruption.note}</p>
    {CD.corruption.vectors.map((v)=>(<Row key={v.label} label={v.label} lw={130}>{v.reading}</Row>))}
  </>;
}

export function ArcaneTab() {
  const mobile = useIsMobile();
  const faith = CD.faith;
  return <>
    {/* THE DEITY AXES lead the tab (owner doctrine: no premade roster; a custom
        deity is authored on these four axes, projected from DEITY_AXIS_EFFECTS). */}
    <SectionHeading id="faith" accent={INK}>Deities: the four axes</SectionHeading>
    {/* The entry names custom-content authoring and the living pantheon, both closed (lib/underDevelopment.js): the mark at its end. */}
    <p style={{ fontSize:FS.sm, color:SEC, lineHeight:1.6, margin:'0 0 12px' }}>{faith.authorship}<UnderDevelopmentMark doors={[DOOR.CUSTOM_CONTENT, DOOR.REALM]} /></p>
    {faith.axes.map((a) => (
      <div key={a.id} style={{ padding:'8px 0', borderBottom:`1px solid ${BOR}` }}>
        <div style={{ fontSize:FS.md, fontWeight:700, color:INK, marginBottom:3 }}>{a.label}{a.derived ? ' (derived)' : ''}</div>
        {a.lines.map((line, i) => (
          <div key={i} style={{ fontSize:FS.sm, color:SEC, lineHeight:1.5 }}>{line}</div>))}
      </div>))}
    <p style={{ fontSize:proseFontSize(FS.xs, mobile), color:MUT, fontStyle:'italic', lineHeight:1.5, margin:'8px 0 0' }}>{faith.temperNote}</p>
    {laddersFor('arcane').filter((l) => l.anchor === 'faith').map((l) => (
      <BandLadder key={l.id} concept={l.concept} blurb={l.blurb} levels={l.levels} accent={GOLD} />))}
    <SectionHeading id="magic" accent={INK}>Magic</SectionHeading>
    {laddersFor('arcane').filter((l) => l.anchor === 'magic').map((l) => (
      <BandLadder key={l.id} concept={l.concept} blurb={l.blurb} levels={l.levels} accent={GOLD} />))}
    <Card title="Magic as Economic Buffer" accent='#3a1a7a'>High Magic acts as a buffer against deficits. When the magic dial permits, four traditions can substitute for missing production, druidic strongest, then divine, arcane, and alchemical. Magical transport carries necessities through a blockade: a teleportation circle at full strength, an airship at half.</Card>
    <Card title="Magic Suppression" accent='#5a2a8a'>Religion 65+ with Magic 38 or less triggers Heresy Suppression. Magic goods suppressed.</Card>
    <Card title="Arcane-Criminal Ecosystem" accent='#4a1a4a'>Magic 52+ and Criminal 58+ creates an Arcane Black Market archetype.</Card>
    <Card title="Religion & Governance" accent='#1a4a2a'>Religion 72+ with low Military produces Theocracy. With strong Crime produces Religious Fraud.</Card>
    <Card title="Magic & Faith Unified" accent='#2a1a6a'>Magic 70+ and Religion 65+ produces Mage Theocracy. Arcane clergy governs.</Card>
    <SectionHeading id="cultures" accent={INK}>Cultures</SectionHeading>
    <p style={{ fontSize:FS.sm, color:SEC, lineHeight:1.6, margin:'0 0 8px' }}>{CD.cultures.note}</p>
    <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
      {CD.cultures.values.map((c)=>(
        <span key={c.id} style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:700, color:INK, background:`${GOLD}14`, padding:'2px 8px' }}>{c.label}</span>))}
    </div>
  </>;
}

export function StressTab({ search='' }) {
  const mobile = useIsMobile();
  const stresses = Object.values(STRESS_TYPE_MAP || {});
  const list = stresses.length > 0 ? stresses : [
    { label:'Famine', description:'Food supply failure. Grain exports collapse. Safety degrades.' },
    { label:'Plague', description:'Disease active. Population loss. Social trust collapsed.' },
    { label:'Siege', description:'Military encirclement. Imports cut. All resources redirected to defense.' },
    { label:'Political Fracture', description:'Governance contested. Multiple powers claim legitimacy.' },
  ];
  return <>
    <div id="stress" style={{ padding:'10px 12px', background:`${GOLD}10`, border:`1px solid ${GOLD}40`, borderLeft:`3px solid ${GOLD}`, marginBottom:12 }}>
      <div style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:800, color:GOLD_TXT, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>Stresses Compound</div>
      <p style={{ fontSize:FS.sm, color:SEC, lineHeight:1.55, margin:0 }}>Multiple stresses compound. Famine + Political Fracture means food distribution is contested by powers.</p>
    </div>
    {list.filter(s=>!search||(s.label||'').toLowerCase().includes(search)||(s.viabilityNote||s.description||s.desc||'').toLowerCase().includes(search)||(s.crisisHook||'').toLowerCase().includes(search)).map(s => (
      <div key={s.label||s.id} style={{ padding:'8px 0', borderBottom:`1px solid ${BOR}` }}>
        <div style={{ fontSize:FS.md, fontWeight:700, color:swatch.danger, marginBottom:3 }}>{s.label}</div>
        {/* The mechanical body is the stress type's viabilityNote (what it does to the
            settlement); the crisisHook is the ready-at-the-table scene. Neither field
            was rendered before, so every row showed a bare EMPTY_VALUE dash. */}
        <div style={{ fontSize:FS.sm, color:SEC, lineHeight:1.55 }}>{s.viabilityNote||s.description||s.desc||EMPTY_VALUE}</div>
        {s.crisisHook && <div style={{ fontSize:proseFontSize(FS.xs, mobile), color:MUT, fontStyle:'italic', lineHeight:1.5, marginTop:4 }}>At the table: {s.crisisHook}</div>}
      </div>))}
    {/* How the resulting state reads: the settlement-stability and capacity-strain ladders. */}
    <SectionHeading accent={INK}>Reading a Settlement</SectionHeading>
    {laddersFor('stress').map((l) => (
      <BandLadder key={l.id} concept={l.concept} blurb={l.blurb} levels={l.levels} accent={GOLD} />))}
  </>;
}

export function NeighbourTab({ search='' }) {
  const mobile = useIsMobile();
  return <>
    <p id="neighbours" style={{ fontSize:FS.sm, color:SEC, lineHeight:1.6, margin:'0 0 12px' }}>Relationship types modify the economy, power weights, and institution probabilities before a settlement is forged.</p>
    {CD.relationships.entries.filter(r=>!search||r.label.toLowerCase().includes(search)||r.effect.toLowerCase().includes(search)).map(r => (
      <div key={r.id} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:`1px solid ${BOR}`, alignItems:'flex-start' }}>
        <span style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:700, color:r.color, minWidth:105, flexShrink:0, background:`${r.color}14`, padding:'2px 7px', textAlign:'center' }}>{r.label}</span>
        <span style={{ fontSize:FS.sm, color:SEC, lineHeight:1.5 }}>{r.effect}</span>
      </div>))}
    <SectionHeading accent={INK}>Cross-Settlement Systems</SectionHeading>
    {[['NPC Contacts','Named NPCs from both settlements paired by category and relationship type.'],['Cross-Settlement Conflicts','Mechanically-derived disputes: market contests, border incursions, intelligence operations.'],['Bidirectional Cascade','Renaming an NPC or power propagates to all linked partner records.'],['Delink Cleanup','Removing a link removes all cross-settlement contacts and conflicts from both settlements.']].map(([label,desc])=><Row key={label} label={label} lw={160}>{desc}</Row>)}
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
// The text an institution's card printed before the rebuild, in its order and as the browser joined it (no
// space between parts): its name, "Core" when it always generates, its class, its text, then each fact line
// "<label>: <value>". The search reads it (InstitutionsTab `shown`) so a search shows the rows it showed.
function printedCardText(inst) {
  const f = institutionFacts(inst);
  const lines = [
    ['Size', tierLabel(f.size)],
    ['Priority slider', f.priority && cap(f.priority)],
    ['Backing', f.backing && f.backing.map((b) => cap(b.archetype)).join(', ')],
    ['Services', f.services && f.services.join(', ')],
    ['Flows into', f.flowsInto && f.flowsInto.join(', ')],
  ].filter(([, v]) => v).map(([label, v]) => `${label}: ${v}`);
  return [institutionDisplayName(inst), inst.required ? 'Core' : '', inst.category || '', catalogText(inst), ...lines].join('');
}
function InstitutionFacts({ inst }) {
  const f = institutionFacts(inst);
  return <RollFacts rows={[
    ['Priority slider', f.priority && cap(f.priority)],
    // The powers named, largest share first — no figures (the owner, X-45: "just simply
    // saying which ones they back in that row is plenty enough").
    ['Backing', f.backing && f.backing.map((b) => cap(b.archetype)).join(', ')],
    ['Services', f.services && f.services.join(', ')],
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
  const filtered = useMemo(() => {
    // H7 (the owner, 2026-11-10: "the institution page should show ALL institutions"):
    // no first-48 cut and no cap on a search.
    if (!search) return all;
    const q = search.toLowerCase();
    // §934.13 — the DISPLAYED label is searchable too, or a reader who types the words
    // printed on the card in front of them gets no results. The raw key stays searchable
    // so a DM who knows the engine's spelling still finds the entry.
    return all.filter(i => (i.name||'').toLowerCase().includes(q) || institutionDisplayName(i).toLowerCase().includes(q) || catalogText(i).toLowerCase().includes(q) || (i.category||'').toLowerCase().includes(q) || (i.tags||[]).some(t=>(t||'').toLowerCase().includes(q)));
  }, [all, search]);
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
        <p>The institution catalog could not load.</p>
        <Button onClick={() => { if (typeof window !== 'undefined') window.location.reload(); }} variant="secondary" size="sm">Reload</Button>
      </div>
    );
  }
  return <>
    {/* The load-bearing fact (the counts) reads loud in bold; the page's one line on how an
        entry is chosen under it. */}
    <div className="sg-prose cx-lead">
      <p>
        {search
          ? <><strong>{shown.length}</strong> results</>
          : <><strong>{all.length}</strong> institutions</>}
      </p>
      <p>Each entry rolls a base chance shifted by the matching priority slider band; a Core entry always generates.</p>
    </div>
    {filtered.length === 0 ? (
      <p className="sg-notice">
        No institutions match your search. Clear the search to see the full catalog.
      </p>
    ) : (<>
      <SectionIndex label="Institutions by class" items={classes.map((k) => ({ id: k.id, word: k.word, count: k.rows.length }))} />
      {classes.map((k) => (
        <RollGroup key={k.id} id={k.id} heading={k.word} head="Size">
          {/* id: the global search's landing anchor for this institution (H6). */}
          {k.rows.map((inst) => (
            <RollRow key={inst.name} id={institutionAnchor(inst.name)}
              name={institutionDisplayName(inst)}
              core={inst.required ? 'Core' : null}
              coreTitle="Always present at this tier. Generated every time, never rolled by chance."
              open={!!search}
              fact={{ label: 'Size', value: tierLabel(institutionFacts(inst).size) }}>
              {inst.desc && <p>{inst.desc}</p>}
              <InstitutionFacts inst={inst} />
            </RollRow>))}
        </RollGroup>
      ))}
    </>)}
  </>;
}
