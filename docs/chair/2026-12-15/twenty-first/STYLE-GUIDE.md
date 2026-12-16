# THE STYLE GUIDE OF THE SITE

Kept by the twenty-first chair. Written 03:23 UTC on 2026-12-16 from the site as built in the chair's own build of the
third merge, measured that night, with what is already ordered marked ORDERED. Every line is the owner's to strike. Where
this guide and a later entry of the chair's (`CHAIR-HANDOFF-TWENTY-FIRST.md`) differ, the entry governs. A settlement's
page is the reference for every other page. A builder's look choice is measured against this guide and listed in its
STATE under CHOICES MADE, FOR STRIKING. Amended at 04:40 UTC on 2026-12-16 (X-11): the LIKES line, which named an icon
set's thumbs-up and so contradicted the chair's later order; and two new lines under Controls, TABS and LINES AND BLOTS.
Amended again in X-12: the LIKES line says OUTLINE, by the owner's word of about 04:41 UTC on 2026-12-16, and names the
word Like, by his word of about 05:21 UTC on 2026-12-16.

## 1. The idea

A game master's field book. Every element on screen is one of: a painting, the paper, ink on the paper, the dark, a
bookmark, a fold. An element that cannot be named as one of those does not belong.

The owner's words of 2026-12-15 stand over the whole: the site suits reading more than fast scanning; a settlement has
24 tabs of dense facts, and the working controls are deliberately quiet; the aim is that a person spends time on the
page and grows at home in it.

## 2. Two voices

- THE THEATRICAL VOICE: the painted arrow header and its menu words, its sign-in plate, the scene paintings, the dark
  bar that carries a settlement's name, and the purple launch skin. It frames the page and never carries work. The
  paintings, the arrow and its words are the owner's alone.
- THE RESTRAINED VOICE: the sheets and everything on them. They carry all the work and never decorate.

The clash between the two is meant: the barer the sheets, the louder the header beside them.

## 3. Surfaces, three only

- THE PAINTING: each page's own scene behind a veil (`src/config/pageBackgrounds.js`). A settlement's art goes by its
  size: the thorp painting for thorps and hamlets, the village painting for villages and towns, the city painting for
  cities and metropolises (the owner's rule of 2026-09-19). A shared settlement's own picture becomes the painting of
  its page in the Gallery (ORDERED, with the visitor's page).
- THE PAPER: parchment, `#FBF5E6` and `#F4EAD0`. Its edges always dissolve into the painting through the site's seeded,
  blotched mask: never a straight edge, never a shadow. Two widths: reading, 666 px; working, 1040 px; a settlement's
  page has its own.
- THE DARK: a warm near-black (the `#1B1408` family) for a settlement's name bar and the footer only, with wandering
  edges, cream words and the lighter gold (`#D9B566`) on it.

## 4. Space

- The painting shows around the paper: a band above it on first load, at the paper's foot before the footer, and
  beside a settlement's bookmark.
- THE HEADROOM (the owner's word of 2026-12-16): on first load a band of the page's painting shows above the paper. A
  settlement's page is the measure: at 1440 by 900 its dark bar begins about 74 px below the header strip's foot. Every
  other page that lays its paper on a painting starts its paper as far down at the desk (ORDERED; on 2026-12-16 the
  Library, the Gallery, Pricing and Create began theirs 1 to 10 px below the header). At a phone every page already
  shows 41 to 65 px of painting above its paper.
- THE BOOKMARK stands off the window's edge on whichever side it is set, with a margin through which the painting
  shows; the margin comes out of the bookmark's own width, never the text column's (ORDERED).
- At a phone the painting is set whole across the head of the page, sized to the screen's width, and dissolves down
  into the paper; it never rests on a background pinned to the screen.

## 5. Ink for words

Warm browns, never pure black and never a cool grey: `#1B1408` deepest, `#2C2210` strong, `#4A3B22` body, `#6B5340`
secondary, `#C8B89A` the hairlines.

## 6. Button inks, by meaning (`src/design/organic/instruments.js`)

- GOLD: the one main action in view. One gold button per view, never two. Its gold on the paper deepens to `#AE8222`
  so that its edge stands at about 3.2 to 1 against the page (ORDERED; today's `#C9A24C` stands at 2.2 to 1, the
  faintest edge of any ink); today's gold stays on the dark.
- SEPIA (`#A08060`): an ordinary action.
- BLACK (`#1B1408`): the chosen option.
- OXBLOOD (`#8B2E2E`): a dangerous action.
- SLATE (`#5A6E82`, `#435463`): anything of the AI.
- WASH (`#E6DBC6`): not pressable.
- GREEN, AMBER, INDIGO (`#3F6831`, `#8A5212`, `#2A3A7A`): success, warning, information.
- PURPLE: the launch skin alone, with its gloss and shimmer, for what opens at launch; its edge is a blot like every
  other button's.

Red is never decoration: the Crisis tab is drawn as its siblings are (ORDERED). A state is never told by colour alone.

## 7. Type

- LORA, the new look's serif: every title and heading on the paper (a settlement's page 36 and 27 px bold at the desk;
  Pricing and the Gallery 32 px bold) and reading prose (16 to 18 px). Create's and the Library's titles move to it
  from Crimson Text (ORDERED).
- CRIMSON TEXT: the landing's own large lines only.
- NUNITO: controls, labels and notes; labels in spaced capitals.
- An italic serif for quotations and flavour lines. A drop cap opens a settlement's prose.
- THE FLOOR: pressed words and body text 14 px or more; every other needed word 12 px or more; at 1440 and at 390.
- The phone's bottom bar takes the header's letter case.

## 8. Controls

- BUTTONS ARE INK BLOTS: full ink at the heart, fading into the paper at the edge; no outline, no square, no shadow;
  the words in the ink's paired colour; 44 px to press.
- LINKS: every link shows its sign when the pointer is over it, save inside the painted header, the sign-in sheet and
  the sign-in pop-up.
- FIELDS ARE AN UNDERLINE: one rule beneath, no box and no white ground, as a settlement's "Search this dossier"; the
  sign-in pop-up's fields, the share panel, the composers and the map keep their own.
- NO CARDS: listings, samples and comments stand on the paper, divided by hairlines. A comment is written on the paper,
  with no box around it (ORDERED, with the visitor's
  page of a Gallery settlement).
- FOLDS: a triangle at the right end of the head: pointing down while open, pointing up while folded. An up-pointing
  triangle means a fold and nothing else.
- HINTS: a (?) beside the item, never a hint line beneath it.
- LIKES: the OUTLINE of a thumbs-up (the owner's word of 2026-12-16), drawn as the site's own ink mark: one shared
  mask, its strokes in the line's own ink and its inside empty, hidden from screen readers, never an icon set's glyph
  and never an emoji; a net count; no downvote (ORDERED on the Gallery's listings and on the visitor's page of a
  Gallery settlement). Its word is Like, never Vote, wherever the site names it to a reader: a line reads Like, a
  count reads 1 like or N likes, screen readers hear Like, Remove like or Sign in to like, and a sort reads Most
  liked (ORDERED, the owner's word of 2026-12-16). Keys, data fields and server calls keep their old names.
- TABS, on a settlement's page: the main row's chosen tab stands in its three-sided box of lines; the chosen sub tab is
  the black blot, with no underline (ORDERED, the owner's word of 2026-12-16).
- LINES AND BLOTS: lines stay crisp ink rules (a tab's box, a field's underline, the hairlines); only filled things are
  blots (a button, a chosen option, the chosen sub tab). The owner's word of 2026-12-16.
- THE BOOKMARK, on a settlement's page: Jump to, with Top first, and Actions; each folds.

## 9. Words

Name a thing once. A verb on every button. One word where one does ("Share", "Save", "Import"). No selling on a working
page and no navigation chatter: no back links, no step counters. The product's own nouns: forge, dossier, settlement,
library, gallery. The strict word pass sets the rest, surface by surface, and the five held kinds are drafted for the
owner, never built unruled.

## 10. Never

Boxes; shadows; a straight paper edge; cool greys; pure black words; two gold buttons in one view; a mark with two
meanings; colour as the only sign of a state; a word under the floor; decoration on a working sheet.
