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

### UNIT 2, THE PRESSED STATE (pushed after unit 1)

Not yet built at this push.

### UNIT 3, THE CENSUS (pushed after unit 2)

Not yet built at this push.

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

### TO FIX AFTERWARDS

- Red on the base and still red, not this lane's: `tests/components/arrowHeader.test.jsx` (1),
  `tests/components/phoneChromeFloor.census.test.js` (3), `tests/components/primitives/editorHalo.test.jsx` (2), run by name
  in a worktree at the base.

### RESUME PLAN (a successor on another account starts here alone)

1. Fetch `lane/link-reach-2026-12-16` by name, `npm ci`; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the chair's file
   `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` X-7 onward, the seating message in `seats/`, then this file.
2. Unit 1 pushed with this file. Next: unit 2 (the pressed state), then unit 3 (the census spec
   `e2e/link-sign-census.spec.js`), each pushed alone.
3. Then wait for THE THIRD MERGE's sha by message from the chair: merge it (never rebase), run the census and the by-name set,
   push; the census then reaches the Library, the Account and the visitor's page too.
