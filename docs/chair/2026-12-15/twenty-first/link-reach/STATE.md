# LINK REACH: STATE (lane `lane/link-reach-2026-12-16`)

Each successor writes its part first; the earlier seats' parts stand below, unchanged, as their record.

## LINK REACH 1

Brief: the seating message of the TWENTY-FIRST chair (session `session_019yED1Q88q87QZZumdG6rAK`), point 5: THE LINK'S SIGN
WHERE IT DOES NOT YET REACH, three units on the fast track (X-7 points 2 (c) to (i); X-8 points 2 (c) and (d)). Base: THE SECOND
MERGE, `bb487ca572c72aee94e1f5663254fab17a45013c` (the tip of `lane/fifth-join-2026-12-13`, read by name at seating), equal letter
for letter; the lane made there. No word changes; every press does what it did.

### UNIT 1, THE NOT REACHED LIST MADE REACHED BY THE SAME RULE

In a section of its own at the foot of `src/styles/a11y.css`, headed LINK REACH 1 (the rule above it, DOSSIER GROUND 10's, not
changed by a line), and one attribute in `src/components/primitives/Button.jsx`:

- (a) INLINE COLOUR OUTWEIGHED: on hover (where a pointer hovers) and on the keyboard's focus alone, the ink, the stroke, the
  underline and its offset are `!important`, so a colour or `text-decoration: none` set inline (the footer's links, the
  primitive's own inline colour) gives way. `LegalRibbonRow.jsx` is not changed.
- (b) GHOST BUTTONS DRAWN AS WORDS: `Button.jsx` marks `data-sf-words` on a ghost, or an unchosen option, whose caller's style
  draws no ground and no edge at both sides, whose words hold a letter, off the map (icons on there). Reached so: the Gallery
  listing's name and its "Copy link" (`GalleryListCard.jsx`), the Gallery's "Settlements" / "Maps" / "Campaigns" view switch,
  the footer's "Feedback & support", the Library's signed-out "Close", every other ghost of the kind, by the one attribute.
  Such a control takes no ground under the pointer (`.sf-btn[data-sf-words]:hover`): the sign is its one sign.
- (c) BY CLASS, where drawn as words: `.lk-act__press` (the draft's action lines: "Save to Library", "Forge again", "How it
  was made", "Start over"), `.lk-secfold__summary` (the sections' fold heads and the box's "Jump to" / "Actions"),
  `.sheet-fold-head`, `.cr-goods-head`, `.sg-filters summary` and `.gx-phonefilters > summary` (the Gallery's filter heads),
  `.lk-ledger-filter`, `.lk-tabs__sub.lk-tabs__tab--act` (not `.is-crisis`, not `.is-launch`), `.sf-gauge-station` (Create's
  size gauge). Their inner words' spans (`.lk-act__words`, `.sheet-fold-title`, `.sheet-fold-mark`, the station's lines) take
  the ink with them.
- (d) DARK GROUND: the made draft's dark bar (`[data-dark-bar]`) takes the pale ink.

### UNIT 2, THE PRESSED STATE

A CHOSEN control (`aria-pressed="true"`, `aria-current` other than `false`, `aria-selected="true"`) keeps its own colour under
the pointer and on focus and takes the stroke and the underline alone, drawn in its own colour (`currentColor`). In this
section: the colour lines carry `:not()` of the three chosen states; and where the rule above (DOSSIER GROUND 10's, which
outweighs a chosen colour by its weight, not changed here by a line) reaches a chosen control, that control's
`--sf-link-ink` is set to its own chosen colour, so the rule above paints it its own colour: `.lk-verb[aria-pressed='true']`
(`--_ink`), `.lk-db__choice .lk-verb[aria-pressed='true']` (`--lk-db-gold`), `.lk-sl-list a[aria-current]` (`--_ink`). Unit
1 pushed at `3c463c0517e1f20ab40c91db970ecaf0f8a2e570`.

### UNIT 3, THE CENSUS

`e2e/link-sign-census.spec.js`, three cases, chromium at 1,440: the landing, Create and the Library signed out (one case);
a made draft (a signed-in free maker's instant draft); the Gallery's first screen (the configured server, :5174, its backend
stubbed by `stubGalleryBackend`). Every clickable word is hovered alone and judged: it takes the stroke and the underline
and, unless chosen, the ink of its ground, which must stand at least 3 to 1 on that ground; a chosen one keeps its colour; a
blot, a boxed button, a chip or a switch must NOT take the stroke; the header's painted menu and the pop-up are left out.
Presence control per page: at least one word took the sign. RED ON THE BASE (before unit 1): every page red, some forty misses read (the
footer's links, the ghosts, the fold heads, the action lines, the Gallery's names and filters). GREEN at unit 2's tip, run here
through a scratch config pointing at the container's own browser, traces off: 3 passed (52 s). Unit 2 pushed at
`75d32e3ebf34be85e5bdd74aa780fcfe822f7788`.

### THE THIRD MERGE, MERGED IN, AND ITS PAGES (the chair's message of 03:26 UTC)

The third merge `eafdbfab9d96666a04d208396e4716a8e28afa3b` holds this lane's tip `8d2b777a`: the merge fast-forwarded the lane
to it. The census gained two cases: the Library and the Account signed in (a free maker), and the visitor's page of a Gallery
settlement (`/gallery/dunham`, the configured server, the stub's settlement). ONE MISS FOUND AND CURED: the visitor's page's
vote control ("0 votes", `VoteButton.jsx`, an unchosen option whose words sit in a span with an inline gold): `Button.jsx`
now reads words through an element's own children, and the ink reaches a marked control's inner span. 5 passed (1.6 min).

### THE LIBRARY'S ROAD CORRECTED, AND ONE MORE MISS (after the third merge)

The census had read "the Library" at `/library`, which is no route: it fell through to Create. Corrected to `/settlements`,
signed out and signed in with one save laid down (the local saves' own record, `saveRecord`); the census now waits past a
page's "Loading..." before it hovers. ONE MISS FOUND AND CURED: the Library's health word ("Vulnerable", a glossary term,
`SurveyorGlossary.jsx`): its caller's style says `background: 'transparent'`, which the primitive's box test read as a
ground. A background that is transparent or none is no ground now. The sign's underline is drawn solid on hover and focus
(that word's rest underline is dotted). Census 5 of 5 green.

### THE BLOT'S HOVER WAVE (the chair's order of 03:43 UTC, the owner's word of 2026-12-16)

In a section of its own at the foot of `src/styles/a11y.css` (LINK REACH 1, THE BLOT'S HOVER WAVE); `blot.css` not changed.
While a blot (`.sf-blot`, `.sg .sg-btn--main`, `.sg .sg-btn--plain`) is under the pointer or has the keyboard's focus, its ink
layer's mask (the button's `::before`) drifts and swells: position by 1 px at most, size by 2 px at most, one cycle of 3 s,
eased in and out. Four registered lengths carry the phase (`@keyframes sf-blot-wave`, bound to every blot PAUSED, running only
while hovered or focused); a registered number, the reach, rises to 1 over 0.6 s and falls back to 0 over 0.6 s when the
pointer leaves, the phase held, so the ink settles back with no snap. Nothing runs at rest. The box, the words and the press
target never move (the mask is the only thing that moves). None under reduced motion (nothing bound); on hover only where a
pointer hovers; on focus everywhere. Not the launch skin; not inside the painted header, the sign-in sheet or the pop-up. No
SVG filter. PROOF: `e2e/blot-hover-wave.spec.js`, 3 cases (at rest paused and whole over half a second; under the pointer
running, the edge moving, by 2 px at the most, the box still, settled 1 s after leaving; focus runs it; reduced motion binds
nothing), 3 passed. THE CLIP: `docs/chair/2026-12-15/twenty-first/link-reach/blot-hover-wave-1440.webm` on this lane (1,440
by 900, about 11 s: the pointer on Create's gold "Forge a town", on the sepia "Designer mode", then on the black chosen "Show
keys" of the Compendium's operations page, pressed in the clip).

### CURES LOOK B 1's TIP MERGED IN; UNIT (34), THE SHEETS' TITLES IN ONE FACE (moved to this seat by the chair, 04:12 UTC)

`lane/cures-look-b-2026-12-16` at `e1abaa9a23db1c650801c4cd87f3303d31188017` merged in (a merge): one conflict, both seats'
sections at the foot of `a11y.css`, each kept whole (this seat's first, CURES LOOK B 1's (18) after). Census and wave proof
8 of 8 green after it.

(34) MEASURED at 1,440 and 390, signed in (a stand-in session, `settlement_mock_auth`), every sheet page's `main h1`: Pricing,
the Gallery, the Account, the Compendium, About, the Guide, the Roadmap, Terms, Privacy already Lora 700, 32 px at the desk,
28 px at the phone (the grammar's `.sg h1`). TWO DIFFERED, both cured at their own call sites:

| page | old | new |
|---|---|---|
| Create (`HomeHero.jsx`, signed out and signed in) | Crimson Text 600, 32 px signed out / 28 px signed in, at both widths | Lora 700, 32 px desk, 28 px phone (its inline face taken off: the grammar's `.sg h1`) |
| the Library (`SettlementsPanel.jsx`) | Crimson Text 700, 28 px at both widths | Lora 700, 32 px desk, 28 px phone (`PageHeader`'s new optional `titleStyle`, passed by the Library alone) |

The Realm draws no `main h1` (not a sheet page; not touched). The landing, a settlement's page, the visitor's page, the header,
the pop-up, the share panel and the map: not touched.

### UNIT (35), THE LIBRARY'S HEAD LOSES ITS TWO BUTTONS (the owner's order; moved to this seat by the chair, 04:12 UTC)

(a) `SettlementsPanel.jsx`: the head's "New settlement" (the `PageHeader`'s `actions`) gone, signed in and out; the title
stays. (b) `SaveQuotaMeter.jsx`: the signed-out "Sign in" button gone; the line "Sign in free to save up to 3 settlements."
word for word, plain text, no link; the free tier's "Upgrade" and the rest of the meter as they were. The meter's
`onSignIn` prop and the Library's call of it went with the button (no reader left). No word changed. (d) RE-AIMED, none
deleted, skipped or weakened: `tests/components/saveQuotaMeter.test.jsx` (the anon case: the line as before, and now no
button and no link in the meter); `tests/components/launchLock.libraryHeaderLanding.test.jsx` (the anon meter carries no
purchase: no control at all, no launch pill); `e2e/signin-one-container.spec.js` "SIGNIN 15 P7 G3", its three cases, now
press the header's SIGN IN while on the Library (the file's own `headerSignIn`), each keeping its own assertions; THE CHAIR
READS THIS RE-AIM BEFORE IT JOINS (sent whole by message). `src/components/auth/` untouched. RUN: the 52 unit files that
name the meter or the Library, 844 passed; the three browser cases, 3 passed at 1,440 and 390; the census's Library cases,
2 passed.

### UNIT (38), THE LANDING HERO'S TWO PLACES UNDER THE WORDS' FLOOR (the chair's order of 04:46 UTC; found by STRICT A 1)

MEASURED (Chromium, the landing signed out, computed): the hero's button word "Forge your first settlement" 14 px at 1,440
but 13 px at 390 and at 360 (the shared button's `lg` size; the landing passed its 14 px at the desk alone); the free line
"Free. No account needed." in the paper's pale at 70% (`rgba(251,245,230,0.7)`), 14 px bold. ITS GROUND, read from the pixels
behind the line with the line made transparent, reduced motion: lightest pixel `rgb(88,79,63)` at 1,440 and `rgb(89,79,64)`
at 390. Contrast of the line's ink on that lightest pixel (WCAG): 4.60 at 70% by this seat's measure (STRICT A read 4.31 by
its own).

| place | old | new |
|---|---|---|
| the hero's button word, 390 and 360 | 13 px | 14 px (the landing's `DESK_TYPE` passed at every width; the words, the button and its press unchanged) |
| the free line's ink, 1,440 and 390 | pale at 70%: 4.60 to 1 on its lightest ground | pale at 88% (the hero's own sub-line ink): 6.19 to 1 at 1,440, 6.16 at 390, on its lightest ground |

Its words and size unchanged. PICTURES: `landing-hero-38-1440.jpg` and `landing-hero-38-390.jpg` beside this file. RUN: the 65
unit files that name the landing, 62 passed; the two red (`tests/ui/homeLanding.test.jsx`, `tests/ui/lookSiteHome.test.jsx`)
are red on the lane's tip without this change, run alone there.

### UNIT (38)(b) AND (c), WIDENED (the chair's order of 04:46 UTC; found by STRICT E 1 on the Compendium)

MEASURED ON THE FOURTH MERGE (`495d06e12`, the tip of `lane/fifth-join-2026-12-13`, in a scratch worktree, its own dev server,
signed in by the stand-in session), every visible shared button with words in `main` and the page header's kicker, at 1,440,
390 and 360: `/compendium`, `/compendium/custom`, `/compendium/operations`, `/terms`, `/settlements`, `/create`.

(38)(b) THE SHARED SMALL BUTTON: ALREADY CURED THERE, NOT BUILT HERE. On the fourth merge every such button prints at 14 px
at all three widths (CURES LOOK 1's unit (12), `PRESSED_FLOOR`, set `sm`, `md` and `lg` to 14 in `Button.jsx`), and no page
scrolls sideways at 390 or 360. This lane does not yet hold that merge (its `sm` reads 11 px at the desk): building it here
would be the same change twice. When the chair sends the merge's sha, it joins this lane by the merge.

(38)(c) THE PAGE HEADER'S KICKER: its size already 12 px on the fourth merge at every width (unit (12)'s desk floor in
`chromeFontSize`); its INK cured here: `PageHeader.jsx`'s kicker from the gold (`GOLD_DEEP`, `rgb(140,111,50)`), 4.18 to 1 on
the paper `rgb(247,240,228)`, to the body's ink (`BODY`, `rgb(74,59,34)`), 9.56 to 1, the ink the site's other kickers
("LEGAL", "RULES AND DATA REFERENCE") already wear. The kicker of every Compendium section page and of the operator console.
PICTURES, `/compendium/custom`, the fourth merge before and the same with this change after: `kicker-38c-before-1440.jpg`,
`kicker-38c-before-390.jpg`, `kicker-38c-after-1440.jpg`, `kicker-38c-after-390.jpg` beside this file. RUN: the 13 unit files
that name the page header, 11 passed; the two red are red on the base (`phoneChromeFloor.census`, `aboutManifesto`).

### UNIT (39), THE CRISIS AND RUMORS TABS TAKE THE SIGN (the chair's order of 05:02 UTC)

`src/styles/a11y.css`, this seat's section: `:not(.is-crisis):not(.is-launch)` taken off `.lk-tabs__sub.lk-tabs__tab--act` in
all five places it stood (the transition, the hover's ink, the hover's stroke and underline, the focus's ink, the focus's
stroke and underline), and nothing else. No pin asserted the old exclusion (no test reads `a11y.css` for it; the five unit
files that name `is-crisis` or `is-launch` ran: 58 passed, 4 red in `tests/ui/lookChromeIndexTabs.test.jsx`, red on this
lane's tip without the change). MEASURED at 1,440 on a made draft that carries a Crisis tab (the third forged): at rest
`rgb(226,90,79)`, no stroke, no underline; under the pointer the ink `rgb(27,20,8)`, a 0.375 px stroke, an underline, as on
Overview (Overview chosen: its own ink kept, the stroke and the underline). ON THIS LANE the Crisis tab still stands on the
dark bar's ground (the owner's orders that draw it as its siblings are on `lane/cures-look-2026-12-16`, not yet merged
here), so under the pointer the dark ink stands on that dark ground; where it is drawn as its siblings the sign reads as on
any tab. No picture kept: this lane's would show the ground that is going. FOR THE CHAIR: a LAUNCH sub-tab (`is-launch`)
still keeps its launch ground on every tree read (`lane/cures-look-2026-12-16` at `d854a3c7c` among them), so the sign now
puts the paper's dark ink on that ground under the pointer.

### CHOICES MADE, FOR STRIKING

1. Inline colour outweighed by `!important` on the hover and focus lines alone (the rest state untouched).
2. The hook for a primitive drawn as words is one attribute, `data-sf-words`, set by `Button.jsx` itself (not a class: a class
   would turn off the primitive's own blot look, which reads "a class means a look of its own").
3. A ghost whose words hold no letter (the help "?" mark, a vote's arrow and figure) is not marked: not a clickable word.
4. A caller's style is a box when it brings a background, a `border`, or both a left and a right edge; an edge above or below
   alone (the Gallery's chosen view's underline) is a rule, not a box.
5. Off the map: no ghost is marked where the icons are on (the Realm map's subtree), so nothing there moves.
6. A ghost drawn as words loses the house's 8% hover fill (its one sign is the link's). The footer's page links keep that fill,
   as their own comment chose it (`LegalRibbonRow.jsx`); the sign stands on it.
7. The stroke is drawn in `currentColor` in this section (so on a control whose words sit in an inner span, the stroke takes
   that span's ink).
8. The Gallery's filter heads draw their fold mark as text (`::after`); the underline runs under the mark too.
9. The pills' press (`.lk-pill__press`) is NOT reached: its "?" is drawn in a ring (a box), not as words. The tabs' groups
   (`.lk-tabs__group`) are NOT reached: tabs drawn as tabs.
10. The dark grounds: the draft's dark bar added; no other dark ground was found on the five pages (unit 3 checks the ink
    against its ground).

11. The chosen states named by hand for the rule above (three); a chosen control the rule above reaches and that is not
    named takes the link's ink from it under the pointer (none found on the five pages: unit 3 checks it).
12. The census's own measures: a clickable word is any `a[href]`, button, summary or element with a link, button, tab,
    switch, menu item or option role, visible, whose words hold a letter; a box is a ground or an edge at both sides; a tab is
    drawn as a tab where its list's chosen tab is a box; the ink is judged against the first opaque ground behind the word
    (at least 3 to 1), and not judged where a picture lies behind it first; a word another layer covers at its centre is not
    hovered.

13. A control's words are found through nested elements (`<span>words</span>`), not through a component's children.

14. The sign's underline is solid under the pointer and on focus, whatever its rest style (a glossary term is dotted at rest).

15. The wave moves the mask's position and size (not a transform of the layer): the edge's move is the same 2 px on a small
    blot and a wide one.
16. The settle is the reach falling over 0.6 s with the phase held; the rise on arrival 0.6 s too.
17. The clip's black blot is the Compendium's "Show keys" pressed: the one chosen blot found on a page reached signed in.

18. (34) Create's title takes the grammar's `.sg h1` by carrying no face of its own (it stands inside `.sg` on Create,
    signed in and out); its phone size then turns at the grammar's 600 px, as Pricing's does.
19. (34) The Library's title is set through a new optional `titleStyle` on the shared `PageHeader` (default unchanged for its
    nine other callers, a map dialog among them); its phone size turns at the house's 640 px phone flag.

20. (35) The meter's `onSignIn` prop is taken out with the button (and the Library's one call of it), not left unread.
21. (35) The browser case's title now names the header's "Sign in" (its cases' names unchanged).

22. (38) The free line takes 88%, the ink the hero's sub-line already wears, not the least alpha that passes (about 72%):
    one ink for the hero's two quiet lines, and a margin over any measure of its painted ground.
23. (38) The button's word is raised by the landing's own style at its call site (14 px at every width), not by changing
    the shared button's `lg` size.

24. (38)(c) The kicker takes the body's ink, not a deeper gold: the site's other kickers already wear it.
25. (38)(b) Not rebuilt in this lane: the fourth merge already holds it (unit (12)); measured there instead.

26. (39) Removed in all five rules exactly as ordered, the launch exclusion with it, though the launch tab keeps a ground.

### TO FIX AFTERWARDS

- `tests/components/createFormFrame.test.jsx`: one case timed out at 20 s inside a batch of thirty files; alone, 33 of 33
  pass on this tip.
- A launch sub-tab (`is-launch`) keeps its launch ground; since (39) the sign's dark ink lands on it under the pointer.
- `tests/ui/homeLanding.test.jsx` (1) and `tests/ui/lookSiteHome.test.jsx` (1): red on the lane before (38), not this lane's.
- Red on the base and still red, not this lane's: `tests/components/arrowHeader.test.jsx` (1),
  `tests/components/phoneChromeFloor.census.test.js` (3), `tests/components/primitives/editorHalo.test.jsx` (2), run by name
  in a worktree at the base.

### RESUME PLAN (a successor on another account starts here alone)

1. Fetch `lane/link-reach-2026-12-16` by name, `npm ci`; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the chair's file
   `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` X-7 onward, the seating message in `seats/`, then this file.
2. CLOSED by the chair at 05:10 UTC on 2026-12-16 ("Your order holds nothing more"). Every unit pushed and accepted: 1, 2, 3
   (the census `e2e/link-sign-census.spec.js`), the third merge's pages, the Library's road, the blot's hover wave
   (`e2e/blot-hover-wave.spec.js`), (34), (35) (its sign-in re-aim read by the chair), (38), (38)(c), (39). (38)(b) was found
   already cured on the fourth merge (`495d06e12fc2e5ebfe31d9e8d95f475a71c91dfd`), which this lane does not hold.
3. Open for whoever the chair names: the launch sub-tab under the sign (TO FIX AFTERWARDS); the chair's acceptance of (39)
   names eight places, this seat removed the exclusion where it stood, five rules, the selector gone from all of them.
4. Running the browser cases here: a scratch Playwright config pointing at `/opt/pw-browsers/chromium`, traces off, the three
   dev servers (`npm run dev -- --mode e2e` on 5173; 5174 with the mock Supabase variables; 5175 the flagged client) started
   by hand. The Library's road is `/settlements`.
