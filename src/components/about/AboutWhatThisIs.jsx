/**
 * about/AboutWhatThisIs.jsx — /about/what-this-is. THE CONCEPTUAL HALF.
 *
 * One of the two pages the About accordion split into (docs/DESIGN_ABOUT_PAGES.md).
 * This is the trust page: the thesis, the philosophy ladder, THE COVENANT, the
 * mechanism in dependency order, the AI boundary, the audit invitation — plus the
 * positioning ladder ("How We Compare"), which crossed the split because it argues
 * about what the simulator IS rather than teaching how to drive it.
 *
 * The operational half lives at /about/guide (components/HowToUse.jsx).
 *
 * THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08; the roadmap's
 * 4.I1): a reading page on the ground called the wash, composed as the legal frame is
 * (`legal/LegalPage.jsx`): the root `.sg`, the reading sheet, the grammar's head (the
 * small capitals line the page printed before, the title, the line under it), each
 * section under the grammar's rule. It ceased to use primitives/Page and PageHeader
 * as the legal frame did; the one h1 is the head's, and a source-scan pin holds that
 * (tests/components/aboutSplit.test.jsx, pin 3). The view is listed in VIEW_GROUNDS
 * (config/pageBackgrounds.js) under its own outline, `about`; the stylesheets arrive
 * with this page's chunk, never with the landing's first paint.
 *
 * §3 DE-COLLAPSING: nothing here collapses. The bands are plain sections in the old
 * expanded reading order, each with a stable `id` from aboutMapping.js, under one
 * h1 (the page header) → h2 (section) → h3 (sub-point) tree. The accordion's
 * heading semantics were card-local; this is the a11y upgrade it never allowed.
 *
 * ZERO EAGER. Lazy route (AppViews registers it via lazy()).
 */
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-about.css';
import '../../styles/aboutPage.css';
import AboutManifesto from '../howto/AboutManifesto.jsx';
import CompareSection from './CompareSection.jsx';
import useAboutHashScroll from './useAboutHashScroll.js';

export default function AboutWhatThisIs() {
  // A translated deep link (/how-to?tab=compare → …#how-we-compare) must LAND on
  // its section; replaceState does no fragment navigation on its own.
  useAboutHashScroll();
  // The title is the retired hero band's h1, promoted into the page's head: the
  // split gives every About page exactly ONE h1, and it is this one.
  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          <div className="sg-kicker">What this is</div>
          <h1>A settlement that remembers what your players did to it.</h1>
          <p className="sg-deck">A deterministic world simulator, and how it works.</p>
        </div>
        <AboutManifesto />
        <CompareSection />
      </div>
    </div>
  );
}
