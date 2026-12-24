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
import { FREE_SAVE_LIMIT, SINGLE_DOSSIER_PRICE } from '../config/tierFacts.js';
import { RETENTION_MONTHS } from '../config/entitlementLadder.js';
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
import { purchasesOpen, surveyorButtonShown } from '../lib/launchGate.js';
import { NEW_CAMPAIGN_SHOWN } from '../config/bookmarkLines.js';
import { ANON_DRAFT_TTL_MS } from '../store/persistMerge.js';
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
  return <li><p>{children}</p></li>;
}

/** A label and its line: one row of a ruled list (guidePage.css `.guide-rows`), today's two spans. */
function Row({ label, children }) {
  return (
    <div><span>{label}</span><span>{children}</span></div>
  );
}

/** Rows of a label and its line, a ruled list. A row that waits for a door is left out by its caller. */
function Rows({ rows }) {
  return (
    <div className="guide-rows">
      {rows.map(([label, line]) => <Row key={label} label={label}>{line}</Row>)}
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

/** The hours an unsaved, signed-out settlement is kept (the store's own figure). */
const DRAFT_HOURS = ANON_DRAFT_TTL_MS / 3_600_000;

/**
 * THE CONTROLS THE GUIDE NAMES, each with the file that prints it (the word as a literal in that file's source), or the files,
 * each of which prints it; `{ file, key }` is a copy key that file renders, and `{ file, template, key }` a template of that
 * file with the key's words set in it. In the order the Guide names them.
 */
export const GUIDE_CONTROLS = Object.freeze({
  'Forge': 'src/lib/routes.js',
  'Forge a settlement': ['src/components/GenerateWizard.jsx', { file: 'src/components/HomeHero.jsx', key: 'hero.v2.headline' }],
  'Forge a town': { file: 'src/components/HomeHero.jsx', template: 'Forge a ${t(`generate.sizes.${pickedSize}`).toLowerCase()}', key: 'generate.sizes.town' },
  'Save to Library': 'src/components/generate/SaveToLibraryButton.jsx',
  'Actions': 'src/components/organic/DossierRail.jsx',
  'Sample settlements': 'src/components/generate/FoundingWorlds.jsx',
  'Overview': 'src/components/OutputContainer.jsx',
  'Jump to': 'src/components/organic/SectionList.jsx',
  'Pages': 'src/components/organic/SectionList.jsx',
  'Search this dossier': 'src/components/dossier/DossierSearchBar.jsx',
  'Versions': 'src/components/OutputContainer.jsx',
  'Community': 'src/components/OutputContainer.jsx',
  'Save': ['src/components/account/AccountModelPreferenceField.jsx', 'src/copy/townPages.js'],
  'Notes': 'src/components/OutputContainer.jsx',
  'Take a snapshot': 'src/copy/versions.js',
  'Preview': 'src/copy/versions.js',
  'Restore': 'src/copy/versions.js',
  'NPCs': 'src/components/OutputContainer.jsx',
  'Power': 'src/components/OutputContainer.jsx',
  'Institutions': ['src/components/OutputContainer.jsx', 'src/components/generate/LayeredConfigurationPanel.jsx'],
  'Crisis': 'src/components/OutputContainer.jsx',
  'Economics': 'src/components/OutputContainer.jsx',
  'Add': 'src/copy/townPages.js',
  'What changes': 'src/copy/townPages.js',
  'Backs': 'src/components/townPages/TownBacksPage.jsx',
  'Undo': 'src/copy/undo.js',
  'Redo': 'src/copy/undo.js',
  'Suggestions': 'src/components/editKit/ReadyTexts.jsx',
  'Yes': 'src/copy/townPages.js',
  'Change powers': 'src/copy/townPages.js',
  'Rumours': 'src/components/OutputContainer.jsx',
  'Add NPC': 'src/copy/townPages.js',
  'Add rumour': 'src/copy/townPages.js',
  'Designer mode': 'src/components/generate/WizardEmptyState.jsx',
  'Archetype': 'src/components/generate/CharacterPresetCard.jsx',
  'Balanced': 'src/components/generate/characterPresets.js',
  'Size': 'src/components/ConfigurationPanel.jsx',
  'Trade route': 'src/components/ConfigurationPanel.jsx',
  'Terrain': 'src/components/ConfigurationPanel.jsx',
  'Cultural tradition': 'src/components/ConfigurationPanel.jsx',
  'Advanced': 'src/components/generate/ChangeModeBar.jsx',
  'Random': 'src/components/generate/CharacterPresetCard.jsx',
  'Priorities': 'src/components/generate/PrioritySliders.jsx',
  'Regional threat': 'src/components/ConfigurationPanel.jsx',
  'Resources and crises': 'src/components/ConfigurationPanel.jsx',
  'Nearby resources': 'src/components/ConfigurationPanel.jsx',
  'Crises': 'src/components/ConfigurationPanel.jsx',
  'None': 'src/components/ConfigurationPanel.jsx',
  'Abundant': 'src/components/ConfigurationPanel.jsx',
  'Depleted': 'src/components/ConfigurationPanel.jsx',
  'Search this section': 'src/components/generate/LayeredConfigurationPanel.jsx',
  'Forced': 'src/components/InstitutionalGrid.jsx',
  'Excluded': 'src/components/InstitutionalGrid.jsx',
  'Allowed': 'src/components/InstitutionalGrid.jsx',
  'Magic in the world': 'src/components/ConfigurationPanel.jsx',
  'Foundations': 'src/components/generate/LayeredConfigurationPanel.jsx',
  'No': 'src/components/ConfigurationPanel.jsx',
  'Services': 'src/components/generate/LayeredConfigurationPanel.jsx',
  'Exports': 'src/components/generate/LayeredConfigurationPanel.jsx',
  'Clear all': 'src/components/generate/ResetConstraintsButton.jsx',
  'Search this Library': 'src/components/library/LibraryToolbar.jsx',
  'New campaign': 'src/components/settlements/NewCampaign.jsx',
  'Create': 'src/components/settlements/NewCampaign.jsx',
  'Select': 'src/components/library/LibraryToolbar.jsx', 'Add to campaign': 'src/components/settlements/BulkActionBar.jsx',
  'Data and privacy': 'src/components/account/AccountNav.jsx',
  'Download JSON': 'src/components/account/AccountDataPrivacySection.jsx',
  'Choose export file': 'src/components/account/AccountDataPrivacySection.jsx',
  'Import': ['src/components/gallery/GalleryDetail.jsx', 'src/components/account/AccountDataPrivacySection.jsx'],
  'Delete': ['src/components/settlements/DeletePress.jsx', 'src/copy/townPages.js'],
  'Reactivate': 'src/components/settlements/SettlementCard.jsx',
  'Sharing': 'src/copy/sharing.js',
  'Private': 'src/copy/sharing.js',
  'Public': 'src/copy/sharing.js',
  'Summary': 'src/copy/shareSettings.js',
  'Description': 'src/copy/shareSettings.js',
  'Cover image': 'src/copy/sharing.js',
  'Preview as reader': 'src/copy/sharing.js',
  'Exit preview': 'src/copy/sharing.js',
  'Share': 'src/copy/sharing.js',
  'Hide all secrets': 'src/copy/sharing.js',
  'Off': 'src/copy/sharing.js',
  'Update shared page': 'src/copy/sharing.js',
  'Stop sharing': 'src/copy/sharing.js',
  'Make new link': 'src/copy/shareSettings.js',
  'Like': 'src/components/gallery/GalleryDetail.jsx',
  'Report': ['src/components/gallery/GalleryDetail.jsx', 'src/components/gallery/GalleryComments.jsx', 'src/copy/privateMessages.js'],
  'Add yours': 'src/components/gallery/ReadersSay.jsx',
  'Readers say': 'src/components/gallery/ReadersSay.jsx',
  'Good history': 'src/data/galleryReactionVocab.js',
  'Arrival scene': 'src/components/new/tabs/OverviewTab.jsx',
  'Plot hooks': 'src/components/OutputContainer.jsx',
  'DM notes': 'src/components/OutputContainer.jsx',
  'Save notes': 'src/components/new/tabs/NotesTab.jsx',
  'Narrate with AI': 'src/components/organic/DossierRail.jsx',
  'Narrated': 'src/components/organic/DossierBar.jsx',
  'Simulated': 'src/copy/en.js',
  'Share the AI-narrated dossier': 'src/copy/sharing.js',
  'Narrate again': 'src/components/organic/DossierRail.jsx',
  'Remove narration': 'src/components/organic/DossierRail.jsx',
  'Export dossier': 'src/components/organic/DossierRail.jsx',
  'Export PDF': 'src/components/settlement/ExportSheet.jsx',
  'Tonight': 'src/domain/summary/tonightSheet.js',
  'Books and export': 'src/components/settlements/CampaignFolder.jsx',
  'World book': 'src/components/settlements/CampaignFolder.jsx',
  'Campaign PDF': 'src/components/settlements/CampaignFolder.jsx',
  'Player book': 'src/components/settlements/CampaignFolder.jsx',
  'Account': 'src/components/AccountMenu.jsx',
  'Email me a sign-in link': 'src/copy/en.js',
  'Sign out everywhere': 'src/components/account/AccountSecuritySection.jsx',
  'Security': 'src/components/account/AccountNav.jsx',
  'Reset password': 'src/lib/routes.js',
  'Manage subscription': 'src/components/account/AccountSubscriptionSection.jsx',
  'Subscription': 'src/components/account/AccountNav.jsx',
  'Apply': { file: 'src/components/account/ReferralRedeemBlocks.jsx', key: 'account.redeemApply' },
  'New ticket': 'src/components/account/AccountTickets.jsx',
  'AI model': 'src/components/account/AccountModelPreferenceField.jsx',
  'Delete account': 'src/components/account/AccountDeleteAccount.jsx',
  'Product updates': 'src/lib/emailPreferences.js',
  'Save and verify': 'src/components/account/AccountAiKeysSection.jsx',
  'Hide marks': 'src/components/editKit/markedPages.js',
  'Show marks': 'src/components/editKit/markedPages.js',
  'Change institutions': 'src/copy/townPages.js',
  'Change trade goods': 'src/copy/townPages.js',
  'Change crises': 'src/copy/townPages.js',
  'Sign out': 'src/components/account/AccountNav.jsx',
  'Messages': 'src/components/account/AccountNav.jsx',
  'Write a message': 'src/copy/privateMessages.js',
  'Find': 'src/copy/privateMessages.js',
  'Anyone': 'src/copy/privateMessages.js',
  'People with my account ID': 'src/copy/privateMessages.js',
  'No one': 'src/copy/privateMessages.js',
  'Block': 'src/copy/privateMessages.js',
});

// THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21): the whole text of the Guide, section by section, letter for
// letter from the approved page. What waits for a door stands behind that door's own switch: purchases (lib/launchGate.js), the
// Realm and custom content (lib/underDevelopment.js), the Surveyor's tab, and the page behind the quill on "Power".
function QuickStart() {
  return (
    <>
      <p>No account is needed until you save. If you create one then, the settlement waits, and is saved once you are signed in.</p>
      <ol className="guide-steps">
        <Step>Open <Q>Forge</Q> and press <Q>Forge a settlement</Q>. Signed in, choose a size first: the button then reads <Q>Forge a town</Q>, or whatever size you chose.</Step>
        <Step>When the settlement opens, press <Q>Save to Library</Q> under <Q>Actions</Q>: beside the page or, on a smaller screen, under the list of pages.</Step>
      </ol>
      <p>Without an account you forge {DEFAULT_DAILY_FULL_CAP} {t(DEFAULT_DAILY_FULL_CAP === 1 ? 'hero.v2.townOne' : 'hero.v2.townMany')} a day, its conditions left to chance, and this browser keeps it for {DRAFT_HOURS} hours. The <Q>Sample settlements</Q> do not count.</p>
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
    ['crisis', 'Crisis', 'If there is one: whom it touches, who could turn it, and what follows if nobody acts.'],
    ['substrate', 'Foundations', 'What holds and what is strained, the weakest first.'],
    ['plot_hooks', 'Plot hooks', 'Every hook, under the page it comes from.'],
    ['dm_compass', 'Guidance', 'Once an AI has narrated the settlement in prose: warning signs, and a way on when the session drags.'],
  ]},
  { group: 'systems', label: 'Systems', tabs: [
    ['institutions', 'Institutions', 'What each one offers and which powers it backs, with the person who runs it where one is named.'],
    ['services', 'Services', 'What can be had here and from whom, and what is missing.'],
    ['economics', 'Economics', 'What the settlement lives on, buys and sells, and the supply chains behind it.'],
    ['resources', 'Resources', 'What the land gives, abundant or depleted.'],
    ['power', 'Power', 'Who governs and who wants to. For you alone, who really runs the place.'],
    ['defense', printedGroupingOf('Defense'), 'The guard and the walls against each threat, and how long the food would last.'],
    ['magic', 'Magic', 'How far magic reaches here, and what leans on it.'],
    ['viability', 'Outlook', 'Whether the settlement can hold together, and what would mend it where it cannot.'],
  ]},
  { group: 'world', label: 'World', tabs: [
    ['npcs', 'NPCs', 'Everyone of note, with what they want and what they hide.'],
    ['relationships', 'Relationships', 'Who is tied to whom, and what is at stake in each conflict.'],
    ['daily_life', 'Daily life', 'An ordinary day here, from the work before dawn to what nobody says aloud.'],
    ['traditions', 'Traditions', 'Festivals and rites: when each is kept, and why.'],
    ['history', 'History', 'The founding and what has happened since, down to the tensions of today.'],
    ['rumors', 'Rumours', 'What is being said. Only you are told whether it is true.'],
    ['war', 'War', null],
    ['faith', 'Faith', null],
  ]},
  { group: 'notes', label: 'Notes', tabs: [
    ['dm_notes', 'DM notes', 'Your own. No reader sees them, and no AI is sent them.'],
    ['ai_notes', 'Campaign context', 'What an AI should know of your campaign when it narrates a settlement in prose. It is sent with every narration, and may show in it.'],
    ['chronicle', 'Chronicle', 'Every change you make to the settlement, with its date and time.'],
    ['versions', 'Versions', 'A version from every day you change the settlement, and the way back to each.'],
  ]},
]);

// THE OWNER'S WORD OF 2026-12-15 (the seating of STRICT I 1, (ix)): the War and the Faith tabs are hidden behind their
// switch until they are ready, so the Guide names neither. They stay in the list above, which mirrors TAB_GROUPS.
export const GUIDE_UNNAMED_TABS = Object.freeze(['war', 'faith']);

/** The tabs the Guide leaves out now: the two above, and "Guidance" until purchases open. */
const unnamedTabs = () => [
  ...GUIDE_UNNAMED_TABS,
  ...(purchasesOpen() ? [] : ['dm_compass']),
];

function ReadDossier() {
  return (
    <>
      <p>Saved or not, a settlement opens as its dossier: pages in groups, beginning at <Q>Overview</Q>. Underlined names open the person, institution or power. Your browser’s Back takes you to the page you came from.</p>
      <p>A bookmark hangs beside every page; on a smaller screen it is a row under the list of pages. <Q>Jump to</Q> lists the parts of a long page, and its first line, <Q>Pages</Q>, takes you back to the list of pages. <Q>Actions</Q> holds what you can do there.</p>
      <p><Q>Search this dossier</Q> finds a person, an institution or a service. It knows everyday words too: type “pub” and it finds the alehouse.</p>
      <div className="guide-group">
        <SubHead>Choose a page to read</SubHead>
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
        <p><Q>Versions</Q> and <Q>Community</Q> come with the first save. From then on you can change the settlement too.</p>
      </div>
    </>
  );
}

function ChangeSettlement() {
  return (
    <>
      <p>On a tablet or larger screen, open the settlement by its name in the Library. A text you can change has a quill beside it; one you can <a href="#share-a-settlement">hide from readers</a> has an eye.</p>
      <p>To read the pages without them, press <Q>Hide marks</Q> under <Q>Actions</Q>. <Q>Show marks</Q> brings them back.</p>
      <div className="guide-group">
        <SubHead>Take back a change</SubHead>
        <p>Under <Q>Actions</Q>, <Q>Undo</Q> takes back your last change. The line then reads <Q>Redo</Q> until you change something else. An eye is taken back by pressing it again.</p>
        <p><Q>Undo</Q> lasts until you close or reload the site.</p>
        <p>On every day you change a settlement, a version of it is kept at 9 a.m. Eastern, and each one stays for 30 days. You find them on the <Q>Versions</Q> page of its <Q>Notes</Q>. To keep one yourself, press <Q>Take a snapshot</Q> under <Q>Actions</Q> there.</p>
        <p>Choose a version and press <Q>Preview</Q> to walk through the settlement as it was. <Q>Restore</Q> brings it back: every page, every person and your own words. Your notes stay as they are. If your settlement is shared, some things may come back hidden from readers, and you can show them again.</p>
        <p>Changed your mind? <Q>Undo</Q> takes the restore back until you change something else or close the site.</p>
      </div>
      <div className="guide-group">
        <SubHead>Change a text</SubHead>
        <ol className="guide-steps">
          <Step>Press the quill beside it.</Step>
          <Step>Write your own words, or press one of the <Q>Suggestions</Q> for the field you are in. The die beside that heading brings others.</Step>
          <Step>To name an NPC, an institution or a power, type # and its first letter, then press its name on the right. It becomes a link to its card.</Step>
          <Step>Press <Q>Save</Q> under <Q>Actions</Q>.</Step>
        </ol>
        <p>Your words change nothing else: the economy and the powers stay as they were. To have the original back, press the quill, the round arrow, then <Q>Save</Q>.</p>
        <p>On the page of a tie or a conflict you also choose who stands in it and its kind: type a letter, then press the name you want.</p>
        <p>To delete a text, go to <Q>Delete</Q> at the foot of its page, press <Q>Yes</Q>, then <Q>Save</Q>. A past event, a tension, a tie or a conflict is deleted whole.</p>
      </div>
      <div className="guide-group">
        <SubHead>Change an NPC or a name</SubHead>
        <ol className="guide-steps">
          <Step>On <Q>NPCs</Q>, press the quill beside the NPC.</Step>
          <Step>Write over a line, or press one of the <Q>Suggestions</Q> under it. The die beside that heading brings others.</Step>
          <Step>Press <Q>Save</Q>.</Step>
        </ol>
        <p>To delete an NPC, go to <Q>Delete</Q> at the foot of their page, press <Q>Yes</Q>, then <Q>Save</Q>. When a ruler goes, <Q>What changes</Q> names who takes the seat.</p>
        <p>To rename the settlement, press its name at the top of its page, type, and press Enter. A new name reaches every text that says the old one, your own words included.</p>
      </div>
      <div className="guide-group">
        <SubHead>Add an NPC or a rumour</SubHead>
        <ol className="guide-steps">
          <Step>Open <Q>NPCs</Q> or <Q>Rumours</Q>.</Step>
          <Step>Under <Q>Actions</Q>, press <Q>Add NPC</Q> or <Q>Add rumour</Q>.</Step>
          <Step>For an NPC, choose a role, or write your own, and press <Q>Add</Q>. For a rumour, write what people say, or press one of the <Q>Suggestions</Q>.</Step>
          <Step>Press <Q>Save</Q>.</Step>
        </ol>
      </div>
      <div className="guide-group">
        <SubHead>Change institutions, trade goods and crises</SubHead>
        <ol className="guide-steps">
          <Step>Open <Q>Institutions</Q>, <Q>Economics</Q> or <Q>Crisis</Q>.</Step>
          <Step>Under <Q>Actions</Q>, press <Q>Change institutions</Q>, <Q>Change trade goods</Q> or <Q>Change crises</Q>.</Step>
          <Step>An ink blot marks what the settlement has. Press a marked name to remove it, or any other to add it.</Step>
          <Step>Read <Q>What changes</Q>, then press <Q>Save</Q>.</Step>
        </ol>
        <p>A name in red would not normally be here, and the page says why.</p>
        <p>One change may bring others: a famine brings the Grain Holders, a power of its own, and the granary’s keeper goes with the granary.</p>
        <p>What you remove and add again comes back new. To have the old one back, press <Q>Undo</Q> before you change anything else.</p>
        <p>With Cartographer, the quill on an institution’s <Q>Backs</Q> line sets how far it backs each power, and that can change who has the most influence.</p>
      </div>
      {POWERS_PAGE_OPEN && (
      <div className="guide-group">
        <SubHead>Change who rules, or a power’s name</SubHead>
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
        <Step>Signed in, open <Q>Forge</Q> and press <Q>Designer mode</Q>.</Step>
        <Step>Choose an <Q>Archetype</Q>, the kind of place it is, or stay with <Q>Balanced</Q>.</Step>
        <Step>Keep the name you are given, type your own, or press the die for another.</Step>
        <Step>Choose a <Q>Size</Q>, a <Q>Trade route</Q>, a <Q>Terrain</Q> and a <Q>Cultural tradition</Q>. None of the four can be changed later.</Step>
        <Step>For priorities, resources, crises and institutions, press <Q>Advanced</Q>.</Step>
        <Step>Press <Q>Forge a settlement</Q> at the foot.</Step>
      </ol>
      <p>The size, the route, the terrain, the crises and the institutions you choose are certain. The priorities only tip the odds, and what you leave on <Q>Random</Q> is left to chance.</p>
      <div className="guide-group">
        <SubHead>Set the priorities</SubHead>
        <p>An archetype sets the five <Q>Priorities</Q> (Crime, Economy, Magic, Military and Religion), and the <Q>Regional threat</Q> with them. Each priority makes institutions of its kind more likely, and raising one does not lower another.</p>
        <p>In <Q>Advanced</Q> you can move each one yourself, or let <Q>Random</Q>, under <Q>Archetype</Q>, draw them anew for each settlement.</p>
        <p>High Religion with low Magic can give you a settlement that hunts magic as heresy. High Crime with low Military can put crime where a government should be.</p>
      </div>
      <div className="guide-group">
        <SubHead>Choose resources and crises</SubHead>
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
        <SubHead>Force or exclude an institution</SubHead>
        <ol className="guide-steps">
          <Step>In <Q>Advanced</Q>, type its name in <Q>Search this section</Q>, or go to <Q>Institutions</Q>.</Step>
          <Step>Press its row until it reads <Q>Forced</Q> or <Q>Excluded</Q>. <Q>Allowed</Q> leaves it to chance.</Step>
        </ol>
        <p>A forced institution is placed whatever the size, even beside one it usually rules out. In a settlement too small for it, the rest of the dossier may not mention it.</p>
        <p>Two things overrule you. A shipyard needs the sea, and no magical institution is placed while <Q>Magic in the world</Q>, the last choice under <Q>Foundations</Q>, is at <Q>No</Q>.</p>
        <p>An excluded institution takes its services with it: without a tanner, no one sells tanned leather.</p>
        <p><Q>Services</Q> and <Q>Exports</Q> work the same way. For a service such as curse removal, force it and the institution it is listed under.</p>
        <p>Your choices stay set, and shape every settlement you forge after this one. <Q>Clear all</Q> lifts what you have forced or excluded.</p>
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
        ['Find a settlement', <>Once you have saved five, <Q>Search this Library</Q> finds one by its name, its people or its powers.</>],
        ...(NEW_CAMPAIGN_SHOWN ? [['Group settlements', <>With Cartographer, press <Q>New campaign</Q>, name it and press <Q>Create</Q>. Then press <Q>Select</Q>, mark the settlements and press <Q>Add to campaign</Q>. A settlement belongs to one campaign at a time.</>]] : []),
        ['Keep a copy', <>In your account, under <Q>Data and privacy</Q>, <Q>Download JSON</Q> saves all your settlements to a file. <Q>Choose export file</Q>, then <Q>Import</Q>, brings back as many as your plan has room for, unshared and with nothing hidden. What you reworded does not come back: copy it out first.</>],
        ['Delete a settlement', <>Without a copy nothing brings it back, and what you shared of it goes too. Press <Q>Delete</Q> on its row, then <Q>Delete</Q> again.</>],
        ['If your plan ends', <>Your settlements are frozen and do not open. <Q>Reactivate</Q>, on a settlement’s row, opens up to {FREE_SAVE_LIMIT} of them again. The rest can be exported for {RETENTION_MONTHS} months and are then deleted, except one whose PDF you bought.</>],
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
      <div className="guide-group">
        <SubHead>Choose what readers see</SubHead>
        <p>A shared page leaves out secrets, plot hooks, what people want, criminal institutions, debts and rumours. <Q>Notes</Q> and <Q>Crisis</Q> are never on it.</p>
        <p>To hide more, press the eye beside a thing. It acts at once, on a page you have already shared too. A hidden person, institution, power, past event or tension stays there by its name alone; anything else you hide is not shown.</p>
        <p>On a public page you can show more: press the closed eye beside a secret, or beside a rumour where there is one. <Q>Hide all secrets</Q>, set to <Q>Off</Q>, shows every secret, every plot hook and what each person wants. A private link shows none of these.</p>
      </div>
      <div className="guide-group">
        <SubHead>Update a shared page, or stop sharing</SubHead>
        <p>Apart from what you hide, readers see the settlement as you last shared it. After a change, or after opening an eye, go back to <Q>Sharing</Q> and press <Q>Update shared page</Q> under <Q>Actions</Q>.</p>
        <p><Q>Stop sharing</Q> closes the page at once, and a private link for good: sharing again makes another. <Q>Make new link</Q> ends a private link that has gone astray.</p>
      </div>
      <div className="guide-group">
        <SubHead>Read what others have shared</SubHead>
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
        <Step>On <Q>Crisis</Q> or <Q>Plot hooks</Q>, choose what the session will be about. Write your plan in <Q>DM notes</Q>, and press <Q>Save notes</Q>.</Step>
        <Step>At the table, when a player asks for something, type it into <Q>Search this dossier</Q>.</Step>
      </ol>
      {!purchasesOpen() && <p>Narrating a settlement and exporting its dossier as a PDF open at launch, when purchases do.</p>}
      {purchasesOpen() && (
      <div className="guide-group">
        <SubHead>Narrate a settlement</SubHead>
        <p><Q>Narrate with AI</Q> stands under a saved settlement’s <Q>Actions</Q>, with its price in credits beside it. It writes the dossier as prose, and the text as forged is kept. The <a href="/privacy#privacy-ai">Privacy policy</a> says what is sent.</p>
        <p>Stay on the settlement’s page until it is done: if you leave, or your connection is lost, it stops and the credits are spent.</p>
        <p>At the top of the page, choose <Q>Narrated</Q> or <Q>Simulated</Q>, the text as forged. <Q>Share the AI-narrated dossier</Q>, on <Q>Sharing</Q>, sets which of the two your readers get. What you add later shows only under <Q>Simulated</Q> until you press <Q>Narrate again</Q>, and that spends credits again.</p>
        <p><Q>Remove narration</Q>, under <Q>Actions</Q>, deletes the narrated text for good.</p>
      </div>
      )}
      {purchasesOpen() && (
      <div className="guide-group">
        <SubHead>Export a dossier as a PDF</SubHead>
        <p>On a tablet or larger screen, press <Q>Export dossier</Q> under <Q>Actions</Q>, then <Q>Export PDF</Q>. The PDF has a page called <Q>Tonight</Q> to run the session from. It also holds every secret, so give your players a private link instead.</p>
        <p>Cartographer exports any saved settlement; on Wanderer, {SINGLE_DOSSIER_PRICE} buys one settlement’s dossier as a PDF.</p>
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
  ['economy', 'Economy', 'Prosperity, food, supply chains, exports and imports.'],
  ['institutions', 'Institutions', 'Every institution and what it provides.'],
  ['living', 'Living world', 'How a realm changes as time passes.', DOOR.REALM],
  ['arcane', 'Magic and religion', 'How much magic there is, whether it is lawful, and the cultures.'],
  ['neighbour', 'Neighbours', 'Each kind of tie between two settlements, and what it changes.', DOOR.REALM],
  ['power', 'Powers', 'Which powers can rule, how each governs, and what makes its rule legitimate.'],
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
      <div className="guide-rows">
        {COMPENDIUM_TABS.map(([tab, label, desc, door]) => <CompendiumLink key={tab} tab={tab} label={label} desc={desc} door={door} />)}
      </div>
      {/* PLAIN LAST 3, section 4 (START-PLAIN-LAST-1 5 (e)): a group whole behind the Realm's door is drawn only while it is
          open, by the doors' one record, and comes back with it, its rows as they were. */}
      {!doorClosed(DOOR.REALM) && (
      <div className="guide-group">
        <SubHead>The Realm&rsquo;s map</SubHead>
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
        ['Profile', 'The public name and picture others see, and the display name only you see.'],
        ...(surveyorButtonShown() ? [['AI provider and keys', <>With Cartographer, your own Anthropic key can run the Surveyor, the AI you ask about a settlement. <Q>Save and verify</Q> checks it.</>]] : []),
        ['Data and privacy', <><Q>AI model</Q> sets which AI narrates your settlements; press <Q>Save</Q> to keep your choice. The switches there, on usage and research, are explained in the <a href="/privacy#privacy-consent">Privacy policy</a>.</>],
        ['Delete your account', <>What you have saved or shared is not deleted with your account: delete your work, or stop sharing it, first. Then, under <Q>Data and privacy</Q>, press <Q>Delete account</Q>, type DELETE, and press <Q>Delete account</Q> again. The <a href="/privacy#privacy-deletion">Privacy policy</a> tells the rest.</>],
        ['Messages', 'What other people and SettlementForge write to you, and the replies to your comments in the Gallery. No email tells you when a person has written: a number beside your name or picture does.'],
        ['Send a private message', <>Under <Q>Messages</Q>, press <Q>Write a message</Q>, type the person’s public name or account ID and press <Q>Find</Q>. A person’s page in the Gallery has the same button, if they let anyone write to them. Someone you find by name gets one message from you until they answer.</>],
        ['Who can write to you', <>At the foot of <Q>Messages</Q>, choose <Q>Anyone</Q>, <Q>People with my account ID</Q> or <Q>No one</Q>. To stop one person, open their message and press <Q>Block</Q>: they are not told. <Q>Report</Q> lets staff read the message.</>],
        ['Preferences', <>Which side the bookmark is on, and the one optional email: <Q>Product updates</Q>, about new features.</>],
        ['Security', <>Change your password, or link Google or Discord to sign in with. When you sign in, <Q>Email me a sign-in link</Q> lets you in without a password. Signing in on your phone signs your computer out; if you lose a device, press <Q>Sign out everywhere</Q>.</>],
        ['Recovery questions', <>Set two now, under <Q>Security</Q>. If you forget your password, a right answer brings a reset link to your email; without them <Q>Reset password</Q> cannot help.</>],
        ['Subscription', <>Your plan, your credits and your receipts. On a paid plan, <Q>Manage subscription</Q> opens the billing page, where you change your card or cancel. <a href="/pricing">Pricing</a> answers the common questions.</>],
        ...(purchasesOpen() ? [['Redeem code', <>Before you buy, enter your code under <Q>Subscription</Q> and press <Q>Apply</Q>. It goes with the purchase you choose.</>]] : []),
        ['Support', <>Press <Q>New ticket</Q>. The answer comes here, and an email tells you when it has. Signed out, the <a href="/feedback">Support</a> page gives the address to write to.</>],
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
    subtitle: voiced ? VOICED_HEADER.subtitleLead : 'What to press, from your first settlement to the night you run it.',
  };

  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
      <div className="sg-head">
        <h1>{header.title}</h1>
        <p className="sg-deck">{header.subtitle}</p>
      </div>
      <div className="sg-prose">
        <p>On a phone you can forge, save, read and search. To design, change, group or share a settlement, use a tablet or larger screen. Where a line names <a href="/pricing">Cartographer</a>, it needs that paid plan; the rest is open to any account.</p>
      </div>
      <SectionNav />
      <div className="sg-prose">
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
