# Links: which picture a shared link carries (lane/links-2026-12-26)

The mark in an address is `card=dark`; the light look has none (src/lib/cardMark.js).

## What does not work, or waits for something

1. PAGES WITH A FILE OF THEIR OWN KEEP THE CARD BY DAY: /forge, /pricing, /compendium and its pages, /about/what-this-is, /about/guide, /founders, /first-hundred,
   /roadmap, /terms, /privacy, the Gallery's collections. Vercel serves a file before any rewrite ("precedence is given to the filesystem prior to
   rewrites being applied", vercel.com/docs/project-configuration/vercel-json), so the one rewrite never sees them. Their address takes the mark all the
   same, harmlessly, and would work the day the server can answer. A cure needs the build or a middleware; neither was in this lane's order.
2. THE FORM OF THE FUNCTIONS, TO BE LOOKED AT ON THE LIVE SITE. All four files of api/ exported a plain `handler(request)`. Vercel documents two web forms only
   (a default export with `fetch`, or named GET, POST...). In Vercel's own package (@vercel/node 44.0.0, bundling-handler.js) a plain default function is
   called with Node's request and response: run through that code, gallery-meta and meta-shell answered 500 "Invalid URL" and release never answered. The two
   functions of this lane have the documented form now. api/release.js and api/csp-report.js are not this lane's and are as they were.
3. THE ORDER OF THE RELEASE. Before this lane goes live two things must be live: /og-craft-night.png, and the `og-image` function that reads `look=night` and
   draws for a private link. Without them every marked card names a missing picture, and BY DAY TOO a settlement without a picture of its maker's gets the old
   drawn card (a private link the site's plain card) where it had its painting. The function also has one budget for all, and past it answers with the site's card.
   Then, right after the deploy, open /home?card=dark and /gallery?card=dark: by night a reload of /home is answered by a function, no longer by a file. If
   either is not a 200, take the one rewrite with `has` out of vercel.json: the pages are served as before and nothing else changes.
4. Not proven on Vercel itself, only as in "The proof" below. Two things its documents leave open: whether a plain `has` value is met whole (the function reads
   the mark again, so anything else gets the shell unchanged), and that the visitor's own query is added to a rewrite's destination. The page rewrite does not
   need the second; /gallery/<slug>?card=dark does, as /gallery?slug=<slug> has always done.
5. Before the reader's first touch, or before the lazy part of the page has come, a page shared by the browser's own button goes out in the light look.
6. As it was, not touched: on /gallery?slug=<private link> the living page's canonical is /gallery, so an iPhone's share button hands out the Gallery there and
   not the private link; the site's own button hands out the link. After a payment turned back at the bare address the page stays at "/" as Forge.
7. The living page's own og:image stays the card by day (nobody but a script-running crawler reads it, and that one sees no mark).

## What stands

- The server (api/_galleryMeta.js, api/_metaShell.js, api/gallery-meta.js, api/meta-shell.js, vercel.json): the maker's picture, else the drawn card in the look
  of the address, else the bare painting, else the site's card. 1200 x 630 is said of a drawn card and of the site's, of nothing else. og:url carries the mark,
  the canonical never. A private link stays out of every index and shared cache. src/lib/seoDossier.js names the same picture (by day).
- The buttons (src/lib/publicAddress.js): share settings (public, private), the maker's sharing page, the map's sharing, "Share" on a settlement and on the
  Gallery's cards, the Realm's link for the desk. Text shown on a page has no mark. The mails and the referral are as they were; no reason was found to change them.
- The bar (src/lib/barMark.js): address, canonical and og:url of the living page, after the first pointerdown, keydown or touchstart, by history.replaceState with
  the entry's own state. By night the front door's canonical is /home?card=dark, for "/" is a file. Left alone whole: every page that is not for a search
  engine, "/", a query with any part but card, slug and utm_*, a hash that is not the plain name of a part of the page.
- The router takes a marked address for the same page (no second step), and the sign-in sheet does not start again when the mark comes or goes.

## What the browsers share (looked up on 2026-12-26)

1. iPhone, Safari, the share button: the page's canonical, without the part after the #. Developers' tests, iOS 16 (danburzo.ro/canonical-sharing, bugs.webkit.org/show_bug.cgi?id=250317).
2. Whether it reads the canonical as served or as the page has changed it is not documented by Apple. Best hint for the living one: Discourse cured stale
   shares by rewriting og:url and og:title in the page (github.com/discourse/discourse/pull/11699). So both are kept. NO TEST ON iOS 26 OR LATER WAS FOUND.
3. iPhone, Safari, copying out of the address bar: the bar's address (one user's report, iOS 18.4).
4. iPhone, Chrome: the living canonical (Chromium source, canonical_url_retriever.mm); "Copy link" on the bar: the bar's address.
5. Android, Chrome from 149 (June 2026): the bar's address (Chromium source, ShareDelegateImpl.java). From 64 to 148: the living canonical (GetCanonicalUrlForSharing).
6. Android, Chrome, the copy sign in the bar: the bar's address (EditUrlSuggestionProcessor.java).
7. Desk, Chrome, the bar and "Copy link" in its menu: the bar's address (omnibox_text_util.cc; browser_commands.cc, CopyURL).
8. iMessage: the preview is fetched from the server, no script is run (Apple, TN3156), so it sees the served head: the mark in the address decides.
9. So it works for certain where the bar is shared (Chrome on a desk and on Android, every copy out of a bar), and in Chrome on an iPhone.
10. For Safari's share button on an iPhone it is likely and not certain. One look at a real phone settles it: dark look, touch the page, Share, Copy, paste.

## The proof, and how to run it again

- Tests: tests/build/injectGalleryMeta.test.js, tests/build/metaShell.test.js, tests/lib/cardMark.test.js, tests/lib/barMark.test.js, tests/lib/seo.test.js.
  Set to the new truth: four lines that held the bare painting where the drawn card now stands. The new cases are red on ddcceed445.
- `npm run build`, then `node docs/chair/2026-12-26/twenty-eighth/links-proof/serve.mjs` (files first, then vercel.json's rewrites, the two functions, a
  made-up database); in another window `node .../links-proof/heads.mjs` (27 addresses with and without the mark) and `node .../links-proof/walk.mjs desk`
  and `... phone` (each walk by day and by night, held against each other: pages, steps, state, errors).
- Two fresh readers read it. The first found a dollar sign in an address or a name read as an order by the head's writer (cured, tested) and nothing that breaks
  a sign-in, a payment's return, Back, a reload or the search engines' view; the second found no button or file that hands out an address without the mark.
- vercel.json through Vercel's own package (@vercel/routing-utils, not added to the site): files, the Gallery's two, the marked page, the last one, in that order.

## Red before this lane and red still (each run on ddcceed445 in a second worktree)

- tests/build/vendorPdfLazy.test.js, four sizes. Of these the first load is a little of this lane's: 375,273 to 375,530 bytes gzip (limit 373,999) and
  314,708 to 315,079 Brotli (limit 313,994); the other two did not move.
- tests/build/generationWorkerLazy.test.js (the worker's size), tests/components/phoneChromeFloor.census.test.js (two), tests/lint/generationForkRegistry.contract.test.js (A2).
- tests/lint/appVoice.walker.test.js (four lines), tests/lint/newsVoiceContract.walker.test.js (its count of introductions).

The close: 256 test files by name, red only as listed here, and once under load the case "Cnocby" of tests/security/sampleBothRoads.pglite.test.jsx, whose late
part had not come yet; run again alone the whole file is green. Types, strict types, lint, the build and the boot smoke are green. Heads: 27 of 27. Walks: 97 and 95 of
97 and 95.
