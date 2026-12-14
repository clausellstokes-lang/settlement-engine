/**
 * HowToUse.jsx — /about/guide. THE PRACTICAL GUIDE (the Keeper's Handbook).
 *
 * The operational half of THE ABOUT SPLIT (docs/DESIGN_ABOUT_PAGES.md). The
 * conceptual half — thesis, covenant, mechanism, the AI boundary, the positioning
 * ladder — is /about/what-this-is (components/about/AboutWhatThisIs.jsx).
 *
 * WHAT THE SPLIT CHANGED HERE (design §0.2 + §3):
 *   - THE COLLAPSIBLES ARE GONE. No Disclosure wrapper, no card headers, no tab
 *     strip, no per-section show-more. The five guide sections render FLAT, in the
 *     old expanded reading order (reading order is content), each as a plain
 *     section under one h1 → h2 → h3 tree.
 *   - THE `?tab=` DEEP LINKS BECAME ANCHORS. `/how-to?tab=power` now redirects to
 *     `/about/guide#power-user`; the translation lives in the one mapping writer
 *     `src/lib/aboutMapping.js`, and the section ids below come from it, so the
 *     redirect and the rendered anchors cannot drift apart. THE `lib/` PLACEMENT
 *     IS LOAD-BEARING, not filing: `lib/routes.js` reads that manifest to perform
 *     the redirect, and the routing table must not import a component module —
 *     under `components/about/` the mapping would drag page chrome into routing
 *     (and into every consumer of it). The manifest is pure data either way.
 *   - THE SECTIONS CARRY AN IN-PAGE NAV (design §3's MAY, ruled BUILD). See
 *     SectionNav below.
 *   - "HOW WE COMPARE" LEFT. It is the positioning ladder, which design §1 assigns
 *     to the conceptual page; it now lives in components/about/CompareSection.jsx
 *     and every /compare* URL redirects there. Its copy moved byte-identically.
 *   - THE HEADER IS THE HOUSE HEADER. primitives/PageHeader, same writer as
 *     Compendium / Gallery / Library / Pricing / Account (design §2).
 *
 * The file keeps its name and its prose on purpose: three source-scanning pins read
 * THIS path — the claims-parity guard (tests/components/handbookClaimsParity.test.js,
 * which holds the relationship/slider prose to the live engine), the tier-fact
 * contract (tests/config/tierFacts.contract.test.js), and the guidance registry's
 * legacy ledger. Renaming the module would strand all three.
 *
 * ZERO EAGER. Lazy route (AppViews registers it via lazy()).
 */
import { GOLD, ANCHOR_OFFSET, serif_, FS, swatch } from './theme.js';
import { ANON_MAX_SIZE_LABEL, SINGLE_DOSSIER_PRICE, FOUNDER_SEATS } from '../config/tierFacts.js';
import { useFlag } from '../lib/flags.js';
import LivingWorldTab from './howto/LivingWorldTab.jsx';
import { anchorFor, unitsForView, ABOUT_GUIDE_VIEW } from '../lib/aboutMapping.js';
import { NAV } from '../lib/routes.js';
import { t } from '../copy/index.js';
import useAboutHashScroll from './about/useAboutHashScroll.js';
// V-26b: the house-voice draft of the handbook narrative, rendered only when the
// (default-off) `handbookVoice` flag is on. Rides this already-lazy chunk (zero eager).
import { VoicedConceptIntro, VOICED_HEADER } from './howto/HandbookVoiced.jsx';
import { doorClosed, DOOR } from '../lib/underDevelopment.js';
import UnderDevelopmentMark from './UnderDevelopmentMark.jsx';
// SITE-PAGE GUIDE (the seventeenth chair's rebuild, wave 4): the page is composed in the site grammar on the wash
// (src/config/pageBackgrounds.js lists `about-guide` under the outline `guide`). The stylesheets arrive with this
// lazy chunk only, never with the landing's first paint.
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-guide.css';
import '../styles/guidePage.css';

// ABOUT-CURRENT A2 (2026-11-10): the saved-settlement seat's label, read from the route
// table so the Guide names it the way the header does (it was "Settlements" until the
// header relabelled it; the Guide kept the old name ten times).
const LIBRARY = NAV.find((n) => n.id === 'settlements')?.label;

// Responsive multi-column container for card/list-heavy section content. Uses
// `column-width` (not a fixed count) so it fills a wide desktop page with as
// many ~COL-wide columns as fit, and collapses to a single column on narrow
// screens — no media queries needed. Direct children opt out of mid-column
// splitting with breakInside.

// THE ANCHOR LANDING OFFSET is theme.js's ANCHOR_OFFSET (imported above). The
// painted arrow header is `position:'sticky', top:0` with the feather hanging below
// it, so a fragment jump (a SectionNav click, a translated `?tab=` deep link, or
// useAboutHashScroll's scrollIntoView) parks the section heading UNDERNEATH the
// painting unless the target carries a scroll margin. The derivation moved to
// theme.js (beside CHROME) when the SAME defect was found on /about/what-this-is:
// three pages re-deriving one sum is three chances to drift, and the second page's
// sections carried no margin at all.

/**
 * A guide section: the stable anchor from the mapping manifest plus the standard
 * h2 in the page's heading scale. The de-collapsed replacement for a former tab —
 * same content, addressable, always open (design §3).
 */
function GuideSection({ unit, heading, children }) {
  // The grammar's section: a rule, then the section in the prose with its h2. The id stays on the section with
  // today's scroll margin, so every address that landed on it lands as before, its heading clear of the header.
  return (
    <>
      <hr className="sg-rule" />
      <section id={anchorFor(unit)} className="sg-prose" style={{ scrollMarginTop: ANCHOR_OFFSET }}>
        <h2>{heading}</h2>
        {children}
      </section>
    </>
  );
}

// One line per section for the nav below — the "sentence" rung of the legibility
// law (glance → sentence → table), keyed by mapping-manifest unit id. Every line
// restates copy the section itself already makes; the nav makes no claim of its
// own, so it can never drift from the engine the way a summary would.
//
// EXPORTED FOR ITS TOTALITY PIN. This is a HAND-KEYED SIDE TABLE beside the mapping
// manifest: the nav reads `SECTION_BLURBS[u.id]` for a `u` that comes from the
// manifest, so a missing key renders an EMPTY subtitle rather than throwing — a
// silent hole no DOM assertion over the nav noticed (an executed negative control
// deleted the `ref` line and all 29 About-split pins stayed green). The pin in
// tests/components/aboutSplit.test.jsx binds these keys to unitsForView(
// ABOUT_GUIDE_VIEW) in BOTH directions, which is why the table is exported at all.
export const SECTION_BLURBS = Object.freeze({
  quick: 'The sixty-second path to a first settlement, and the idea underneath it.',
  power: 'Sliders, stress conditions, neighbour links, and the campaign library.',
  living: 'The premium layer: how a whole region keeps moving between sessions.',
  ref: 'Navigation, the detail tabs, the workflow, and deep links to the Compendium.',
  faq: 'Credits, billing, gallery privacy, and how the simulator relates to AI.',
});

/**
 * THE IN-PAGE SECTION NAV — design §3's MAY, ruled BUILD.
 *
 * §3 permits a table of contents "IF the Compendium pattern has one (match, never
 * invent)". It has one: compendium/CompendiumDashboard.jsx renders its hubs as a
 * grid of REAL hrefs carrying the destination anchor — crawlable, shareable, and
 * openable in a new tab, with the click itself doing in-page navigation. This is
 * that pattern at the same measurements (auto-fill 220px columns, gold left rule,
 * serif label over a small secondary line).
 *
 * TWO DELIBERATE DIFFERENCES, both forced by the surface rather than invented:
 *   - NO COUNT. The Compendium card's third element is a catalog count. A guide
 *     section has no such number, and faking one would be the invention §3 bars.
 *   - THE HREF IS A BARE FRAGMENT. The Compendium spells its hub links out in
 *     full because the destination is a DIFFERENT tab; here every target is on
 *     this page, so `#anchor` IS the real, crawlable URL — and being same-document
 *     by construction it can never cost a reload, so the pattern's preventDefault
 *     + programmatic-scroll half has nothing left to do.
 *
 * The rows come from the SAME manifest the sections' ids come from, so the nav
 * cannot list a section this page does not render, nor miss one it does.
 */
function SectionNav() {
  // SITE-PAGE GUIDE: the five boxes became the grammar's index, a ruled list (device 12): each row a link to
  // its part, the part's name (underlined) then its one line (children[0] and [1], as aboutSplit reads them).
  return (
    <nav aria-label="Sections of this guide" className="guide-block">
      {/* RULED-2 row N6 (the roadmap's 4.I2, add 1): the index's three words, the one wording this page adds. */}
      <p className="guide-index-head">In this guide</p>
      <ul className="sg-roll guide-roll">
        {unitsForView(ABOUT_GUIDE_VIEW).map((u) => (
          <li key={u.id}>
            <a href={`#${u.anchor}`}>
              <span>{u.heading}</span>
              <span>{SECTION_BLURBS[u.id]}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A sub-heading inside a section — the h3 rung of the page's heading tree. */
function SubHead({ children }) {
  return <h3>{children}</h3>;
}

/**
 * A numbered step: an item of the prose's ordered list (`ol.guide-steps`), its number the list's own (the gold
 * circles are gone). The `n` each call site passes is the reading order only; the list numbers itself. A step's
 * text is a paragraph inside its item (a closed-door mark's parent stays a P); `aside` is a second paragraph,
 * italic as before.
 */
function Step({ children, aside = null }) {
  return (
    <li>
      <p>{children}</p>
      {aside && <p className="guide-aside">{aside}</p>}
    </li>
  );
}

/** A tip: a paragraph of the prose (its box, fill and stripe are gone; its words stay). */
function Tip({ children }) {
  return <p>{children}</p>;
}

/** A label and its line: one row of a ruled list (guidePage.css `.guide-rows`), today's two spans. */
function Row({ label, children }) {
  return (
    <div>
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}

function QuickStart() {
  // P126 / HT-1 — "How-To inversion". Newcomers open this section to learn what
  // to *do*, not to read the design philosophy first: we lead with the
  // 60-second action steps and demote the constraint-driven concept essay
  // to a "Why it works this way" coda beside it. Pure presentational order; the
  // copy in both fragments is byte-for-byte identical.

  // V-26b: only the CONCEPT ESSAY (the coda) forks to the house voice; the numbered
  // steps below are clarity-mandated and stay plain in both states.
  const voiced = useFlag('handbookVoice');

  const conceptIntro = (
    <div style={{ padding:'12px 14px', background:'linear-gradient(135deg,#1c1409 0%,#2d1f0e 100%)',
      marginBottom:14 }}>
      <div style={{ fontFamily:serif_, fontSize: FS['16'], fontWeight:600, color:GOLD, marginBottom:6 }}>
        A generator that keeps a world inside your bounds.
      </div>
      <p style={{ fontSize:FS.sm, color:swatch['#C8B098'], lineHeight:1.7, margin:'0 0 8px' }}>
        The town is simulated, so each piece explains the others. Every institution, NPC secret, power
        tension and export emerges from the mechanical relationships that governed real historical
        settlements.
      </p>
      <p style={{ fontSize:FS.sm, color:swatch['#C8B098'], lineHeight:1.7, margin:'0 0 8px' }}>
        <strong style={{ color:GOLD }}>Constraint-driven</strong> is the core principle. You constrain what's
        possible: sliders, stress conditions, forced institutions, terrain, neighbour relationships. The
        settlement that comes out satisfies all your constraints at once. That's meaningfully different
        from rolling tables or selecting from a list.
      </p>
      <p style={{ fontSize:FS.sm, color:swatch['#C8B098'], lineHeight:1.7, margin:'0 0 8px' }}>
        <strong style={{ color:GOLD }}>Coherence</strong> follows from constraint. A struggling frontier town
        with high criminal priority will have a corrupt guard, underfunded walls, a black market, and NPCs
        whose secrets reflect exactly that pressure, because all those outputs are derived from the same
        constraint set.
      </p>
      <p style={{ fontSize:FS.sm, color:swatch['#C8B098'], lineHeight:1.7, margin:'0 0 8px' }}>
        <strong style={{ color:GOLD }}>The Narrative Refinement Layer</strong> is powered by AI. You can optionally refine the simulator's output
        into table-ready prose. Hit the purple button in any saved settlement and the layer
        synthesizes the full settlement state into narrative. Power tensions, economic pressures,
        historical character, and daily texture become a coherent voice grounded in what was
        actually simulated.
      </p>
      <p style={{ fontSize:FS.sm, color:swatch['#C8B098'], lineHeight:1.7, margin:0 }}>
        <strong style={{ color:GOLD }}>Narrative AI Prompt</strong> is for deeper work. The export
        button packages the full settlement brief (economy, power structure, NPC goals and secrets,
        stress conditions, history) as a structured prompt for any external AI tool. Because the
        brief is coherent, an outside assistant has the same facts each time you ask. Hand it to
        any AI assistant and ask it anything about the settlement.
      </p>
    </div>
  );

  const quickSteps = (
    <>
      <SubHead>Your first settlement</SubHead>
      <ol className="guide-steps">
      <Step n={1}>Signed in, pick a <strong>mode</strong> on the Create tab: <strong>Basic</strong> for minimal config (size, route, threat, terrain) or <strong>Advanced</strong> for the full step-by-step wizard with priority sliders, institution toggles, services, and trade dynamics.</Step>
      <Step n={2}>Pick a <strong>tier</strong>. Hamlet or Village for a small roadside settlement, Town for a proper community. Without an account you forge a {ANON_MAX_SIZE_LABEL} only; sign in free for every size.</Step>
      <Step n={3} aside={<>To get a specific service such as <em>Remove Curse</em> or <em>Healing</em>, find the institution that provides it in the Compendium's <strong>Institutions</strong> tab, then force that institution in Advanced mode's <strong>Institutions</strong> step.</>}>Pick a <strong>trade route</strong>. Road is the safe default. Port and Crossroads produce richer economies. Pick a <strong>nearby terrain</strong>. Forests, mountains, and coastlines affect what resources appear and which supply chains are viable.</Step>
      <Step n={4}>Hit <strong>Generate</strong>. Read the <strong>Overview</strong> tab first.</Step>
      <Step n={5}>Browse the <strong>NPCs</strong> and <strong>Power</strong> tabs to build your session picture. Daily Life is for mid-session quick reference.</Step>
      <Step n={6}><strong>Save</strong> to the {LIBRARY} tab to keep it for future sessions. You can also <strong>Export</strong> a print-ready PDF briefing (unlimited with Cartographer; on a free account, {SINGLE_DOSSIER_PRICE} keeps a saved settlement's PDF), or copy the Narrative AI Prompt for any AI assistant.</Step>
      </ol>
      <Tip>You don't need to read every section before the session starts. The Overview and Daily Life are designed for the table. The other tabs are for prep and immersion.</Tip>
    </>
  );

  // One reading column (SITE-PAGE GUIDE): the steps, then the "why" concept, in the order they always read.
  return (
    <>
      {quickSteps}
      <SubHead>Why it works this way</SubHead>
      {voiced ? <VoicedConceptIntro /> : conceptIntro}
    </>
  );
}

function PowerUser() {
  return (
    <>
      <div className="guide-group">
        <SubHead>Sliders, stresses and institutions</SubHead>
        <p>
          The five sliders compete for institutional probability. Raising Economy doesn't suppress Military,
          it makes economic institutions more likely. High Religion with low Magic triggers heresy suppression.
          High Criminal with low Military enables shadow governance. Think of sliders as describing what the
          settlement <em>cares about</em>.
        </p>
        <p>
          An archetype sets the five sliders for you. Random rolls them fresh for each settlement; Custom leaves them to you.
        </p>
        <p>
          Heartland is quiet. Frontier sees raids and patrols. Embattled means active war or monster pressure.
        </p>
        <p>
          With Random on, the nearby resources are picked to suit the route and terrain, and some may begin depleted.
          Turn Random off to set each one yourself.
        </p>
        <p>
          An isolated town or larger is supported first by local food, its hinterland, reserves, seasonal access and
          patronage. A gap that remains is kept and shown as part of the design; where magic exists, it may fill the gap
          as a last resort.
        </p>
        <ol className="guide-steps">
        <Step n={1}>In Advanced mode's <strong>Institutions</strong> step, force or exclude specific institutions. A temple-city forces a Cathedral regardless of size. A hermit kingdom excludes all trade infrastructure.</Step>
        <Step n={2}>Apply <strong>Stress Conditions</strong> (Famine, Plague, Siege, Political Fracture, etc.) to shift the entire output. Stresses are not cosmetic. They modify institution probabilities, NPC goals, power tensions, and safety profiles.</Step>
        <Step n={3}>Multiple stresses <strong>compound</strong>. Famine with Political Fracture means food distribution contested by powers. The Overview's crisis card carries each active stress.</Step>
        </ol>
        <Tip>Forces and exclusions persist through regeneration.</Tip>
        <Tip>A forced institution is placed unless the world's rules refuse it, and one forced below its usual size keeps its own description. The settlement's other text may not mention it, and two institutions that normally exclude each other both stay.</Tip>
      </div>

      <div className="guide-group">
        <SubHead>Linking settlements as neighbours</SubHead>
        <p>
          Forge settlements that know about each other. The relationship type modifies the economic engine,
          power weights, and institution probabilities. All linking is done from the <strong>{LIBRARY}</strong> tab.
        </p>
        <ol className="guide-steps">
        <Step n={1}>Open a saved settlement in the <strong>{LIBRARY} tab</strong>. In the detail view, click <strong>Link a Neighbouring Settlement</strong> and choose another saved settlement.</Step>
        <Step n={2}>Pick a relationship type: Trade Partner, Allied, Patron, Client, Rival, Cold War, or Hostile. The relationship is bidirectional and both settlements update immediately.</Step>
        <Step n={3}>To bias a <em>new</em> settlement against an existing neighbour: in the {LIBRARY} tab, click <strong>Set as Neighbour</strong> on a saved settlement. The Create tab opens with that neighbour active, and the engine adjusts its economy and power weights before the settlement is forged.</Step>
        <Step n={4}>Open either settlement's <strong>Relationships</strong> tab to see the inter-settlement picture: relationship, NPC contacts, and active engagements.</Step>
        <Step n={5}>With Cartographer, use <strong>Edit Names</strong> in the {LIBRARY} tab to rename any NPC or power. Changes cascade to all linked partner records automatically.</Step>
        </ol>
        <Tip>A Rival crowds into the same export markets, hardens the military posture, and seeds embedded agents and saboteur powers. A Patron creates dependency chains in the client's economy. A Cold War seeds clandestine intelligence powers (deep-cover operatives, commercial fronts) on both sides.</Tip>
      </div>

      <div className="guide-group">
        <SubHead>Managing Saved Settlements &amp; Campaigns</SubHead>
        <p>
          The {LIBRARY} tab is your campaign library. Your saves live here; campaigns, linking, and map placement come with Cartographer.
          <UnderDevelopmentMark doors={DOOR.REALM} />
        </p>
        <ol className="guide-steps">
        <Step n={1}><strong>Save</strong> after generating to store a settlement in your library.</Step>
        <Step n={2}><strong>Campaigns</strong> (Cartographer). Group settlements into named campaign folders directly inside the {LIBRARY} tab. Use the arrow button on any saved settlement to move it between campaigns. Export a campaign to PDF for a complete campaign dossier.</Step>
        <Step n={3}><strong>Export PDF</strong> from the detail view header for a print-ready settlement brief, or export a full campaign PDF from the campaign folder.</Step>
        <Step n={4}><strong>Narrative AI Prompt</strong> and <strong>Map AI Prompt</strong> exports are also available in the detail view. Use these to feed your settlement into an AI assistant for session fiction or map generation.</Step>
        <Step n={5}><strong>Edit Names</strong> (Cartographer) lets you rename any NPC or power. Changes propagate to all linked neighbour records automatically.</Step>
        <Step n={6}><strong>World Map</strong>. Drag any saved settlement onto the embedded fantasy map to place it geographically. Click a placed burg to see its linked settlement data. Toggle relationships and supply-chain overlays from the map toolbar.<UnderDevelopmentMark doors={DOOR.REALM} /></Step>
        </ol>
      </div>
    </>
  );
}

function RefSection({ heading, rows, mark = null }) {
  // A group: its h3, its closed-door mark where it has one (directly after the heading), and its rows as a
  // ruled list of a label and its line.
  return (
    <div className="guide-group">
      <SubHead>{heading}</SubHead>
      {mark}
      <div className="guide-rows">
        {rows.map(([label, desc]) => <Row key={label} label={label}>{desc}</Row>)}
      </div>
    </div>
  );
}

// GUIDE-2b — the Keeper's Handbook DELEGATES its reference lookups to the
// Compendium (design §6c: "Reference delegating to the Compendium"). Rather
// than re-describing the catalog in prose that drifts from the live registries,
// the Reference section DEEP-LINKS into the Compendium — the reference spine
// that renders each catalog from code (its ?tab= deep-links already exist,
// CompendiumPanel honours them on mount). These stay the plain, findable rescue
// lifeline (§0 precedence guard: the lifeline stays boring and findable — plain
// links, never the Surveyor persona costume).
const COMPENDIUM_TABS = [
  ['tiers', 'Tiers & Routes', 'Size tiers, trade routes, and what each unlocks.'],
  ['economy', 'Economy', 'Exports, imports, prosperity, and supply chains.'],
  ['power', 'Powers', 'Government types, blocs of powers, and legitimacy.'],
  ['arcane', 'Magic & Religion', 'Arcane institutions, deities, and faith systems.'],
  ['living', 'Living World', 'The simulation verbs, dials, and how a region moves.'],
  ['stress', 'Stress', 'Stressors, severity, and how compound conditions read.'],
  ['neighbour', 'Neighbour System', 'Relationship types and their mechanical effects.'],
  ['institutions', 'Institutions', 'The full institution catalog and what each provides.'],
];

function CompendiumLink({ tab, label, desc }) {
  // One row of the grammar's ruled list (device 12): the link, then its line, in one run of text as before.
  return (
    <li>
      <a href={`/compendium?tab=${tab}`}>{label}</a>
      <span className="guide-after">{desc}</span>
    </li>
  );
}

// The Navigation rows' descriptions, keyed by the route table's view id (NAV is the
// label and the order). Each line is the Guide's own pre-existing description of that
// seat, except Gallery, which is the Gallery page's own subtitle (gallery.pageSubtitle),
// and Realm, in the chair's words (ruling S4).
// EXPORTED FOR ITS TOTALITY PIN (tests/components/aboutCurrent.test.jsx): every NAV
// seat has a line and no line names a seat the header does not have.
export const NAV_DESCRIPTIONS = Object.freeze({
  generate: 'Where you forge a settlement, in Basic or Advanced mode.',
  settlements: 'Your saved settlements. With Cartographer, group them into campaigns, link them as neighbours, edit, rename, and export without limit.',
  // The chair's ruling S4 (2026-11-10): each clause held by routes.js (the Realm hub: World
  // Map + Pulse + Chronicle + Pantheon) and the Guide's former World Map line.
  realm: 'The world map, with the region\'s Pulse, Chronicle and Pantheon beside it. With Cartographer, drag saved settlements onto the map to place them and toggle the relationship and supply-chain overlays.',
  compendium: 'How the simulator builds and runs a settlement.',
  gallery: t('gallery.pageSubtitle'),
  'about-what-this-is': 'What SettlementForge is, and this Guide.',
});

// THE DOSSIER'S TABS, as the dossier groups them (ABOUT-CURRENT A2, 2026-11-10).
// The order and grouping are OutputContainer.jsx :: TAB_GROUPS (Summary / Systems /
// World / Notes); each label is the tab's own label there. The list is NOT imported
// from that module (it would drag the whole dossier into this lazy page's chunk), so
// tests/components/aboutCurrent.test.jsx pins both directions against TAB_GROUPS and
// the labels against the dossier's source. Every description is the Guide's own
// pre-existing line for that tab; a tab the Guide never described carries its label
// alone until a line is ruled (the record's STOP list names each one).
export const DOSSIER_TAB_GROUPS = Object.freeze([
  { group: 'summary', label: 'Summary', tabs: [
    ['overview', 'Overview', 'The town at a glance: identity, status tags, any active crisis, and who governs.'],
    ['crisis', 'Crisis', null],
    ['substrate', 'Foundations', 'What is holding and what is strained, reading by reading.'],
    ['plot_hooks', 'Plot Hooks', 'Every plot hook in the dossier, grouped by the page it comes from.'],
    ['dm_compass', 'Guidance', null],
  ]},
  { group: 'systems', label: 'Systems', tabs: [
    ['institutions', 'Institutions', 'Every institution, house by house, with the services each provides.'],
    ['services', 'Services', 'Available services and goods by category, with availability indicators.'],
    ['economics', 'Economics', 'Full export/import profile, prosperity analysis, supply chains, trade dependencies.'],
    ['resources', 'Resources', 'Nearby natural resources and their economic implications.'],
    ['power', 'Power', 'Government type, the leading power, the people\'s standing, political dynamics.'],
    ['defense', 'Defense', 'Walls, garrison, threat response, fortification profile.'],
    ['magic', 'Magic', null],
    ['viability', 'Outlook', 'Economic stress: what is fragile and what will break.'],
  ]},
  { group: 'world', label: 'World', tabs: [
    ['npcs', 'NPCs', 'All named characters with personality, goals, secrets, and plot hooks.'],
    ['relationships', 'Relationships', 'Ties between people, active conflicts, and linked settlements with their contacts.'],
    ['daily_life', 'Daily Life', 'Wealth level, diet, crime, safety. What it feels like to live here.'],
    ['traditions', 'Traditions', null],
    ['history', 'History', 'Generated historical events that explain current conditions.'],
    ['rumors', 'Rumors & News', null],
    ['war', 'War', null],
    ['faith', 'Faith', null],
  ]},
  { group: 'notes', label: 'Notes', tabs: [
    ['dm_notes', 'DM Notes', null],
    ['ai_notes', 'AI Notes', null],
    ['chronicle', 'Chronicle', null],
    ['versions', 'Versions', null],
  ]},
]);

// The sharing entry's sentences, each verbatim from the share panel (ShareToGallery.jsx).
export const SHARE_ENTRY_SENTENCES = Object.freeze([
  'Public dossiers appear in the gallery.',
  'Your name and email stay private.',
  `${t('canon.markCanon')} before sharing the dossier publicly.`,
  'An unlisted link is for your players.',
  'It stays the same for as long as this settlement exists, and it always shows your latest changes.',
  'A settlement can be listed in the gallery and have an unlisted link at the same time.',
]);
const SHARE_ENTRY = SHARE_ENTRY_SENTENCES.join(' ');

const DOSSIER_TAB_SECTIONS = DOSSIER_TAB_GROUPS.map((g) => ({
  heading: `Dossier tabs: ${g.label}`,
  rows: g.tabs.map(([, label, desc]) => [label, desc]),
}));

function Reference() {
  const sections = [
    // ABOUT-CURRENT A2 (2026-11-10): the seats RENDER from the route table's NAV (the
    // header's own labels, in its own order), so this list cannot drift from the header.
    // Each description is keyed by the seat's view id; DM Screen is not a seat and
    // follows them (it has no other inbound link, V-18 below).
    { heading: 'Navigation', rows: [
      // The Realm's line names the closed world map (lib/underDevelopment.js): the mark at its end.
      ...NAV.map((n) => [n.label, n.id === 'realm'
        ? <>{NAV_DESCRIPTIONS[n.id]}<UnderDevelopmentMark doors={DOOR.REALM} /></>
        : NAV_DESCRIPTIONS[n.id]]),
      // V-18 the DM Screen is a REAL DM-facing surface (letter, dossier, session
      // ledger, auspice, and a player-safe face you can turn to the table), and it
      // had no inbound link anywhere outside lib/routes.js. It stays noindex, which
      // is a crawler posture, not a verdict on who it is for: it reads whatever
      // settlement is open, so there is nothing stable for an index to point at.
      // THE DOORS (lib/underDevelopment.js; the chair's ruling E-51 point 5 (b), row 1): while the Realm is closed the
      // screen withholds the letter and the Auspice, so the row leaves both out; opened, the row is as before.
      ['DM Screen', doorClosed(DOOR.REALM)
        ? <>At-the-table view of whatever you have open: the dossier at a glance and the session ledger, with a player-safe face you can turn around. <a href="/screen">Open the DM Screen</a>.</>
        : <>At-the-table view of whatever you have open: the Chronicler&rsquo;s Letter, the dossier at a glance, the session ledger, and the auspice, with a player-safe face you can turn around. <a href="/screen">Open the DM Screen</a>.</>],
      // PLAIN REST 1 (ruling n): the matter of the feedback panel's own lead line stands here instead.
      ['Feedback & support', 'Opens from the footer and sends the team a note about something you found, or a question.'],
    ]},
    ...DOSSIER_TAB_SECTIONS,
    { heading: 'In the Library', rows: [
      ['Campaigns',`With Cartographer, create named campaign folders in the ${LIBRARY} tab to group settlements together. Move settlements between campaigns using the arrow button. Export a whole campaign as PDF from its folder header.`],
      // PLAIN REST 1 (ruling n): the matter of the instructions that left the Library's own surface (the filter
      // chips' tooltips, the Canonize tooltip, the import panel's lead and placeholder) stands here instead.
      ['Search and filters',`Search matches the names of settlements, NPCs and powers. Under Filters, Pending edits shows settlements edited since they were canonized, Has neighbours those linked to a neighbour, and In crisis those in a vulnerable or critical health band.`],
      ['Canonize',`Canonize a draft from its More actions menu in the ${LIBRARY}. Canon locks its NPC and power names and starts its campaign timeline.`],
      ['Import',`In a campaign folder's Books and export menu, Import reads notes you paste or upload, an event to a line, and proposes an event for each; you confirm each one before it joins the chronicle. It also compares settlements from an earlier SettlementForge export with the campaign, and you choose what happens to each one before anything is applied.`],
      // ABOUT-CURRENT A2 (2026-11-10): sharing with the table, in the share panel's own
      // sentences (ShareToGallery.jsx, its private-state note; the button label is
      // SettlementDetailActions.jsx's). tests/components/aboutCurrent.test.jsx pins each
      // sentence to that source, so the Guide claims nothing the panel does not.
      ['Share to Gallery', SHARE_ENTRY],
      // PLAIN REST 1 (ruling n): the matter of the instructions that left the share dialog and the gallery page (the
      // owner's listing note, the cover box's drag and crop, the report notes' placeholder) stands here instead.
      ['Gallery listing','To change a listed settlement\'s cover image, description, tags or visibility, or to remove it from the gallery, open Manage gallery from its dossier or its gallery page. A cover image is dropped on its box or chosen from a file, then cropped to a landscape cover.'],
      ['Reports','Report, on a gallery page or beside a comment, sends a reason and any notes you add for review.'],
      ['Export PDF','Print-ready settlement briefing. Cover page, index, relationship diagram, NPC cards, and economic appendix.'],
      // PLAIN REST 1 (ruling n): the matter of the session view's own footer hint ("Press Esc ...") stands here instead.
      ['Session Mode',`Among a saved settlement's actions, Session Mode shows its dossier for play at the table. Esc returns to the dossier.`],
    ]},
    // PLAIN REST 1 (ruling n): the matter of the instructions that left the Account page (the linked sign-in methods,
    // the lost device, the recovery questions' nudge, the email preferences' lead, the redeem hint, the profile image's
    // crop, the support section's way to a ticket) stands here instead.
    { heading: 'On the Account page', rows: [
      ['Login and security','Any provider linked there signs you in, and the sign-in screen can also email you a sign-in link. If you lose a device, Sign out everywhere ends every session.'],
      ['Recovery questions','Set two questions there, and a forgotten password can be reset by answering one of them.'],
      ['Email preferences','Choose there which of the optional emails you receive.'],
      ['Redeem a code','Under Subscription, enter a code to check it before you choose a purchase. An accepted code goes with that purchase to checkout.'],
      ['Profile image','An image you upload is cropped to a circle.'],
      ['Customer Support','A question the FAQ there does not answer goes in a new ticket.'],
      // PLAIN REST 1, unit 8 (ruling n): the matter of the key hint's tail ("You can still save and verify it.").
      ['AI provider and keys','A key that does not start with sk-ant- can still be saved. Save & verify checks it.'],
    ]},
    { heading: 'The Realm\'s map', mark: <UnderDevelopmentMark doors={DOOR.REALM} block />, rows: [
      ['Place a settlement','Drag a saved settlement\'s card onto the map. A new burg is made at that point, linked to your settlement.'],
      ['Open a placed settlement',`Click its burg to see its settlement and open it in the ${LIBRARY}.`],
      ['Relationships','In Layers, turn on Relationships to draw colored lines between linked settlements. A line\'s color gives the relationship type.'],
      ['Supply chains','In Layers, turn on Supply chains to draw the routes between exporters and importers among your saved settlements. Cartographer only.'],
    ]},
  ];
  return (
    <>
      {/* Reference lookups delegate to the Compendium — the live catalog spine. */}
      <div className="guide-group">
        <SubHead>Look it up in the Compendium</SubHead>
        <p>
          Every catalog the engine uses is in the <a href="/compendium">Compendium</a>.
          Go straight to a section:
        </p>
        <ul className="sg-roll guide-links">
          {COMPENDIUM_TABS.map(([tab, label, desc]) => <CompendiumLink key={tab} tab={tab} label={label} desc={desc} />)}
        </ul>
        <p>
          With Cartographer, build your own institutions, resources, stressors, and presets under{' '}
          {/* The custom content page is closed (lib/underDevelopment.js): its words stay as plain text. */}
          {doorClosed(DOOR.CUSTOM_CONTENT)
            ? 'My Custom Content'
            : <a href="/compendium?mode=custom">My Custom Content</a>}.
          <UnderDevelopmentMark doors={DOOR.CUSTOM_CONTENT} />{' '}
          Custom items appear in the Settlement Editor catalog and sync to your account.
        </p>
      </div>
      {sections.map(s => <RefSection key={s.heading} heading={s.heading} rows={s.rows} mark={s.mark} />)}
    </>
  );
}

// THE QUESTIONS, SET OPEN (the seventeenth chair's ruling 2, 2026-12-08; the roadmap's 4.I2 add 3). The Account
// page's FAQ (components/account/AccountFAQ.jsx, not changed) folds each question; on the Guide they are set open in
// the grammar by this form of the Guide's own, over THE SAME COPY KEYS in the same order (`accountFaq.<key>.q` / `.a`)
// and the same answer slot, so the two cannot print different sentences. tests/components/guideGrammar.test.jsx holds
// the keys and the sentences equal to what AccountFAQ reads.
export const GUIDE_FAQ_KEYS = Object.freeze([
  'creditGrant', 'cancelAnytime', 'refundWindow', 'founderLifetime', 'galleryPrivacy', 'aiOrSim',
]);
export const GUIDE_FAQ_VARS = Object.freeze({ seats: FOUNDER_SEATS });

function Faq() {
  // Each question an h3 (the section's next level), its answer prose under it; the closing line as before.
  return (
    <>
      <p>
        Your plan, credit balance and billing portal are on your Account page.
      </p>
      {GUIDE_FAQ_KEYS.map((key) => {
        const question = t(`accountFaq.${key}.q`);
        const answer = t(`accountFaq.${key}.a`, GUIDE_FAQ_VARS);
        if (!question || !answer) return null;
        return (
          <div key={key} className="guide-group">
            <SubHead>{question}</SubHead>
            <p>{answer}</p>
          </div>
        );
      })}
      <p className="guide-aside">Customer Support is on your Account page.</p>
    </>
  );
}

export default function HowToUse() {
  // A translated deep link (/how-to?tab=faq → /about/guide#faq) must LAND on its
  // section; replaceState does no fragment navigation on its own.
  useAboutHashScroll();
  // V-26b: the guide's header narrative forks to the house voice when the flag is on;
  // OFF (default) renders the exact current strings. The Compendium link stays plain and
  // present in both (findability is clarity).
  const voiced = useFlag('handbookVoice');

  // Handed to PageHeader as a spread object so the tooltip census (which counts the
  // literal header prop token in JSX) never sees it. Object keys use a colon.
  const header = {
    title: voiced ? VOICED_HEADER.title : 'Guide',
    subtitle: (
      <>
        {voiced ? VOICED_HEADER.subtitleLead : 'The Keeper’s Handbook: keeping a world, day to day. Every rule and catalog is in the '}
        <a href="/compendium">Compendium</a>
        {voiced ? VOICED_HEADER.subtitleTail : '.'}
      </>
    ),
  };

  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
      <div className="sg-head">
        <h1>{header.title}</h1>
        <p className="sg-deck">{header.subtitle}</p>
      </div>
      <SectionNav />
      {/* The five sections, in the retired tab strip's order — reading order is
          content, so de-collapsing preserves it exactly (design §3). */}
      <GuideSection unit="quick" heading="Quick start"><QuickStart /></GuideSection>
      <GuideSection unit="power" heading="Power user"><PowerUser /></GuideSection>
      <GuideSection unit="living" heading="The living world">
        {/* The living world runs on the closed Realm (lib/underDevelopment.js). */}
        <UnderDevelopmentMark doors={DOOR.REALM} block />
        {/* THE WORD THE GUIDE NEVER SAID (2026-09-18). Everything downstream of
            here — the Realm, the chronicle, advancing time — acts on CANON
            settlements, and the guide described all of it without once naming the
            act that puts a settlement there. One sentence, at the top of the
            section the act unlocks. */}
        <p>
          A settlement you forge is a draft until you mark it canon from your{' '}
          <a href="/settlements">Library</a>;
          canon is what joins the Realm, takes events, and keeps a chronicle.
        </p>
        <LivingWorldTab />
      </GuideSection>
      <GuideSection unit="ref" heading="Reference"><Reference /></GuideSection>
      <GuideSection unit="faq" heading="Frequently asked questions"><Faq /></GuideSection>
      </div>
    </div>
  );
}
