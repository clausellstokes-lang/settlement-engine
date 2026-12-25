/**
 * @vitest-environment jsdom
 *
 * tests/components/aboutSplit.test.jsx — THE ABOUT SPLIT's pin set (design §5).
 *
 * docs/DESIGN_ABOUT_PAGES.md ordered the About page split into two real pages and
 * named five pins. Four are here; the fifth (the About ▾ dropdown's three items)
 * is DEFERRED WITH REASON, not dropped — see the last describe block.
 *
 *   1. MAPPING TOTALITY — every unit of the pre-split page is assigned to exactly
 *      one destination page + section: none orphaned, none double-homed.
 *   2. ANCHOR SURVIVAL — every assigned anchor is REALLY RENDERED by its page (a
 *      DOM check, so the manifest cannot promise an id no page emits), and every
 *      legacy `?tab=` deep link redirects onto it.
 *   3. HEADER PARITY — all five standalone page families render through the ONE
 *      header writer (primitives/PageHeader); a source scan forbids the About
 *      pages re-rolling lookalike header markup.
 *   4. HEADING-TREE SANITY — exactly one h1 per page and no skipped levels (the
 *      a11y floor the accordion's card-local headings never allowed).
 *
 * ANTI-VACUITY NOTE. Pin 1's denominator is the INDEPENDENT census below, taken
 * from the pre-split `HowToUse.jsx` (two Disclosure collapsibles: the manifesto's
 * six bands + the handbook's six TABS ids) and written here as a literal. Deriving
 * it from the manifest under test would prove only that a list equals itself.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, (32b); the chair's ruling of 14:43 UTC on 2026-12-19): the mechanism band's paragraph that names the
// Compendium's Operations, its count and its link is drawn only while the Compendium draws that section
// (lib/compendiumOperationsGate.js compendiumOperationsShown), hidden as the build stands; its HIDDEN branch is held by
// tests/ui/compendiumOperationsHidden.test.jsx. This file reads the section drawn (the switch set on before the modules load);
// every assertion is as it was.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
import { render, cleanup } from '@testing-library/react';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  ABOUT_UNITS, ABOUT_WHAT_VIEW, ABOUT_GUIDE_VIEW, LEGACY_ABOUT_TABS,
  anchorFor, destinationForLegacyTab, destinationForLegacySearch, unitsForView, isPublished, publishedUnitsForView,
} from '../../src/lib/aboutMapping.js';
import { ROUTES, NAV, isKnownView, viewToPath, redirectForView } from '../../src/lib/routes.js';
import { ANCHOR_OFFSET, ARROW_CLEAR, SP } from '../../src/components/theme.js';
// The guide's hand-keyed nav blurb table. Imported (rather than DOM-sniffed) because
// the pin below has to see its KEY SET, which no rendered subtitle can show: a missing
// key renders an empty string, not a hole a DOM assertion can name.

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf-8');

afterEach(cleanup);

// ForgeExactDemo + the FAQ read a few store selectors; a minimal anon mock keeps
// both page mounts quiet (same shape aboutManifesto.test.jsx uses).
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// THE SHARED PAGE HEADER, COUNTED WHERE IT RENDERS (SITE-PAGE GALLERY 6, 2026-12-09, the reader AMENDS CHECK 1, row
// 2.2). primitives/PageHeader writes no class or attribute of its own, so the rendered tree cannot name it. Every
// module that imports it gets this wrapper instead: the real header, unchanged in the page, and one count per render.
const probe = vi.hoisted(() => ({ pageHeaderRenders: 0 }));
vi.mock('../../src/components/primitives/PageHeader.jsx', async (importOriginal) => {
  const real = (await importOriginal()).default;
  const { createElement } = await import('react');
  function PageHeader(props) {
    probe.pageHeaderRenders += 1;
    return createElement(real, props);
  }
  return { default: PageHeader };
});

// THE PHONE STATE (SITE-PAGE GALLERY 7, 2026-12-09, the reader AMENDS CHECK 2, row 2.2). jsdom has no media query,
// so `useIsMobile` reads false and only the desk state renders. Every module that imports the hook gets this switch:
// the real hook, unchanged, while `phone.on` is false (every other arm of this file); true while the Gallery's head
// arm renders the phone state.
const phone = vi.hoisted(() => ({ on: false }));
vi.mock('../../src/hooks/useIsMobile.js', async (importOriginal) => {
  const mod = await importOriginal();
  return { ...mod, default: (...args) => (phone.on ? true : mod.default(...args)) };
});

// THE GALLERY LIST'S OWN FILES: the page file, then every file of src/components/gallery/ the list reaches by its own
// relative imports, walked from GalleryList.jsx, so a file the list comes to import is held the day it lands.
const GALLERY_PAGE = 'src/components/GalleryPage.jsx';
function galleryListFiles() {
  const dir = 'src/components/gallery/';
  const files = [GALLERY_PAGE];
  const todo = [`${dir}GalleryList.jsx`];
  while (todo.length) {
    const f = todo.shift();
    if (files.includes(f)) continue;
    files.push(f);
    // AMENDED (SITE-PAGE GALLERY 7): an import in either quote (or a backtick), with or without its extension.
    for (const [, name] of read(f).matchAll(/(?:from|import)\s*\(?\s*['"`]\.\/([^'"`]+)['"`]/g)) {
      const hit = [name, `${name}.jsx`, `${name}.js`].map((n) => `${dir}${n}`).find((c) => /\.jsx?$/.test(c) && existsSync(resolve(process.cwd(), c)));
      if (hit) todo.push(hit);
    }
  }
  return files;
}

// ── The independent census of the PRE-SPLIT About page ───────────────────────
// Collapsible 1 "What this is" → AboutManifesto's six bands, in render order.
const LEGACY_MANIFESTO_BANDS = ['hero', 'premise', 'covenant', 'mechanism', 'ai', 'close'];
// Collapsible 2 "The Keeper's Handbook" → its TABS ids, in tab-strip order. This
// was ALSO the page's entire deep-link grammar (`/how-to?tab=<id>`).
const LEGACY_HANDBOOK_TABS = ['quick', 'power', 'living', 'ref', 'compare', 'faq'];
const LEGACY_UNITS = [...LEGACY_MANIFESTO_BANDS, ...LEGACY_HANDBOOK_TABS];
// ── Sections BORN after the split, each by name with its cause ───────────────
// 'table' — ABOUT-CURRENT A1 (2026-11-10). The owner: "Treat Settlementforge as both
// canvas and world to explore for everyone at the table." Placed after the premise
// and before the covenant on What this Is. Not a pre-split unit, so it carries no
// legacy ?tab= and the legacy census above is unchanged.
// 'time' on What this Is; 'read', 'change', 'keep', 'share', 'session': the Guide's five more — THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21).
// 'who' on What this Is: who we are (the owner, 21:23 UTC on 2026-12-24).
const ADDED_UNITS = ['who', 'table', 'time', 'read', 'change', 'keep', 'share', 'session'];
// ── Sections RETIRED after the split, each by name with its cause ────────────
// 'covenant' — RULED-4 (1.2, the words pass, 2026-12-06): About's covenant band goes and
// its facts join the tick's band ('mechanism'). Its address, #the-covenant, is retired
// with it: an old link lands on the page's head.
// 'ai' (the owner, 21:23 UTC on 2026-12-24: "remove the AI section"): its address, #where-the-ai-fits, is retired with it.
const RETIRED_UNITS = ['covenant', 'ai'];
const ALL_UNITS = [...LEGACY_UNITS.filter((u) => !RETIRED_UNITS.includes(u)), ...ADDED_UNITS];
// What this Is in reading order: the manifesto bands with the added section in its place.
const WHAT_THIS_IS_ORDER = ['hero', 'who', 'premise', 'mechanism', 'table', 'time', 'compare', 'close'];

/**
 * THE INDEPENDENT ANCHOR CONTRACT — the published `#anchor` of every unit, and
 * the page it lives on, written here as LITERALS.
 *
 * Why literals: the pages derive their section ids from the manifest under test
 * (`anchorFor(...)`), so a DOM check alone proves only that the page renders
 * whatever the manifest currently says — the self-referential pin class, and a
 * negative control confirmed it went green under a corrupted anchor. This table
 * is the second, independent truth: it is also THE PUBLIC CONTRACT, because each
 * string is a URL fragment that outside links will carry. Changing one is a
 * BREAKING CHANGE to `/about/...#anchor` links, so it must be changed here too,
 * deliberately, in the same commit.
 */
const PUBLISHED_ANCHORS = Object.freeze({
  hero: ['about-what-this-is', 'what-this-is'],
  who: ['about-what-this-is', 'who-we-are'],
  premise: ['about-what-this-is', 'the-premise'],
  table: ['about-what-this-is', 'for-everyone-at-the-table'],
  mechanism: ['about-what-this-is', 'how-it-works'],
  time: ['about-what-this-is', 'when-time-passes'],
  close: ['about-what-this-is', 'examine-it'],
  compare: ['about-what-this-is', 'how-we-compare'],
  quick: ['about-guide', 'quick-start'],
  read: ['about-guide', 'read-a-dossier'],
  change: ['about-guide', 'change-a-settlement'],
  power: ['about-guide', 'power-user'],
  keep: ['about-guide', 'keep-your-settlements'],
  share: ['about-guide', 'share-a-settlement'],
  session: ['about-guide', 'at-the-table'],
  living: ['about-guide', 'the-living-world'],
  ref: ['about-guide', 'reference'],
  faq: ['about-guide', 'faq'],
});

async function renderWhatThisIs() {
  const Page = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
  return render(<Page />);
}
async function renderGuide() {
  const Page = (await import('../../src/components/HowToUse.jsx')).default;
  return render(<Page />);
}

describe('About split — pin 1: the mapping is a TOTALITY, not a vibe', () => {
  it('every unit of the pre-split page appears in the manifest exactly once', () => {
    const ids = ABOUT_UNITS.map((u) => u.id);
    expect(new Set(ids).size, 'a unit id is listed twice').toBe(ids.length);
    expect([...ids].sort()).toEqual([...ALL_UNITS].sort());
    // Every non-legacy unit is marked as born after the split; every legacy one is not.
    for (const u of ABOUT_UNITS) {
      expect(u.source === 'added', `${u.id} source`).toBe(ADDED_UNITS.includes(u.id));
    }
  });

  it('no unit is ORPHANED — each names a real destination view and a non-empty anchor', () => {
    for (const u of ABOUT_UNITS) {
      expect([ABOUT_WHAT_VIEW, ABOUT_GUIDE_VIEW], `${u.id} destination`).toContain(u.view);
      expect(isKnownView(u.view), `${u.id} → unroutable view ${u.view}`).toBe(true);
      expect(u.anchor, `${u.id} anchor`).toMatch(/^[a-z][a-z0-9-]*$/);
    }
  });

  it('no unit is DOUBLE-HOMED — anchors are unique across BOTH pages', () => {
    // Global uniqueness (not per-page) so a section can never be reachable by the
    // same #anchor on two different pages.
    const anchors = ABOUT_UNITS.map((u) => u.anchor);
    expect(new Set(anchors).size).toBe(anchors.length);
  });

  it('the split honours the conceptual / operational rule, including the one crossing', () => {
    const whatIds = unitsForView(ABOUT_WHAT_VIEW).map((u) => u.id);
    const guideIds = unitsForView(ABOUT_GUIDE_VIEW).map((u) => u.id);
    // Every manifesto band is conceptual; the operational tabs stay on the guide.
    expect(whatIds).toEqual(WHAT_THIS_IS_ORDER);
    expect(guideIds).toEqual(['quick', 'read', 'change', 'power', 'keep', 'share', 'session', 'living', 'ref', 'faq']);
    // The crossing is deliberate: "How We Compare" IS the positioning ladder,
    // which design §1 names as conceptual. If this flips, the /compare* redirects
    // and CompareSection's home must move with it.
    expect(destinationForLegacyTab('compare').view).toBe(ABOUT_WHAT_VIEW);
  });

  it('the two pages together re-home the whole inventory (nothing evaporated)', () => {
    const homed = [...unitsForView(ABOUT_WHAT_VIEW), ...unitsForView(ABOUT_GUIDE_VIEW)];
    expect(homed.length).toBe(ALL_UNITS.length);
  });
});

describe('About split — pin 2: anchor survival', () => {
  it('the legacy deep-link set is exactly the old ?tab= grammar', () => {
    expect([...LEGACY_ABOUT_TABS].sort()).toEqual([...LEGACY_HANDBOOK_TABS].sort());
  });

  it('every legacy ?tab= link redirects to its section — never a 404, never the wrong page', () => {
    for (const tab of LEGACY_HANDBOOK_TABS) {
      const dest = destinationForLegacySearch(`?tab=${tab}`);
      const unit = ABOUT_UNITS.find((u) => u.legacyTab === tab);
      expect(dest.view, `?tab=${tab} page`).toBe(unit.view);
      // PLAIN LAST 3 (the chair's ruling (iii)): a link to an anchor behind a shut door lands on its page, not the anchor.
      expect(dest.hash, `?tab=${tab} anchor`).toBe(isPublished(unit.id) ? `#${unit.anchor}` : '');
    }
  });

  it('a bare /how-to, an unknown tab, and a malformed query all land on What this Is', () => {
    for (const search of ['', '?', '?tab=', '?tab=nope', '?x=1']) {
      expect(destinationForLegacySearch(search)).toEqual({ view: ABOUT_WHAT_VIEW, hash: '' });
    }
  });

  it('routes.js forwards every retired About URL (and the compare family) accordingly', () => {
    expect(redirectForView('about')).toEqual({ view: ABOUT_WHAT_VIEW, hash: '' });
    expect(redirectForView('howto', '?tab=faq'))
      .toEqual({ view: ABOUT_GUIDE_VIEW, hash: `#${anchorFor('faq')}` });
    for (const v of ['compare', 'compare-chatgpt', 'compare-worldographer', 'compare-kanka']) {
      expect(redirectForView(v), `${v} redirect`)
        .toEqual({ view: ABOUT_WHAT_VIEW, hash: `#${anchorFor('compare')}` });
    }
    // RULED-4 1.2: the retired Covenant lands on the Privacy page, the Bounty on About.
    expect(redirectForView('covenant')).toEqual({ view: 'privacy', hash: '' });
    expect(redirectForView('bounty')).toEqual({ view: ABOUT_WHAT_VIEW, hash: '' });
    // A live page must NEVER be treated as retired.
    expect(redirectForView(ABOUT_WHAT_VIEW)).toBe(null);
    expect(redirectForView(ABOUT_GUIDE_VIEW)).toBe(null);
  });

  it('the manifest matches the PUBLISHED anchor contract exactly', () => {
    // The independent side of the pin: manifest ⟷ literal contract. A typo in
    // either is a red, and a deliberate change must be made in both places —
    // which is the point, because these strings are live URL fragments.
    const fromManifest = Object.fromEntries(ABOUT_UNITS.map((u) => [u.id, [u.view, u.anchor]]));
    expect(fromManifest).toEqual({ ...PUBLISHED_ANCHORS });
  });

  it('What this Is RENDERS every PUBLISHED anchor assigned to it', async () => {
    const { container } = await renderWhatThisIs();
    for (const [id, [view, anchor]] of Object.entries(PUBLISHED_ANCHORS)) {
      if (view !== ABOUT_WHAT_VIEW) continue;
      expect(container.querySelector(`#${anchor}`), `${id}: missing section #${anchor}`).toBeTruthy();
    }
  });

  it('the Practical Guide RENDERS every PUBLISHED anchor assigned to it', async () => {
    const { container } = await renderGuide();
    for (const [id, [view, anchor]] of Object.entries(PUBLISHED_ANCHORS)) {
      if (view !== ABOUT_GUIDE_VIEW) continue;
      if (!isPublished(id)) continue; // PLAIN LAST 3 (the chair's ruling (iii)): an anchor behind a shut door is not published
      expect(container.querySelector(`#${anchor}`), `${id}: missing section #${anchor}`).toBeTruthy();
    }
  });

  it('each page renders ONLY its own anchors (a section cannot leak to both pages)', async () => {
    const what = (await renderWhatThisIs()).container;
    for (const [id, [view, anchor]] of Object.entries(PUBLISHED_ANCHORS)) {
      if (view === ABOUT_WHAT_VIEW) continue;
      expect(what.querySelector(`#${anchor}`), `${id} leaked onto What this Is`).toBeNull();
    }
    cleanup();
    const guide = (await renderGuide()).container;
    for (const [id, [view, anchor]] of Object.entries(PUBLISHED_ANCHORS)) {
      if (view === ABOUT_GUIDE_VIEW) continue;
      expect(guide.querySelector(`#${anchor}`), `${id} leaked onto the Practical Guide`).toBeNull();
    }
  });

  it('both pages are real, distinct routes with the paths the order named', () => {
    expect(viewToPath(ABOUT_WHAT_VIEW)).toBe('/about/what-this-is');
    expect(viewToPath(ABOUT_GUIDE_VIEW)).toBe('/about/guide');
    expect(viewToPath('about')).toBe('/about');
    // The parent "About" nav cell points at the default page (design §1 / §4).
    expect(NAV.find((n) => n.label === 'About').id).toBe(ABOUT_WHAT_VIEW);
  });
});

describe('About split — anchor survival, the SCROLL half', () => {
  // Surviving as a URL fragment is only half the promise: `history.replaceState`
  // performs no fragment navigation, and a cold load looks for the anchor before
  // React has rendered it. Without the hook, a translated deep link would land at
  // page top — the right page, the wrong place. These pins hold the landing.
  const withHash = async (hash, mount) => {
    const orig = window.location.pathname + window.location.search + window.location.hash;
    window.history.replaceState({}, '', `/about/x${hash}`);
    const scrolled = [];
    const proto = window.HTMLElement.prototype;
    const had = Object.prototype.hasOwnProperty.call(proto, 'scrollIntoView');
    const prev = proto.scrollIntoView;
    proto.scrollIntoView = function scrollIntoViewStub() { scrolled.push(this.id); };
    // jsdom's rAF is real but ASYNC, and under a loaded parallel run the event
    // loop can starve well past any fixed sleep — a `setTimeout(30)` here failed
    // in a 11-worker full-suite run while passing every time in isolation, which
    // is a flaky pin, not a finding. POLL for the effect instead of guessing a
    // duration: the assertion still fails fast on a genuinely unwired hook
    // (it just waits out the deadline first).
    try {
      await mount();
      const deadline = Date.now() + 3000;
      while (scrolled.length === 0 && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 10));
      }
      // One extra beat so a WRONG extra scroll would still be observed by the
      // negative cases below rather than racing past them.
      await new Promise((r) => setTimeout(r, 20));
    } finally {
      if (had) proto.scrollIntoView = prev; else delete proto.scrollIntoView;
      window.history.replaceState({}, '', orig);
    }
    return scrolled;
  };

  it('the Practical Guide scrolls a translated ?tab= deep link onto its section', async () => {
    const scrolled = await withHash(`#${anchorFor('faq')}`, renderGuide);
    expect(scrolled).toContain(anchorFor('faq'));
  });

  it('What this Is scrolls the /compare* destination onto the positioning ladder', async () => {
    const scrolled = await withHash(`#${anchorFor('compare')}`, renderWhatThisIs);
    expect(scrolled).toContain(anchorFor('compare'));
  });

  it('a retired or unknown fragment is a no-op, never a throw and never a jump', async () => {
    const scrolled = await withHash('#no-such-section', renderGuide);
    expect(scrolled).toEqual([]);
  });

  it('no fragment at all scrolls nothing (the plain page visit)', async () => {
    const scrolled = await withHash('', renderGuide);
    expect(scrolled).toEqual([]);
  });
});

describe('About split — pin 3: header parity (ONE header writer)', () => {
  // The five standalone page families named by design §2 — the About family is
  // joining the grammar the other four already share.
  const PAGE_FAMILIES = [
    'src/components/CompendiumPanel.jsx',
    // RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): GalleryPage left this list for the site grammar's head (below).
    'src/components/SettlementsPanel.jsx',
    // AboutWhatThisIs.jsx (What this Is) left this list with SITE-PAGE ABOUT: GRAMMAR_HEAD_PAGES below holds it.
    // HowToUse.jsx (the Guide) left this list by the seventeenth chair's ruling 3: it is composed in the site
    // grammar and its head is the grammar's. GRAMMAR_PAGES below holds it.
  ];
  // THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08: About ceases to use
  // primitives/Page and PageHeader, as the legal frame did). What this Is is held instead to the
  // grammar's head, the one writer of its h1: `.sg-head` with exactly one <h1>, no PageHeader beside it.
  const GRAMMAR_HEAD_PAGES = ['src/components/about/AboutWhatThisIs.jsx'];

  // RE-CAST BY RENDER (SITE-PAGE GALLERY 5, 2026-12-09, the chair's ruling on the reader's finding 2.2): the Gallery's
  // list is composed in the grammar, so it is held to the chair's head ruling as What this Is is (below): the list
  // renders one h1, inside the page's head, and no other; and it renders no shared page header.
  // AMENDED (SITE-PAGE GALLERY 6, 2026-12-09, the reader AMENDS CHECK 1, row 2.2): the old arm's "ONE head" is back,
  // counted in the render; and the negative holds for the shared page header IMPORTED OR RENDERED anywhere in the
  // list. BY THE RENDERED TREE where it can be: `probe` counts every render of the header, from any file, in the page
  // as rendered here. BY SOURCE where it must be: one render shows one state (the desk, the Settlements tab, no
  // results), so a header imported for a state not reached here (the phone, an empty or failed list) is read in the
  // source of every file of the list's own (`galleryListFiles`, above).
  // AMENDED AGAIN (SITE-PAGE GALLERY 7, 2026-12-09, the reader AMENDS CHECK 2, row 2.2): (i) the count is read in
  // EVERY state the list has, the desk and the phone (`phone`, above), so a second head written on a phone alone is
  // red; (ii) the source negative reads the shared header's module path in ANY writing (either quote, a backtick, a
  // comment, with or without the extension, under any local name: the import is what is forbidden) and `<PageHeader`;
  // it reads at least all the old arm read (`/primitives\/PageHeader\.jsx|<PageHeader\b/`, any quote), and the arm
  // proves it on the old arm's forms and the lost one before it reads the files.
  it('the Gallery: ONE grammar head, one h1 in it and no other h1, in the desk state and the phone state, and no shared page header imported or rendered anywhere in the list, in any writing', async () => {
    const RealOrProbe = (await import('../../src/components/primitives/PageHeader.jsx')).default;
    probe.pageHeaderRenders = 0;
    render(<RealOrProbe title="probe" />);
    expect(probe.pageHeaderRenders, 'the probe counts a render of the shared page header').toBe(1);
    cleanup();
    const Page = (await import('../../src/components/GalleryPage.jsx')).default;
    const STATES = [
      { name: 'desk', on: false, mark: 'aside.gx-side' },
      { name: 'phone', on: true, mark: 'details.gx-phonefilters' },
    ];
    for (const state of STATES) {
      phone.on = state.on;
      probe.pageHeaderRenders = 0;
      try {
        const { container } = render(<Page onNavigate={() => {}} />);
        expect(container.querySelector(state.mark), `the ${state.name} state is the one rendered`).toBeTruthy();
        const heads = container.querySelectorAll('.sg-head');
        expect(heads, `the page writes ONE grammar head (${state.name})`).toHaveLength(1);
        expect(heads[0].querySelectorAll('h1'), `.sg-head holds exactly one h1 (${state.name})`).toHaveLength(1);
        expect(container.querySelector('.gx-results'), `the list itself is rendered (${state.name})`).toBeTruthy();
        expect(container.querySelectorAll('h1'), `the page renders no other h1 (${state.name})`).toHaveLength(1);
        expect(probe.pageHeaderRenders, `the list renders no shared page header, from any file (${state.name})`).toBe(0);
      } finally {
        phone.on = false;
        cleanup();
      }
    }
    const src = read(GALLERY_PAGE);
    expect(src, 'GalleryPage renders the grammar\'s head').toMatch(/className="sg-head"/);
    const SHARED_HEADER = /primitives\/PageHeader\b|<PageHeader\b/;
    for (const form of [
      "import PageHeader from '../primitives/PageHeader.jsx';",
      'import PageHeader from "../primitives/PageHeader.jsx";',
      'import Masthead from "./primitives/PageHeader.jsx";',
      'import Masthead from `./primitives/PageHeader`;',
      "const M = lazy(() => import('./primitives/PageHeader'));",
      '// primitives/PageHeader.jsx',
      '<PageHeader title="x" />',
    ]) expect(form, 'the negative reads the shared header in this writing').toMatch(SHARED_HEADER);
    const files = galleryListFiles();
    expect(files, 'the walk reaches the page, the list and its filters').toEqual(expect.arrayContaining([
      GALLERY_PAGE, 'src/components/gallery/GalleryList.jsx', 'src/components/gallery/GallerySidebar.jsx',
    ]));
    for (const f of files) {
      const text = read(f);
      expect(text.length, `${f} is read`).toBeGreaterThan(0);
      expect(text, `${f} neither imports nor renders the shared page header, in any writing`).not.toMatch(SHARED_HEADER); // anchored: the walk is asserted to reach the list's files just above, each file is read non-empty, and SHARED_HEADER is proved on every form it must read
    }
  });

  it('every page family consumes primitives/PageHeader', () => {
    for (const f of PAGE_FAMILIES) {
      expect(read(f), `${f} must import PageHeader`).toMatch(/import PageHeader from '[^']*primitives\/PageHeader\.jsx'/);
      expect(read(f), `${f} must render <PageHeader`).toMatch(/<PageHeader\b/);
    }
  });

  // RE-CAST BY THE CHAIR'S RULING (the seventeenth chair, 2026-12-08, for every page composed in the grammar): the
  // page's head is the grammar's (`.sg-head` holds exactly one h1, and the page renders no other h1), and the page
  // does not render the shared page header.
  it('What this Is: its head is the grammar\'s (one h1, in .sg-head, no other) and it renders no shared page header', async () => {
    const { container } = await renderWhatThisIs();
    const head = container.querySelector('.sg-head');
    expect(head, 'the grammar\'s head').toBeTruthy();
    expect(head.querySelectorAll('h1'), '.sg-head holds exactly one h1').toHaveLength(1);
    expect(container.querySelectorAll('h1'), 'the page renders no other h1').toHaveLength(1);
    for (const f of GRAMMAR_HEAD_PAGES) {
      const src = read(f);
      expect(src, `${f} renders the grammar's head`).toMatch(/className="sg-head"/);
      expect(src, `${f} does not render the shared page header`).not.toMatch(/primitives\/PageHeader\.jsx|<PageHeader\b/); // anchored: the head is asserted present just above
    }
  });

  // THE LIVENESS ANCHOR for every source scan below (the vacuous-negative class).
  // A source-scan negative is TRUE for two reasons — the file really is free of
  // the forbidden markup, or `read(f)` drifted out from under the test (the file
  // was renamed, moved, or emptied) and the scan now searches nothing. The second
  // reading survives forever and silently. Each file therefore names a POSITIVE
  // token it is SUPPOSED to contain, asserted first: the token is JSX in the same
  // module, so it travels exactly the path a stray <h1> or <Disclosure> would and
  // vanishes under the same drift. A hardcoded constant the renderer never emits
  // would re-introduce the vacuity one level up, so each anchor is real markup.
  const LIVE_ANCHOR = Object.freeze({
    'src/components/about/AboutWhatThisIs.jsx': /className="sg-head"/,
    'src/components/HowToUse.jsx': /className="sg-head"/,
    'src/components/about/CompareSection.jsx': /<h2[\s>]/,
    'src/components/howto/AboutManifesto.jsx': /<h2[\s>]/,
  });

  /** Read a scanned source, proving it is LIVE before any negative is asked of it. */
  const readLive = (f) => {
    const src = read(f);
    expect(
      src,
      `LIVENESS ANCHOR: ${f} does not contain the markup it is supposed to render`
      + ` (${LIVE_ANCHOR[f]}). Every negative below would pass vacuously against an`
      + ` empty or drifted read — fix the path or the component, never the assertion.`,
    ).toMatch(LIVE_ANCHOR[f]);
    return src;
  };

  it('the About pages roll NO lookalike header markup of their own', () => {
    // The projection-as-second-truth class applied to chrome: a hand-rolled <h1>
    // beside the shared header is how a "shared" idiom quietly forks. The pages
    // may render section h2/h3; the h1 belongs to PageHeader alone.
    // What this Is writes its h1 in the grammar's head: the arm above holds it to exactly one.
    // The Guide writes its h1 in the grammar's head: GRAMMAR_PAGES below holds it to exactly one.
    for (const f of [
      'src/components/about/CompareSection.jsx', 'src/components/howto/AboutManifesto.jsx']) {
      const src = readLive(f);
      // anchored: readLive() just proved this source renders its own PageHeader/h2 markup, so an absent <h1> is a real exclusion and not an empty read.
      expect(src, `${f} must not hand-roll an <h1>`).not.toMatch(/<h1[\s>]/);
    }
  });

  it('the retired accordion machinery is gone from the About family', () => {
    // Design §0.2: the collapsing cards are REMOVED, headers and all.
    // ANCHORED on the import + the element, never the bare word — a docstring
    // that EXPLAINS the removal must not read as the thing it removed (the
    // unanchored-extractor class: the prose gets matched instead of the code).
    for (const f of ['src/components/HowToUse.jsx', 'src/components/about/AboutWhatThisIs.jsx']) {
      const src = readLive(f);
      // anchored: readLive() proved the source is live markup, so "no Disclosure import" measures REMOVAL rather than a read() that found nothing to search.
      expect(src, `${f} still imports Disclosure`).not.toMatch(/^import .*Disclosure\.jsx';$/m);
      // anchored: same readLive() liveness anchor — a drifted or empty source reds there, never silently here.
      expect(src, `${f} still renders <Disclosure`).not.toMatch(/<Disclosure\b/);
      // anchored: same readLive() liveness anchor — a drifted or empty source reds there, never silently here.
      expect(src, `${f} still renders a tab strip`).not.toMatch(/role="tab"/);
    }
  });

  // THE GRAMMAR'S HEAD (the seventeenth chair's ruling 3, 2026-12-08: one form for every page of the family
  // composed in the site grammar). Such a page's head is the grammar's: `.sg-head` holds exactly one h1 and the
  // page renders no other h1; and the page does not render the shared page header (primitives/PageHeader).
  // One entry per page: its source and its mount.
  const GRAMMAR_PAGES = Object.freeze({
    'src/components/HowToUse.jsx': renderGuide,
  });

  it('a page composed in the grammar: its head is the grammar\'s, and it renders no shared page header', async () => {
    for (const [f, mount] of Object.entries(GRAMMAR_PAGES)) {
      const { container, unmount } = await mount();
      const h1s = [...container.querySelectorAll('h1')];
      expect(h1s.length, `${f}: the page renders exactly one h1`).toBe(1);
      expect(container.querySelectorAll('.sg-head h1').length, `${f}: .sg-head holds the one h1`).toBe(1);
      expect(h1s[0].parentElement.classList.contains('sg-head'), `${f}: the h1 is the grammar head's own`).toBe(true);
      unmount();
      const src = readLive(f);
      // anchored: readLive() proved the source renders the grammar's head, so an absent PageHeader is a real exclusion.
      expect(src, `${f} still imports PageHeader`).not.toMatch(/^import PageHeader from /m);
      // anchored: same readLive() liveness anchor.
      expect(src, `${f} still renders <PageHeader`).not.toMatch(/<PageHeader\b/);
    }
  });
});

describe('About split — pin 4: heading-tree sanity (the a11y floor)', () => {
  /** Levels of every heading in document order. */
  const levels = (container) =>
    [...container.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((el) => Number(el.tagName[1]));

  for (const [name, mount] of [['What this Is', renderWhatThisIs], ['Practical Guide', renderGuide]]) {
    it(`${name}: exactly one h1, and no skipped levels`, async () => {
      const { container } = await mount();
      const ls = levels(container);
      expect(ls.filter((l) => l === 1).length, `${name} h1 count`).toBe(1);
      expect(ls[0], `${name} must OPEN with its h1`).toBe(1);
      let deepest = 1;
      for (const l of ls) {
        expect(l, `${name} skips a heading level (…${deepest} → ${l})`).toBeLessThanOrEqual(deepest + 1);
        deepest = Math.max(deepest, l);
      }
    });
  }
});

describe('About split — §3 the in-page section nav (the MAY, ruled BUILD)', () => {
  // Design §3: "each page MAY carry the standard in-page section nav IF the
  // Compendium pattern has one (match, never invent)". It has one — the hub-card
  // grid of real, anchor-carrying hrefs in compendium/CompendiumDashboard.jsx —
  // and the Practical Guide is a long flat page, so the glance layer is built.
  //
  // What this Is deliberately has NO nav: it is three components deep and renders
  // two sections, so a table of contents longer than the page it indexes would be
  // furniture, not legibility. Recorded, not forgotten.

  it('the guide lists EVERY one of its sections, in reading order, and no others', async () => {
    const { container } = await renderGuide();
    const hrefs = [...container.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    // PLAIN LAST 3 (the chair's ruling (iii)): the list of published anchors reads the doors' record.
    expect(hrefs).toEqual(publishedUnitsForView(ABOUT_GUIDE_VIEW).map((u) => `#${u.anchor}`));
  });

  /**
   * The nav's links, with the COUNT asserted first.
   *
   * A `for (const a of querySelectorAll('nav a'))` body proves nothing when the
   * selector matches nothing: delete the nav and every per-link assertion below
   * passes on zero iterations. (This is not hypothetical — an executed negative
   * control caught exactly that shape here before this guard existed.) The
   * expected count comes from the manifest, which is the independent side.
   */
  const navLinks = (container) => {
    const links = [...container.querySelectorAll('nav a')];
    expect(
      links.length,
      'LIVENESS ANCHOR: the guide rendered no section-nav links at all, so every'
      + ' per-link assertion below would pass over an empty list.',
    ).toBe(publishedUnitsForView(ABOUT_GUIDE_VIEW).length);
    return links;
  };

  it('every nav link targets a section the page really renders', async () => {
    // The nav and the sections both read the manifest, so this is the DOM-side
    // check that the manifest's promise is kept in both directions at once.
    const { container } = await renderGuide();
    for (const a of navLinks(container)) {
      const id = a.getAttribute('href').slice(1);
      expect(container.querySelector(`#${id}`), `nav links #${id}, which no section renders`).toBeTruthy();
    }
  });

  it('each nav label is the manifest\'s name for the section it points at (no second truth)', async () => {
    // The nav introduces a SECOND place the section's name is written. Bind the two
    // so a renamed heading cannot leave a stale label in the table of contents. RE-AIMED (2026-12-25): a button holds one to three words, so
    // a longer heading has its true shorter name in the manifest (`short`), beside the heading it stands for.
    const { container } = await renderGuide();
    for (const a of navLinks(container)) {
      const id = a.getAttribute('href').slice(1);
      const heading = container.querySelector(`#${id}`).querySelector('h2');
      expect(heading, `#${id} has no h2 to label`).toBeTruthy();
      const unit = publishedUnitsForView(ABOUT_GUIDE_VIEW).find((u) => u.anchor === id);
      expect(heading.textContent, `#${id}: the section prints the manifest's heading`).toBe(unit.heading);
      expect(a.textContent, `nav label for #${id}`).toBe(unit.short || heading.textContent);
    }
  });

  /**
   * THE ROW IS THE SECTION'S NAME ALONE (STRICT I 1, the strict pass, 2026-12-16; the reader's C3 and W1). The index's
   * second line, `SECTION_BLURBS`, is gone: each section's heading is now a task that reads alone, and the line beside
   * it said the heading again. The two pins that held that table moved with it: the link's whole text is its section's
   * heading, for every published unit, and the row carries no second line. navLinks() proves the rows exist first.
   */
  it('each button is its section\'s name, exactly, for every unit of the guide\'s manifest', async () => {
    const { container } = await renderGuide();
    const byAnchor = new Map(publishedUnitsForView(ABOUT_GUIDE_VIEW).map((u) => [u.anchor, u]));
    for (const a of navLinks(container)) {
      const unit = byAnchor.get(a.getAttribute('href').slice(1));
      expect(unit, `index row ${a.getAttribute('href')} is not a manifest unit`).toBeTruthy();
      expect(a.textContent, `#${unit.anchor} index row`).toBe(unit.short || unit.heading);
      expect(a.textContent.split(' ').length, `#${unit.anchor}: one to three words`).toBeLessThanOrEqual(3);
    }
  });

  it('no index row carries a second line (the row is the name alone)', async () => {
    const { container } = await renderGuide();
    for (const a of navLinks(container)) {
      expect(a.children.length, `${a.getAttribute('href')} carries a second line`).toBe(0);
    }
    // RE-AIMED (2026-12-25): the buttons stand in one row, which holds them and nothing else.
    const row = container.querySelector('nav .sg-jump-row');
    expect(row.textContent).toBe(navLinks(container).map((a) => a.textContent).join(''));
  });

  it('the nav lands its target CLEAR of the sticky header, the way the Compendium does', async () => {
    // App's header (the owner's arrow painting, 2026-09-16) is `position:'sticky',
    // top:0` with the feather hanging below it, so a bare fragment jump parks the
    // section heading UNDERNEATH it. The Compendium answers this with scroll-margin-top,
    // and its ANCHOR_SCROLL_MARGIN is a re-export of this very token rather than a
    // matching literal, so the About pages, the Compendium and the dossier share ONE
    // offset: the painted header and hang (ARROW_CLEAR, which scales with the page) plus
    // one gutter.
    //
    // ⚠️ ASSERT THE DERIVATION, NEVER THE SUM (v2 directive §1). This pin used to
    // read `.toBe('84px')`, which is a pin on the arithmetic of the day: when the
    // shaft slimmed from 60 to 48 it would have failed an edit that was CORRECT and
    // would have passed one that quietly hardcoded 84 back into a component. Naming
    // ANCHOR_OFFSET means the expectation moves with the header, which is the only
    // behaviour that makes this a guard rather than a tripwire.
    const { container } = await renderGuide();
    expect(ANCHOR_OFFSET, 'the token must stay DERIVED, not respelled')
      .toBe(`calc(${ARROW_CLEAR} + ${SP.xxl}px)`);
    for (const u of publishedUnitsForView(ABOUT_GUIDE_VIEW)) {
      const el = container.querySelector(`#${u.anchor}`);
      expect(el.style.scrollMarginTop, `#${u.anchor} scroll margin`).toBe(ANCHOR_OFFSET);
    }
  });
});

describe('About split — the anchor landing, on the OTHER page', () => {
  /**
   * THE SAME DEFECT, THE PAGE THE GUIDE'S PIN COULD NOT SEE.
   *
   * /about/what-this-is publishes SEVEN anchors and none of them carried a scroll
   * margin: six manifesto bands (howto/AboutManifesto.jsx) plus the positioning
   * ladder (about/CompareSection.jsx). Every one is a landing the product actively
   * sends readers to — the six are live URL fragments, and the whole /compare* family
   * redirects onto #how-we-compare — so each was arriving with its <h2> under the
   * sticky ribbon: the right page, the right scroll position, an invisible heading.
   *
   * The guide's pin above could never have caught it: it iterates that page's units
   * only. This pin is its twin, and it names the OWNING COMPONENT of each anchor so a
   * failure says which file lost its margin rather than only which URL broke.
   */
  const OWNER = Object.freeze({
    'what-this-is': 'howto/AboutManifesto.jsx',
    'the-premise': 'howto/AboutManifesto.jsx',
    // ABOUT-CURRENT A1 (2026-11-10), the owner's "for everyone at the table" section.
    'for-everyone-at-the-table': 'howto/AboutManifesto.jsx',
    'when-time-passes': 'howto/AboutManifesto.jsx',
    'how-it-works': 'howto/AboutManifesto.jsx',
    'who-we-are': 'howto/AboutManifesto.jsx',
    'examine-it': 'howto/AboutManifesto.jsx',
    'how-we-compare': 'about/CompareSection.jsx',
  });

  it('every What this Is anchor lands CLEAR of the sticky header', async () => {
    const units = unitsForView(ABOUT_WHAT_VIEW);
    // LIVENESS: the loop below is vacuous over an empty unit list, and the OWNER
    // table is a second truth about which components render these anchors — bind
    // both to the manifest before asking anything of the DOM.
    expect(units.map((u) => u.anchor).sort(), 'the page\'s anchor set').toEqual(Object.keys(OWNER).sort());
    const { container } = await renderWhatThisIs();
    for (const u of units) {
      const el = container.querySelector(`#${u.anchor}`);
      expect(el, `#${u.anchor} is not rendered at all`).toBeTruthy();
      expect(
        el.style.scrollMarginTop,
        `#${u.anchor} (rendered by ${OWNER[u.anchor]}) has no anchor scroll margin —`
        + ` a deep link to it parks the heading under the sticky header`,
      ).toBe(ANCHOR_OFFSET);
    }
  });

  it('both pages land on the SAME measurement (one token, not two spellings)', async () => {
    // The two pages are three components deep between them; the only thing keeping
    // their landings equal is that they read one exported token. Assert the equality
    // itself, so a future edit that hardcodes 84 on one side reds here even while
    // both per-page pins above stay green.
    const guide = (await renderGuide()).container;
    const guideMargins = publishedUnitsForView(ABOUT_GUIDE_VIEW)
      .map((u) => guide.querySelector(`#${u.anchor}`).style.scrollMarginTop);
    cleanup();
    const what = (await renderWhatThisIs()).container;
    const whatMargins = unitsForView(ABOUT_WHAT_VIEW)
      .map((u) => what.querySelector(`#${u.anchor}`).style.scrollMarginTop);
    expect(new Set([...guideMargins, ...whatMargins]), 'one measurement across both pages')
      .toEqual(new Set([ANCHOR_OFFSET]));
  });
});

// ⛔ THE ORPHAN-ROUTE SWEEP (2026-09-18). /covenant, /bounty and /screen were
// declared public routes that NOTHING linked to outside lib/routes.js, and two of
// the three had a routes.js comment calling them "footer-linked" while no footer
// carried them. The About family is where the trust pages belong, and the Guide is
// where a keeper looks a surface up, so these are the doors that were cut. Each arm
// carries its own non-vacuity control: the page must have rendered real prose.
describe('About split — the trust pages the About family opens', () => {
  it('the What this Is page links neither retired trust page (RULED-4, 1.2)', async () => {
    // /covenant and /bounty are retired by RULED-4; About's band and close no longer point at them.
    const { container } = await renderWhatThisIs();
    expect(container.textContent.length, 'the page rendered almost nothing').toBeGreaterThan(400);
    const hrefs = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    expect(hrefs, 'the page lost its link to the operation registry').toContain('/compendium?tab=operations');
    expect(hrefs).not.toContain('/covenant');  // anchored: the registry link is asserted present in the same list just above
    expect(hrefs).not.toContain('/bounty');  // anchored: the registry link is asserted present in the same list just above
  });

  // RE-AIMED (CURES LOOK B 3, unit (63); the chair's ruling of 11:18 UTC on 2026-12-16): the DM Screen is hidden for release,
  // its address leading to the Library (lib/routes.js redirectForView), so the Guide no longer links it.
  it('the Practical Guide links no hidden DM Screen and names canon in the living-world section', async () => {
    const { container } = await renderGuide();
    expect(container.textContent.length, 'the guide rendered almost nothing').toBeGreaterThan(400);
    const hrefs = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    expect(hrefs.length, 'the guide rendered no links at all').toBeGreaterThan(0);
    expect(hrefs, 'the guide links the hidden DM Screen').not.toContain('/screen');  // anchored: the guide's links are asserted present just above

    // The guide described the Realm, the chronicle and advancing time without ever
    // naming the act that puts a settlement there. The sentence lives in the
    // section the act unlocks, so it is asserted inside THAT section, not the page.
    const living = container.querySelector(`#${anchorFor('living')}`);
    // PLAIN LAST 3 (the chair's ruling (iii)): while the Realm is shut the section is not drawn; its canon sentence is
    // asserted with the door opened (tests/components/doorsGuideHowToUse.test.jsx).
    if (!isPublished('living')) { expect(living, 'the living world is drawn behind a shut door').toBeNull(); return; }
    expect(living, 'the living-world section is gone').toBeTruthy();
    expect(living.textContent).toMatch(/canon/);
    expect(living.textContent).toMatch(/Library/);
  });
});

describe('About split — pin 5: the About ▾ dropdown (DEFERRED, with reason)', () => {
  // DEFERRED — DOCUMENTED, NOT A BUG TO RE-FIND. Design §4/§5's fifth pin asserts
  // the dropdown's three items (What this Is · Practical Guide · Founders) are
  // present, ordered and routed. §6 sequences that work AFTER LD-5's dropdown
  // machinery exists, and at this commit it does NOT: the desktop ribbon renders
  // one flat <button> per NAV cell, and NO NAV-RIBBON DROPDOWN EXISTS.
  // (Precisely that, not "no menu layer at all" — the estate does have real menus,
  // e.g. components/AccountMenu.jsx and townMap/SettlementMapExportMenu.jsx. What
  // is missing is the RIBBON dropdown grammar, which is exactly LD-5's subject.
  // The ribbon's own file is moving under LD-2, so the claim is deliberately made
  // about the ribbon rather than about whichever module currently holds it.)
  // Building a one-off About menu here would fork the grammar LD-5 exists to create.
  //
  // What CAN be pinned today is that every item LD-5 will hang off About is
  // already a real, routable destination — so LD-5 becomes pure chrome work.
  it('all three future dropdown targets are real routes today', () => {
    for (const view of [ABOUT_WHAT_VIEW, ABOUT_GUIDE_VIEW, 'founders']) {
      expect(isKnownView(view), `${view} must be routable`).toBe(true);
      expect(ROUTES.find((r) => r.view === view).path, `${view} path`).toMatch(/^\//);
    }
    expect(viewToPath('founders')).toBe('/founders');
  });

  it('the ribbon still exposes About as ONE cell until LD-5 lands', () => {
    // Guards the interim state: exactly one About nav cell, pointing at the
    // default page. When LD-5 lands, this expectation is what it amends.
    expect(NAV.filter((n) => n.label === 'About').length).toBe(1);
  });
});
