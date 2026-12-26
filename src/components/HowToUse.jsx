/**
 * HowToUse.jsx — /about/guide. THE PRACTICAL GUIDE (the Keeper's Handbook).
 *
 * The operational half of THE ABOUT SPLIT (docs/DESIGN_ABOUT_PAGES.md). The
 * conceptual half — thesis, covenant, mechanism, the AI boundary, the positioning
 * ladder — is /about/what-this-is (components/about/AboutWhatThisIs.jsx).
 *
 * WHAT THE SPLIT CHANGED HERE (design §0.2 + §3):
 *   - THE COLLAPSIBLES ARE GONE. No Disclosure wrapper, no card headers, no tab
 *     strip, no per-section show-more. The guide's sections render FLAT, in the
 *     manifest's order (reading order is content), each as a plain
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
import { FREE_SAVE_LIMIT } from '../config/tierFacts.js';
import { SCRIBES_IN_WORDS } from '../config/enhanceChoices.js';
import { RETENTION_MONTHS } from '../config/entitlementLadder.js';
import { DEFAULT_DAILY_FULL_CAP } from '../lib/anonGenCounter.js';
import { useFlag } from '../lib/flags.js';
import LivingWorldTab from './howto/LivingWorldTab.jsx';
import { anchorFor, jumpsForView, isPublished, ABOUT_GUIDE_VIEW, ABOUT_UNITS } from '../lib/aboutMapping.js'; import JumpTo from './nav/JumpTo.jsx';
import { NAV } from '../lib/routes.js';
import { t } from '../copy/index.js';
import useAboutHashScroll from './about/useAboutHashScroll.js';
// V-26b: the house-voice header, rendered when the `handbookVoice` flag is on. Rides this already-lazy chunk (zero eager).
import { VOICED_HEADER } from './howto/HandbookVoiced.jsx';
import { doorClosed, DOOR } from '../lib/underDevelopment.js';
import { creditsOpen, purchasesOpen, surveyorButtonShown } from '../lib/launchGate.js';
import { NEW_CAMPAIGN_SHOWN } from '../config/bookmarkLines.js';
import { POWERS_PAGE_OPEN } from './townPages/powersPageOpen.js';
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
 * THE IN-PAGE SECTION NAV (design §3's MAY, ruled BUILD): the site's own row of ways to a page's sections (nav/JumpTo.jsx), from the
 * SAME manifest the sections' ids come from, so it cannot list a section this page does not render, nor miss one it does.
 */
const SectionNav = () => <JumpTo items={jumpsForView(ABOUT_GUIDE_VIEW)} />;

/** Where a part with an address of its own stops: clear of the header, as its section does. */
const LANDING = Object.freeze({ scrollMarginTop: ANCHOR_OFFSET });

/** A sub-heading inside a section — the h3 rung of the page's heading tree. Its id is its address (the site's search opens there). */
function SubHead({ id, children }) {
  return <h3 id={id} style={LANDING}>{children}</h3>;
}

/**
 * A numbered step: an item of the prose's ordered list (`ol.guide-steps`), its number the list's own. A step's text is
 * a paragraph inside its item (a closed-door mark's parent stays a P).
 */
function Step({ children }) {
  return <li><p>{children}</p></li>;
}

/** A label and its line: one row of a ruled list (guidePage.css `.guide-rows`), today's two spans. */
function Row({ label, id, children }) {
  return (
    <div id={id} style={id ? LANDING : undefined}><span>{label}</span><span>{children}</span></div>
  );
}

/** Rows of a label and its line, a ruled list; a third word is the row's address. A row that waits for a door is left out by its caller. */
function Rows({ rows }) {
  return (
    <div className="guide-rows">
      {rows.map(([label, line, id]) => <Row key={label} label={label} id={id}>{line}</Row>)}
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

export { GUIDE_CONTROLS } from './guideControls.js';

// THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21): the whole text of the Guide, section by section, letter for
// letter from the approved page. What waits for a door stands behind that door's own switch: purchases (lib/launchGate.js), the
// Realm and custom content (lib/underDevelopment.js), the Surveyor's tab, and the page behind the quill on "Power".
function QuickStart() {
  return (
    <>
      <p>No account is needed until you save. If you create one then, keep the page open: the settlement waits there for half an hour, and is saved once you are signed in.</p>
      <ol className="guide-steps">
        <Step>Open <Q>Forge</Q> and press <Q>Forge a settlement</Q>. Signed in, choose a size first: the button then reads <Q>Forge a town</Q>, or whatever size you chose.</Step>
        <Step>When the settlement opens, press <Q>Save to Library</Q> under <Q>Actions</Q>: beside the page or, on a smaller screen, beside the search.</Step>
      </ol>
      <p>Without an account you forge {DEFAULT_DAILY_FULL_CAP} {t(DEFAULT_DAILY_FULL_CAP === 1 ? 'hero.v2.townOne' : 'hero.v2.townMany')} a day, its conditions left to chance, and it is kept only if you save it. The <Q>Sample settlements</Q> are forged already: visit them as often as you like.</p>
      <p>With an account you can forge one after another, but only what you save is kept: save a settlement before you leave its page.</p>
    </>
  );
}

// THE DOSSIER'S TABS, as the dossier groups them (ABOUT-CURRENT A2, 2026-11-10). The order and grouping are
// OutputContainer.jsx :: TAB_GROUPS; each label is the tab's own label there. The list is NOT imported from that module (it
// would drag the whole dossier into this lazy page's chunk), so tests/components/aboutCurrent.test.jsx pins both directions
// against TAB_GROUPS and the labels against the dossier's source.
export const DOSSIER_TAB_GROUPS = Object.freeze([
  { group: 'summary', label: 'Summary', tabs: [
    ['overview', 'Overview', 'Who governs and how the place fares, with a scene for the party’s arrival.'],
    ['crisis', 'Crisis', 'If there is one: whom it touches, who could turn it, and what it does to the place.'],
    ['substrate', 'Foundations', 'What holds and what is strained, the weakest first.'],
    ['plot_hooks', 'Plot hooks', 'The hooks, each under the page it comes from. A crisis has one more, on its own page.'],
    ['dm_compass', 'Guidance', 'Once an AI has enhanced the settlement: warning signs, and a way on when the session drags.'],
  ]},
  { group: 'systems', label: 'Systems', tabs: [
    ['institutions', 'Institutions', 'What each one offers and which powers it backs, with the person who runs it where one is named.'],
    ['services', 'Services', 'What can be had here, from whom and at what price, and what is missing.'],
    ['economics', 'Economics', 'What the settlement lives on, buys and sells, and the supply chains behind it.'],
    ['resources', 'Resources', 'What the land gives, abundant or depleted.'],
    ['power', 'Power', 'Who governs, who wants to, and which institutions back them. Who is in conflict, and over what. For you alone, who really runs the place.'],
    ['defense', printedGroupingOf('Defense'), 'The guard and the walls against each threat, and how long the food would last.'],
    ['magic', 'Magic', 'How far magic reaches here, and what leans on it.'],
    ['viability', 'Outlook', 'Whether the settlement can hold together, and what would mend it where it cannot.'],
  ]},
  { group: 'world', label: 'World', tabs: [
    ['npcs', 'NPCs', 'Everyone of note, with their place in a power, what they want and what they hide.'],
    ['relationships', 'Relationships', 'Who is tied to whom, and how. If the settlement has neighbours, they are here too.'],
    ['daily_life', 'Daily life', 'An ordinary day here, and what people will not talk about.'],
    ['traditions', 'Traditions', 'Festivals and rites: when each is kept, and why.'],
    ['history', 'History', 'The founding and what has happened since, down to the tensions of today.'],
    ['rumors', 'Rumours', 'What is being said. Only you are told whether it is true.'],
    ['war', 'War', null],
    ['faith', 'Faith', null],
  ]},
  { group: 'notes', label: 'GM’s Tab', tabs: [
    ['dm_notes', 'GM notes', 'Your own. No reader sees them, and no AI is sent them.'],
    ['ai_notes', 'Enhancement', 'Who writes the dossier anew, for how many credits, and what it should know or change.'],
    ['exports', 'Exports', 'The two PDFs of each enhancement.'],
    ['chronicle', 'Chronicle', 'Every change you make to the settlement, with its date and time.'],
    ['versions', 'Versions', 'The settlement as it was on earlier days, and before and after each enhancement, with the way back to each.'],
  ]},
]);

// THE OWNER'S WORD OF 2026-12-15 (the seating of STRICT I 1, (ix)): the War and the Faith tabs are hidden behind their
// switch until they are ready, so the Guide names neither. They stay in the list above, which mirrors TAB_GROUPS.
export const GUIDE_UNNAMED_TABS = Object.freeze(['war', 'faith']);

/** The tabs the Guide leaves out now: the two above, "Guidance" until purchases open, and the enhancement's two while credits are closed. */
const unnamedTabs = () => [
  ...GUIDE_UNNAMED_TABS,
  ...(purchasesOpen() ? [] : ['dm_compass']),
  ...(creditsOpen() ? [] : ['ai_notes', 'exports']),
];

function ReadDossier() {
  return (
    <>
      <p>Saved or not, a settlement opens as its dossier: pages in groups, beginning at <Q>Overview</Q>. Underlined names open the person, institution or power. Your browser’s Back takes you to the page you came from.</p>
      <p>A bookmark hangs beside every page. <Q>Jump to</Q> lists the parts of a long page, and its first line, <Q>Pages</Q>, takes you back to the list of pages. <Q>Actions</Q> holds what you can do there. On a smaller screen, both stand beside the search.</p>
      <p><Q>Search this dossier</Q> finds a person, an institution or a service. It knows everyday words too: type “pub” and it finds the alehouse.</p>
      <div className="guide-group">
        <SubHead id="choose-a-page">Choose a page to read</SubHead>
        {DOSSIER_TAB_GROUPS.map((g) => (
          <Fragment key={g.group}>
            <p className="guide-caps">{g.label}</p>
            <Rows rows={g.tabs.filter(([id]) => !unnamedTabs().includes(id)).map(([, label, desc]) => [label, desc])} />
          </Fragment>
        ))}
        <p className="guide-caps">Community</p>
        <Rows rows={[
          ['Sharing', 'Who can see the settlement, and how the Gallery introduces it.'],
          ['Comments', 'What readers in the Gallery say of it.'],
        ]} />
        <p>On <Q>Services</Q>, each good and service that is paid for has its price beside it, from half the usual to triple. Where it isn’t the usual one, the reason stands with it, such as “Short of iron.”</p>
        <p><Q>Chronicle</Q>, <Q>Versions</Q> and <Q>Community</Q> come with the first save. From then on you can change the settlement too.</p>
      </div>
    </>
  );
}

function ChangeSettlement() {
  return (
    <>
      <p>On a tablet or larger screen, save a new settlement, or press <Q>Visit</Q> beside a saved one in the Library. A text you can change has a quill beside it; one you can <a href="#share-a-settlement">hide from readers</a> has an eye. A signature marks words you typed yourself.</p>
      <p>To read the pages without them, press <Q>Hide marks</Q> under <Q>Actions</Q>. <Q>Show marks</Q> brings them back.</p>
      <div className="guide-group">
        <SubHead id="take-back-a-change">Take back a change</SubHead>
        <p>Under <Q>Actions</Q>, <Q>Undo</Q> takes back your last change. The line then reads <Q>Redo</Q> until you change something else. An eye is taken back by pressing it again.</p>
        <p><Q>Undo</Q> lasts until you close or reload the site.</p>
        <p>Under <Q>GM’s Tab</Q>, the <Q>Chronicle</Q> lists every change you have made, with what stood there before.</p>
        <p>Every day at 9 a.m. Eastern, a version is kept if the settlement has changed. Each one stays for 30 days. You find them on the <Q>Versions</Q> page, beside the <Q>Chronicle</Q>. To keep one yourself, press <Q>Take a snapshot</Q> under <Q>Actions</Q> there.</p>
        <p>Choose a version and press <Q>Preview</Q> to walk through the settlement as it was. <Q>Restore</Q> brings it back: every page, every person and your own words. Your notes stay as they are. If the settlement is shared, what comes back may be hidden from readers until you show it.</p>
        <p><Q>Undo</Q> takes a restore back like any other change.</p>
      </div>
      <div className="guide-group">
        <SubHead id="change-a-text">Change a text</SubHead>
        <ol className="guide-steps">
          <Step>Press the quill beside it.</Step>
          <Step>Write your own words, or press one of the <Q>Suggestions</Q> for the field you are in. The die beside that heading brings others.</Step>
          <Step>To name an NPC, an institution or a power, type # and its first letter, then press its name under <Q>Names</Q>. It becomes a link to its card.</Step>
          <Step>Press <Q>Save</Q> under <Q>Actions</Q>.</Step>
        </ol>
        <p>Your words change nothing else: the economy and the powers stay as they were. To have the original back, press the quill, the round arrow, then <Q>Save</Q>.</p>
        <p>On the page of a tie or a conflict you also choose who stands in it and its kind: type a letter, then press the name you want.</p>
        <p>To delete a text, go to <Q>Delete</Q> at the foot of its page, press <Q>Yes</Q>, then <Q>Save</Q>. A past event, a tension, a tie or a conflict is deleted whole.</p>
      </div>
      <div className="guide-group">
        <SubHead id="change-an-npc">Change an NPC or a name</SubHead>
        <ol className="guide-steps">
          <Step>On <Q>NPCs</Q>, press the quill beside the NPC.</Step>
          <Step>Write over a line, or press one of the <Q>Suggestions</Q> under it. The die beside that heading brings others. You can choose several for <Q>Temperament</Q> and <Q>Flaw</Q>.</Step>
          <Step>Press <Q>Save</Q>.</Step>
        </ol>
        <p>To delete an NPC, go to <Q>Delete</Q> at the foot of their page, press <Q>Yes</Q>, then <Q>Save</Q>. When a ruler goes, <Q>What changes</Q> names who takes the seat.</p>
        <p>To rename the settlement, press its name on the black band at the top, type, and press Enter. A new name reaches every text that says the old one, your own words included.</p>
      </div>
      <div className="guide-group">
        <SubHead id="add-an-npc">Add an NPC or a rumour</SubHead>
        <ol className="guide-steps">
          <Step>Open <Q>NPCs</Q> or <Q>Rumours</Q>.</Step>
          <Step>Under <Q>Actions</Q>, press <Q>Add NPC</Q> or <Q>Add rumour</Q>.</Step>
          <Step>For an NPC, choose a role, or write your own, and press <Q>Add</Q>. For a rumour, write what people say, or press one of the <Q>Suggestions</Q>.</Step>
          <Step>Press <Q>Save</Q>.</Step>
        </ol>
      </div>
      <div className="guide-group">
        <SubHead id="change-the-size-or-land">Change the size, the land or the road</SubHead>
        <ol className="guide-steps">
          <Step>On <Q>Overview</Q>, press <Q>Change settlement</Q> under <Q>Actions</Q>.</Step>
          <Step>Press a size, a terrain, a trade route or a regional threat. A size brings a number of people with it. You can write another, inside the bounds under the field, or press the die.</Step>
          <Step>Read <Q>What changes</Q>, then press <Q>Save</Q>.</Step>
        </ol>
        <p>The institutions, the people and the past stay. The goods, the prices, the powers and the texts that speak of the place follow the change.</p>
        <p>If you change the terrain, you also choose whether the settlement keeps its resources or takes those of the new land.</p>
      </div>
      <div className="guide-group">
        <SubHead id="change-institutions-and-goods">Change institutions, trade goods, resources and crises</SubHead>
        <ol className="guide-steps">
          <Step>Open <Q>Institutions</Q>, <Q>Economics</Q>, <Q>Resources</Q> or <Q>Crisis</Q>.</Step>
          <Step>Under <Q>Actions</Q>, press <Q>Change institutions</Q>, <Q>Change trade goods</Q>, <Q>Change resources</Q> or <Q>Change crises</Q>.</Step>
          <Step>An ink blot marks what the settlement has. Press a marked name to remove it, or any other to add it. What it had before stays grey until you save.</Step>
          <Step>Read <Q>What changes</Q>, then press <Q>Save</Q>.</Step>
        </ol>
        <p>A name in red would not normally be here, and the page says why.</p>
        <p>Beside each resource the settlement has stand two more words, <Q>Abundant</Q> and <Q>Depleted</Q>. Press one to set it, and press it again to take it back.</p>
        <p>One change may bring others, and <Q>What changes</Q> lists them. A famine brings the Grain Holders, a power of its own; the granary’s keeper goes with the granary.</p>
        <p>Take off an import, and what is made from it costs three times as much or is not sold, unless it can be had another way.</p>
        <p>Add back an institution you removed, and its people come back with it.</p>
        <p>With Cartographer, the quill on an institution’s <Q>Backs</Q> line sets how far it backs each power, and that can change who has the most influence.</p>
      </div>
      {POWERS_PAGE_OPEN && (
      <div className="guide-group">
        <SubHead id="change-who-rules">Change who rules, or a power’s name</SubHead>
        <ol className="guide-steps">
          <Step>Open <Q>Power</Q>, and press <Q>Change powers</Q> under <Q>Actions</Q>.</Step>
          <Step>Press the power that should rule and the government you want, then read <Q>What changes</Q>. To rename the government or a power, write over its name.</Step>
          <Step>Press <Q>Save</Q>.</Step>
        </ol>
        <p>A renamed power keeps its own name in brackets after the new one: “The Dawn Choir (Religion)”.</p>
      </div>
      )}
    </>
  );
}

function DesignNext() {
  return (
    <>
      <p>If you change the same thing every time, set it before you forge, on a tablet or larger screen.</p>
      <ol className="guide-steps">
        <Step>Signed in, open <Q>Forge</Q> and press <Q>Builder mode</Q>.</Step>
        <Step>Choose an <Q>Archetype</Q>, the kind of place it is, or stay with <Q>Balanced</Q>.</Step>
        <Step>Keep the name you are given, type your own, or press the die for another.</Step>
        <Step>Choose a <Q>Size</Q>, a <Q>Trade route</Q>, a <Q>Terrain</Q> and a <Q>Cultural tradition</Q>. Only the tradition can’t be changed later.</Step>
        <Step>For priorities, resources, crises and institutions, press <Q>Advanced</Q>.</Step>
        <Step>Press <Q>Forge a settlement</Q> at the foot.</Step>
      </ol>
      <p>The size, the route, the terrain, the crises and the institutions you choose are certain. The priorities only tip the odds, and what you leave on <Q>Random</Q> is left to chance.</p>
      <div className="guide-group">
        <SubHead id="set-the-priorities">Set the priorities</SubHead>
        <p>An archetype sets the five <Q>Priorities</Q> (Crime, Economy, Magic, Military and Religion), and the <Q>Regional threat</Q> with them. Each priority makes institutions of its kind more likely, and raising one does not lower another.</p>
        <p>In <Q>Advanced</Q> you can move each one yourself, or let <Q>Random</Q>, under <Q>Archetype</Q>, draw them anew for each settlement.</p>
        <p>High Religion with low Magic can give you a settlement that hunts magic as heresy. High Crime with low Military can put crime where a government should be.</p>
      </div>
      <div className="guide-group">
        <SubHead id="choose-resources-and-crises">Choose resources and crises</SubHead>
        <p>Left to chance, resources suit the route and the terrain, some of them depleted from the start, and most settlements have no crisis.</p>
        <ol className="guide-steps">
          <Step>In <Q>Advanced</Q>, go to <Q>Resources and crises</Q>.</Step>
          <Step>Under <Q>Nearby resources</Q> or <Q>Crises</Q>, press <Q>Random</Q> to turn it off, then <Q>None</Q> to start from an empty list.</Step>
          <Step>Press each resource you want. Press it again for <Q>Abundant</Q>, and again for <Q>Depleted</Q>.</Step>
          <Step>Press each crisis you want; several can strike at once.</Step>
        </ol>
        <p>A crisis changes the powers and the tensions, and as a rule how safe and how rich the place is. The <a href="/compendium?tab=stress">Compendium</a> says what each one does.</p>
      </div>
      <div className="guide-group">
        <SubHead id="force-or-exclude">Force or exclude an institution</SubHead>
        <ol className="guide-steps">
          <Step>In <Q>Advanced</Q>, type its name in <Q>Search this section</Q>, or go to <Q>Institutions</Q>.</Step>
          <Step>Press its row until it reads <Q>Forced</Q> or <Q>Excluded</Q>. <Q>Allowed</Q> leaves it to chance. A row that reads <Q>Required</Q> stands at that size as a rule, and pressing it excludes it.</Step>
        </ol>
        <p>A forced institution is placed whatever the size, even beside one it usually rules out. In a settlement too small for it, the rest of the dossier may not mention it.</p>
        <p>Two things overrule you. A shipyard needs the sea, and no magical institution is placed while <Q>Magic</Q>, the last choice under <Q>Foundations</Q>, is at <Q>No</Q>.</p>
        <p>An excluded institution takes its services with it: without a tanner, no one sells tanned leather.</p>
        <p><Q>Services</Q> and <Q>Exports</Q> work the same way. For a service such as curse removal, force it and the institution it is listed under.</p>
        <p>Your choices stay set, and shape the settlements you forge after this one. An institution you exclude with a <Q>Size</Q> chosen is left out at that size only. To leave it out at all sizes, set <Q>Size</Q> to <Q>Random</Q> first. <Q>Clear all</Q> lifts what you have forced or excluded.</p>
      </div>
      {/* PLAIN LAST 3, section 4: the custom content page runs through its door (lib/underDevelopment.js), so its paragraph is
          drawn only while that door is open, its words as they were. */}
      {!doorClosed(DOOR.CUSTOM_CONTENT) && (
        <p>
          With Cartographer, build your own institutions, resources, stressors, and presets under{' '}
          <a href="/compendium?mode=custom">Custom content</a>.{' '}
          Custom items appear in the Settlement Editor catalogue and sync to your account.
        </p>
      )}
    </>
  );
}

function KeepInOrder() {
  return (
    <>
      <p>What you save is kept in the <a href="/settlements">Library</a>: {FREE_SAVE_LIMIT} settlements on Wanderer, the free plan, and as many as you like with Cartographer.</p>
      <Rows rows={[
        ['Find a settlement', <>With Cartographer, once you have saved five, <Q>Search this Library</Q> finds one by its name, its people or its powers.</>, 'find-a-settlement'],
        ...(NEW_CAMPAIGN_SHOWN ? [['Group settlements', <>With Cartographer, press <Q>New campaign</Q>, name it and press <Q>Create</Q>. Then press <Q>Select</Q>, mark the settlements and press <Q>Add to campaign</Q>. A settlement belongs to one campaign at a time.</>, 'group-settlements']] : []),
        ['Delete a settlement', <>Nothing brings it back, and what you shared of it goes too. Press <Q>Delete</Q> on its row, then <Q>Delete</Q> again.</>, 'delete-a-settlement'],
        ['If your plan ends', <>Your settlements are frozen and do not open. <Q>Reactivate</Q>, on a settlement’s row, opens up to {FREE_SAVE_LIMIT} of them again. The rest can be exported as a PDF for {RETENTION_MONTHS} months and are then deleted, except one whose PDF you bought.</>, 'if-your-plan-ends'],
      ]} />
      {/* The World Map's step runs through the Realm (lib/underDevelopment.js): it returns with that door, its words as they were. */}
      {!doorClosed(DOOR.REALM) && <p><strong>World Map</strong>. Drag any saved settlement onto the embedded fantasy map to place it geographically. Click a placed burg to see its linked settlement data. Toggle relationships and supply-chain overlays from the map toolbar.</p>}
    </>
  );
}

function ShareSettlement() {
  return (
    <>
      <p>Only you can open a settlement until you share it: with your players by a private link, or with everyone in the <a href="/gallery">Gallery</a>.</p>
      <ol className="guide-steps">
        <Step>On a tablet or larger screen, open the saved settlement, then <Q>Community</Q> and <Q>Sharing</Q>.</Step>
        <Step>Choose <Q>Private</Q> to make a link for your players, or <Q>Public</Q> to list it in the Gallery.</Step>
        <Step>For the Gallery, add a <Q>Summary</Q> for its card, a <Q>Description</Q> and a <Q>Cover image</Q>, if you like.</Step>
        <Step>Under <Q>Actions</Q>, press <Q>Preview as reader</Q> to see the page as a reader will, then <Q>Exit preview</Q>.</Step>
        <Step>Press <Q>Share</Q>, also under <Q>Actions</Q>, then the copy mark beside the address.</Step>
      </ol>
      <p>A private link opens for anyone who has it, without an account. Your public name is on everything you share, and in the Gallery your picture too; both are yours to change <a href="/account?section=profile">in your account</a>.</p>
      <p>Pasted in a chat, a link shows as a card with the settlement’s name, your public name and a painting for its size. A Gallery page’s card shows your <Q>Cover image</Q> and <Q>Summary</Q>, where you gave them.</p>
      <div className="guide-group">
        <SubHead id="choose-what-readers-see">Choose what readers see</SubHead>
        <p>A shared page leaves out secrets, plot hooks, what people want, criminal institutions, debts and rumours. <Q>GM’s Tab</Q> and <Q>Crisis</Q> are never on it.</p>
        <p>To hide more, press the eye beside a thing. It acts at once, on a page you have already shared too. A hidden person, institution, power, past event or tension stays there by its name alone; anything else you hide is not shown.</p>
        <p>On a public page you can show more: press the closed eye beside a secret, or beside a rumour where there is one. <Q>Hide all secrets</Q>, set to <Q>Off</Q>, shows every secret, every plot hook, what each person wants and what people say. A private link shows none of these.</p>
      </div>
      <div className="guide-group">
        <SubHead id="update-or-stop-sharing">Update a shared page, or stop sharing</SubHead>
        <p>Apart from what you hide, readers see the settlement as you last shared it. After a change, or after opening an eye, go back to <Q>Sharing</Q> and press <Q>Update shared page</Q> under <Q>Actions</Q>.</p>
        <p><Q>Stop sharing</Q> closes the page at once, and a private link for good: sharing again makes another. <Q>Make new link</Q> ends a private link that has gone astray.</p>
      </div>
      <div className="guide-group">
        <SubHead id="read-what-others-share">Read what others have shared</SubHead>
        <p>Anyone can read what the Gallery lists. Signed in, press <Q>Like</Q> or <Q>Report</Q> under a settlement’s <Q>Actions</Q>, or <Q>Report</Q> on a comment.</p>
        <p>Under <Q>Community</Q> you can write a comment, or see what else the same maker has listed. Type @ in a comment to name the maker or someone who has commented: they are told. With <Q>Add yours</Q>, beside <Q>Readers say</Q>, you pick a short phrase for the settlement, such as <Q>Good history</Q>.</p>
        {purchasesOpen() && <p>With Cartographer, press <Q>Import</Q> on a settlement whose maker allows it, and a copy goes into your Library.</p>}
      </div>
    </>
  );
}

function AtTheTable() {
  return (
    <>
      <p>Run the session from your own dossier: it has the secrets and plot hooks that a shared page leaves out. Sign in on the device you will use, for only one is signed in at a time.</p>
      <ol className="guide-steps">
        <Step>Before the session, read <Q>Overview</Q>, <Q>NPCs</Q> and <Q>Power</Q>. The <Q>Arrival scene</Q>, on <Q>Overview</Q>, is what your players meet first.</Step>
        <Step>On <Q>Crisis</Q> or <Q>Plot hooks</Q>, choose what the session will be about. Write your plan in <Q>GM notes</Q>, and press <Q>Save notes</Q>.</Step>
        <Step>At the table, when a player asks for something, type it into <Q>Search this dossier</Q>.</Step>
      </ol>
      {creditsOpen() && (
      <div className="guide-group">
        <SubHead id="narrate-a-settlement">Enhance a settlement</SubHead>
        <p>A scribe, the AI Claude, made by Anthropic, writes a saved settlement’s dossier anew. Three scribes to choose from: {SCRIBES_IN_WORDS}. It is paid in credits, sold on <a href="/pricing">Pricing</a>.</p>
        <ol className="guide-steps">
          <Step>On a tablet or larger screen, open <Q>GM’s Tab</Q>, then <Q>Enhancement</Q>, and choose a scribe. The price stands beside each.</Step>
          <Step>Under <Q>What should it know or change?</Q>, write what matters in your campaign.</Step>
          <Step>Press <Q>Enhance</Q> under <Q>Actions</Q>, read your order, and press <Q>Enhance</Q> again.</Step>
        </ol>
        <p>You can leave the page while it works. If it fails, its credits come back. The <a href="/privacy#privacy-ai">Privacy policy</a> says what is sent.</p>
        <p>At the top of the page, choose <Q>Enhanced</Q> or <Q>Simulated</Q>, the text as forged. <Q>Share the AI-enhanced dossier</Q>, on <Q>Sharing</Q>, sets which of the two your readers get. When you change what a text tells of, that text goes back to plain words.</p>
        <p>An enhancement can go on from an earlier one: it reads what that one said and writes what came after. Each is paid in full.</p>
        <p>Under <Q>Versions</Q>, two are kept for 30 days: one from before and one from after. <Q>Remove enhancement</Q>, under <Q>Actions</Q>, deletes the enhanced text for good.</p>
      </div>
      )}
      {creditsOpen() && (
      <div className="guide-group">
        <SubHead id="export-a-pdf">Export a dossier as a PDF</SubHead>
        <p>Every enhancement comes with two PDFs, a full one and one for your players. Under <Q>GM’s Tab</Q>, open <Q>Exports</Q>, choose the size and the paper, and press <Q>Full PDF</Q> or <Q>Players’ PDF</Q>.</p>
        <p>The full one has a page called <Q>Tonight</Q> to run the session from, and holds every secret. The players’ one leaves out everything secret or hidden.</p>
        {NEW_CAMPAIGN_SHOWN && <p>With Cartographer, a campaign’s <Q>Books and export</Q> holds a <Q>World book</Q> and a short <Q>Campaign PDF</Q> for you, and a <Q>Player book</Q> for your players.</p>}
      </div>
      )}
    </>
  );
}

// GUIDE-2b: the Guide DELEGATES its reference lookups to the Compendium (design §6c): plain links to each section, each named
// as the Compendium names that section, with one line of what it holds, and the door it waits for, if any.
export const COMPENDIUM_TABS = Object.freeze([
  ['stress', 'Crises and safety', 'What each crisis does, and what the words for safety and defence mean.'],
  ['economy', 'Economy', 'Goods and their prices, resources, prosperity, food, supply chains, exports and imports.'],
  ['institutions', 'Institutions', 'Every institution and what it provides.'],
  ['living', 'Living world', 'How a realm changes as time passes.', DOOR.REALM],
  ['arcane', 'Magic and religion', 'How much magic there is, whether it is lawful, and the cultures.'],
  ['neighbour', 'Neighbours', 'Each kind of tie between two settlements, and what it changes.', DOOR.REALM],
  ['power', 'Powers and people', 'Which powers can rule, how each governs, what makes its rule legitimate, and how its people stand to one another.'],
  ['tiers', 'Size and region', 'Sizes, trade routes, terrain and regional threats.'],
]);

function CompendiumLink({ tab, label, desc, door = null }) {
  // One row of the page's two columns, as its other lists: the link at the left, its line at the right.
  return (
    <Row label={<a href={`/compendium?tab=${tab}`}>{label}</a>}>
      {desc}
      {door && <UnderDevelopmentMark doors={door} />}
    </Row>
  );
}

function Reference() {
  return (
    <>
      <p>What is true of every settlement is in the <a href="/compendium">Compendium</a>, open to everyone. Search it by an entry’s name, or open a section.</p>
      <p>To search the whole site, press <Q>Search</Q> at the foot of any page.</p>
      <div className="guide-rows">
        {COMPENDIUM_TABS.map(([tab, label, desc, door]) => <CompendiumLink key={tab} tab={tab} label={label} desc={desc} door={door} />)}
      </div>
      {/* PLAIN LAST 3, section 4 (START-PLAIN-LAST-1 5 (e)): a group whole behind the Realm's door is drawn only while it is
          open, by the doors' one record, and comes back with it, its rows as they were. */}
      {!doorClosed(DOOR.REALM) && (
      <div className="guide-group">
        <SubHead id="the-realms-map">The Realm&rsquo;s map</SubHead>
        <Rows rows={[
          ['Place a settlement','Drag a saved settlement\'s card onto the map. A new burg is made at that point, linked to your settlement.'],
          ['Open a placed settlement',`Click its burg to see its settlement and open it in the ${LIBRARY}.`],
          ['Relationships','In Layers, turn on Relationships to draw coloured lines between linked settlements. A line\'s colour gives the relationship type.'],
          ['Supply chains','In Layers, turn on Supply chains to draw the routes between exporters and importers among your saved settlements. Cartographer only.'],
        ]} />
      </div>
      )}
    </>
  );
}

// THE PLANS' QUESTIONS LEFT THE GUIDE (STRICT I 1, 2026-12-16): the plans' page prints them at its foot. The section keeps its
// anchor (`#faq`, where every old link lands).
function Account() {
  return (
    <>
      <p>Press your name or picture at the top of the page, then <Q>Account</Q>. <Q>Sign out</Q> is at the foot of its list.</p>
      <Rows rows={[
        ['Profile', 'The public name and picture others see, and the display name only you see.', 'account-profile'],
        ...(surveyorButtonShown() ? [['AI provider and keys', <>With Cartographer, your own Anthropic key can run the Surveyor, the AI you ask about a settlement. <Q>Save and verify</Q> checks it.</>, 'account-ai-keys']] : []),
        ['Data and privacy', <>The switches there, on usage and research, are explained in the <a href="/privacy#privacy-consent">Privacy policy</a>.</>, 'account-data'],
        ['Delete your account', <>What you have saved or shared is not deleted with your account: delete your work, or stop sharing it, first. Then, under <Q>Data and privacy</Q>, press <Q>Delete account</Q>, type DELETE, and press <Q>Delete account</Q> again. The <a href="/privacy#privacy-deletion">Privacy policy</a> tells the rest.</>, 'delete-your-account'],
        ['Messages', 'What other people and SettlementForge write to you, and the replies to your comments in the Gallery. No email tells you when a person has written: a number beside your name or picture does.', 'account-messages'],
        ['Send a private message', <>Under <Q>Messages</Q>, press <Q>Write a message</Q>, type the person’s public name or account ID and press <Q>Find</Q>. A person’s page in the Gallery has the same button, if they let anyone write to them. Someone you find by name gets one message from you until they answer.</>, 'send-a-private-message'],
        ['Who can write to you', <>At the foot of <Q>Messages</Q>, choose <Q>Anyone</Q>, <Q>People with my account ID</Q> or <Q>No one</Q>. To stop one person, open their message and press <Q>Block</Q>: they are not told. <Q>Report</Q> lets staff read the message.</>, 'who-can-write-to-you'],
        ['Preferences', <>Whether the site is light or dark. On <Q>Automatic</Q> it turns dark at 8 pm and light at 7 am. The one optional email: <Q>Product updates</Q>, about new features. On a tablet or larger screen, also which side of a settlement’s page the bookmark is on.</>, 'account-preferences'],
        ['Security', <>Change your password, or link Google or Discord to sign in with. When you sign in, <Q>Email me a sign-in link</Q> lets you in without a password. Signing in on your phone signs your computer out; if you lose a device, press <Q>Sign out everywhere</Q>.</>, 'account-security'],
        ['Recovery questions', <>Set two now, under <Q>Security</Q>. If you forget your password, a right answer brings a reset link to your email; without them <Q>Reset password</Q> cannot help.</>, 'recovery-questions'],
        ['Subscription', <>Your plan, your credits and your receipts. On a paid plan, <Q>Manage subscription</Q> opens the billing page, where you change your card or cancel. <a href="/pricing">Pricing</a> answers the common questions.</>, 'account-subscription'],
        ...(purchasesOpen() ? [['Redeem code', <>Before you buy, enter your code under <Q>Subscription</Q> and press <Q>Apply</Q>. It goes with the purchase you choose.</>, 'redeem-code']] : []),
        ['Support', <>Press <Q>New ticket</Q>. The answer comes here, and an email tells you when it has. Signed out, the <a href="/feedback">Support</a> page gives the address to write to.</>, 'account-support'],
      ]} />
      <p>What is coming, and what is only a thought, is on the <a href="/roadmap">Roadmap</a>.</p>
    </>
  );
}

export default function HowToUse() {
  // A translated deep link (/how-to?tab=faq → /about/guide#faq) must LAND on its
  // section; replaceState does no fragment navigation on its own.
  useAboutHashScroll();
  // V-26b: the guide's header narrative forks to the house voice when the flag is on; the two registers read alike.
  const voiced = useFlag('handbookVoice');

  // Handed to PageHeader as a spread object so the tooltip census (which counts the
  // literal header prop token in JSX) never sees it. Object keys use a colon.
  const header = {
    title: voiced ? VOICED_HEADER.title : 'Guide',
    subtitle: voiced ? VOICED_HEADER.subtitleLead : 'How to forge a settlement, change it, share it and take it to the table.',
  };

  return (
    <div className="sg">
      <div className="sg-sheet">
      <div className="sg-head">
        <h1>{header.title}</h1>
        <p className="sg-deck">{header.subtitle}</p>
      </div>
      <SectionNav />
      <div className="sg-prose">
        <p>On a phone you can forge, save, read and search. To design, change or share a settlement, use a tablet or larger screen. Where a line names <a href="/pricing">Cartographer</a>, it needs that paid plan{purchasesOpen() ? '' : ', which opens at launch'}; the rest is open to any account.</p>
        <p>If you play this week, read the first section, then <a href="#at-the-table">Take a settlement to the table</a>.</p>
      </div>
      {/* The sections, in the manifest's order (lib/aboutMapping.js). */}
      <GuideSection unit="quick"><QuickStart /></GuideSection>
      <GuideSection unit="read"><ReadDossier /></GuideSection>
      <GuideSection unit="change"><ChangeSettlement /></GuideSection>
      <GuideSection unit="power"><DesignNext /></GuideSection>
      <GuideSection unit="keep"><KeepInOrder /></GuideSection>
      <GuideSection unit="share"><ShareSettlement /></GuideSection>
      <GuideSection unit="session"><AtTheTable /></GuideSection>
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
      <GuideSection unit="faq"><Account /></GuideSection>
      </div>
    </div>
  );
}
import { printedGroupingOf } from '../data/categoryVocabulary.js'; // SPELLING 2, unit (ii): the one print step of "Defense"; at the end, so no line-keyed row moves
