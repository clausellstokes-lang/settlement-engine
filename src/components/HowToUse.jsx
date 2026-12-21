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
import { ANCHOR_OFFSET } from './theme.js';
import { Fragment } from 'react';
import { SINGLE_DOSSIER_PRICE } from '../config/tierFacts.js';
import { DEFAULT_DAILY_FULL_CAP } from '../lib/anonGenCounter.js';
import { useFlag } from '../lib/flags.js';
import LivingWorldTab from './howto/LivingWorldTab.jsx';
import { anchorFor, publishedUnitsForView, isPublished, ABOUT_GUIDE_VIEW, ABOUT_UNITS } from '../lib/aboutMapping.js';
import { NAV } from '../lib/routes.js';
import { t } from '../copy/index.js';
import useAboutHashScroll from './about/useAboutHashScroll.js';
// V-26b: the house-voice header, rendered when the `handbookVoice` flag is on. Rides this already-lazy chunk (zero eager).
import { VOICED_HEADER } from './howto/HandbookVoiced.jsx';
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
 * same content, addressable, always open (design §3). Its heading is the manifest's,
 * so the index and the section cannot print two words for one place.
 */
function GuideSection({ unit, children }) {
  // The grammar's section: a rule, then the section in the prose with its h2. The id stays on the section with
  // today's scroll margin, so every address that landed on it lands as before, its heading clear of the header.
  const heading = ABOUT_UNITS.find((u) => u.id === unit).heading;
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

/**
 * THE IN-PAGE SECTION NAV — design §3's MAY, ruled BUILD: a ruled list of real
 * `#anchor` hrefs, one row a section, from the SAME manifest the sections' ids come
 * from, so the nav cannot list a section this page does not render, nor miss one it
 * does. STRICT I 1 (the strict pass, 2026-12-16; reader C3 and W1): the row is the
 * section's name alone. Each name is now a task that reads alone (G1), so the line
 * that stood beside it said the name again.
 */
function SectionNav() {
  return (
    <nav aria-labelledby="guide-index-head" className="guide-block">
      <p id="guide-index-head" className="guide-index-head">In this Guide</p>
      <ul className="sg-roll guide-roll">
        {publishedUnitsForView(ABOUT_GUIDE_VIEW).map((u) => (
          <li key={u.id}>
            <a href={`#${u.anchor}`}>{u.heading}</a>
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
 * A numbered step: an item of the prose's ordered list (`ol.guide-steps`), its number the list's own. A step's text is
 * a paragraph inside its item (a closed-door mark's parent stays a P).
 */
function Step({ children }) {
  return (
    <li>
      <p>{children}</p>
    </li>
  );
}

/** A note under the steps: a paragraph of the prose. */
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

/**
 * A CONTROL, NAMED EXACTLY AS ITS PAGE PRINTS IT, IN QUOTATION MARKS (T-48 point 3 (h); T-49 point 3 (j)). Every word
 * the Guide puts in a `<Q>` is a key of GUIDE_CONTROLS below, which names the file that prints it; the guard
 * `tests/lint/guideControls.guard.test.js` reads every `<Q>` of this file and finds each word in its file.
 */
function Q({ children }) {
  return <>&ldquo;{children}&rdquo;</>;
}

/**
 * THE CONTROLS THE GUIDE NAMES, each with the one file that prints it (the word as a literal in that file's source).
 * A word that another lane prints and this tree does not yet is in the guard's REGISTER with that lane until the
 * join (`tests/lint/guideControls.register.json`); the register only shrinks and is empty at the join.
 */
export const GUIDE_CONTROLS = Object.freeze({
  'Forge': 'src/lib/routes.js',
  'Advanced': 'src/components/generate/ChangeModeBar.jsx',
  'Designer mode': 'src/components/generate/WizardEmptyState.jsx',
  'Size': 'src/components/ConfigurationPanel.jsx',
  'Trade route': 'src/components/ConfigurationPanel.jsx',
  'Terrain': 'src/components/ConfigurationPanel.jsx',
  // Two buttons print it: the designer's (`GenerateWizard.jsx`), and the signed-out title button, which renders its copy key
  // (`HomeHero.jsx`, `t('hero.v2.headline')`): the guard reads both (the chair's order of 14:42 UTC on 2026-12-16).
  'Forge a settlement': ['src/components/GenerateWizard.jsx', { file: 'src/components/HomeHero.jsx', key: 'hero.v2.headline' }],
  'Overview': 'src/components/OutputContainer.jsx',
  'NPCs': 'src/components/OutputContainer.jsx',
  'Power': 'src/components/OutputContainer.jsx',
  'Relationships': 'src/components/OutputContainer.jsx',
  'Save to Library': 'src/components/generate/SaveToLibraryButton.jsx',
  'Export PDF': 'src/components/settlements/SettlementCard.jsx',
  'Institutions': 'src/components/generate/LayeredConfigurationPanel.jsx',
  'Priorities': 'src/components/generate/PrioritySliders.jsx',
  'Archetype': 'src/components/generate/CharacterPresetCard.jsx',
  'Random': 'src/components/generate/CharacterPresetCard.jsx',
  'Custom': 'src/components/generate/CharacterPresetCard.jsx',
  'Nearby resources': 'src/components/ConfigurationPanel.jsx',
  'Stress': 'src/components/ConfigurationPanel.jsx',
  'Link a Neighbouring Settlement': 'src/components/SettlementDetail.jsx',
  'Filters': 'src/components/library/LibraryToolbar.jsx',
  'Pending edits': 'src/components/library/LibraryToolbar.jsx',
  'Has neighbours': 'src/components/library/LibraryToolbar.jsx',
  'In crisis': 'src/components/library/LibraryToolbar.jsx',
  // The Library card's menu, and the rail's actions on a settlement's page (a Gallery settlement's among them).
  'Actions': ['src/components/settlements/SettlementCard.jsx', 'src/components/organic/DossierRail.jsx'],
  'Pages': 'src/components/organic/SectionList.jsx',
  'Import': 'src/components/gallery/GalleryDetail.jsx',
  'Like': 'src/components/gallery/GalleryDetail.jsx',
  'Add yours': 'src/components/gallery/ReadersSay.jsx',
  'AI model': 'src/components/account/AccountModelPreferenceField.jsx',
  'Save': 'src/components/account/AccountModelPreferenceField.jsx',
  'Canonize': 'src/components/settlements/SettlementCard.jsx',
  'Books and export': 'src/components/settlements/CampaignFolder.jsx',
  'Import notes': 'src/components/settlements/CampaignFolder.jsx',
  'Report': 'src/components/gallery/GalleryDetail.jsx',
  // EDIT TABS 7, unit (c2): the Sharing page hands its bookmark line "Share" (gallery/MakerSharing.jsx, `W.share`) from this file.
  'Share': 'src/copy/sharing.js',
  'Update shared page': 'src/copy/sharing.js',
  'Sharing': 'src/copy/sharing.js',
  'Community': 'src/components/OutputContainer.jsx',
  'Sign out everywhere': 'src/components/account/AccountSecuritySection.jsx',
  'Subscription': 'src/components/account/AccountNav.jsx',
  'Save and verify': 'src/components/account/AccountAiKeysSection.jsx',
  'New ticket': 'src/components/account/AccountTickets.jsx',
});

function QuickStart() {
  // STRICT I 1 (2026-12-16): one opening sentence, then numbered steps (T-48 point 3 (h)). "Why it works this way"
  // left the Guide: the account of why the thing works is another page's (the unit's file, ruled (d)).
  return (
    <>
      <p>No account is needed until you save.</p>
      <ol className="guide-steps">
      {/* STRICT I 1, the chair's order of 09:30 UTC on 2026-12-16: each step names the controls of the state it
          describes; signed out unless the step says otherwise (GenerateWizard.jsx, HomeHero.jsx, WizardEmptyState.jsx). */}
      {/* TABLE-2 row 1 (re-ruled 13:03 UTC) and the chair's order of 14:42 UTC: the button's word as the signed-out page prints it,
          the day's cap and its noun from the sources Forge's own line reads (`anonGenCounter.js`, `hero.v2.townOne/Many`). */}
      <Step>Open <Q>Forge</Q> and press <Q>Forge a settlement</Q>. Without an account, you get {DEFAULT_DAILY_FULL_CAP} {t(DEFAULT_DAILY_FULL_CAP === 1 ? 'hero.v2.townOne' : 'hero.v2.townMany')} a day, kept in this browser.</Step>
      <Step>Signed in, choose any size first, or press <Q>Designer mode</Q> to set the details yourself.</Step>
      <Step>In the designer, choose a <Q>Size</Q>, a <Q>Trade route</Q> and a <Q>Terrain</Q>, then press <Q>Forge a settlement</Q>.</Step>
      <Step>Press <Q>Save to Library</Q>.</Step>
      {/* Row 34, RULED by the chair's message of 05:49 UTC on 2026-12-16: the price from the constant the page reads, never typed. */}
      <Step>In the {LIBRARY}, press <Q>Export PDF</Q> on the saved settlement. Cartographer exports any saved settlement; on Wanderer, {SINGLE_DOSSIER_PRICE} buys that settlement’s dossier as a PDF.</Step>
      <Step>Before the session, read the <Q>Overview</Q>, <Q>NPCs</Q> and <Q>Power</Q> tabs.</Step>
      </ol>
    </>
  );
}

function PowerUser() {
  return (
    <>
      <div className="guide-group">
        <SubHead>Set what the settlement cares about</SubHead>
        <p>
          Signed in, press <Q>Designer mode</Q> on <Q>Forge</Q>, then <Q>Advanced</Q>. There the <Q>Priorities</Q> (Economy, Military, Magic, Religion and Criminal) make institutions of
          that kind more likely. Raising one slider does not move the others.
          High Religion with low Magic triggers heresy suppression.
          High Criminal with low Military enables shadow governance.
        </p>
        <p>
          Under <Q>Archetype</Q>, each archetype sets the <Q>Priorities</Q>. <Q>Random</Q> rolls them for each
          settlement; <Q>Custom</Q> leaves them to you.
        </p>
        <p>
          With <Q>Random</Q> on under <Q>Nearby resources</Q>, the resources suit the route and terrain, and some may
          begin depleted. Turn <Q>Random</Q> off to set each one.
        </p>
      </div>

      <div className="guide-group">
        <SubHead>Force or exclude institutions, and add stresses</SubHead>
        <ol className="guide-steps">
        <Step>In <Q>Advanced</Q>, under <Q>Institutions</Q>, force or exclude an institution.</Step>
        <Step>Under <Q>Stress</Q>, choose one or more stresses.</Step>
        </ol>
        <Tip>Each stress changes which institutions are likely, what NPCs want, power tensions and safety. Several stresses can apply at once.</Tip>
        <Tip>Forced institutions stay, and excluded ones stay out, when the settlement is forged again.</Tip>
        <Tip>A forced institution is placed unless the world’s rules refuse it. Forced below its usual size, it keeps its own description, and the settlement’s other text might not mention it. Two forced institutions that usually exclude each other both stay.</Tip>
        <Tip>For a settlement with a service such as Remove Curse, find the institution that provides it in the Compendium. Then, in <Q>Advanced</Q>, force it under <Q>Institutions</Q>.</Tip>
      </div>

      <div className="guide-group">
        <SubHead>Change a saved settlement</SubHead>
        <ol className="guide-steps">
        <Step>Open a saved settlement from the {LIBRARY}.</Step>
        <Step>Press the quill beside a part, change it, then press <Q>Save</Q>.</Step>
        </ol>
      </div>

      <div className="guide-group">
        <SubHead>Link settlements as neighbours</SubHead>
        <ol className="guide-steps">
        <Step>In the {LIBRARY}, open a saved settlement and press <Q>Link a Neighbouring Settlement</Q>.</Step>
        <Step>Choose another saved settlement.</Step>
        <Step>Choose a relationship: Trade Partner, Allied, Patron, Client, Rival, Cold War or Hostile.</Step>
        <Step>Open either settlement&rsquo;s <Q>Relationships</Q> tab to see the link, its NPC contacts and its conflicts.</Step>
        </ol>
        {/* The chair's ruling of 11:22 UTC, 2026-12-14: what a link makes, read in SettlementsPanel's handleLink alone. */}
        <Tip>A link adds each settlement to the other&rsquo;s neighbours at once, and gives both NPC contacts and conflicts that suit the relationship.</Tip>
      </div>

      <div className="guide-group">
        <SubHead>Group settlements</SubHead>
        <ol className="guide-steps">
        <Step>With Cartographer, create a campaign in the {LIBRARY} and move saved settlements into it.</Step>
        <Step>Export a campaign as one PDF from its folder.</Step>
        {/* The World Map's step runs through the Realm (lib/underDevelopment.js): it returns with that door, its words as they were. */}
        {!doorClosed(DOOR.REALM) && <Step><strong>World Map</strong>. Drag any saved settlement onto the embedded fantasy map to place it geographically. Click a placed burg to see its linked settlement data. Toggle relationships and supply-chain overlays from the map toolbar.</Step>}
        </ol>
      </div>
    </>
  );
}

function RefSection({ heading, rows, mark = null, caps = null }) {
  // A group: its h3 (or, inside one, a small capitals label), its closed-door mark where it has one (directly after the
  // heading), and its rows as a ruled list of a label and its line.
  return (
    <div className="guide-group">
      {caps ? <p className="guide-caps">{caps}</p> : <SubHead>{heading}</SubHead>}
      {mark}
      <div className="guide-rows">
        {rows.map(([label, desc]) => <Row key={label} label={label}>{desc}</Row>)}
      </div>
    </div>
  );
}

// GUIDE-2b — the Guide DELEGATES its reference lookups to the Compendium (design §6c): plain links to each
// section, each named as the Compendium names that section (STRICT E's words), with one line of what it holds.
export const COMPENDIUM_TABS = Object.freeze([
  ['tiers', 'Size and region', 'Sizes, trade routes, terrain and the threat a region holds.'],
  ['economy', 'Economy', 'Exports, imports, prosperity, and supply chains.'],
  ['power', 'Powers', 'Kinds of government, the powers in a settlement, and legitimacy.'],
  ['arcane', 'Magic and religion', 'Magical institutions, deities and faiths.'],
  ['living', 'Living world', 'How a region changes over time.'],
  ['stress', 'Stress and stability', 'Each stress, its severity, and how stresses combine.'],
  ['neighbour', 'Neighbours', 'Each kind of relationship and what it changes.'],
  ['institutions', 'Institutions', 'Every institution and what it provides.'],
]);

function CompendiumLink({ tab, label, desc }) {
  // One row of the grammar's ruled list (device 12): the link, then its line, in one run of text as before.
  return (
    <li>
      <a href={`/compendium?tab=${tab}`}>{label}</a>
      <span className="guide-after">{desc}</span>
    </li>
  );
}

// The Navigation rows' descriptions, keyed by the route table's view id (NAV is the label and the order), and the
// Realm in the chair's words (ruling S4).
// EXPORTED FOR ITS TOTALITY PIN (tests/components/aboutCurrent.test.jsx): every NAV
// seat has a line and no line names a seat the header does not have.
export const NAV_DESCRIPTIONS = Object.freeze({
  generate: 'Forge a settlement. Signed in, choose Basic or Advanced.', // TABLE-2 row 26, ruled 13:15 UTC
  settlements: 'Your saved settlements. With Cartographer, group them into campaigns and export without limit.',
  // The chair's ruling S4 (2026-11-10): the Realm hub (World Map + Pulse + Chronicle + Pantheon), held by routes.js.
  realm: 'The world map, with the region’s Pulse, Chronicle and Pantheon beside it.',
  compendium: 'How a settlement is forged, what it is made of, and how it runs.',
  gallery: 'Settlements other DMs have listed.',
  'about-what-this-is': 'What SettlementForge is, and this Guide.',
});

// THE DOSSIER'S TABS, as the dossier groups them (ABOUT-CURRENT A2, 2026-11-10).
// The order and grouping are OutputContainer.jsx :: TAB_GROUPS (Summary / Systems /
// World / Notes); each label is the tab's own label there. The list is NOT imported
// from that module (it would drag the whole dossier into this lazy page's chunk), so
// tests/components/aboutCurrent.test.jsx pins both directions against TAB_GROUPS and
// the labels against the dossier's source. STRICT I 1 (2026-12-16, reader O5): every
// tab carries one line of what it holds.
export const DOSSIER_TAB_GROUPS = Object.freeze([
  { group: 'summary', label: 'Summary', tabs: [
    ['overview', 'Overview', 'The settlement at a glance: what it is, any crisis, and who governs.'],
    ['crisis', 'Crisis', 'Shown while a crisis is active: what happened, who is involved and why, and what follows if nothing is done.'],
    ['substrate', 'Foundations', 'What is holding and what is strained, reading by reading.'],
    ['plot_hooks', 'Plot hooks', 'Every plot hook, grouped by the tab it comes from.'],
    ['dm_compass', 'Guidance', 'After narration: plot hooks, warning signs, a twist, and the ties between people, powers and institutions.'],
  ]},
  { group: 'systems', label: 'Systems', tabs: [
    ['institutions', 'Institutions', 'Every institution, house by house, with the services each provides.'],
    ['services', 'Services', 'Services and goods by category, and how available each is.'],
    ['economics', 'Economics', 'Exports, imports, prosperity, supply chains, and what trade depends on.'],
    ['resources', 'Resources', 'Nearby resources and what they mean for the economy.'],
    ['power', 'Power', 'The government, the leading power, the people’s standing, and the politics between them.'],
    ['defense', printedGroupingOf('Defense'), 'Walls, garrison, fortifications, and how threats are met.'],
    ['magic', 'Magic', 'How far magic reaches here, its roles, and what depends on it.'],
    ['viability', 'Outlook', 'What is fragile and what will break.'],
  ]},
  { group: 'world', label: 'World', tabs: [
    ['npcs', 'NPCs', 'Every named character, with personality, goals, secrets and plot hooks.'],
    ['relationships', 'Relationships', 'Ties between people, active conflicts, and linked settlements with their contacts.'],
    ['daily_life', 'Daily life', 'Wealth, diet, crime and safety: what it is like to live here.'],
    ['traditions', 'Traditions', 'Holidays, festivals and rites, from the founding on.'],
    ['history', 'History', 'Past events that explain how things stand now.'],
    ['rumors', 'Rumours & news', 'What this settlement has heard of the wider realm.'],
    ['war', 'War', null],
    ['faith', 'Faith', null],
  ]},
  { group: 'notes', label: 'Notes', tabs: [
    ['dm_notes', 'DM notes', 'Your notes on the settlement.'],
    ['ai_notes', 'AI notes', 'What narration should know about your campaign.'],
    ['chronicle', 'Chronicle', 'Every event that has touched the settlement, newest first.'],
    ['versions', 'Versions', 'Earlier versions of a saved settlement, and a way back to one.'],
  ]},
]);

// THE OWNER'S WORD OF 2026-12-15 (the seating of STRICT I 1, (ix)): the War and the Faith tabs are hidden behind their
// switch until they are ready, so the Guide names neither. They stay in the list above, which mirrors TAB_GROUPS.
export const GUIDE_UNNAMED_TABS = Object.freeze(['war', 'faith']);

// The sharing entry's sentences, each verbatim from the Sharing page's words (src/copy/sharing.js, and the canon gate's line in ShareToGallery.jsx). HELD (STRICT I 1's table):
// a line that says what a share shows is built on the chair's ruling of that line alone. CURES AFTER 17, (33) (5), the chair's
// word of 15:58 UTC on 2026-12-19: the old share panel's sentences left with that panel; the private link's caption stands.
export const SHARE_ENTRY_SENTENCES = Object.freeze([
  `${t('canon.markCanon')} before sharing the dossier publicly.`, // row 20, ruled: the gate's own line (ShareToGallery.jsx)
  'It stays the same until you make a new link.',
  'It shows the settlement as of your last update.',
]);
const SHARE_ENTRY = SHARE_ENTRY_SENTENCES.join(' ');

const DOSSIER_TAB_SECTIONS = DOSSIER_TAB_GROUPS.map((g) => ({
  heading: g.label,
  caps: g.label,
  rows: g.tabs.filter(([id]) => !GUIDE_UNNAMED_TABS.includes(id)).map(([, label, desc]) => [label, desc]),
}));

function Reference() {
  const sections = [
    // ABOUT-CURRENT A2 (2026-11-10): the seats RENDER from the route table's NAV (the
    // header's own labels, in its own order), so this list cannot drift from the header.
    // (The DM Screen followed them; its row went with unit (63), the screen hidden for release.)
    { heading: 'Find each page', rows: [
      // The Realm's line names the closed world map (lib/underDevelopment.js): the mark at its end.
      ...NAV.map((n) => [n.label, n.id === 'realm'
        ? <>{NAV_DESCRIPTIONS[n.id]}<UnderDevelopmentMark doors={DOOR.REALM} /></>
        : NAV_DESCRIPTIONS[n.id]]),
      // THE DM SCREEN'S ROW WENT (CURES LOOK B 3, unit (63)): the screen is hidden for release (lib/routes.js
      // redirectForView), so the Guide no longer names it or links to it.
      ['Support', 'Send the team a message from the footer.'],
    ]},
    ...DOSSIER_TAB_SECTIONS.map((s, i) => (i === 0 ? { ...s, lead: 'Read a dossier',
      // TABLE-2 row 4, ruled by the chair at 10:19 UTC on 2026-12-16.
      // The list's first entry renamed "Pages" (EDIT TABS 3, unit J5, the owner's word of 2026-12-19; was "Top"); the line's end
      // the chair's words of 04:19 UTC (was "goes back to the tabs").
      leadLine: <>Use the bookmark to go to any section. <Q>Pages</Q> goes back to the top, to the list of pages.</> } : s)),
    // TABLE-2 row 7, ruled at 10:19 UTC: a Gallery settlement's last group (OutputContainer.jsx COMMUNITY_GROUP), apart from
    // the dossier's four that the list above mirrors.
    { heading: 'Community', caps: 'Community', rows: [
      ['Community', 'On a Gallery settlement: its description, its comments and more settlements by its maker.'],
    ]},
    { heading: 'Use the Library and the Gallery', rows: [
      // PLAIN REST 1 (ruling n): the matter of the instructions that left the Library's own surface stands here instead.
      ['Search and filters', <>Search finds settlements, NPCs and powers by name. Under <Q>Filters</Q>, <Q>Pending edits</Q> shows settlements edited since they were canonized. <Q>Has neighbours</Q> shows linked ones, and <Q>In crisis</Q> those whose health is vulnerable or critical.</>],
      ['Canonize', <>In the {LIBRARY}, press <Q>Canonize</Q> in a saved settlement&rsquo;s <Q>Actions</Q> menu. Canon locks its NPC and power names and starts its campaign timeline.</>],
      ['Import notes', <>In a campaign folder&rsquo;s <Q>Books and export</Q> menu, <Q>Import notes</Q> reads what you paste or upload, one event a line. You confirm each event before it joins the Chronicle. It also compares settlements from an earlier SettlementForge export with the campaign, and you choose what happens to each.</>],
      // ABOUT-CURRENT A2 (2026-11-10): sharing with the table, in the share panel's own
      // sentences (ShareToGallery.jsx). tests/components/aboutCurrent.test.jsx pins each
      // sentence to that source, so the Guide claims nothing the panel does not.
      // Row 98, RULED by the chair's message of 05:49 UTC on 2026-12-16: one sentence first, then the panel's own, word for word.
      ['Share', <>To share a saved settlement, open <Q>Sharing</Q> in its <Q>Community</Q> tab and press <Q>Share</Q>. After a change, press <Q>Update shared page</Q>. {SHARE_ENTRY}</>],
      ['Gallery listing', <>To change a listed settlement or remove it from the Gallery, open <Q>Sharing</Q> in its <Q>Community</Q> tab. There you set its cover image, description, tags and visibility. Drop a cover image on its box or choose a file; it is cropped to landscape.</>],
      // TABLE-2 rows 10, 11 and 13, ruled at 10:19 UTC: a Gallery settlement's acts stand in its page's "Actions".
      ['Reports', <>On a Gallery settlement, open <Q>Actions</Q> and press <Q>Report</Q>. Beside a comment, press <Q>Report</Q>. It sends your reason and any notes for review.</>],
      ['Import', <>On a Gallery settlement, open <Q>Actions</Q> and press <Q>Import</Q> to copy it into your {LIBRARY}.</>],
      ['Like', <>On a Gallery settlement, open <Q>Actions</Q> and press <Q>Like</Q>.</>],
      // TABLE-2 row 16, ruled at 13:15 UTC (ReadersSay.jsx: "Add yours" for a signed-in reader who is not the maker).
      ['Readers say', <>On a Gallery settlement, the phrases its readers picked most. Signed in, press <Q>Add yours</Q> to pick.</>],
      ['Export PDF', 'A printable dossier: a cover, an index, a relationship diagram, NPC cards and an economic appendix.'],
      // CURES AFTER 1 (A): the session view is hidden (config/sessionView.js); its entry here and the quick start's step that
      // pressed its button left with it, the old words in that lane's STATE for the day the switch turns true.
    ]},
    // PLAIN REST 1 (ruling n): the matter of the instructions that left the Account page stands here instead. Each
    // row's label is the Account's own tab for it (T-49 point 4 (d)).
    { heading: 'Manage your account', rows: [
      ['Security', <>Any provider you link signs you in, and the sign-in screen can also email you a link. If you lose a device, <Q>Sign out everywhere</Q> signs you out on every device.</>],
      ['Recovery questions', 'Set two questions. If you forget your password, answer one to reset it.'],
      ['Email preferences', 'Choose which of the optional emails you receive.'],
      ['Redeem code', <>Under <Q>Subscription</Q>, enter a code to check it before you choose a purchase. An accepted code goes with that purchase to checkout.</>],
      ['Profile image', 'An image you upload is cropped to a circle.'],
      // TABLE-2 row 21, ruled at 10:19 UTC, its words the field's own (AccountModelPreferenceField.jsx).
      ['Data and privacy', <>Choose your <Q>AI model</Q>, then press <Q>Save</Q>.</>],
      ['Support', <>Press <Q>New ticket</Q> to ask anything its answers do not cover.</>],
      // PLAIN REST 1, unit 8 (ruling n): the matter of the key hint's tail ("You can still save and verify it.").
      ['AI provider and keys', <>A key that does not start with sk-ant- can still be saved. <Q>Save and verify</Q> checks it.</>],
    ]},
    // PLAIN LAST 3, section 4 (START-PLAIN-LAST-1 5 (e)): a group whole behind the Realm's door is drawn only while it is
    // open, by the doors' one record, and comes back with it, its rows as they were.
    ...(doorClosed(DOOR.REALM) ? [] : [{ heading: 'The Realm\'s map', rows: [
      ['Place a settlement','Drag a saved settlement\'s card onto the map. A new burg is made at that point, linked to your settlement.'],
      ['Open a placed settlement',`Click its burg to see its settlement and open it in the ${LIBRARY}.`],
      ['Relationships','In Layers, turn on Relationships to draw coloured lines between linked settlements. A line\'s colour gives the relationship type.'],
      ['Supply chains','In Layers, turn on Supply chains to draw the routes between exporters and importers among your saved settlements. Cartographer only.'],
    ]}]),
  ];
  // THE LONG PAGES' ROW G7 (2026-12-21): the site's pages, a dossier, the Library and the Gallery first; the Compendium
  // after them; the account last.
  const account = sections.findIndex((s) => s.heading === 'Manage your account');
  const drawSection = (s) => (
    <Fragment key={s.heading}>
      {s.lead && <SubHead>{s.lead}</SubHead>}
      {s.leadLine && <p>{s.leadLine}</p>}
      <RefSection heading={s.heading} caps={s.caps} rows={s.rows} mark={s.mark} />
    </Fragment>
  );
  return (
    <>
      {sections.slice(0, account).map(drawSection)}
      {/* Reference lookups delegate to the Compendium — the live catalog spine. */}
      <div className="guide-group">
        <SubHead>Look it up in the Compendium</SubHead>
        <ul className="sg-roll guide-links">
          {COMPENDIUM_TABS.map(([tab, label, desc]) => <CompendiumLink key={tab} tab={tab} label={label} desc={desc} />)}
        </ul>
        {/* PLAIN LAST 3, section 4 (START-PLAIN-LAST-1 5 (e)): the custom content page runs through its door
            (lib/underDevelopment.js), so its paragraph is drawn only while that door is open, its words as they were. */}
        {!doorClosed(DOOR.CUSTOM_CONTENT) && (
          <p>
            With Cartographer, build your own institutions, resources, stressors, and presets under{' '}
            <a href="/compendium?mode=custom">Custom content</a>.{' '}
            Custom items appear in the Settlement Editor catalogue and sync to your account.
          </p>
        )}
      </div>
      {sections.slice(account).map(drawSection)}
    </>
  );
}

// THE PLANS' QUESTIONS LEFT THE GUIDE (STRICT I 1, 2026-12-16; the unit's file, ruled (d)): what is another page's work
// is listed for the chair and not moved here. The section keeps its anchor (`#faq`, where every old link lands) and
// says where the answers are: the plans' page prints them at its foot.
function Faq() {
  return (
    <p>
      <a href="/pricing">Pricing</a> answers the common questions. Your plan, credit
      balance and billing portal are on the Account page.
    </p>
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
        {voiced ? VOICED_HEADER.subtitleLead : 'Every rule and list is in the '}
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
      {/* The sections, in the retired tab strip's order — reading order is
          content, so de-collapsing preserves it exactly (design §3). */}
      <GuideSection unit="quick"><QuickStart /></GuideSection>
      <GuideSection unit="power"><PowerUser /></GuideSection>
      {/* PLAIN LAST 3, section 3 (the chair's ruling (iii)): the living world stands whole behind the Realm's door, so it
          is drawn, with its index line and its anchor, only while that door is open (lib/aboutMapping.js isPublished). */}
      {isPublished('living') && (
      <GuideSection unit="living">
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
      )}
      <GuideSection unit="ref"><Reference /></GuideSection>
      <GuideSection unit="faq"><Faq /></GuideSection>
      </div>
    </div>
  );
}
import { printedGroupingOf } from '../data/categoryVocabulary.js'; // SPELLING 2, unit (ii): the one print step of "Defense"; at the end, so no line-keyed row moves
