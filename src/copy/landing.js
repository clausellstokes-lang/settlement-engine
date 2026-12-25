/**
 * copy/landing.js — the `landing.*` copy namespace + its `tl()` lookup for the
 * scrollable Welcome page (HomeLanding + home/LandingBelowFold).
 *
 * WHY ITS OWN MODULE (not inside en.js) WITH A LOCAL LOOKUP: en.js rides the
 * EAGER first-paint entry chunk (App.jsx statically imports `t` from
 * copy/index.js). The Welcome page's verbatim marketing copy is ~4 kB and would
 * blow the razor first-paint byte budget (tests/build/vendorPdfLazy.test.js —
 * sub-kB margin). So this namespace is lazily SEGMENTED: it is imported ONLY by
 * the lazy HomeLanding chunk and read through this module's own `tl()` (same
 * dotted-key + interpolation semantics as copy/index.js's t()). Both the copy
 * AND its resolver ride the lazy chunk — zero first-paint footprint, and the
 * hot app-wide t()/resolve() path in copy/index.js is untouched. This is the
 * "namespace-level lazy segmentation of the copy registry" the first-paint-
 * budget note names as the sanctioned pattern for deep surfaces.
 *
 * Copy is VERBATIM from the landing spec §6 (typographic punctuation preserved).
 * No emoji or icon glyphs live in these strings — the ✦ / 🔒 / arrows in the
 * spec render as Lucide icons in the components (spec §3.5).
 *
 * CLAIMS PARITY (bar 13): the checkable capability claims in this file (the anon
 * daily-forge count, the anon size ceiling, wars-that-end, never-invents-facts,
 * same-seed determinism) are bound to their enforcing config/suites by
 * tests/copy/landingClaimsParity.test.js — rewording a bound claim or changing
 * the underlying enforcement reds that gate so the binding is revisited.
 */

export const landing = {
  // The last line of every paper but the last, naming the paper that follows by its own label (home/ScrollCue.jsx; the owner,
  // 2026-12-25). It brings back a cue the strict pass had left out. A phone's page ends with the opening picture, so it has none.
  scrollCue: {
    forge: 'Scroll down to see Forge',
    voice: 'Scroll down to see Narrate',
    realm: 'Scroll down to see the Realm',
    commons: 'Scroll down to see the Gallery',
    closer: 'Scroll down to set out',
  },

  // ── Hero ──────────────────────────────────────────────────────────────────
  // Owner amendment: the spec's eyebrow ("A SIMULATOR FOR DUNGEON MASTERS") is
  // removed entirely — no replacement — so the category framing doesn't exclude
  // simulation fans, worldbuilders, and would-be DMs. The H1 leads.
  hero: {
    // One line (RULED-1 L1, 2026-12-08): the social card's own line.
    h1a:       'Living settlements for game masters.',
    // ⛔ THE PAGE IS ONE ACCOUNT NOW, NOT FIVE PITCHES (owner order ODQ §934.30
    // item 3: "the voice needs work to be one cohesive narrative rather than
    // disconnected ideas"; the draft approved 2026-09-19). The old sub listed
    // four nouns and ended on "Then it simulates how they change" — the
    // MECHANISM. "The town answers for it" is the thing the four stops below
    // actually demonstrate, in order, about one town: Cnocby.
    // The strict pass, unit A (the chair's ruled lines 2 to 6): the sub says what each settlement comes with; the
    // second button ("Sign in", which the header offers) and the pointer to prices are gone.
    sub:       'Each comes with its economy, its people and the quarrel it is having this week.',
    cta:       'Forge your first settlement',
    // Signed in, the button says where it goes (the owner's words of 2026-12-21: "For signed in accounts the landing
    // page button should say \"Go to Forge\""). It opens the Forge page and forges nothing by itself.
    ctaMember: 'Go to Forge',
    reassure:  'Free. No account needed.',
  },

  // ── 01 · Forge ──────────────────────────────────────────────────────────────
  forge: {
    waypoint: 'Forge',
    // Dials: each named setting on Advanced (desk, signed in) that changes the forge, once (T-29; list in words-build/STATE-A.md).
    // The strict pass: no count kept true by hand (ruled line 8); line 11 below says what a visitor has.
    h2:    'Pick a size and forge. Every dial when you want it.',
    // Every concrete noun here is a FACT THE FIXTURE CARRIES, so §02 can print
    // the same receipts a screen later and the reader recognises them:
    // the road roll (voice.receipts.route), the blacksmith the roster seated
    // (voice.receipts.institution), the cleared stands (voice.receipts.resource).
    // (Re-grounded 2026-09-30: the urban band's re-emitted fixture no longer carried
    // the market licensing quarrel, ODQ §934.86. The one-faction-set fixture of
    // 2026-10-31 derives a quarrel again, voice.receipts.conflict, which §02 names.
    // Re-grounded 2026-11-04 at the rung-1 landing: the travellers' inn gave way to a blacksmith
    // lifted by the nearby resources and terrain. An OWNER VETO POINT.)
    body:  'The rest follows from the place: where the road runs, who holds power, what was cut down and never grew back.',
    // ⛔ THE SECTION-LEVEL ASK IS GONE (owner, 2026-09-19, taking the draft's
    // recommendation): ONE ask at the top and ONE at the end. `cta` ("Forge a
    // settlement") is DELETED rather than left unrendered — an unused copy key
    // is the rot this same act cured in `realm.whyTraceTag`. Forging is still
    // one click away from here: the hero CTA, the closer CTA, and the brief
    // card's own "Visit Cnocby". What replaces it is the narrative
    // hand-off to the next stop, in the estate's caps-link idiom.
    // THE LIMIT, SAID BEFORE IT IS MET (ruled line 11): store/authSlice.js TIER_GATE.anon is a Town alone
    // (minTier and maxTier 'town') with no pre-forge options; a free account has every size and every option.
    ceiling: 'Without an account, {n} {towns} a day. With a free account, every size and every dial.',
    draftTitle: 'Instant draft',
    draftHint:  'pick a size and go',
    // Population bands mirror the engine canon (src/data/constants.js
    // POPULATION_RANGES) exactly — the same figures the Create-page gauge reads
    // live. Walk W1 (owner order 2026-07-21, ledger 70a19ce5) corrected these:
    // they were stale by ~a tier (Hamlet 20–80 etc.), contradicting the Create
    // page. En-dash separator + 'min+' for the open top tier match HomeHero.popFigure.
    // X-46 car 1 (ODQ §934.104, 2026-11-03): re-banded to the owner's historical table.
    sizes: [
      { name: 'Hamlet',     range: '20–100' },
      { name: 'Village',    range: '75–400',     selected: true },
      { name: 'Town',       range: '300–2,500' },
      { name: 'City',       range: '2,000–15,000', locked: true },
      { name: 'Metropolis', range: '15,000+',   locked: true },
    ],
    modeBasic:    'Basic',
    modeAdvanced: 'Advanced',
    modeDials:    'terrain · age · wealth · trouble',
  },

  // ── 02 · The brief ──────────────────────────────────────────────────────────
  // Owner amendment W-L2/1: the dossier artifact's CONTENT (town, prose, hooks)
  // is no longer authored copy — it is FROZEN REAL ENGINE OUTPUT from
  // src/components/home/landingFixture.js (the Briarhollow/Maera demo copy is
  // retired). Only connective strings live here.
  brief: {
    // STRIP-1: `waypoint` ('02 · The visual') is REMOVED — it pilled the settlement-map
    // section, which is gone. The rest of this block feeds §01's MiniDossierCard.
    h2:      'The Summary is your session prep.',
    // ⚑ FIXTURE-GROUNDED: the population (town.population 82) is quoted from the
    // frozen fixture, and the eyebrow's two dials (town.eyebrow "road village ·
    // mountain") are what "a mountain village the road reaches" says.
    // tests/copy/landingProseGrounding.test.js reds when a regenerated fixture
    // leaves this sentence behind. (The bakehouse clause was CUT on 2026-11-10,
    // FOUNDING-WORLDS / the chair's ruling N2: town.prose no longer carries one.)
    body:    'This is Cnocby: eighty-two people, a mountain village the road reaches. Its systems, powers and history are there for when the party starts digging.',
    library: 'Sign in free to keep your settlements in your Library.',
    // ⛔ `cta` ('Forge a settlement') and `link` ('Read on: the voice') ARE
    // DELETED. Neither was rendered anywhere — the brief block feeds §01's
    // MiniDossierCard, which has never had a section ask — and the read-on line
    // now lives on `forge.readOn`, where it is actually painted. Two unrendered
    // strings are the same rot as `realm.whyTraceTag`, caught in the same act.
    tabs:    ['Summary', 'Systems', 'World', 'Notes'],
    population: 'Population: {n}',
    more:    '{n} more plot hooks in the dossier',
    save:     'Save to Library',
    // The one interactive artifact control: it opens the settlement the page shows, forged from the
    // fixture's own seed and settings. {name}: that settlement's own name (the owner, 2026-12-25: "it
    // should be a visit cnocby instead").
    visit:    'Visit {name}',
    // `deterministic` ('The same seed makes the same town every time.') went with its line (the nineteenth chair's
    // ruling (b), N-96 point 6): with the seed shown to no one it is false as a person meets it.
  },

  // ── 03 · The voice ──────────────────────────────────────────────────────────
  // RAW receipts + NARRATED prose come from the fixture module: the receipts
  // are real trace output; the narration is owner-sanctioned stock prose
  // grounded exclusively in them.
  voice: {
    waypoint: 'Narrate',
    // "The same TOWN", not "the same facts": one word, and it is what ties this
    // stop to the one above instead of restarting the pitch.
    h2:     'The same {size}, told for the table.',
    // "The Narrative Layer never invents facts." was cut (RULED-4 LN1, 2026-12-08); the
    // aiNote below carries the disclosure. ⚑ The four named
    // receipts are voice.receipts[0], [1] and [2], in the order the card prints
    // (re-grounded 2026-09-30 with forge.body above; the conflict line came back with
    // the one-faction-set fixture, GS-2 of ODQ §934.101, re-grounded 2026-11-01; re-grounded
    // 2026-11-04 at the rung-1 landing: the Religious Authorities and the blacksmith; re-grounded
    // 2026-11-07 at the people car's landing: the conflict receipt left with the faction grouping, so three
    // facts remain: the road, the timber, the blacksmith. An OWNER VETO POINT; 2026-12-23, the village
    // forged again: the quarrel heads the receipts once more and stands in the brief, so the three facts here
    // are receipts[1] to [3], and no word of theirs changed.)
    // Owner directive: disclose the AI up front (not prominent). The Narrative
    // Layer is no longer the ONLY AI surface (the Surveyor workshop is another),
    // so this line evolved (W-DOC reconcile, brief §4) from the stale "only AI
    // feature" claim to the SCHEMA-WALL promise: every AI feature reads and
    // proposes; only the deterministic engine writes canon (structural, not
    // policy). The promise is true of the Narrative Layer and every AI surface.
    aiNote: 'AI writes the narration. You can remove it.',
    rawTag: 'As forged',
    // The left card's three facts in plain words (ruled line 19), each one of voice.receipts in the fixture, in its
    // order: the route, the timber, the blacksmith. tests/copy/landingProseGrounding.test.js walks each against it.
    asForged: [
      'Route: road.',
      'Timber: present but depleted.',
      'Blacksmith: one, favoured by the terrain and nearby resources.',
    ],
    credit:      '5 credits',
    cta:         'Narrate',
    // ⛔ THE DOOR OUT OF THE NARRATE REFUSAL (REVIEW-P F4, ODQ §934.24(c)). The CTA
    // used to navigate to /create on every click with nothing said; it now raises the
    // registered `narrateNeedsTown` reason where the reader clicked, and THIS is the
    // control on that notice — the reader's second, informed click. The label names
    // the act rather than the destination, because the notice above it has already
    // said why the forge has to come first.
    narrateDoor: 'Forge a settlement',
  },

  // ── 04 · The Realm ──────────────────────────────────────────────────────────
  // Why-trace rows, chronicle entries, relationship chips, and map pins come
  // from the fixture module — real band deltas with real engine causes, real
  // generated neighbor names. Only connective strings live here.
  realm: {
    waypoint:     'The Realm',
    waypointPill: 'Cartographer',
    // "let the world RUN" describes a machine starting; "let the world HAPPEN TO
    // IT" keeps Cnocby the subject, which is what the card beside it now shows.
    h2:    'Then let the world happen to it.',
    body1: 'It keeps a chronicle. Advance time and it answers.',
    // ⚑ FIXTURE-GROUNDED, EVENT BY EVENT. Every beat in this sentence is one row
    // of realm.advance — the same six records the card beside it renders, in the
    // same order, at the same weeks (4 the faiths' split over · 5 war footing · 9 capture
    // · 10 shielding · 10 crime · 12 broken routes). It is the most fragile prose on the page and the grounding
    // suite walks it word against field.
    // 2026-10-02, the Voice Program (ODQ §934.88): re-grounded on the regenerated timeline, which now speaks in deeds
    // ("Cnocby goes onto a war footing", "Crime takes hold of Cnocby", "Cnocby's trade routes break down").
    // 2026-11-04 (the rung-1 landing, LANDING-2; an OWNER VETO POINT): re-grounded on the timeline the rung-1
    // window's town derives (an open challenge, the raiders, the reforms, the capture, the broken routes).
    // 2026-11-07 (the people car's landing, PEOPLE-LAND second seat; an OWNER VETO POINT): re-grounded on the
    // timeline the cast derives (the priest's order, a rally for an institution, the fracture passed, the war
    // footing, the capture, the broken routes).
    // 2026-11-11 (FOUNDING-WORLDS at the final tip 7ab12183f; an OWNER VETO POINT): re-grounded on the timeline the
    // simulation cure derives (the priest's order, the war footing, the faiths' split over, the Elder Council's
    // capture of the water, the reforms, the crime); the conversion to Vael and the broken routes left the run.
    // 2026-11-15 (TAIL-CLOSE-SWEEP-D item 1, at the doors' tip 73090ee9e; an OWNER VETO POINT): re-grounded on the
    // close's re-emitted timeline (the faiths' split over, the war footing, the Elder Council's capture of the water,
    // Uathach O'Neill shielding their people, the crime, the broken routes); the priest's order and the reforms left
    // the run when the round re-drew the cast.
    // 2026-11-23 (THE FLIP, CLOSE-6, the ninth chair's N118; an OWNER VETO POINT): re-grounded on the lit timeline; the
    // water's capture left the run, the faith of Vael came in.
    // 2026-12-06 (SITE-DEFECTS C, P40; an OWNER VETO POINT): re-grounded on the timeline the third join re-derived at
    // 64fcebd4dc (Étaín Sullivan shielding their people at week 11, crime taking hold at week 12); Uathach O'Neill and
    // the broken trade routes left the run. Only the name and the week-twelve beat moved.
    // 2026-12-23 (the owner: Cnocby, Mossgate and Black Crag again; the figures of a place set for the opening): the run
    // now follows the militia captain, pressed by the lord (week 5), exposed by the priest (6), rallying supporters (10).
    // `body2` (the twelve weeks retold in a sentence) went with ruled line 24: the card beside it prints them.
    // The chronicle beside the realm map is the REGION's band, not the town's —
    // two cards that now say different things, and a reader needs to be told why.
    regionLine: 'The same weeks, across the region.',
    // ⛔ KEPT, AGAINST THE APPROVED DRAFT, AND THE REASON IS RECORDED. The other
    // two middle asks (forge.cta, commons.cta) are deleted; this one is not.
    // 'See Cartographer' is CONTROL #5 OF THE PURCHASE LOCKOUT the owner ordered
    // on 2026-09-16 — it renders disabled behind an AvailableAtLaunchPill until
    // launch, and tests/components/launchLock.libraryHeaderLanding.test.jsx pins
    // it in both the closed and the open state, reading THIS KEY by name. Cutting
    // it to a read-on link would require rewriting that census, which is how a
    // launch lock stops being enforced without anyone deciding that it should.
    // Owner-gated (paid-surface behaviour); the chair rules. See .lane-resume.md.
    cta:   'See Cartographer',
    micro: 'Turns on when you subscribe. Wanderer keeps working.',
    // The card's head names the span once (part two, row R3); the stamp "12 weeks in" left with it.
    whyTraceTitle: 'The first {week} weeks',
    // ⛔ `whyTraceTag` ('why-trace') IS DELETED (owner, 2026-09-19). The card
    // stopped rendering the why-trace in ODQ §934.30 item 4 and a mono tag
    // reading "why-trace" over a list of real events is exactly the stale label
    // the 09-18 walk found four of. The slot carries the SEASON instead, derived
    // from the fixture (realm.advance[].season, via the advance report's own
    // tickCalendarLabel) — a fact, so it needs no copy key at all.
    derivedLine:   'Every change carries its cause.',
    clockLabel: 'Realm clock',
    clockValue: 'Week {week}, year 1',
    chronicleTitle: 'The Chronicle',
  },

  // STRIP-1 (owner ruling, ODQ §725): the `map` copy block — headline, body, tease,
  // lens registry and plate alt text for the landing page's drawn settlement map —
  // is REMOVED with the section it fed. The five surviving stops renumber 01..05
  // below so the waypoint pills stay contiguous.

  // ── 05 · The commons ────────────────────────────────────────────────────────
  // Owner amendment W-L2/3: real published gallery settlements render here
  // (fetched on below-fold mount, ranked by the strongest signal gallery.js
  // actually tracks). Below three real rows the strip shows the three curated
  // Founding Worlds instead — the Create page's own samples, real.
  commons: {
    waypoint: 'The Gallery',
    // Owner amendment: was 'Towns other DMs have forged.' — softened to not
    // gatekeep the audience, keeping the knowing/dry voice.
    h2:   'Settlements already forged.',
    // Printed over the PUBLISHED rows alone (X-3 4 (a) (i), 2026-12-15): copying from the
    // Gallery is Cartographer's act on a published row; over the curated strip no paragraph.
    body: 'With Cartographer, import into your Library a settlement whose maker allows it.',
    // ⛔ The section ask ('Browse the gallery') is DELETED with the other two. The
    // gallery is still one click from this very section: every real published row
    // in the strip carries its own 'Visit' button (commons.open, below).
    // The row's button names its row (the strict pass, unit A, row E7: up to six would read alike).
    open: 'Visit {name}', // the word of every door into a settlement (docs/BRAND_AND_STYLE.md, 16)
    // The Gallery's own like words (gallery/galleryUtils.js voteCountLabel): one word for one thing (row E5; "Like" for the
    // vote by the owner's word of 2026-12-16, GALLERY VISITOR 1 (44)).
    votes: '{n} likes',
    voteOne: '1 like',
    // ⛔ THE DECORATIVE CARDS ARE DELETED (2026-09-18, owner order "impliment every
    // fix"). Six invented towns with invented authors — a 'City' of 412 people among
    // them — backfilled every unfilled slot, each labelled ' (placeholder)' beside its
    // name, on the one page whose whole claim is that nothing here is made up. They had
    // no flag and no cap: an empty gallery showed six of them to every visitor. The
    // strip now shows REAL published rows once the gallery has three, and otherwise the
    // three curated Founding Worlds the Create page already offers (real generations,
    // forkable, single-sourced from src/data/sampleSettlements.js). No slot is ever
    // filled with fiction, so no 'fork' chip copy is needed either — the fallback
    // carries the Create page's real "Visit" buttons.
  },

  // ── 06 · Set out (closer) ────────────────────────────────────────────────────
  closer: {
    waypoint: 'Set out',
    h2:       'The world holds together. Yours can too.',
    // ⚑ The closer is the one place the page may say what it just did. The week
    // count is fixture.weeks; "before the kettle boils" is the best line in the
    // old closer and is kept whole.
    cta:      'Forge your first settlement',
    // 'Free. No account needed.' removed here (owner) — the hero already says it.
    // Walk W1 (owner order 2026-07-21, ledger): the ANONYMOUS tier card was REMOVED
    // from the set-out strip; the remaining cards fill the row naturally (no forced
    // 2x2). The hero already carries the "free, no account" line, so the anon daily-
    // cap claim no longer lives here (its landing claims-parity binding was retired
    // in tests/copy/landingClaimsParity.test.js). W-DOC reconcile (brief §4): the
    // remaining numeric fact ({freeSaves}) stays CONFIG-SOURCED — TierStrip interpolates
    // it from config/tierFacts.js (FREE_SAVE_LIMIT), never hand-typed. Surveyor renders
    // as the WALLED violet AI-channel early-access band (ruling #3), not a subscription
    // tier — it is the optional AI workshop, priced per task.
    tiers: [
      // The strict pass, ruled lines 37 to 39: each card says nothing the plans' page does not; no price is added.
      // The Cartographer line ends on the Realm, which wears the door's mark (LandingBelowFold CLOSED_TIER_SENTENCE).
      { name: 'Wanderer',     badge: 'Free', body: 'Every size, {freeSaves} saved settlements, sharing to the Gallery.' },
      { name: 'Cartographer', badge: '',     body: 'Unlimited saved settlements and exports. Import from the Gallery. The Realm:', accent: true },
      // `onHome: false`: the tier is not shown in Home's plan strip (the owner's word of about 12:58 UTC on 2026-12-16, "Hide surveyor
      // card from the home where it shows plans"; CURES LOOK 4, with (h1)(g)). Pricing keeps its own Surveyor section.
      { name: 'Surveyor',     badge: '',     body: 'AI tasks, paid by the credit, with Cartographer. Bring your own key.', aiWall: true, onHome: false },
      // ⛔ AN INVITATION-ONLY TIER LEAVES THE PUBLIC PATH (owner, ODQ §934.24
      // addendum). The Founders' Hall is given and never sold, so advertising it
      // to a logged-out visitor on the page whose job is to get them forging is
      // an offer nobody reading it can accept. The ROW STAYS — the tier exists,
      // and deleting the copy would make re-listing it a rewrite — and the FLAG
      // is what keeps it off the strip.
      //
      // ⚠ THE FLAG IS SPELLED `invitationOnly` DELIBERATELY: it is the same key
      // lane 31's `isInvitationOnly` / `getPublicTiers` predicate reads in
      // src/config/pricing.js (car 06d04c7c4, branch fix-phone-front-2026-09-19),
      // which is NOT on this branch. The renderer therefore filters on the flag
      // inline rather than minting a second NAMED predicate that would drift from
      // that one. WHEN THE CHAIR COMPOSES 06d04c7c4 IN, repoint TierStrip's
      // filter at `isInvitationOnly` and delete nothing else — the flag is
      // already the right shape.
      { name: 'Founder',      badge: 'By invitation', body: '{seats} chairs in the Founders’ Hall, given by invitation. The paid Cartographer tier’s features, with no renewal.', seatLive: true, invitationOnly: true },
    ],
    fullPricing: 'Compare plans',
  },
  // (The band's own `footer` strip keys left with LandingFooter: owner order
  // 2026-09-16 put the app's one global footer on the landing, so the landing no
  // longer carries a brand-and-links strip of its own.)
};

/**
 * tl — resolve a dotted key against the landing namespace. Mirrors copy/index's
 * t() semantics (dotted path + optional {name} interpolation), scoped to the
 * `landing` object so keys are relative: tl('hero.h1a'), tl('forge.sizes').
 * Returns strings interpolated; returns arrays/objects (size/tier/pin lists)
 * verbatim for the components to map over. Loud in DEV on a miss, quiet in PROD.
 */
export function tl(key, vars) {
  const parts = key.split('.');
  let cur = landing;
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') { cur = undefined; break; }
    cur = cur[p];
  }
  if (cur === undefined) {
    if (import.meta?.env?.DEV) console.warn(`[copy] missing landing key: ${key}`);
    return key;
  }
  if (typeof cur === 'string' && vars) {
    return cur.replace(/\{(\w+)\}/g, (m, name) =>
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m);
  }
  return cur;
}
