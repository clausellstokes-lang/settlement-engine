# SettlementForge: brand and style guide

This guide says how SettlementForge looks and how it speaks. Part one is the look. Part two is the voice.
Use it to build a page, a card, a mail or a picture that belongs to the site, and to check one that is there.

Every value here is read from the code. `tests/docs/brandAndStyle.test.js` holds the tables against the
token files, the style sheets and the pictures, and fails when one of them moves. When you change a value
in the code, change it here in the same commit.

**How to read the tables**

- *Name in the code* is a CSS custom property (`--oc-ink-body`) or a constant (`CHROME.stickyTop`). Use the
  name in new work, never the value.
- *Rule* is the selector, then the declarations that hold the value, as they stand in the file named beside it.
- Sizes are in CSS pixels at the browser's normal text size. 16 px is 1 rem.
- A size that grows with the window has two numbers, its least and its most: "16 to 21 px". "17 px at 1440" is what it
  comes to in a window 1440 px wide.
- "Desk" is a window wider than 600 px and "phone" is 600 px or less, unless a row says otherwise.
- Contrast is the WCAG 2 ratio, rounded down to two places.

**Words this guide uses**

| Word | Means |
|---|---|
| Settlement | A place that the site has made: from a thorpe (the smallest size) to a metropolis. |
| Dossier | The pages of one settlement: its Overview, people, trade, history and so on. |
| Forge | To make a settlement, and the page where that is done. |
| Library, Gallery, Compendium, Realm | The settlements you keep; those that people share; the book of everything a settlement can hold; the map of many settlements, which is closed while it is under development. |
| Maker | The person whose settlement it is. |
| Sheet | The paper of one page, with its text. |
| Bookmark | The strip beside a dossier with its two lists, "Jump to" and "Actions". |
| Painting | The picture that lies under a sheet. |
| Blot | The uneven patch of ink behind the words of a button. |
| Ring | The outline round what the keyboard is on. |
| Hairline | A line 1 px thick in the palest brown. |
| Red ink, or rubric in the code | The dark red of labels and warnings. |
| Token | A named value in the code, such as a colour or a space. |

**Contents**

Part one, the look:
[1 Name and marks](#1-name-and-marks) ·
[2 The idea](#2-the-idea) ·
[3 Colours](#3-colours) ·
[4 Type](#4-type) ·
[5 Space, lines and edges](#5-space-lines-and-edges) ·
[6 Buttons, links and choices](#6-buttons-links-and-choices) ·
[7 The parts of a page](#7-the-parts-of-a-page) ·
[8 Pictures](#8-pictures) ·
[9 Outside the site](#9-outside-the-site) ·
[10 Movement](#10-movement) ·
[11 Every reader](#11-every-reader) ·
[12 Where it lives, and the list before a page goes out](#12-where-it-lives-and-the-list-before-a-page-goes-out)

Part two, the voice:
[13 How the site speaks](#13-how-the-site-speaks) ·
[14 What a page may say](#14-what-a-page-may-say) ·
[15 How a sentence is made](#15-how-a-sentence-is-made) ·
[16 One word for one thing](#16-one-word-for-one-thing) ·
[17 Texts by place](#17-texts-by-place) ·
[18 Spelling, signs, figures and dates](#18-spelling-signs-figures-and-dates) ·
[19 What is never written](#19-what-is-never-written) ·
[20 A settlement's own text](#20-a-settlements-own-text) ·
[21 Where the words live, who guards them, and the list before they go out](#21-where-the-words-live-who-guards-them-and-the-list-before-they-go-out)

---

# Part one: the look

## 1 Name and marks

### The name

The name is **SettlementForge**: one word, capital S, capital F. In running text it stands in the type of
its sentence, with no other colour and no mark beside it. The address is `settlementforge.com`, in lower case.

Do not write "Settlement Forge", "Settlementforge" or "SF". Do not set the name in capitals. Over the title of the
sign-in form stands a small line that would be in capitals; since it holds the name, its capitals are switched off
(`src/styles/signinSheet.css`).

### The logo and the motto

**The logo is the seal**: the red wax with its uneven rim and the two drips that ran from under the stamp,
`public/brand/seal.png`. There is no second sign. A mark drawn in
lines stood in its place until December 2026; it is kept in `src/design/organic/logo.js` as a record, and no page draws it.
The seal stands round, without its drips, where it is the o of the name in the plaque, in the tab icon and in print. In the
dark look the same seal is blue wax, on every page and at the end of a forging (`public/brand/seal-night.png`). The tab
icon, the print and the mails keep the red one. The card of a link has both, one by day and one by night (section 9).

**The motto is "Living settlements for game masters".** It stands in three places:

| Place | How | File |
|---|---|---|
| The front page | As its first line, with a full stop | `src/copy/landing.js` |
| The head of the About page | In type under the seal | `src/components/organic/HouseColophon.jsx` |
| The foot of the printed cover | In type beside the seal, under the name | `src/pdf/sections/Cover.jsx` |

The card of a link to the site has lines of its own, and they stand nowhere else. "Living Worlds For Game Masters" is written
large on its sheet, and "Our Towns Hold Together. Yours Can Too." runs in gold along its foot
(`scripts/derive-brand-marks.mjs`). "Forge your next world today!" is the title a chat prints below the picture (`index.html`).

No other line does the motto's work. A heading says what its own page is about, and the foot of a page holds the copyright alone.

### The marks

All marks are cut from two paintings: the arrow at the head of every page, and the wax seal that closes a
forging. The seal in the arrow's plaque is the same seal, painted in on 2026-12-25, so the wood, the brass and the red
wax are the same everywhere.

| File | Size | What it is | Where it stands |
|---|---|---|---|
| `public/brand/arrow/arrow-strip.webp` | 2133 × 182 | The arrow: feather, plaque, wood, six painted words, brass plate, head. The master. | The head of every page. |
| `public/brand/arrow/arrow-filler.webp` | 372 × 70 | A piece of plain wood from the same painting. | Between the bindings, where a wide window needs a longer shaft. |
| `public/brand/arrow/arrow-strip-night.webp` | 2133 × 182 | The arrow by night: ebony, gold letters, blue twine, the seal in blue wax. | The head of every page in the dark look. |
| `public/brand/arrow/arrow-filler-night.webp` | 372 × 70 | The same piece of wood in ebony. | Between the bindings in the dark look. |
| `public/brand/seal.png` | 268 × 336 | The seal: red wax with an uneven rim and two drips, and the house's sign pressed into it, an arc over a triangle on a line. Clear ground. | The foot of the page (20 px wide), the waiting page (40 px), the Founders' Hall (44 px), the head of the About page (56 px). The print has it round: at the foot of the cover, and small at the foot of every sheet. |
| `public/brand/seal-night.png` | 268 × 336 | The same seal in blue wax. | The same places on the site in the dark look, and the end of a forging there. |
| `public/brand/plaque.png` | 782 × 126 | The plaque: the name in dark letters on a brass plate, with the seal as the o of Forge. | For the press. No page draws it by itself; in the head it is part of the arrow. On the card of a link it is cut along its brass, with nothing of the wood. |
| `public/brand/seal-hot-wax.png` | 268 × 336 | The painting itself, the wax still fresh. The master of every seal. | The end of a forging. |
| `public/brand/ribbon/ribbon-body.png` | 216 × 96 | A crimson ribbon with a gold edge. | Kept for the bookmark. No page draws it today. |
| `public/brand/ribbon/ribbon-shadow.png` | 216 × 96 | The ribbon's shadow. | With the ribbon. |
| `public/favicon.ico` | 16 × 16 and 32 × 32 | The seal. | The browser tab. |
| `public/favicon-32.png` | 32 × 32 | The seal. | The browser tab. |
| `public/favicon-192.png` | 192 × 192 | The seal. | A shortcut on a phone. |
| `public/favicon-512.png` | 512 × 512 | The seal. | A shortcut on a large screen. |
| `public/apple-touch-icon.png` | 180 × 180 | The seal on the page's paper. | An Apple home screen. |
| `public/og-craft.png` | 1200 × 630 | A page of the site made small: the arrow with three words of its own above, the plaque and the motto on a sheet of vellum over a painting under a veil, the dark ribbon with a line in gold below. | The card of a link to the site. |
| `public/og-craft-night.png` | 1200 × 630 | The same page by night: black wood with words in gold, a dark sheet, blue wax. | The same card in the dark look. |
| `public/cards/thorpe.jpg`, `public/cards/village.jpg`, `public/cards/city.jpg` | 1200 × 630 | The three paintings of the sizes under a slight veil, each with the arrow across its head. No letter stands on them. | Under the card of a shared settlement. |
| `public/cards/thorpe-night.jpg`, `public/cards/village-night.jpg`, `public/cards/city-night.jpg` | 1200 × 630 | The same three by night, with the arrow of the night. | The same card in the dark look. |
| `public/cards/sheet.jpg` | 1200 × 460 | Two bands, one under the other: plain vellum, and the dark ribbon with the site's name, the seal as its o. | The patch behind the settlement's name, and the foot of the card. |
| `public/cards/sheet-night.jpg` | 1200 × 460 | The same two by night, the vellum dark and the seal in blue wax. | The same card in the dark look. |

### Room, ground and smallest size

| Mark | Ground | Room to keep free | Smallest |
|---|---|---|---|
| Arrow | A painting or plain paper. The shadow under the shaft is part of the picture. | The page begins below the hanging head of the arrow. | The painted words are never drawn under 0.48 of their full size (`WORD_FLOOR` in `src/components/nav/arrowGeometry.js`). Below that the short arrow stands in. |
| Seal | Paper or dark ink. | A quarter of its own width on each side. | 16 px, as the favicon. On a page 20 px. |
| Plaque | Plain paper. Its edge fades out over a few pixels, so a painting behind it would show through. | Half its own height on each side. | 196 px wide. Under that the letters close up. |
| Hot wax seal | Vellum: the forging sheet. | Nothing beside it. | 67 × 84 px, the size of the forging sheet. |

### How the smaller marks are made

`scripts/derive-brand-marks.mjs` cuts the seal and every icon out of the hot wax seal and the plaque out of the arrow,
and puts the card of a link together, and the pieces of a shared settlement's card. Nobody redraws them by hand. On the pages the seal keeps its two drips; in the icons and in print it is
cut round and they fall away. The uneven rim stays at every size, down to the tab.

| What | Value | Rule | File |
|---|---|---|---|
| Where the round seal is cut | 264 px square of the hot wax seal, inside a circle of 131.5 px | `WAX = Object.freeze({ left: 2, top: 0, width: 264, height: 264, r: 131.5 })` | `scripts/derive-brand-marks.mjs` |
| Where the plaque is cut | 391 px by 63 px of the strip | `PLAQUE_CROP = Object.freeze({ left: 121, top: 0, width: 391, height: 63 })` | `scripts/derive-brand-marks.mjs` |
| The seal on the pages | The painting whole, 268 by 336 px, its drips a quarter of its width under it | `const WAX = Object.freeze({ width: 268, height: 336 });` | `src/components/brand/HouseDevice.jsx` |
| Plaque, enlarged | twice | `PLAQUE_SCALE = 2` | `scripts/derive-brand-marks.mjs` |
| The brass plate's three parts | Two ends of 91 and 94 px, and a middle that stretches | `border-image: var(--brass-plate) 0 94 0 91 fill` | `src/styles/brassPlate.css` |
| Apple icon | 180 px, the seal in the inner 0.8 | `APPLE_TOUCH_PX = 180` `APPLE_TOUCH_SAFE = 0.8` | `scripts/derive-brand-marks.mjs` |
| Seal in the print | 192 px | `PDF_SEAL_PX = 192` | `scripts/derive-brand-marks.mjs` |
| Blue wax | The hue turned from 25 to 258 degrees, 0.6 as full, 1.07 times as light | `NIGHT_WAX = Object.freeze({ from: 25, to: 258, play: 0.4, full: 0.6, lift: 1.07 })` | `scripts/lib/nightWax.mjs` |

To change a mark, change its painting, run the script, commit the pictures, then run it once more with `--record`. That
writes `tests/fixtures/brand-derivatives.mint.json`: the fingerprint of every input and output, and the machine they
were made on. Picture libraries pack the same pixels differently on different systems, so the record is made on Linux;
`.github/workflows/brand-mint.yml` does it for anyone who works on another system. `tests/build/brandDerivatives.test.js`
fails when a mark and the record disagree.

### What is never done with a mark

- No mark is recoloured, tilted, outlined, stretched or given a shadow of its own. The arrow and the seal in the dark look are
  the exceptions, and they have files of their own.
- The arrow is made longer with plain wood. It is never scaled in one direction.
- The seal carries no letters. The name stands beside it, or in the plaque.
- The seal is the o of Forge in the plaque and nowhere else.
- No mark stands in a round or square badge, except where Apple cuts its own corners.
- Pressing a mark does one thing only: it leads home. The feathered end and the plaque of the arrow do, and so does the seal
  at the foot. Each is called "SettlementForge home" for a screen reader. No other button wears a mark.
  The brass plate of the page Enhancement is cut from the arrow without its name or its seal (section 6).
- One mark is enough in one view, beside the arrow.

## 2 The idea

The page pretends to be a sheet of vellum lying on a painting. The painting shows the place the page is about. The
paper is where you read and work: it has a torn or a faded edge, the grain of a scraped skin, and no frame. The words are written in
brown-black ink. What you press is a blot of that ink, and what you chose stays black. Red ink is the scribe's second
pen, for headings in a table, for warnings and for deleting. Gold is the brass of the arrow and marks the main action.
Dark bars are the wood or leather that holds the sheet: they carry the name of a settlement and the foot of the page.
Wax seals a finished settlement. Nothing pretends to be glass, plastic or light.

| Material | Stands for |
|---|---|
| Painting | The place. It is looked at, never read from. |
| Paper, which is vellum | Reading and working. All text stands on it, but for the head of the home page. The printed dossier is made of it too. |
| Ink | Words, lines and choices. |
| Red ink | A label, a warning, a deletion. |
| Brass and gold | The main action, a name on a dark bar. |
| Wood, dark leather | The frame: head, dark bar, foot. |
| Wax | The house, and a settlement that is finished. |

## 3 Colours

The site has two looks, light and dark, and one set of names for both. The tables of this chapter give the light look. "The
dark look", further down, says what the names stand for by night. The tokens are in `src/design/tokens.js` (`--color-*`,
`--sem-*`), the inks in `src/design/organic/ink.js` and the button inks in `src/design/organic/instruments.js`. The
last two are written out to `src/styles/organicVars.css` and `src/styles/blot-inks.css` by
`scripts/gen-organic-vars.mjs`.

### Paper

| Name in the code | Value | Used for |
|---|---|---|
| `--oc-skin-hair` | `#F4E9CF` | The paper of a page that lies on the hair side of the vellum. |
| `--oc-skin-flesh` | `#F7EED9` | The paper of a page that lies on the flesh side, which is paler. |
| `--sem-page-bg` | `#FBF5E6` | Cream: words on a dark blot, a ground where no paper lies. On a paper the same name gives that paper's own colour. |
| `--color-parchment-50` | `#FBF5E6` | The same, under its old name. |
| `--parchment-step-page` | `#FBF5E6` | The same, as the first of three steps. |
| `--parchment-step-card` | `#F4EAD0` | The second step: a card on the paper. |
| `--color-parchment-100` | `#F4EAD0` | The same tone. Links in the foot. |
| `--sem-card-hover` | `#F4EAD0` | The same tone, for a row under the mouse. |
| `--parchment-step-nested` | `#E8D9B0` | The third step: something inside a card. Rare. |
| `--color-parchment-200` | `#E8D9B0` | The same tone. |
| `--sem-card-bg` | `#FBF5E6` | A sheet laid over the page. |

### Ink on paper

| Name in the code | Value | Used for |
|---|---|---|
| `--oc-ink-deepest` | `#1B1408` | Headings, names, a link under the mouse, the black of a choice. |
| `--color-ink-900` | `#1B1408` | The same ink. |
| `--sem-text-primary` | `#1B1408` | The same ink. |
| `--oc-ink-strong` | `#2C2210` | Field labels, row heads, what you typed. |
| `--color-ink-800` | `#2C2210` | The same ink. |
| `--sem-text-secondary` | `#2C2210` | The same ink. |
| `--oc-ink-body` | `#4A3B22` | Running text, links at rest. |
| `--color-ink-600` | `#4A3B22` | The same ink. |
| `--sem-text-body` | `#4A3B22` | The same ink. |
| `--oc-ink-secondary` | `#6B5340` | Column heads, dates, notes, help lines. The palest ink for words. |
| `--oc-ink-hairline` | `#C8B89A` | Thin lines. Never words. |
| `--sem-card-border` | `#C8B89A` | The same line. |
| `--oc-rubric` | `#8B2E2E` | Red ink: labels of a fact, group heads, warnings, errors, "What changes". |
| `--oc-entry` | `#6A511F` | Gold ink for words: a first letter, the gold quill. |
| `--color-gold-800` | `#6A511F` | The same ink. |
| `--color-gold-900` | `#5C461B` | "Under development" and "Available at launch" on paper. |

### Ink on a dark ground

The dark bar, the foot, the bar at the foot of a phone and the editor's ground are dark. They have their own inks,
because brown ink cannot be read there.

| Name in the code | Value | Used for |
|---|---|---|
| `--oc-field-ground` | `#211B12` | A dark ground. |
| `--oc-field-panel` | `#2C2416` | A lighter part of it. |
| `--oc-field-ink` | `#ECE0C6` | Headings and words. |
| `--oc-field-body` | `#D8C8A8` | Running text. |
| `--oc-field-secondary` | `#C0AE8A` | Dates and notes. |
| `--oc-field-faint` | `#9C8C6E` | The quietest words. |
| `--oc-field-hairline` | `#5A4E38` | Thin lines. Never words. |
| `--oc-field-rubric` | `#E8A860` | What is red on paper. |
| `--oc-field-entry` | `#D9B566` | What is gold on paper. |
| `--lk-db-ground` | `#1B1408` | The dark bar with a settlement's name. |
| `--lk-db-gold` | `#D9B566` | The settlement's name on it. |
| `--lk-db-ink` | `#F3E7C6` | Links and words on it. |
| `--lk-db-quiet` | `#C0AE8A` | Its facts and dates. |
| `--lk-bar-ground` | `#1B1408` | The same bar, inside a dossier page. |
| `--lk-bar-gold` | `#D9B566` | Gold on it. |
| `--lk-bar-ink` | `#F3E7C6` | Words on it. |
| `--lk-bar-quiet` | `#C0AE8A` | Quiet words on it. |
| `--lk-crisis-red` | `#E25A4F` | Nothing. A crisis on the dark bar is named in `--lk-db-gold`, in small capitals. |

### Gold

| Name in the code | Value | Used for |
|---|---|---|
| `--color-gold-500` | `#C9A24C` | The brass: a rule, the current seat of the phone's bar, a vote that is on. Never words on paper. |
| `--sem-cta-primary` | `#C9A24C` | The same gold. |
| `--color-gold-400` | `#D9B566` | Gold words on dark. |
| `--sem-cta-primary-hover` | `#D9B566` | The same gold. |
| `--color-gold-700` | `#8C6F32` | Gold pressed down. A line. Too pale for small words. |
| `--sem-cta-primary-active` | `#8C6F32` | The same gold. |
| `--color-gold-100` | `#F3E7C6` | A pale gold fill. Words on dark. |
| `--sf-focus` | `#A0762A` | The ring round what the keyboard is on. |
| `--oc-btn-border` | `#A1823A` | The line under a field. |

### Ink blots

Each blot is a pair: the ink, and the words on it.

| Name in the code | Value | Used for |
|---|---|---|
| `--oc-btn-blotgold` | `#AE8222` | The main action of a page. |
| `--oc-btn-blotgoldink` | `#1B1408` | Words on it. |
| `--oc-btn-blotsepia` | `#A08060` | Every other action that is drawn as a blot. |
| `--oc-btn-blotsepiaink` | `#1B1408` | Words on it. |
| `--oc-btn-blotred` | `#8B2E2E` | Deleting, ending a share, throwing unsaved work away. Nothing else. |
| `--oc-btn-blotredink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotchosen` | `#1B1408` | What is chosen. What the mouse is on. |
| `--oc-btn-blotchosenink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotgrey` | `#706A5C` | What the settlement had, or what is chosen while the mouse is on another choice. |
| `--oc-btn-blotgreyink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotwash` | `#E6DBC6` | Thin ink: cannot be pressed now. |
| `--oc-btn-blotwashink` | `#6B5340` | Words on it. |
| `--oc-btn-blotai` | `#5A6E82` | An action on a passage written by AI. |
| `--oc-btn-blotaiink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotaisolid` | `#435463` | The main one of such actions. |
| `--oc-btn-blotaisolidink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotsuccess` | `#3F6831` | An action that confirms. Rare. |
| `--oc-btn-blotsuccessink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotwarning` | `#8A5212` | An action that needs care. Rare. |
| `--oc-btn-blotwarningink` | `#FBF5E6` | Words on it. |
| `--oc-btn-blotinfo` | `#2A3A7A` | An action that only tells. Rare. |
| `--oc-btn-blotinfoink` | `#FBF5E6` | Words on it. |

The plain boxes, where a blot is not drawn, use these.

| Name in the code | Value | Used for |
|---|---|---|
| `--oc-btn-fill` | `#F4EAD0` | A box on paper. |
| `--oc-btn-ink` | `#2C2210` | Words on it. |
| `--oc-btn-primary` | `#C9A24C` | A gold box. |
| `--oc-btn-primaryink` | `#1B1408` | Words on it. |
| `--oc-field-btn-fill` | `#2C2416` | A box on a dark ground. |
| `--oc-field-btn-ink` | `#ECE0C6` | Words on it. |
| `--oc-field-btn-border` | `#907E56` | Its line. |
| `--oc-field-btn-primary` | `#D9B566` | A gold box on a dark ground. |
| `--oc-field-btn-primaryink` | `#1B1408` | Words on it. |

### Slate, green, amber, blue

These carry one meaning each. If the meaning is not there, the colour is not used.

| Name in the code | Value | Used for |
|---|---|---|
| `--color-slate-500` | `#5A6E82` | Passages written by AI: lines and fills. |
| `--sem-cta-ai` | `#5A6E82` | The same slate. |
| `--color-slate-700` | `#435463` | Words of such a passage. |
| `--sem-slate-dim` | `#435463` | The same slate. |
| `--lk-slate` | `#435463` | The same slate, on a dossier page. |
| `--lk-slate-rule` | `#9AA8B4` | The lines you write on in the AI notes. |
| `--color-slate-100` | `#E4E9EE` | A ground for such a passage. |
| `--sem-cta-ai-bg` | `#E4E9EE` | The same ground. |
| `--sem-slate-light` | `#E4E9EE` | The same ground. |
| `--color-green-600` | `#4A7A3A` | Something went well: a line or a sign. |
| `--sem-success` | `#4A7A3A` | The same green. |
| `--color-green-700` | `#3F6831` | The same in words. |
| `--sem-success-bg` | `#F0FAF2` | Its ground in a notice. |
| `--sem-success-border` | `#B0D8B0` | Its line. |
| `--color-red-600` | `#8B2E2E` | The same red as `--oc-rubric`, for an error in a notice or a pop-up and for the question before deleting. |
| `--sem-destructive` | `#8B2E2E` | The same red. |
| `--sem-operator-alert` | `#8B2E2E` | The same red. |
| `--color-red-100` | `#F4DEDE` | Its ground. |
| `--sem-destructive-bg` | `#F4DEDE` | The same ground. |
| `--sem-destructive-border` | `#E8B0B0` | Its line. |
| `--color-amber-500` | `#D08020` | Take care: a line or a sign. Never words. |
| `--sem-warning` | `#D08020` | The same amber. |
| `--color-amber-700` | `#8A5212` | The same in words. |
| `--color-amber-100` | `#FDF4EC` | Its ground. |
| `--sem-warning-bg` | `#FDF4EC` | The same ground. |
| `--sem-info` | `#2A3A7A` | A notice that only tells. |
| `--sem-info-bg` | `#F0F4FF` | Its ground. |

### In the code, but not for new work

These are read by a few old parts. A new page uses none of them.

| Name in the code | Value | What to use |
|---|---|---|
| `--color-muted-500` | `#9C8068` | `--oc-ink-secondary`. This brown is too pale for words. |
| `--sem-text-chrome` | `#9C8068` | The same. |
| `--sem-tint-gold-surface` | `rgba(201,162,76,0.12)` | Plain paper. |
| `--sem-tint-violet-surface` | `rgba(124,58,237,0.06)` | Plain paper. |
| `--sem-tint-violet-surface-hi` | `rgba(124,58,237,0.10)` | Plain paper. |
| `--sem-tint-green-surface` | `rgba(42,122,42,0.06)` | Plain paper. |
| `--sem-tint-amber-surface-hi` | `rgba(208,128,32,0.10)` | Plain paper. |
| `--color-launch-100` | `#EFEAF8` | Violet is kept for something under development. |
| `--color-launch-500` | `#6B4FB8` | The same. |
| `--color-launch-700` | `#4A3A8C` | The same. |
| `--color-launch-800` | `#2B2158` | The same. |
| `--color-launch-900` | `#1C1540` | The same. |
| `--color-launch-sheen` | `#3C3365` | The same. |
| `--color-ring-blue-400` | `#5B8FD6` | A ring on one dark page. |
| `--color-ring-mauve-400` | `#C86FB0` | A ring on one dark page. |

`src/design/tokens.js` also holds a long list called `swatch`: old colours of old parts, kept so that nothing moved when
they were gathered. Take nothing from it.

### Contrast

Words need 4.5 to 1. Large words (24 px, or 18.66 px bold), and lines and signs that mean something, need 3 to 1.

| Text | On | Contrast | Good for |
|---|---|---|---|
| `--oc-ink-deepest` | `--sem-page-bg` | 16.78 | all words |
| `--oc-ink-strong` | `--sem-page-bg` | 14.37 | all words |
| `--oc-ink-body` | `--sem-page-bg` | 9.95 | all words |
| `--oc-ink-secondary` | `--sem-page-bg` | 6.57 | all words |
| `--oc-rubric` | `--sem-page-bg` | 7.63 | all words |
| `--oc-entry` | `--sem-page-bg` | 6.87 | all words |
| `--color-gold-900` | `--sem-page-bg` | 8.22 | all words |
| `--color-slate-700` | `--sem-page-bg` | 7.18 | all words |
| `--color-red-600` | `--sem-page-bg` | 7.63 | all words |
| `--color-green-700` | `--sem-page-bg` | 5.96 | all words |
| `--color-amber-700` | `--sem-page-bg` | 5.85 | all words |
| `--sem-info` | `--sem-page-bg` | 9.72 | all words |
| `--oc-ink-deepest` | `--oc-skin-hair` | 15.13 | all words |
| `--oc-ink-body` | `--oc-skin-hair` | 8.97 | all words |
| `--oc-ink-secondary` | `--oc-skin-hair` | 5.92 | all words |
| `--oc-rubric` | `--oc-skin-hair` | 6.88 | all words |
| `--oc-ink-secondary` | `--oc-skin-flesh` | 6.19 | all words |
| `--oc-btn-border` | `--oc-skin-hair` | 3.01 | the line under a field |
| `--sf-focus` | `--oc-skin-hair` | 3.39 | the ring |
| `--oc-ink-body` | `--parchment-step-card` | 9.03 | all words |
| `--oc-ink-secondary` | `--parchment-step-card` | 5.96 | all words |
| `--oc-rubric` | `--parchment-step-card` | 6.93 | all words |
| `--oc-ink-secondary` | `--parchment-step-nested` | 5.10 | all words |
| `--color-gold-700` | `--sem-page-bg` | 4.35 | large words, lines |
| `--sf-focus` | `--sem-page-bg` | 3.77 | the ring |
| `--sf-focus` | `--parchment-step-card` | 3.42 | the ring |
| `--oc-btn-border` | `--sem-page-bg` | 3.34 | the line under a field |
| `--color-gold-500` | `--sem-page-bg` | 2.20 | decoration only |
| `--oc-ink-hairline` | `--sem-page-bg` | 1.79 | decoration only |
| `--color-muted-500` | `--sem-page-bg` | 3.38 | no words |
| `--oc-btn-blotgoldink` | `--oc-btn-blotgold` | 5.23 | all words |
| `--oc-btn-blotsepiaink` | `--oc-btn-blotsepia` | 5.00 | all words |
| `--oc-btn-blotredink` | `--oc-btn-blotred` | 7.63 | all words |
| `--oc-btn-blotchosenink` | `--oc-btn-blotchosen` | 16.78 | all words |
| `--oc-btn-blotgreyink` | `--oc-btn-blotgrey` | 4.94 | all words |
| `--oc-btn-blotwashink` | `--oc-btn-blotwash` | 5.21 | all words |
| `--oc-btn-blotaiink` | `--oc-btn-blotai` | 4.84 | all words |
| `--oc-btn-blotaisolidink` | `--oc-btn-blotaisolid` | 7.18 | all words |
| `--oc-btn-blotgold` | `--sem-page-bg` | 3.20 | the shape of the blot |
| `--oc-btn-blotsepia` | `--sem-page-bg` | 3.35 | the shape of the blot |
| `--oc-btn-blotgold` | `--parchment-step-card` | 2.91 | too little: no gold blot on a card |
| `--lk-db-gold` | `--lk-db-ground` | 9.34 | all words |
| `--lk-db-ink` | `--lk-db-ground` | 14.82 | all words |
| `--lk-db-quiet` | `--lk-db-ground` | 8.40 | all words |
| `--oc-field-body` | `--oc-field-ground` | 10.36 | all words |
| `--oc-field-faint` | `--oc-field-ground` | 5.19 | all words |
| `--color-gold-500` | `--color-ink-900` | 7.61 | all words |
| `--color-parchment-100` | `--color-ink-900` | 15.23 | all words |

### The dark look

The dark look is the same book read by candlelight. The paper turns dark, the letters take the tone the paper had, gold stays
gold and red ink gets lighter. No size, no space and no word changes, and of all the pictures only the arrow does.

**Who chooses.** The reader does, on the account page under Preferences: "Light", "Dark" or "Automatic". Everyone starts on
Automatic: dark from 8 pm to 7 am, by the clock of the reader's own device, so by the hour of the place they are in. The choice
is kept on the device and sent nowhere. `public/look.js` sets the look before the first line is drawn, so no page opens in one
look and turns into the other. Where the hour strikes while somebody reads, the page stands as it is. It turns when they open
another page or come back to this one.

**What stays as it is by day**

- A painting. Only the veil over it takes the tone of the paper.
- What is dark or brass by day already: the dark bar over a settlement, the foot of the page, a gold blot.
- Whatever leaves the screen: a printed page, a PDF, a mail. The card of a shared link alone has a look by night too (section 9).

**The arrow.** By night its wood is ebony, its letters are gold and its twine is blue, the blue of woad. The two plates keep
their brass rims; behind the letters their metal is blackened. The seal is blue wax. The feather and the head are the same as by day.
`scripts/derive-night-arrow.mjs` works both pictures out from the arrow by day, pixel by pixel, so the grain, the threads and the
letters stay the painting's own. To change the arrow by night, change the arrow by day or a colour in that script, run it again
and commit the pictures. `tests/build/nightArrow.test.js` fails when they disagree.

**The seal.** By night its wax is blue: beside ebony, gold and woad-blue twine a crimson seal was the one red thing on the page.
`scripts/lib/nightWax.mjs` turns the hue of the painting and leaves its light alone, so the sign, the lip and the gloss read as they
do by day. The arrow, the logo and the fresh wax at the end of a forging all take it from there.

**The road.** The film behind a forging has a night copy too, in which the red road and its red star are the same blue
(`public/videos/realm-journey-night.mp4`, worked out frame by frame by `scripts/derive-night-film.mjs`). Nothing else in it is
changed. A page loads the one or the other, never both.

**What is chosen.** On dark paper a black blot cannot be seen. By night it has the tone the paper has by day, with dark
letters, and thins to grey under the mouse as the black one does. Every other blot keeps its meaning: gold is the main action,
brown another, red a loss, grey what the settlement had. What can be chosen and is not keeps its faint outline. By night it is a
shade lighter than the paper, by day a shade darker, and in both looks nobody sees it who does not look for it.

**How it is built.** Every colour has a name, and `src/styles/night.css` gives the names their values by night. By day that
file says nothing.

- A part never writes a colour of its own. It takes a name of this chapter, or one of `src/components/theme.js`, and is right
  in both looks without another line.
- A tone that lets the ground through is made with `seenThrough` in `src/design/tokens.js`. Two more figures behind a name do
  not work.
- A colour that must be the same by day and by night comes from `STAYS` in `src/components/theme.js`.
- A new colour gets its value by night in the same commit. `tests/design/nightLook.test.js` fails without it.
- Nothing asks the device by itself. The look stands on the root of the page as `data-night`, and there alone.
- No part has a rule of its own for the night. Where one seems to be needed, the part uses the wrong name.

| Name in the code | By night | What it is |
|---|---|---|
| `--sem-page-bg` | `#2A2217` | The paper of every page. |
| `--oc-skin-hair` | `#2A2217` | The same: by night both sides of the vellum are of one dark tone. |
| `--oc-skin-flesh` | `#2A2217` | The same. |
| `--parchment-step-card` | `#352C1D` | The second step: a card on the paper. |
| `--sem-card-hover` | `#352C1D` | The same tone, for a row under the mouse. |
| `--parchment-step-nested` | `#453A27` | The third step. |
| `--oc-ink-deepest` | `#ECE0C6` | Headings and names. |
| `--oc-ink-strong` | `#E2D4B6` | Field labels, row heads, what you typed. |
| `--oc-ink-body` | `#D8C8A8` | Running text. |
| `--oc-ink-secondary` | `#C0AE8A` | Column heads, dates, notes. The palest ink for words. |
| `--oc-ink-hairline` | `#5A4E38` | Thin lines. Never words. |
| `--oc-rule` | `#907E56` | A line that holds two things apart. |
| `--oc-rubric` | `#E8A860` | Labels of a fact, group heads, "What changes". |
| `--oc-red` | `#E8937F` | A name in red, a warning, an error. |
| `--color-red-600` | `#E8937F` | The same red. |
| `--color-red-100` | `#46251D` | Its ground. |
| `--oc-entry` | `#D9B566` | Gold ink for words. |
| `--color-gold-900` | `#D9B566` | The same gold, for "Under development". |
| `--sf-focus` | `#D9B566` | The ring. |
| `--oc-btn-blotsepia` | `#5F4A32` | A brown blot. |
| `--oc-btn-blotsepiaink` | `#F0E4CA` | Words on it. |
| `--oc-btn-blotchosen` | `#E2D4B6` | What is chosen. What the mouse is on. |
| `--oc-btn-blotchosenink` | `#1B1408` | Words on it. |
| `--oc-btn-blotgrey` | `#A89C84` | What the settlement had. |
| `--oc-btn-blotgreyink` | `#1B1408` | Words on it. |
| `--oc-btn-blotwash` | `#3D3322` | Thin ink: cannot be pressed now. |
| `--oc-btn-blotwashink` | `#C0AE8A` | Words on it. |
| `--oc-btn-blotred` | `#9A3A33` | A red blot. |
| `--color-green-600` | `#9CC088` | Something went well. |
| `--color-amber-700` | `#E8A860` | Take care, in words. |
| `--color-slate-700` | `#B4C5D4` | Words of a passage written by AI. |
| `--color-slate-100` | `#31373C` | Its ground. |
| `--sem-info` | `#A9B8E8` | A notice that only tells. |

| Text | On | By night | Good for |
|---|---|---|---|
| `--oc-ink-deepest` | `--sem-page-bg` | 11.97 | all words |
| `--oc-ink-strong` | `--sem-page-bg` | 10.69 | all words |
| `--oc-ink-body` | `--sem-page-bg` | 9.51 | all words |
| `--oc-ink-secondary` | `--sem-page-bg` | 7.21 | all words |
| `--oc-rubric` | `--sem-page-bg` | 7.61 | all words |
| `--oc-red` | `--sem-page-bg` | 6.65 | all words |
| `--oc-entry` | `--sem-page-bg` | 8.02 | all words |
| `--color-green-600` | `--sem-page-bg` | 7.69 | all words |
| `--color-amber-700` | `--sem-page-bg` | 7.61 | all words |
| `--color-slate-700` | `--sem-page-bg` | 8.86 | all words |
| `--sem-info` | `--sem-page-bg` | 7.99 | all words |
| `--oc-ink-body` | `--parchment-step-card` | 8.33 | all words |
| `--oc-ink-secondary` | `--parchment-step-card` | 6.31 | all words |
| `--oc-red` | `--parchment-step-card` | 5.82 | all words |
| `--oc-rule` | `--sem-page-bg` | 3.95 | the line |
| `--sf-focus` | `--sem-page-bg` | 8.02 | the ring |
| `--oc-ink-hairline` | `--sem-page-bg` | 1.92 | decoration only |
| `--oc-btn-blotsepiaink` | `--oc-btn-blotsepia` | 6.62 | all words |
| `--oc-btn-blotchosenink` | `--oc-btn-blotchosen` | 12.45 | all words |
| `--oc-btn-blotgreyink` | `--oc-btn-blotgrey` | 6.74 | all words |
| `--oc-btn-blotwashink` | `--oc-btn-blotwash` | 5.70 | all words |

### What the colours mean

- **Black** and **grey** belong to choices. Section 6 has their rules.
- **Red** is a label, a warning, an error or a loss. It is one red, `--oc-rubric`, on every page and
  in the print. After a red *button*
  something is gone for good. A red *name* on a page that changes a settlement would not normally be there, and the page
  says so.
- **Gold** is the main action, or a name on a dark bar. Each part of a page has one main action at most.
- **Sepia** is any other action.
- **Green** says that something was done. It is not used for "good" inside a settlement.
- **Slate** belongs to passages written by AI.

### What is never coloured

- Running text. A word is not made red or gold to stand out: use its place, or bold.
- A state in a settlement (healthy, poor, under siege) by colour alone. The word says it, and may stand in ink. The Library's
  words for health are the one list that is coloured as well.
- The paper behind a paragraph. There is no tinted box round an important line.
- A drawing or a sign inside a sentence. It takes the ink of the sentence.

| What | Value | Rule | File |
|---|---|---|---|
| Health in the Library: Stable | `#1A5A28` | `Stable:     '#1a5a28'` | `src/domain/state/bands.js` |
| Strained | `#8A5E10` | `Strained:   '#8a5e10'` | `src/domain/state/bands.js` |
| Vulnerable | `#9A4A16` | `Vulnerable: '#9a4a16'` | `src/domain/state/bands.js` |
| Critical | `#8B2E2E` | `Critical:   '#8b2e2e'` | `src/domain/state/bands.js` |

## 4 Type

### Families

| Family | Files | Used for |
|---|---|---|
| Lora | `public/fonts/Lora-Regular.woff2`, `public/fonts/Lora-Italic.woff2`, `public/fonts/Lora-Bold.woff2`, `public/fonts/Lora-BoldItalic.woff2` | Everything that is read: headings, running text, names, descriptions. |
| Nunito | `public/fonts/Nunito-Regular.woff2`, `public/fonts/Nunito-Italic.woff2`, `public/fonts/Nunito-Bold.woff2`, `public/fonts/Nunito-ExtraBold.woff2` | Everything that is used: buttons, labels, fields, tables, menus, captions. |

Weights: Lora has 400 and 700. Nunito has 400, 700 and 800. Old parts still ask for 500, 600 and 900. The browser then takes the
nearest file, so write only these five. Each family has a TTF twin in `public/fonts/` for the printed dossier. The licence is
`public/fonts/OFL.txt`.

In the code the serif is called "Crimson Text" (`fontFamily.serif` in `src/design/tokens.js`). `src/index.css` points
that name at the Lora files, so both names draw Lora. Write `'Lora', Georgia, serif` in a new sheet.

While a font has not loaded, Georgia stands in for Lora and the system's own sans-serif for Nunito. The page shows its words
at once and changes to the right font when it arrives (`font-display: swap`). No third font is loaded for a page. The closed
Realm page shows two words as drawn outlines of another letter (`src/components/doorLetteringOutline.js`): do not copy it.
Codes use the system's own monospace.

Ligatures are off everywhere (`font-variant-ligatures: none`), because the letter pairs fi and fl of the files are not
to be trusted.

### Sizes on a page

One size carries the page: `--sg-text`, the size of running text. It grows with the window, so that on a wide screen the
letters fill the paper as they do on a laptop. Titles, headings and help lines are worked out from it. Labels, tables,
buttons and what you type keep one size, since they are looked at and not read line by line.

| What | Value | Rule | File |
|---|---|---|---|
| The size that carries the page | 16 to 21 px, 17 px at 1440 | `.sg` `--sg-text: clamp(1rem, 0.741rem + 0.357vw, 1.3125rem)` | `src/styles/siteGrammar.css` |
| Title of a page (h1) | 32 to 42 px, 34 px at 1440, line 1.2, 700 | `.sg h1` `font-size: calc(2 * var(--sg-text)); line-height: 1.2; font-weight: 700` | `src/styles/siteGrammar.css` |
| Title on a phone | 28 px | `.sg h1` `font-size: calc(1.75 * var(--sg-text))` | `src/styles/siteGrammar.css` |
| Line under the title | 18 to 23.6 px, italic, line 1.5 | `.sg .sg-deck` `font-size: calc(1.125 * var(--sg-text)); font-style: italic; line-height: 1.5` | `src/styles/siteGrammar.css` |
| Small line over the title | 14 px, capitals, spaced 0.08 em | `.sg .sg-kicker` `font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase` | `src/styles/siteGrammar.css` |
| Section (h2) | 22 to 28.9 px, line 1.25, 700 | `.sg h2` `font-size: calc(1.375 * var(--sg-text)); line-height: 1.25; font-weight: 700` | `src/styles/siteGrammar.css` |
| Part of a section (h3) | 18 to 23.6 px, line 1.3, 700 | `.sg h3` `font-size: calc(1.125 * var(--sg-text)); line-height: 1.3; font-weight: 700` | `src/styles/siteGrammar.css` |
| Running text | The size that carries the page, line 1.5 | `.sg .sg-prose p` `font-size: 1em; line-height: 1.5` | `src/styles/siteGrammar.css` |
| Label, column head | 14 px, 700, capitals, spaced 0.04 em | `.sg .sg-label` `font-size: 14px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase` | `src/styles/siteGrammar.css` |
| Label on a phone | 12 px | `.sg .sg-label` `font-size: 12px` | `src/styles/siteGrammar.css` |
| Name of a field | 14 px, 700 | `.sg .sg-field .sg-field-label` `font-size: 14px; font-weight: 700` | `src/styles/siteGrammar.css` |
| Table | 16 px | `.sg .sg-table` `font-size: 16px` | `src/styles/siteGrammar.css` |
| Table on a phone | 14 px | `.sg .sg-table` `font-size: 14px` | `src/styles/siteGrammar.css` |
| Button | 14 px, 800 | `.sg .sg-btn` `font-size: 14px; font-weight: 800` | `src/styles/siteGrammar.css` |
| Help line, caption | 14 to 18.4 px, line 1.45 | `.sg .sg-help-line` `font-size: max(14px, calc(0.875 * var(--sg-text))); line-height: 1.45` | `src/styles/siteGrammar.css` |
| What you type | 16 px | `.sg .sg-field select` `font-size: 16px` | `src/styles/siteGrammar.css` |

The home page stands on the same size. Its own title does not grow, since its painting leaves it room at any width; its
headings do.

| What | Value | Rule | File |
|---|---|---|---|
| Title of the home page | 58 px, smaller in a low window, 34 px on a phone | `isMobile ? FS['34'] :` `min(${FS['58']}px, 9.5vh)` | `src/components/HomeLanding.jsx` |
| Heading of a paper on it | 32 to 42 px | `fontSize: isMobile ? FS['26'] : 'calc(2 * var(--sg-text))'` | `src/components/home/LandingBelowFold.jsx` |
| Its last heading | 44 to 54.6 px | `'max(44px, calc(2.6 * var(--sg-text)))'` | `src/components/home/LandingBelowFold.jsx` |

No letter is under 14 px at a desk or under 12 px on a phone. The brass plate is as large as its painting carries: a name
in 14 px at a desk, stepping down to 12 where it is long, then the disc; on a phone 12 px, and the letter of the disc 13 px.

| What | Value | Rule | File |
|---|---|---|---|
| Words on the brass plate | 14 px where the plate holds them, 12 px at least | `WORD_FLOOR = 12` `slip.h >= 16 ? 14 : Math.max(WORD_FLOOR, slipFont(layout.s))` | `src/components/AccountMenu.jsx` |
| The letter in a disc | 0.44 of the disc, in a small one 14 px at the most | `Math.max(box * 0.44, Math.min(14, box * 0.62))` | `src/components/primitives/PublicAvatar.jsx` |

### Sizes in a dossier

A dossier page grows with the window as a whole. One number carries it: `--dossier-size`, the size of 1 rem while a dossier
stands on the page. Its letters, its paper, its bookmark and its columns are all written in rem, so a wide screen shows the
same page, seen nearer.

| What | Value | Rule | File |
|---|---|---|---|
| 1 rem on a dossier page | 16 to 18.7 px, 16 px at 1440 | `:root:has(.page-wash[data-sheet="dossier"])` `--dossier-size: clamp(1rem, 0.7859rem + 0.2378vw, 1.1667rem)` | `src/styles/dossierFrame.css` |

The sizes below are fluid as well, from the first number to the second, and are given at 16 px to 1 rem. So in the widest
window each is a sixth larger than its second number, and so is every measure of a dossier in this guide.

| Name in the code | Value | Between | Used for |
|---|---|---|---|
| `--oc-type-displayXL` | `clamp(2.25rem, 1.4318rem + 3.6364vw, 4.25rem)` | 36 to 68 px | The largest title. Rare. |
| `--oc-type-displayL` | `clamp(1.875rem, 1.3636rem + 2.2727vw, 3.125rem)` | 30 to 50 px | A large title. |
| `--oc-type-displayM` | `clamp(1.5625rem, 1.2813rem + 1.25vw, 2.25rem)` | 25 to 36 px | The name of the settlement. |
| `--oc-type-displayS` | `clamp(1.3125rem, 1.1591rem + 0.6818vw, 1.6875rem)` | 21 to 27 px | A section. |
| `--oc-type-bodyLarge` | `clamp(1.0625rem, 0.9858rem + 0.3409vw, 1.25rem)` | 17 to 20 px | A longer introduction. |
| `--oc-type-body` | `clamp(1rem, 0.9489rem + 0.2273vw, 1.125rem)` | 16 to 18 px | Running text, names, facts. |
| `--oc-type-uiL` | `clamp(0.875rem, 0.8494rem + 0.1136vw, 0.9375rem)` | 14 to 15 px | Tabs, actions, notes. |
| `--oc-type-uiM` | `clamp(0.8125rem, 0.7869rem + 0.1136vw, 0.875rem)` | 13 to 14 px | Small text of a tool. |
| `--oc-type-mono` | `clamp(0.8125rem, 0.7997rem + 0.0568vw, 0.8438rem)` | 13 to 13.5 px | Codes. |

`--oc-type-uiS` (labels, small notes) is 12 px and 14 px from a window of 640 px. `--oc-type-eyebrow` (the smallest line
in capitals) is the same. Running text in a dossier has a line height of 1.55 (`src/styles/organicDevices.css`).

### Type tokens of the shared parts

Pop-ups, notices and other shared parts read `type` in `src/design/tokens.js`. Where these differ from the sizes on a page,
the page's sizes are right for new work.

| Name in the code | Value |
|---|---|
| `type.display-xl.size` | 40 |
| `type.display-l.size` | 32 |
| `type.display-m.size` | 22 |
| `type.prose-l.size` | 18 |
| `type.prose-m.size` | 16 |
| `type.ui-l.size` | 13 |
| `type.ui-m.size` | 14 |
| `type.ui-s.size` | 12 |
| `type.mono.size` | 13 |

### Floors

| What | Value | Rule | File |
|---|---|---|---|
| Words you can press | 14 px | `PRESSED_FLOOR = 14` | `src/design/proseScale.js` |
| Running text on a phone | 14 px | `PHONE_PROSE_FLOOR = 14` | `src/design/proseScale.js` |
| Labels on a phone | 12 px | `PHONE_CHROME_FLOOR = 12` | `src/design/proseScale.js` |
| Labels of a tool at a desk | 12 px | `DESK_CHROME_FLOOR = 12` | `src/design/proseScale.js` |

No class of `src/styles/siteGrammar.css` is under 14 px at a desk (`tests/design/siteGrammarSheet.test.js`). What a page
writes for itself no test holds: look at it.

### Labels

A label of a fact is small red capitals, on a sheet (`.sg-fields`) and in a dossier (`.lk-fields`). A column head, a label
over a search and the one before a row of buttons are the same letter in brown (`.sg-label`). The name of a field is written
normally, in strong ink, and stands above its field.

**A label in front of its text has a column of its own**, and every text it stands before begins in the next one. So on one
page all labels begin on one line and all texts on another, and the eye runs down either. On a phone the label stands over
its text.

| What | Value | Rule | File |
|---|---|---|---|
| Column of the labels in a dossier | 176 px | `.lk-page` `--lk-label: 11rem` | `src/styles/organicDevices.css` |
| Column of the labels on a sheet | 176 px | `.sg .sg-fields > div` `grid-template-columns: 11rem 1fr` | `src/styles/siteGrammar.css` |
| Between two columns of labels with their values | 32 px | `LABEL_VALUE_ROOM = Object.freeze({ columnGap: '2rem' })` | `src/components/primitives/NameColumns.jsx` |
| Between label and text in a dossier | 20 px | `.lk-fields__row` `grid-template-columns: var(--lk-label) minmax(0, 1fr); column-gap: 1.25rem` | `src/styles/organicDevices.css` |

A label that opens a line of an entry ("Backs: Artisans, Gentry") is part of that line and has no column. Such labels are
brown: in capitals for people and tensions, as plain words with a colon for institutions. On Economics the labels are red
words in no capitals; the Compendium's search, the page "Search" and the Sharing page have their field names in capitals.
These are old. Bring one to the rule when you work on its page.

### Capitals, italics, figures

- Whole words stand in capitals only as labels: column heads, names of facts, group heads, the line over a title. The style
  sheet makes them, so that a screen reader reads words. Spacing 0.04 em to 0.12 em goes with capitals. Small letters are
  not spaced, except by a hair in the foot. How a text is typed stands in section 18.
- Italic for the line under a title, for a quotation, for "Under development" and "Available at launch", and in a dossier for a
  passage that sums up or sets a scene. Not for a word that should stand out.
- Bold for a name in a list and for the current entry of a menu. Not for a whole sentence, except a warning.
- Figures in a column stand right-aligned and all equally wide (`tabular-nums lining-nums`). In running text they are
  ordinary.
- Where a value is missing, the site prints the long dash held as `EMPTY_VALUE` in `src/components/theme.js`, the print and the
  table of plans on Pricing a shorter one. Better is to leave the line out.

## 5 Space, lines and edges

### The scale of spaces

| Name in the code | Value | Used for |
|---|---|---|
| `--space-1` | `4px` | A label and its field. Room round a picture. |
| `--space-2` | `8px` | Lines that belong together. |
| `--space-3` | `12px` | Above and below a table row. |
| `--space-4` | `16px` | Between paragraphs, between buttons. |
| `--space-5` | `20px` | The sides of a page on a phone. Inside a card. |
| `--space-6` | `24px` | Between columns, under a rule. |
| `--space-7` | `32px` | Under a page's head. |
| `--space-8` | `48px` | Between sections. The sides of a sheet. |
| `--space-9` | `64px` | The foot of a sheet. |
| `--space-10` | `96px` | Between page head and sheet. |
| `--space-11` | `128px` | Large scenes only. |
| `--space-12` | `160px` | Large scenes only. |

The parts of a dossier use fluid spaces.

| Name in the code | Value | Between |
|---|---|---|
| `--oc-space-xs` | `clamp(0.25rem, 0.2244rem + 0.1136vw, 0.3125rem)` | 4 to 5 px |
| `--oc-space-sm` | `clamp(0.5rem, 0.4489rem + 0.2273vw, 0.625rem)` | 8 to 10 px |
| `--oc-space-md` | `clamp(0.75rem, 0.6477rem + 0.4545vw, 1rem)` | 12 to 16 px |
| `--oc-space-lg` | `clamp(1rem, 0.8466rem + 0.6818vw, 1.375rem)` | 16 to 22 px |
| `--oc-space-xl` | `clamp(1.375rem, 1.1193rem + 1.1364vw, 2rem)` | 22 to 32 px |
| `--oc-space-xxl` | `clamp(1.875rem, 1.4148rem + 2.0455vw, 3rem)` | 30 to 48 px |
| `--oc-space-xxxl` | `clamp(2.75rem, 1.9318rem + 3.6364vw, 4.75rem)` | 44 to 76 px |

Space says what belongs together: a heading stands nearer to its text than to the text before it.

In a dossier these grow with its letter (section 4).

### The law of space

**One paper for every page.** Every page stands on a paper of the same width, and that paper grows with the window. So a
reader who goes from page to page keeps the same edges, and a wide screen is used. Only a dossier has a paper of its own,
since its bookmark hangs beside it.

1. A line of text runs the paper's full length. It stops only at something that already stands beside it, such as the column
   "What changes".
2. Text stands in one column. It is never set in two to fill a wide paper.
3. Side by side stand cards and pictures in a row, lists of names to press, the cells of a table, a menu beside its page
   (the Account, the Gallery's filters) and the column "What changes". On the home page an example stands beside the words
   it goes with. No row of them gets more columns because the window is wide.
4. What is harder to use when it is long keeps its own width: the field for a short answer, a wide button, the drawing on About.
5. The letters grow with the paper (section 4), so a longer line does not become a line of small letters.
6. The paper ends with its last line. A short page has a short paper.
7. Where the window is too narrow for two things beside each other, they stand under each other. On a phone the paper runs
   from edge to edge.
8. A page writes no width of its own.

| What | Value | Rule | File |
|---|---|---|---|
| The paper of a page | 1040 to 1480 px, 1040 px at 1440 | `.page-wash` `--frame-max: clamp(1040px, 64vw, 1480px)` | `src/styles/siteWash.css` |
| The same on the home page | 1040 to 1480 px | `.page-wash[data-wash="home"]` `--frame-max: clamp(1040px, 64vw, 1480px)` | `src/styles/siteLate.css` |
| Painting beside the paper in a narrower window | 24 px on each side | `.page-wash:not([data-sheet="dossier"]) main#main-content` `--main-px: 24px` | `src/styles/siteWash.css` |
| The paper of a dossier, at most | 1268 px, before it grows with its letter | `:root` `--dossier-max: 79.25rem` | `src/styles/dossierFrame.css` |
| A line of text in a dossier | The whole paper, 100 % | `.lk-page` `--lk-measure: 100%` | `src/styles/organicDevices.css` |
| Room inside the paper | 48 px at the sides and above, 64 px below | `.sg .sg-sheet` `padding: var(--space-8) var(--space-8) var(--space-9)` | `src/styles/siteGrammar.css` |
| The same on a phone | 20 px at the sides, 48 px below | `.sg .sg-sheet` `padding: var(--space-7) var(--space-5) var(--space-8)` | `src/styles/siteGrammar.css` |
| Above the first line on a phone | 12 px | `.page-wash:not([data-sheet="dossier"]) .sg .sg-sheet` `padding-top: var(--space-3)` | `src/styles/siteWash.css` |
| Paper between the sheet and the foot of the site on a phone | 40 px | `.page-wash:not([data-sheet="dossier"]) .sg` `padding-bottom: 40px` | `src/styles/siteWash.css` |
| Cards in a row, at most | 3 | `.sg .sg-cards` `grid-template-columns: repeat(3, minmax(0, 1fr))` | `src/styles/siteGrammar.css` |
| Field for a short answer: a name | 460 px at most | `.sg .cr-name` `max-width: 28.75rem` | `src/styles/createForms.css` |
| The same on the Account: a password, a code | 460 px at most | `SHORT_FIELD = Object.freeze({ maxWidth: '28.75rem' })` | `src/components/account/accountTheme.js` |
| The same on the pages a mail leads to | 460 px at most, in the middle | `.sg .sg-signin-sheet .sg-signin-field` `max-width: 28.75rem; margin-inline: auto` | `src/styles/signinSheet.css` |
| Drop-down | As wide as what it holds, 256 px at least | `.sg .sg-field select` `width: auto; min-width: min(100%, 16rem)` | `src/styles/siteGrammar.css` |
| Wide button on Pricing | 480 px at most | `.sg .pr-wide` `max-width: 30rem` | `src/styles/pricingPage.css` |

Text starts at the left, however wide the window is. Only the home page's opening picture, the first page of Forge, the
pages a mail leads to and the pages of one moment (section 7) are centred.

`src/config/pageBackgrounds.js` says which painting lies under a page and which of the two papers it has: `working`, the one
of every page, or `dossier`. Section 7 has the one screen that carries its sizes in itself.

| Name in the code | Value | Used for |
|---|---|---|
| `layout.page` | 1200 | Old parts. A new page takes the one paper above. |
| `layout.prose` | 820 | Old parts. |
| `layout.landing` | 720 | Old parts. |
| `layout.form` | 460 | A form or a field for a short answer. |

### Breakpoints

| Window | What changes |
|---|---|
| 1280 px (80 rem) | The bookmark stands beside the dossier. Under it only its "Actions" are left, at the end of the search's line. |
| 1024 px | The whole arrow with its painted words. Under it the short arrow, and the bar at the foot of the window. |
| 900 px | Cards stand in one column. The Account's menu stands above its page, the Gallery's filters over its list. |
| 640 px | Buttons are 44 px high. The bar at the foot has five seats. |
| 600 px | The page's phone form: smaller title, no side margins, labels over their values. |

### Lines

A line parts or carries something. It never frames a paragraph.

| What | Value | Rule | File |
|---|---|---|---|
| Between two sections | 1 px, hairline | `.sg .sg-rule` `border-top: 1px solid var(--oc-ink-hairline)` | `src/styles/siteGrammar.css` |
| Under a table row | 1 px, hairline | `.sg .sg-table td` `border-bottom: 1px solid var(--oc-ink-hairline)` | `src/styles/siteGrammar.css` |
| Under a field | 1 px, brown gold | `.sg.sg .sg-field select` `border: 0; border-bottom: 1px solid var(--oc-btn-border)` | `src/styles/siteGrammar.css` |
| Round a card | 1 px, hairline | `.sg .sg-card` `border: 1px solid var(--oc-ink-hairline)` | `src/styles/siteGrammar.css` |
| Over a section of a dossier | 1 px, strong ink | `.lk-block` `border-top: 1px solid var(--_rule)` | `src/styles/organicDevices.css` |
| Under a dossier's head | 3 px, double | `.lk-head` `border-bottom: 3px double var(--_rule)` | `src/styles/organicDevices.css` |
| Over a sum | 3 px, double | `.lk-account__fig--total` `border-top: 3px double var(--_rule)` | `src/styles/organicDevices.css` |
| Over a crisis | 2 px, red ink | `.lk-entry--crisis` `border-top: 2px solid var(--_rubric)` | `src/styles/organicDevices.css` |
| Left of an entry that belongs to a group | 3 px | `.lk-entry--striped` `border-left: 3px solid var(--lk-stripe)` | `src/styles/organicDevices.css` |
| Round what the keyboard is on | 3 px, 2 px away | `outline: 3px solid var(--sf-focus)` `--sf-focus-ring-offset: 2px` | `src/styles/a11y.css` |

There are no vertical lines in a table and no line at the side of a warning. A dashed line stands round the place where a
picture is dropped, and a dotted one in the drawing on About and over a forwarded message. New work has neither.

The line under a field is `--oc-btn-border`: it reaches 3 to 1, which a hairline does not. The search in a dossier has a
darker one (`--oc-ink-body`), and the fields of the change pages and the notes still have the hairline. For new work take
the first.

### Corners

Every corner is square: buttons, fields, cards, pop-ups, notices, pictures, the ring. Round are only things that are round:
the grip of a slider, a radio button, a portrait or the letter that stands for one, the numbered rings on About, the dots
that show the four inks in the editor. The torn edge of the paper is not a corner, and it is never imitated with a radius.

| Name in the code | Value | Where it is still read |
|---|---|---|
| `--radius-sm` | `4px` | Old parts, the realm map. |
| `--radius-md` | `6px` | Old parts. |
| `--radius-lg` | `8px` | Old parts. |
| `--radius-xl` | `12px` | Old parts. |
| `--radius-card` | `8px` | Nothing new. |
| `--radius-input` | `6px` | Nothing new. |
| `--radius-button` | `999px` | Nothing new. |

### Shadows

Paper on paper throws no shadow. The arrow's shadow is painted. What lies over the page (a pop-up) is told apart by the
dimmed page behind it.

| Name in the code | Value | Where it is still read |
|---|---|---|
| `--elevation-1` | `0 1px 3px rgba(27,20,8,0.08)` | Old parts, parts of the home page. |
| `--elevation-2` | `0 4px 12px rgba(27,20,8,0.12)` | The same. |
| `--elevation-3` | `0 12px 32px rgba(27,20,8,0.18)` | The same. |

### Paper and painting

| What | Value | Rule | File |
|---|---|---|---|
| The veil over a painting | 0.62 of the paper's colour, even everywhere | `.page-wash` `--wash-veil: 0.62` | `src/styles/siteWash.css` |
| Painting left free between the paper and the foot of the site at a desk | 44 px | `.page-wash:not([data-sheet="dossier"]) main#main-content` `--wash-fband: 44px` | `src/styles/siteWash.css` |
| The same on a phone | 0 | `.page-wash:not([data-sheet="dossier"]) main#main-content` `--wash-fband: 0px` | `src/styles/siteWash.css` |
| How far the torn foot of the paper reaches into its foot room | 52 px | `.page-wash:not([data-sheet="dossier"]) main#main-content` `--foot-lap: 52px` | `src/styles/siteWash.css` |
| The same in a dossier | 26 px | `.page-wash[data-sheet="dossier"][data-paper] main#main-content` `--foot-lap: 26px` | `src/styles/siteWash.css` |
| The slow fade at a paper's sides, at a desk | As wide as the window leaves beside the paper, 24 px of painting kept free, 160 px at most past the edge's own | `(100vw - var(--frame-max)) / 2 - var(--wash-dl) - 24px, 160px))` | `src/styles/siteWash.css` |
| Room under a settlement's sheet | The room over it, and 30 px for the torn edges | `--sheet-room: calc(var(--sf-page-room, 0px) + 30px)` | `src/styles/siteWash.css` |

The edge of the paper is made in `src/design/paperEdge.js`. Partly it fades, partly it is torn. An edge is never straight and
never regular.

**The edges change.** A page's paper, a settlement's sheet with its dark band, the black ribbon at the foot and the bookmark each
have a record of twelve edges. When a page loads, each takes another of its twelve, and keeps it while the reader reads, scrolls or
goes back. A saved settlement keeps its own. Nothing is stored for it and nothing more is loaded: one edge is drawn, and a number
says where on it a paper begins (`src/lib/edgeTurn.js`). The twelve were chosen by measure, so that none runs straight anywhere
(`scripts/generate-edge-turns.mjs --check`).

**The vellum.** Every paper is a sheet of vellum, the scraped calf skin of charters and registers: the page, a settlement's
sheet, the bookmark, the menus, the page that says it is opening, the sheet of the forging, and every sheet of the printed
dossier.

| What | Value | Rule | File |
|---|---|---|---|
| The marks of the skin's side, drawn at | 704 px | `var(--skin-side) var(--paper-ot, 0px) var(--paper-ol, 0px) / 704px 704px` | `src/styles/night.css` |
| Its slow, uneven tone, drawn at | 1152 px | `var(--vellum-tone) var(--paper-ob, 0px) var(--paper-or, 0px) / 1152px 1152px` | `src/styles/night.css` |
| Its fine tooth, drawn at | 256 px | `var(--vellum-tooth) var(--paper-ot, 0px) var(--paper-ol, 0px) / 256px 256px` | `src/styles/night.css` |
| How strong the marks are by night, beside the day's | 1 | `strength: 1` | `scripts/gen-vellum.mjs` |

- It is as strong as on a printed sheet, by day and by night, and is meant to be seen. By night its marks are the dark paper's own light and shade.
- The faintest ink keeps 4.5 to 1 on the darkest spot of it. `tests/build/paperEdge.test.js` measures that, by day and by night.
- A skin has two sides: the hair side, yellower, with the small marks of the hair, and the flesh side, paler and smooth. A page
  lies on one of them. Which side, and which piece of it, comes with the edge, so it changes from page to page and from load to
  load, and a saved settlement keeps its own.
- Its age shows in the slow tone, and at a desk in a little dirt down the two sides, which ends before the words. No stain, no
  burnt edge, no fold, no crack.
- It is made ahead of time, by arithmetic alone (`scripts/gen-vellum.mjs`). It is never a filter in the browser and never taken
  from a painting.
- A new paper takes `data-skin` for its side and `background: var(--skin-paper)`. Whatever lies flat on it and has to look like it
  takes `var(--sem-page-bg)`. A colour of its own there shows as a patch without marks.

**The paper ends with its last line,** on every page and on every page of a dossier. Its torn foot begins just under that
line and has gone about a hundred pixels lower; under it stands the painting, then the foot of the site. So the reader sees
where the page is over. A page shorter than the window is not drawn longer, and nothing that stands last on a sheet adds
room of its own. A settlement's sheet has the same room under it as over it, up to the foot of the site: on a page shorter
than the window the paper is held long enough for that, and on a longer one it ends with its last line. A bookmark longer
than the text hangs on beside it, and there the bookmark's side toward the sheet is torn like its other sides.

Before a painting has loaded, and under the end of a page, the ground is cream (`src/index.css`).

On a phone the painting lies whole across the head of the page, moves with the page and dissolves into the paper. There the
paper runs on to the foot of the site.

### When something stands in a box

A box is the exception. These have one:

- a card in a row of cards on the paper,
- a pop-up, a sheet that rises from the foot of a phone,
- the sign-in form with its fields and its buttons,
- the chosen one of a dossier's main tabs, which is open at the foot and part of the page below,
- the place where a picture is dropped.

These never have one: a paragraph, a warning, a note, a table, a list, a heading, a field on a page, an action, a row of the
Library or the Gallery, an empty page.

### What lies over what

| What | Value | Rule | File |
|---|---|---|---|
| The head | 50 | `position: 'sticky', top: 0, zIndex: 50` | `src/components/nav/ArrowHeader.jsx` |
| "Leave without saving?" once the page is scrolled | 41 | `.lk-question-leave` `z-index: 41` | `src/styles/inPlaceQuestion.css` |
| The bar at the foot of a phone | 100 | `position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100` | `src/App.jsx` |
| "Back to top" | 200 | `right: SP.lg, zIndex: 200` | `src/components/nav/BackToTop.jsx` |
| The shared pop-up | 300 | `zIndex: 300` | `src/components/primitives/Dialog.jsx` |
| The sign-in pop-up | 1000 | `position: 'fixed', inset: 0, zIndex: 1000` | `src/components/AuthModal.jsx` |
| The link that leads past the head | 2000 | `.skip-link` `z-index: 2000` | `src/styles/a11y.css` |

## 6 Buttons, links and choices

### Kinds

`src/components/primitives/Button.jsx` draws every button. On a sheet the classes `sg-btn sg-btn--main` and
`sg-btn sg-btn--plain` draw the same two blots.

| Kind | Look | Use |
|---|---|---|
| `primary` | Gold blot, black words. | The one main action of a part of a page. |
| `secondary`, `gold` | Sepia blot, black words. | Every other action that needs weight. |
| `danger` | Red blot, paper words. | Deleting, ending a share, throwing unsaved work away. |
| `ghost` | Words alone. | A small action, a choice at rest. |
| `ai`, `aiSolid` | Slate blot, paper words. | An action on a passage written by AI. |
| `success`, `warning`, `info` | Green, brown, blue. | Rare. Ask first whether sepia would do. |
| `launch` | Violet. | Kept for something under development. |
| The brass plate | The plate of the arrow, stretched between its two ends. On it the maker’s credits, dark by day and gold by night, and the blot “Purchase more credits”: dark with gold words by day, gold with dark words by night. On a phone the blot stands under the plate, in gold. | The page Enhancement, and nowhere else. |

| What | Value | Rule | File |
|---|---|---|---|
| Small | 32 px high | `sm: { fontSize: PRESSED_FLOOR, padding:` `icon: 12, minHeight: 32 }` | `src/components/primitives/Button.jsx` |
| Middle | 40 px high | `md: { fontSize: PRESSED_FLOOR, padding:` `icon: 14, minHeight: 40 }` | `src/components/primitives/Button.jsx` |
| Large | 44 px high | `lg: { fontSize: PRESSED_FLOOR, padding:` `icon: 16, minHeight: 44 }` | `src/components/primitives/Button.jsx` |
| The brass plate | 60 px high | `.sf-brass` `min-height: 60px` | `src/styles/brassPlate.css` |
| Every size on a phone | 44 px high | `isMobile ? Math.max(s.minHeight, 44) : s.minHeight` | `src/components/primitives/Button.jsx` |
| Weight of the words | 800 | `fontWeight: 800` | `src/components/primitives/Button.jsx` |
| On a sheet | 44 px high, sides 16 px | `.sg .sg-btn` `min-height: 44px; padding: var(--space-3) var(--space-4)` | `src/styles/siteGrammar.css` |
| Between two buttons | 16 px | `.sg .sg-actions` `gap: var(--space-4)` | `src/styles/siteGrammar.css` |

A button's words are never cut and never break; only the long names on a page that changes a settlement take two lines. A
button is as wide as its words, also on a phone, where buttons stand under each other at the left. The sign-in form has
buttons as wide as its column, and so have the plans on Pricing, up to their own width (section 5). There is no picture
beside the words. What the words are stands in section 17.

### States

| State | A coloured blot | Words alone | A choice |
|---|---|---|---|
| At rest | Its ink, fading out at an uneven edge. | Body ink. | Words in body ink over a very faint outline, like ink that dried long ago. |
| Under the mouse | A step darker, and the edge moves a little. | Full ink, a hair bolder, underlined. As a button: a black blot, paper words. | Black blot, paper words. |
| Held | One pixel lower and slightly smaller. | The same. | The same. |
| Chosen | | | Black blot, paper words. |
| With its question open | A clear step darker. | | |
| Switched off | Thin ink, brown words, "not allowed" pointer. | Brown words. | Brown words. |
| Waiting | Thin ink, a small turning wheel before the words. | The same. | The same. |
| Keyboard | The ring. The edge moves. | The ring, and the sign of a link under the mouse. | The ring. |

| What | Value | Rule | File |
|---|---|---|---|
| Darker under the mouse | 8 % | `color-mix(in srgb, var(--blot-ink), var(--stay-dark) 8%)` | `src/styles/blot.css` |
| Darker while its question is open | 32 % | `color-mix(in srgb, var(--blot-ink), var(--stay-dark) 32%)` | `src/styles/blot.css` |
| A blot under a button, past its box | 17 px at the sides, 10 px above and below | `--blot-calm-rx: 17px` `--blot-calm-ry: 10px` | `src/styles/blot/blot-outlines.css` |
| The same beside another, and on a phone | 8 px and 9 px | `--blot-tight-rx: 8px` `--blot-tight-ry: 9px` | `src/styles/blot/blot-outlines.css` |

### The ink blot

A blot is one flat ink behind the words, full where the words stand and fading at its edge. `src/styles/blot.css` draws it as
a layer under the button, cut by an outline. `src/lib/blotDeal.js` deals every button its own outline, so two beside each
other never look stamped. A button keeps its outline.

- A blot is never a rectangle, an oval or a splash with drops, and it has no line round it.
- The whole blot reacts, not just the words. `src/lib/blotReach.js` measures it and parts two neighbours half way.
- Where a browser cannot draw a blot, or the reader has set their own colours, a plain box stands in.
- Nothing is a blot in the bookmark, in the painted head, in the bar at the foot of a phone or in the sign-in pop-up.

### Black and grey

1. **Black is chosen.** In a set where one thing holds, one is black. Where several may hold, each is. (In the dark look
   the black has the tone of the paper: section 3.)
2. **Black under the mouse** says "this can be pressed". On a touch screen it does not appear, since it would stay after the
   tap and look chosen.
3. **While the mouse is on another choice of the set, the chosen one turns grey.** So there is one black at a time. When
   the mouse leaves, it is black again.
4. **On a page that changes a settlement, grey also stays.** What the settlement had, and what you have taken out or
   replaced, keeps a grey blot until you press it in again. It needs no mouse, so a tablet shows it too.
5. **Where several may be chosen, the chosen one turns grey under the mouse,** since a press takes it out.

**Several at once in one row.** Where more than one word may hold, such as an NPC's temperaments and flaws, every chosen
word has its own black blot. A press on a word at rest adds it, a press on a black one takes it out. Words that contradict a
chosen one are not offered. The words stand side by side under the line they belong to, five at a time, with a die for five
others; the line itself holds the chosen ones with a comma between, and can be written in
(`src/components/townPages/TraitField.jsx`, `src/components/editKit/ReadyTexts.jsx`).

In the code a set carries `data-blot-set`, a set of many `data-blot-each`, and what the settlement had `data-blot-had`.
The state is always told to a screen reader too: `aria-pressed`, `aria-checked`, `aria-selected` or `aria-current`.

### The sign that something can be pressed

Behind every choice at rest lies its own outline, a breath darker than the paper with a thin rim. Somebody who looks for a
button finds it. Somebody who reads does not notice it. It is there on touch screens, it is stronger for readers who asked
for more contrast, and it is not printed.

### Links

| What | Value | Rule | File |
|---|---|---|---|
| At rest in a text | Body ink, underlined 1 px, 0.15 em below | `.sg a:not(.sg-btn, .sf-btn)` `color: var(--oc-ink-body); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.15em` | `src/styles/siteGrammar.css` |
| Under the mouse | Full ink, 0.025 em bolder, 120 ms | `-webkit-text-stroke: 0.025em var(--sf-link-ink)` `transition: color 120ms ease-out` | `src/styles/a11y.css` |

A link in a sentence is always underlined, and so is a name that opens something: a settlement in the Library, a chapter of the
Compendium, a person or a power in a dossier. A link in a menu is not, and is underlined under the mouse.
A visited link looks like any other. The bolder stroke changes no width, so nothing on the page moves. On a dark ground the
link goes to the paper's colour.

### "On" and "Off"

A setting that is on or off is two words side by side, "On" and "Off", the chosen one a black blot. Its name and its line of
help stand at the left, the two words at the right; on a phone they stand under the text. It is saved at once. There is no
switch that slides, and no small box to tick: two words say which is which without a colour. A setting with two or three
named values is drawn the same way with its own words, such as "Left side" and "Right side". Use `OnOff`, `SettingRow` or
`Choice` (`src/components/account/OnOff.jsx`).

A box to tick is right where rows of a list are chosen, in the Library and in Messages, in the Gallery's filters, where several
of a list may hold at once, and for "Stay signed in on this device" in the sign-in form.

| What | Value | Rule | File |
|---|---|---|---|
| Between the two words | 8 px | `role="group" aria-label={title} data-blot-set="" style={{ display: 'flex', flex: 'none', gap: SP.sm }}` | `src/components/account/OnOff.jsx` |
| The text beside them, at least | 256 px, else they stand under it | `flex: '1 1 16rem'` | `src/components/account/OnOff.jsx` |

### Red, and the question before a loss

A red blot means that something will be gone for good: a settlement, a message, an account, a share, a private link, work
that is not saved. Its word says what it does: "Delete", "Stop sharing", "Discard". It asks its question in place, under the
whole row and at its left edge, in bold, with one line on what follows and two answers: the way back, "Keep" or "Cancel", in
brown, and the act itself in a red blot (`src/components/primitives/InPlaceQuestion.jsx`, `src/styles/inPlaceQuestion.css`).
The question is strong ink; in the Library, on the Sharing page and where a share is ended on the Account it is red ink.

What can be taken back is not a loss and is not red: taking out something that can be put in again, or blocking a person in
Messages. Such an act asks the same way, and both answers are brown (`tone="plain"`). "Remove" under a picture for Support is
brown and asks nothing, since the picture can be added again.

**Leaving a settlement that is not saved** asks "Leave without saving?" with one red button, "Discard", and nothing else.
Saving needs no second button here, since "Save to Library" stands in the bookmark. The question stands at the head of the
settlement on paper of its own, and stays under the arrow while the page is scrolled. It covers nothing: what is read moves
down by its height. It goes when the settlement is saved, when the reader goes on in it, or at the Escape key
(`src/components/generate/LeaveQuestion.jsx`).

| What | Value | Rule | File |
|---|---|---|---|
| Between two answers | 8 px | `.lk-question__answers` `gap: 0.5rem` | `src/styles/inPlaceQuestion.css` |
| The line under the question | 0.9 of its size | `.lk-question__body` `font-size: 0.9em` | `src/styles/inPlaceQuestion.css` |
| The leaving question's button beside its words, 32 px away | From a paper 544 px wide | `@container (min-width: 34rem)` `column-gap: 2rem` | `src/styles/inPlaceQuestion.css` |

### The sign-in buttons

The pop-up for signing in is the one place with plain boxes: square corners, 14 px words, 44 px high. It has a dark head
with a gold title and "Close". It is a part of its own (`src/components/AuthModal.jsx`), and its form is as wide as the
pop-up leaves it. Its two tabs, "Sign in" and "Create account", are marked by a gold line under the chosen one, whose word is in the deepest ink. The address
/signin opens the same pop-up over the home page. "Sign in with Google" and "Sign in with Discord" carry the company's own
mark, unchanged, in the company's own colours, on the same ground as the other boxes. The mark is silent for a screen
reader, since the words name the company.

"Purchase credits" and "Your order" are the same box (`src/components/enhance/SheetDialog.jsx`): the same dark head, the
same white sheet, the same width. Money is spent and credits are bought there, so nothing in them is drawn.

| What | Value | Rule | File |
|---|---|---|---|
| Width | 420 px at most, 90 % of a narrower window | `width: '90%', maxWidth: 420` | `src/components/AuthModal.jsx` |
| Height | 90 % of the window at most | `maxHeight: '90dvh'` | `src/components/AuthModal.jsx` |
| Google's mark | 18 px square | `<img src="/signin/google-g.webp" alt="" width="18" height="18"` | `src/components/auth/providerMarks.jsx` |
| Discord's mark | 21 px by 16 px, `#5865F2` | `viewBox="0 0 126.644 96" width="21" height="16"` `fill="#5865F2"` | `src/components/auth/providerMarks.jsx` |
| Room for either mark | 22 px wide | `justifyContent: 'center', width: 22` | `src/components/auth/providerMarks.jsx` |
| Between mark and words | 10 px | `MARKED_ACTION = Object.freeze({ gap: 10 })` | `src/components/auth/providerMarks.jsx` |

### The smallest size to touch

| What | Value | Rule | File |
|---|---|---|---|
| Anything that can be pressed, at least, a checkbox with its label | 24 px by 24 px | `[role="button"]` `min-height: 24px; min-width: 24px` | `src/styles/a11y.css` |
| A row of a list on a phone | 44 px | `.sg .sg-roll li` `min-height: 44px` | `src/styles/siteGrammar.css` |
| A tab of a dossier | 44 px | `.lk-tabs .lk-tabs__sub.lk-tabs__tab--act[tabindex]` `min-height: 2.75rem` | `src/styles/organicDevices.css` |
| An eye, a quill, a die | 44 px | `.ek-mark` `inline-size: 2.75rem; block-size: 2.75rem` | `src/styles/editKit.css` |

On a phone everything a finger presses has 44 px in height, except a link inside a sentence.

## 7 The parts of a page

### The home page

The home page is the one page that is not a sheet. Its head stands on a dark painting: the title in the paper's colour with
a soft dark shadow, one line in italics, one gold blot, and, for a visitor, "Free. No account needed." All of it is centred.
Below, the film of a growing valley (section 8) follows the scrolling, and each part of the page is a cream sheet through
which it shows. Fog closes the first scene. **On a phone the page is the opening picture and one paper with the three sample
settlements**, each with its "Visit" (`src/components/home/HomePhoneSamples.jsx`, `src/styles/homePhone.css`): the paper runs
from edge to edge as every page's does there, its torn head over the picture's foot. The film and the other papers are not
loaded.

Each of its papers begins with a small label in capitals that names it: Forge, Enhance, The Realm, The Gallery. **Every
paper but the last ends with a line that names the next one**, such as "Scroll down to see the Gallery", with an arrow under
it. The opening picture carries one too. A press on it leads there. So nobody takes one paper for the end of the page. The
last paper has none, since nothing comes after it (`src/components/home/ScrollCue.jsx`). None of this is a pattern for
another page.

**In a low window,** such as a zoomed page, the opening picture gives way: the room over the title, the title itself and the
gaps under it shrink with the window's height, and the words keep clear of the line to the next paper. From a height of
800 px up nothing shrinks.

| What | Value | Rule | File |
|---|---|---|---|
| Cream over the film | 90 % of the paper's colour | `.sf-landing-scene-cream` `background-color: color-mix(in srgb, var(--sem-page-bg, #fbf5e6) 90%, transparent)` | `src/styles/siteLate.css` |
| Room inside a paper | 32 px above and below, 36 px at the sides | `.sf-home-sheet` `padding: 32px 36px` | `src/styles/siteLate.css` |
| The line to the next paper | 16 px, 700, 40 px under the text | `.sf-landing-cue` `font-size: 16px; font-weight: 700; margin: 40px auto 0` | `src/styles/siteLate.css` |
| Its arrow | 20 px, a line 2 px thick | `width="20" height="20"` `strokeWidth="2"` | `src/components/home/ScrollCue.jsx` |
| Room over the title, in a low window | 72 px, down to 8 px | `clamp(8px, 23vh - 112px, 72px)` | `src/components/HomeLanding.jsx` |
| Room between its words and that line, at least | 20 px more than the picture's own | `.sf-landing-hero:has(> .sf-landing-cue--light)::after` `min-height: 20px` | `src/styles/siteLate.css` |
| The same line on the opening picture | 40 px over its foot | `.sf-landing-cue--light` `bottom: 40px` | `src/styles/siteLate.css` |

### The link past the head

The first stop of the keyboard on every page: "Skip to content", pale gold on black, square, with the ring in the paper's
colour. It is drawn once, in `src/styles/a11y.css`, and stands over the arrow only while the keyboard is on it.

### The head

The arrow. At a desk it holds the plaque (home), six painted words (Forge, Library, Realm, Compendium, Gallery, About) and a
brass plate for signing in or for your account. The words are part of the painting. Over each lies a control without a look
of its own: under the mouse a soft light falls on the word, by night a warm one, on a touch screen nothing does. The ring lies inside the control
there and has two colours, dark outside and pale inside, because the wood is light in one place and dark in another.

| What | Value | Rule | File |
|---|---|---|---|
| The painting | 2133 px by 182 px | `STRIP_W = 2133` `STRIP_H = 182` | `src/components/nav/arrowGeometry.js` |
| Its shaft | 68 px | `BAND_H = 68` | `src/components/nav/arrowGeometry.js` |
| What hangs below the shaft | 110 px | `HANG_H = 110` | `src/components/nav/arrowGeometry.js` |
| Drawn at most at | 0.6 of its size | `S_MAX = 0.6` | `src/components/nav/arrowGeometry.js` |
| The whole arrow from | 1024 px | `FULL_MIN_VIEWPORT = 1024` | `src/components/nav/arrowGeometry.js` |

The feather hangs into the page and is shown only while the page is at its top.

The brass plate reads "Sign in", or your public name; where there is no room, a disc stands there with your picture or first
letter, or with a small figure if you are signed out. Signed out it opens the sign-in pop-up. Signed in it opens a small
menu on its own piece of paper: Account, Messages, Plan and credits, and what is left of your credits.

Below 1024 px a dark bar at the foot of the window carries the words. It has six, on a phone five: the realm map is not
offered there. A small arrow leads from Forge to Library, and on a wider window from Library to Realm. On a phone a thin
upright line parts Forge and Library from the rest, and when the page has been scrolled, one more seat with an arrow leads
back to the top. The current word is gold and bold.

### "Back to top"

One small sepia blot with an arrow up, at the right edge above the foot of the site. There is none that leads down. It is
there once a page has been scrolled. With a mouse it is unseen until the mouse comes near it or the keyboard stands on it,
and fades away when the mouse leaves, so it does not lie over what is read. Where there is no mouse it stands in view. On a
phone it is the last seat of the bar at the foot (`src/components/nav/BackToTop.jsx`).

| What | Value | Rule | File |
|---|---|---|---|
| How near the mouse comes before it shows | 160 px | `NEAR = 160` | `src/components/nav/BackToTop.jsx` |
| Its size | 44 px square | `width: 44, height: 44, minHeight: 44` | `src/components/nav/BackToTop.jsx` |
| Its fade | 0.2 s | `transition: opacity 0.2s` | `src/styles/cornerButtons.css` |

### A page's own head

Small line, title, line below, in this order. The small line and the line below may be missing, the title never. There is
one title to a page. It names the page as the menu does. Three pages speak instead: the home page, "Forge a settlement", and
About. The first page of Forge sets its title on the gold blot, since there the title is the button. In a dossier the
Overview carries the title. The other dossier pages have none of their own: most begin with a section, and "Daily life" and
"Traditions", which are text from the first line, with the word of their tab at the size of a section. The closed Realm page
has no title: that is a gap.

The small line names the book or the part a page belongs to: "Legal", "About". Where it would only repeat the title, it is
left out.

### "Jump to"

A page with several sections has a row of ways to them under its head: one sepia blot for each section, in the order of the
page, at a clear distance from each other. It lets a reader see at once what the page holds, and go there with one press. A
press lands on the section's heading, clear of the arrow, and the address keeps the place, so "back" leads to where one was.
A blot has one to three words and may be shorter than the heading it leads to. Where a section is a list, the number of its
entries stands behind the word: "Crafts (55)".

It stands on Terms, Refunds, Privacy, About, the Guide, the Roadmap and the sections of the Compendium, there under the
search. A page with one section has none, such as Neighbours in the Compendium. A dossier has its "Jump to" in the bookmark.
On a phone more than six are folded under the words "Jump to". Use `JumpTo` (`src/components/nav/JumpTo.jsx`).

| What | Value | Rule | File |
|---|---|---|---|
| Between two blots | 24 px, and 20 px between two rows | `.sg .sg-jump-row` `gap: var(--space-5) var(--space-6)` | `src/styles/siteGrammar.css` |
| Height of a blot | 32 px | `.sg .sg-jump .sg-btn` `min-height: 32px` | `src/styles/siteGrammar.css` |
| The same on a phone | 44 px | `.sg .sg-jump .sg-btn` `min-height: 44px` | `src/styles/siteGrammar.css` |
| Shown unfolded on a phone, at most | 6 | `OPEN_ON_A_PHONE = 6` | `src/components/nav/JumpTo.jsx` |

### A dossier's head

A dark bar with torn edges stands on the sheet and belongs to it. It carries the name of the settlement in gold, its emblem
as a small drawing, a crisis in gold capitals, and the dates at the right end. A settlement that has just been forged has no
dates yet. A shared one says when it was shared, how often it was seen and how many comments it has. The dark bar is not a
button.

Under it stand a search over the whole dossier and the tabs. The Overview then gives the name as its title, size, people,
land and age in one line with a dot between two facts, and who governs. The arrival scene begins with a large first letter
in gold ink.

In a window under 1280 px "Actions" stands at the end of the search's line. When the page is scrolled it docks under the
arrow on a strip of paper of its own, so it is always at hand. On a page that changes the settlement, which has no search,
it stands at the end of the heading's line. There is no "Jump to" in such a window.

### The bookmark

A dossier has a bookmark beside the sheet with two parts: "Jump to", which lists the sections, and "Actions". Each action is
one line of words, with its price or its state after it in quiet ink. A line is never cut. No blots, no pictures. It stays
in view while the page moves, it can stand on either side, and it is not printed. Its first line, "Pages", leads back to the
tabs. "Export dossier" is drawn only once purchases are open.

| What | Value | Rule | File |
|---|---|---|---|
| Its width, at least | 192 px | `.lk-dossier-card` `--lk-bm-box: 12rem` | `src/components/organic/dossierRail.css` |
| "Actions" in a narrower window | 52 px high | `.lk-sl` `--lk-sl-row: 3.25rem` | `src/components/organic/sectionList.css` |
| The current section | Deepest ink, 700 | `.lk-sl-list a[aria-current]` `color: var(--_ink); font-weight: 700` | `src/components/organic/sectionList.css` |

### Tabs

A dossier has two rows. The upper row names the parts, in capitals. The chosen one is a box open at its foot, so that the page
seems to continue into it. The lower row names the pages of that part, with a black blot on the chosen one. When there are more
than fit, the row fades at its end and can be pushed.

### Lists and rows

| Page | A row |
|---|---|
| Library | Picture, name, crisis, "Updated" with day and time, size, health, then "Visit" and a red "Delete". A hairline between two rows. No box. On a phone size and health share a line, and the time is left out. |
| Gallery | Two in a row: picture, name, then size, land and people in one line, its summary or the first three lines of its description, its tags, and under a hairline its likes, views and comments and "Share". No box. |
| Compendium | The hub shows pictures with an underlined name, each picture with a hairline round it. Inside, lists under headings. An entry's name stands above its text, and both run the full line. Where a list is long, each entry is a fold with its size in a column beside the name. The counts stand in "Jump to". |
| Account | A menu at the left, sections at the right, a hairline between two sections. Under 900 px the menu stands above the section. |
| Messages | Who wrote, the subject with the first words under it, the date at the right. An unread one is bold. A box to tick before each, a hairline between two. An opened conversation stands in the place of the list. |
| Comments on a shared settlement | The name and the date, "Maker" beside the name of the one who shared it, the words, then like, "Reply" and "Report" as plain words. A hairline between two; an answer is set in under its comment by a thin line. |
| Search | The name underlined, under it where it stands, its line at the right. The whole row is the link. |

| What | Value | Rule | File |
|---|---|---|---|
| Picture in the Library | 144 px by 72 px | `desk: { width: 144, height: 72 }` | `src/components/settlements/SettlementPicture.jsx` |
| The same on a phone | 104 px by 78 px | `phone: { width: 104, height: 78 }` | `src/components/settlements/SettlementPicture.jsx` |
| Picture in the Gallery | 120 to 200 px high, 120 px at 1440 | `.sg .gx-results` `--gx-pic-h: clamp(120px, 8.3vw, 200px)` | `src/styles/galleryPage.css` |
| The same in a window up to 900 px | 120 to 220 px high | `.sg .gx-results` `--gx-pic-h: clamp(120px, 26vw, 220px)` | `src/styles/galleryPage.css` |
| Library's text | 14 px | `.sg.lib-sheet` `font-size: 14px` | `src/styles/librarySheet.css` |
| A group's name in the Library | 20 px, 700 | `.sg .lib-group` `font-size: 20px; line-height: 1.25; font-weight: 700` | `src/styles/librarySheet.css` |

Over the Library stand a search, "Sort by", "Select" and the count. "Select" turns black and puts a checkbox before each
row; a line above the list then says how many are chosen and offers "Delete" and "Done". On a free account a line under the
title says how many more settlements there is room for, with a short gold bar after it. When there is no room left, the bar
is red and hatched, with a line of ink round it, so that it differs by more than its colour.

### Tables

Hairlines under the rows, no lines between columns, no stripes. Column heads are labels in secondary ink. The first cell of
a row is its name in strong ink. Numbers stand at the right. A tick is drawn in ink, and a screen reader hears "Included".
On a phone a table with many columns turns into one block to a row, each value with its label before it.

### Facts

A list of facts puts the label at the left in red capitals and the value at the right, with a hairline between two facts.
The columns are those of section 4.

### Forms

- The name of a field stands above it, always in view. An example inside the field never replaces it.
- A field that stands alone to search a list has its example inside and its name for a screen reader. On "Add NPC" the names
  stand at the left.
- A field is a line with nothing round it. While you write, the line is 2 px thick in the ink of the words. There is no ring
  round a field you write in, since the thick line does its work. A drop-down has the ring.
- Text in a field is 16 px, so that a phone does not zoom in.
- Help stands under the field in one line. An error stands in the same place, in red ink, and says what to do.
- A line of text and a field for a long text run the paper's full length. A field for a short answer keeps its own width
  (section 5).
- Choices are blots in even columns, five at most. A long list of choices has a search field over it that stays in view.
- A slider is a thin line with a round grip. Its value stands at the end of the line as a number and as a word.
- A checkbox and a radio button are the browser's own, their mark in the black of what is chosen. The label belongs to the
  press.
- A setting that is on or off is two words, "On" and "Off" (section 6).

| What | Value | Rule | File |
|---|---|---|---|
| The line while you write | 2 px | `box-shadow: inset 0 -2px 0 currentColor` | `src/styles/blot.css` |
| Column of a choice | 168 px at least, 5 in a row at most | `.sg .cr-chips` `grid-template-columns: repeat(auto-fill, minmax(max(10.5rem, (100% - 4 * var(--space-2)) / 5 - 0.5px), 1fr))` | `src/styles/createForms.css` |
| Grip of a slider | 14 px | `.ink-slider` `--_thumb: 0.875rem` | `src/styles/inkSlider.css` |
| Height of a slider | 32 px | `.ink-slider` `height: 2rem` | `src/styles/inkSlider.css` |
| Checkbox, radio button | 18 px, with 3 px of room round it | `:where(input[type="checkbox"], input[type="radio"])` `width: 18px; height: 18px; margin: 3px; accent-color: var(--oc-ink-deepest)` | `src/styles/a11y.css` |

### Pictures sent to Support

Under the message to Support, on its page, in a new ticket and in a reply, stands "Add pictures" in plain words, and beside
it that they are optional, four at most. A picture can also be dropped on the form or pasted. Each then stands small in a
row, whole and never cut, with a brown "Remove" under it. In the ticket the pictures stand small under the words they came
with; a press opens one whole in its place, a second press puts it away. Whoever sends none sees nothing more than that one
line.

| What | Value | Rule | File |
|---|---|---|---|
| A picture on the form | 104 px by 78 px, a hairline round it | `width: 104, height: 78, objectFit: 'contain'` | `src/components/support/PictureField.jsx` |
| The same in a ticket | 104 px by 78 px | `width: 104, height: 78, objectFit: 'contain'` | `src/components/support/SentPictures.jsx` |

### Searching

Every search of the site has one form: a line to write on, with an example of what it finds inside it. It answers while one
writes. A cross at its end empties it, in the Library the word "Clear". It finds a thing by its name and by another word for
it. What only belongs to the words that were typed stands last, under the small label "Related".

| Where | What it looks through | How it answers |
|---|---|---|
| The page "Search" | The whole site but what stands in a dossier. The foot of every page leads to it. | In groups, the group with the best answer first. The found words stand on a slightly darker ground. "Show all" opens a long group. Before a word is typed it lists the pages of the site. |
| A dossier | This settlement | The finds take the place of the tabs and the page, each drawn as its own page draws it. |
| The Compendium | All entries, or the section one is in | On the hub in a list under the field, in a section by leaving only the rows that answer. |
| The Gallery | What people share | By leaving only the settlements that answer. |
| The Library | Your settlements | The same. |
| The adding pages and Builder mode | The names one can choose | The same. The field stays in view. |

What is typed on the page "Search" stands in the address behind a #, so "back" returns to the finds and no server is told.
The arrow keys walk the finds, Enter opens the first, Escape empties the field.

| What | Value | Rule | File |
|---|---|---|---|
| Name and line of a find | One under the other, each as wide as the paper's column | `.sg a.sp-place:not(.sg-btn)` `grid-template-columns: minmax(0, 1fr)` | `src/styles/searchPage.css` |
| A found word | The ground of a card, 700 | `.sg .sp mark` `background: var(--parchment-step-card); font-weight: 700` | `src/styles/searchPage.css` |

### Folds

A section that opens has its heading as the button, and the whole line can be pressed. The sign is a small ▴, ▾ when it is
open. In a dossier the sign stands right behind the words. At the far right of the line it stands in the bookmark, in "Jump
to" on a phone, in the Compendium's lists, in the Gallery's filters, in Support's questions and in the lists of Builder
mode. Two put a sign first: the parts of Builder mode, and the questions on Pricing, which have a ▸. New work puts it right
behind the words, or at the far right where the line is a row of a list.

### Notes and warnings

A note stands on the paper as a paragraph with a hairline under it. A warning is bold red ink on the same paper. It has no
box, no tint, no line at its side and no sign. It says what will happen and stands beside the action it is about.

### Help

Help is a line of text under the thing it explains. The code also holds a "?" in a ring that unfolds such a note in place;
no open page shows it today.

### Pop-ups

A pop-up is for one thing that cannot stand on the page. For a reader that is signing in, buying credits, or
confirming the order of an enhancement. These three have a box of their own (section 6). The shared pop-up below asks an
administrator, or a maker on the map, before something is done that cannot be undone. The settings of a share are a page of the dossier. Questions such as "Delete this?" are
asked in place. For new work ask first whether the question can stand on the page.

| What | Value | Rule | File |
|---|---|---|---|
| Width of the shared pop-up | 460 px at most | `width: 'min(100%, 460px)'` | `src/components/primitives/Dialog.jsx` |
| Its height | 680 px at most | `maxHeight: 'min(90vh, 680px)'` | `src/components/primitives/Dialog.jsx` |
| The page behind it | 58 % dark ink | `background: 'rgba(27,20,8,0.58)'` | `src/components/primitives/Dialog.jsx` |
| Sheet from the foot of a phone | 85 % of the height at most | `maxHeight: '85vh'` | `src/components/primitives/BottomSheet.jsx` |

Each has square corners, a hairline round it, no shadow, and a button with the word "Close". The Escape key closes it. The
keyboard stays inside it and goes back to where it was. The small menus that open from the head stand on their own piece of
torn paper (`src/styles/paperPop.css`).

### Notices

For something that has just happened, or that concerns the whole site: a payment, a newer version, a session that has ended.
A notice is one line at the head of the page's sheet, in the flow of the page, so it covers nothing. It has no box and no
ground. Its words are body ink, or red ink if something failed. After them stand its buttons, if there are any, and last the
word "Dismiss". An error is read out at once by a screen reader, anything else when the reader pauses. Use `Notice`
(`src/components/SiteNotices.jsx`).

| What | Value | Rule | File |
|---|---|---|---|
| A notice | 14 px, 400, line 1.5 | `fontSize: FS['14'], fontWeight: 400, lineHeight: 1.5` | `src/components/SiteNotices.jsx` |

Saving needs no notice: the button itself says "Saved". No notice slides in over a page. The code still holds an old one
that did (`src/components/primitives/Toast.jsx`), and the closed realm map has one of its own: use neither.

### An empty page

A heading that says what will stand here, one sentence on how to begin, one button. 14 px at least. No picture of an empty
box, no joke (`src/components/primitives/EmptyState.jsx`).

### Waiting

While a page opens, the seal stands still over the words "Opening the page…" (`src/AppViews.jsx`). While a button works it
shows a small wheel and cannot be pressed a second time. Forging has a sheet of its own: every step is brushed onto a black
blot and stays there, the film of the road plays behind the sheet, and at the end the wax falls and is stamped
(`src/components/generate/PipelineReveal.jsx`). No bars that guess, and no percentages.

### An error

| Case | What stands there |
|---|---|
| No such page | A title, one sentence, a gold "Go to the home page". Everything in the middle. |
| The page broke | A title in the size of every title, a gold "Reload" and a sepia "Try again". Everything in the middle. |
| A part did not load | A sentence in red ink where the part would stand, and a sepia "Try again" beside it. |
| A settlement that is not in your Library | The Library on its own sheet, and one sentence over the list. |
| An action failed | A sentence in red ink beside the action. What the reader wrote is kept. |
| Something is not allowed | A short label in red capitals, then a plain sentence with the reason and the way on (`src/components/primitives/RefusalNotice.jsx`). |

These pages of one moment have their text in the middle.

When the whole site has broken, no style sheet can be relied on, so that one screen carries its sizes in itself.

| What | Value | Rule | File |
|---|---|---|---|
| Its title | 28 to 42 px, 34 px at 1440 | `fontSize: 'clamp(28px, 1.482rem + 0.714vw, 42px)'` | `src/components/PageFailed.jsx` |

### A page that changes a settlement

All pages that add, change or take out something in a settlement are built alike: institutions, trade goods, crises,
resources, powers, the settlement itself, people, rumours, whom an institution backs, and the words of a tie, a conflict or
an event.

- At the left stands what one changes. On a page of names that is a search over them, a sentence on what the blots mean, a
  row of the six sizes, then the names in even columns under their kinds. Black is in, no blot is out, grey is what the
  settlement had. On a page of one thing, such as an NPC, each part is one line to write on, its name at the left, and up to
  five suggestions stand under the line one is in.
- A name in red would not normally be in this settlement. It can be chosen all the same, and the column at the right says
  why it is red.
- At the right a narrow column stays in view. At its top stands what the mouse or the keyboard is on: its description, its
  facts, its warning. When the mouse is on nothing, nothing stands there. On a touch screen a tap on a name explains it.
- Under it "What changes", in red capitals over a hairline. It names what follows from the choice, before anything is saved,
  so that nobody learns it afterwards. The order is always the same: warnings; "Added", "Changed", "Removed"; who rules now;
  what moves among ties, conflicts, the NPCs of an institution and the places in the powers; "Also added", "Also removed";
  what costs more or less; what is left as it was. A part with nothing to say is not drawn. Lists are lines of text, not
  bullets.
- The column stands from the first moment, with "Nothing changes yet." in it, so the words beside it never break anew. A page
  without one has lines of the paper's full length.
- "Save" and "Cancel" stand in the bookmark, under "Actions". A line under the heading says so. Nothing changes until "Save".
- In a narrow window the column stands over the list, near the press.
- On a phone a settlement is read. The actions for changing one are not offered there.

| What | Value | Rule | File |
|---|---|---|---|
| Columns of names | 148 px at least | `.tp-names` `grid-template-columns: repeat(auto-fill, minmax(9.25rem, 1fr))` | `src/components/townPages/townPages.css` |
| The column at the right | 256 px | `.tp-body--names` `grid-template-columns: minmax(0, 1fr) minmax(0, 16rem); gap: 2rem` | `src/components/townPages/townPages.css` |
| The same beside the words of a tie or an event | 256 px | `.ek-page__body:has(> .ek-page__side:not(:empty))` `grid-template-columns: minmax(0, 1fr) minmax(0, 16rem)` | `src/styles/editKitPage.css` |
| The column stands over the list | In a sheet of 640 px or less | `@container lkpage (max-width: 40rem)` `order: -1` | `src/components/townPages/townPages.css` |
| Name of a line on a page of one thing | 128 px | `.tp-page .tp-sheet > .tp-class` `grid-template-columns: 8rem minmax(0, 1fr)` | `src/components/townPages/townPages.css` |
| "What changes" | Capitals, spaced 0.06 em, red ink, 1 px under it | `.tp-changes__head` `letter-spacing: 0.06em; text-transform: uppercase; color: var(--_rubric)` `border-bottom: 1px solid var(--_hairline)` | `src/components/townPages/townPages.css` |

### Editing words

In a dossier that you may edit, an eye and a quill stand at the right of a passage: the eye keeps it off the page you share,
the quill changes it. A closed eye and a gold quill stay afterwards: hidden, and changed by you. Words you typed yourself have a
signature in the same gold, left of the eye: a sign, and no button. On a phone it stands in the quill's place. The editing page shows the
passage as it will stand, over one hairline, with the tools in a row above. The tools are bold, italic, underlined, two
lists, a link, clearing, and four inks: ink, sepia, red, slate (`src/styles/editKit.css`, `src/styles/editKitPage.css`).

### Shapes of their own in a dossier

- **History**: a thin time line from "Founded" to "Now" with a tick for each event, then the events, their age at the left.
- **Notes**: a field with ruled lines, as in a copybook. The writing stands on the lines.
- **Versions**: one line to a version, its day and time first. The chosen one is black; "Preview" and "Take a snapshot"
  stand in the bookmark.
- **"What they say"** on Power, for the maker alone: under a power, what it says of itself, of the others and of the
  settlement's trouble. The label in bold at the left and the words, in quotation marks, beside it; on a phone the label
  stands over them.
- **Goods**: who makes a good, what it needs and where it goes, as lines under each other. No arrows, no diagram.
- **A rating**: a short ruler beside its word (section 8).

### Something under development

The two words "Under development", in italics, in dark gold on paper or in light gold on a dark ground. No box, no sign, no
date (`src/components/UnderDevelopmentMark.jsx`). What will be sold only from the opening says "Available at launch" in the
same italics.

The page of the realm map shows the words large, in gold between two gold lines, in a black box. It is an old one and the
only one of its kind.

### The foot

A band of dark ink runs across the foot of every page, from one side of the window to the other. Its upper edge is torn and
fades, like the paper's, and it is the same on every page, the home page too. It closes the page as the arrow opens it.

The links stand in it in a row, from A to Z, with a thin upright stroke between two; on a phone a space does. Under them the
seal, then the name with the year and one line in italics, at 14 px. From 1024 px the row of links stays in view, so the end
of a page keeps room for it, and the rest comes up when the page is scrolled to its end. Under 1024 px the band stands after
the page's last line, above the bar at the foot of the window.

| What | Value | Rule | File |
|---|---|---|---|
| Height of the torn edge | 34 px | `.page-strip` `--wash-strip-dt: 34px` | `src/styles/footerStripMask.css` |
| The band's ink | The dark bar's, a shade lighter to the right | `linear-gradient(to right, ${STAYS.INK}, ${STAYS.INK_DEEP})` | `src/App.jsx` |
| Room for the phone's bar under it | 88 px | `${SP.lg}px ${SP.xl}px 88px` | `src/App.jsx` |

### A page on paper

Paper is light, whatever look the site stands in. Printed from the browser, a page keeps its words and tables and loses the painting, the veil, the edge of the paper, the
faint outlines and the bookmark. The arrow, the search, the tabs and the marks for editing still print, which they should
not. The good way to print a settlement is its PDF, in section 9.

### Pages that stand alone

`public/status.html` and `public/unsubscribe.html` must work when the site does not, so they load no style sheet of the
site. Their few colours and the two fonts are written into them by hand: paper, inks, hairline and ring as in this guide.
They hold one short text each, so they have a narrow paper and sizes that do not grow: the only two pages that stand outside
the law of space. There is no arrow, no painting and no blot; a button there is a plain gold box. If a colour moves here,
move it there too. They have a dark look of their own, written in by hand as well: the first follows the device's own
setting, since it loads no script and cannot ask the clock, the second is set by `public/look.js` like the site.

| What | Value | Rule | File |
|---|---|---|---|
| Their paper | 666 px, 48 px at the sides | `max-width: 666px; margin: 0 auto; padding: 48px 48px 64px` | `public/status.html` |
| The same | 666 px, 48 px at the sides | `max-width: 666px; margin: 0 auto; padding: 48px 48px 64px` | `public/unsubscribe.html` |
| Their text and title | 16 px and 32 px | `font-size: 16px` `font-size: 32px` | `public/status.html` |

## 8 Pictures

### The three kinds

1. **Paintings.** They are drawn with a fine pen and washed with thin colour, like the plates of an old travel book. They lie
   under a page or stand for a settlement.
2. **Drawings** in the ink of the words: small signs, a plan, the emblem of a settlement.
3. **Pictures of makers**, which they upload for their settlement. They always win over ours.

### How a painting is made

- Thin brown pen lines, shaded by hatching, with thin colour over them on old paper. Muted greens, browns and blue-grey, and one
  dark red at most. No photograph, no smooth computer light, no thick outline.
- Three subjects. A settlement, seen from a hill outside it, with a river and a road leading in. A desk, with books, a map,
  seals and a candle or a lantern. People at work in plain old clothes: a scribe, a crier, travellers at a fire.
- One calm, empty part, usually in the middle or at the right, because paper or a title lies over it.
- Light comes from the sky, a fire, a lantern or a candle.
- The same kind of country comes back: a bend of the river, an oak in front, low hills behind.
- What it never shows: words that can be read, the arms of a real house or country, a known person, a wound or a dead body,
  a weapon being used, anything of our own time.
- It stands for a size or for a kind of work. It never claims to be one settlement.

One old picture breaks the rule about words: `public/backgrounds/settlement-progression.webp` carries printed words. Only a
part of the dossier that is closed today would show it. Do not make another like it: words belong on the page.

### The sizes of a settlement

There are six sizes and three paintings for them. The same painting stands in the Library, in the Gallery, behind a shared
settlement and on the card of its link (`src/domain/display/tierStockImage.js`).

| File | Size | Stands for |
|---|---|---|
| `public/backgrounds/landing/thorpe-1400.jpg` | 1400 × 933 | thorpe and hamlet |
| `public/backgrounds/landing/village-1400.jpg` | 1400 × 788 | village and town |
| `public/backgrounds/landing/city-1400.jpg` | 1400 × 788 | city and metropolis |

Forge has a picture of its own for each size, all six of one valley. The one you choose lies very faintly behind the row of
sizes (`src/components/HomeHero.jsx`).

| File | Size | Stands for |
|---|---|---|
| `public/evolution/thorp.jpg` | 800 × 446 | thorpe |
| `public/evolution/hamlet.jpg` | 800 × 446 | hamlet |
| `public/evolution/village.jpg` | 800 × 446 | village |
| `public/evolution/town.jpg` | 800 × 446 | town |
| `public/evolution/city.jpg` | 800 × 446 | city |
| `public/evolution/metropolis.jpg` | 800 × 446 | metropolis |

### The films

Two films move on the site. The first shows a valley from an empty desk to a great city, in six parts of about 7 MB each, with
a still picture at every join (`public/media/journey-legs/bg/`). It plays on the home page, follows the scrolling and stands
still when the reader does. The second lasts fifteen seconds and runs once behind the sheet of a forging: a red road runs over a
map, from a table with a lantern to a rolled scroll (`public/videos/realm-journey.mp4`). Both have thick dark outlines and stronger
colours than a painting, because they move and are seen for a moment only. No other page has a film, no picture is drawn in their
manner, and a page never waits for one. A reader who asked for less movement sees still pictures, or the sheet alone.

### Under the pages

`src/config/pageBackgrounds.js` gives each page its painting. Each is there twice, as WebP and as JPEG, and the browser takes
one.

| File | Size | Lies under |
|---|---|---|
| `public/backgrounds/create.webp` | 1672 × 941 | Forge, and every page that has no painting of its own: Terms, Refunds, Privacy, Support, Search, the Roadmap, the Founders' Hall, the First Hundred, confirming a mail, setting a new password, and the page after a payment |
| `public/backgrounds/settlements.webp` | 1672 × 933 | Library |
| `public/backgrounds/compendium.webp` | 1672 × 933 | Compendium |
| `public/backgrounds/gallery.webp` | 1672 × 933 | Gallery |
| `public/backgrounds/pricing.webp` | 1672 × 941 | Pricing |
| `public/backgrounds/account.webp` | 1672 × 941 | Account |
| `public/backgrounds/about.webp` | 1672 × 933 | About, the Guide, a page that is not found |
| `public/backgrounds/world-map.webp` | 1672 × 933 | Realm |
| `public/backgrounds/thorpe.webp` | 1536 × 1024 | Forge's short form, and a settlement forged from Forge's first page or from that form |
| `public/backgrounds/village.webp` | 1672 × 941 | Builder mode, and a settlement forged there |
| `public/backgrounds/city.webp` | 1672 × 933 | Nothing today. It belongs to a way of forging that is not offered. |

A picture at the head of a Compendium chapter is 800 × 320 px and lies in `public/backgrounds/compendium/`.

### Weight

- A painting under a page is at most 430 KB as WebP. The three of the sizes are at most 310 KB.
- A picture lower down a page loads when the reader comes near it (`loading="lazy"`).
- Width and height are always written, so that the page does not jump.
- A picture is cut to its frame from the middle (`object-fit: cover`). It is never squeezed.
- Every picture that a machine helped to make carries that in its own data. The list is `scripts/ai-media-provenance.json`.
  The card of a shared settlement is drawn when it is asked for, and takes over what its painting carries.

### Drawings and signs

The site speaks in words. A sign stands alone only where a word cannot.

| Sign | Means | File |
|---|---|---|
| Thumb, person, magnifying glass | A vote, who made it, search. Each beside its word or its field. | `src/styles/inkMark.css` |
| Eye, quill | Hide a passage from those you share with, change it. | `src/components/editKit/editMarks.jsx` |
| Signature | Words the maker typed themselves. No button. | `src/components/editKit/editMarks.jsx` |
| Die | Give me another: a name, a number of people, a role, a text. | `src/components/townPages/DieMark.jsx` |
| ▴ and ▾ | Shut and open. | `src/styles/organicDevices.css` |
| A short ruler, thick up to the value | A rating, always with its word before it. | `src/styles/organicDevices.css` |
| Arrow up | Back to the top of a long page. | `src/components/nav/BackToTop.jsx` |
| Arrow down | The next paper of the home page. | `src/components/home/ScrollCue.jsx` |

They are drawn with one line of even width, in the ink of the words beside them. No emoji. One sign comes from a collection,
the arrow down on the home page, since it is drawn in the same even line; no other does, but for the pictograms of the realm
map, which is under development.

| What | Value | Rule | File |
|---|---|---|---|
| Line of a sign | 2.25 on a square of 24 | `stroke-width='2.25'` `viewBox='0 0 24 24'` | `src/styles/inkMark.css` |
| Its size | As high as the letters, 1 em | `.sf-ink-mark` `width: 1em; height: 1em` | `src/styles/inkMark.css` |
| Eye and quill | 20 px | `.ek-mark svg` `width: 1.25rem; height: 1.25rem` | `src/styles/editKit.css` |

A settlement whose picture cannot be loaded shows its emblem, a small drawing made from its name
(`src/design/organic/ornament/compose.js`).

### Maps

The map in a picture is drawn on the same paper in the same inks: brown coast, thin roads, names in Lora. It has no bright
sea and no satellite look. The realm map itself is under development.

### Words for someone who cannot see the picture

| Picture | Its description |
|---|---|
| Our painting in the Gallery | "A painting of a typical village, not of Mossgate." It says that the painting is not the place. |
| A sample settlement | "A village like Mossgate" |
| A maker's picture | What the maker wrote, or the name of the settlement. |
| Our painting beside the name and size in the same row | Empty. The words are there already. |
| A painting under a page, a seal beside the name, any ornament | Empty. |
| A picture that explains something | What it explains, in whole sentences. |

A description says what is there. It does not begin with "Image of".

## 9 Outside the site

### The card of a shared link

For a settlement the card shows, in this order: the picture its maker chose, our painting of its size, a drawn card, the
house card `public/og-craft.png`. The title is "Name by maker". The text is what the maker wrote about it, at most 200
characters, or "Name, a village of 640 people. Forged and shared on SettlementForge." Nothing that is hidden from players
ever reaches a card (`api/_galleryMeta.js`, `src/lib/sharedDossierLine.js`).

Every other page shows the house card. It is a page of the site made small. Across its head lies the arrow without its
menu and its plates. Four of its twines stay: one behind the feather, one at the head, and two between them that part the
shaft into three equal lengths. The feather lies between two of them, as on a real arrow: it begins where the one behind it
ends, and the next binds bare wood just past its tip. No twine lies across it. Each length carries one word: "Freedom",
"Consequence", "Exploration". They stand on the card alone. Across its foot lies the dark ribbon with its torn head, and on
it, in gold, "Our Towns Hold Together. Yours Can Too." Between them, on one skin of vellum, lies the Realm's table under a
slight veil of the paper's tone, and on it a sheet whose edge fades out softly. On the sheet stand the plaque and, as wide as
it, "Living Worlds *For* Game Masters" in ink. Under the card a chat prints the title "Forge your next world today!".

| What | Value | Rule | File |
|---|---|---|---|
| A card | 1200 px by 630 px | `CARD = Object.freeze({ w: 1200, h: 630 })` | `scripts/derive-brand-marks.mjs` |
| Its painting | The Realm's table, the piece with the city, the compass and the lantern | `file: 'public/backgrounds/realm-table.jpg', left: 329, top: 9, width: 1318, height: 692` | `scripts/derive-brand-marks.mjs` |
| The veil over it | 0.34 of the paper's tone, lighter than a page's, so that the lantern still glows | `CARD_VEIL = 0.34` | `scripts/derive-brand-marks.mjs` |
| The sheet | The hair side of the vellum, `#F4E9CF` | `tone: '#F4E9CF'` | `scripts/derive-brand-marks.mjs` |
| The fade of its edge | 190 px at the sides, 96 px above, 104 px below | `side: 190, head: 96, foot: 104` | `scripts/derive-brand-marks.mjs` |
| The grain, under the painting too | 3 times a page's own, since a card is shown small | `CARD_GRAIN = 3` | `scripts/derive-brand-marks.mjs` |
| The arrow | 1588 px of the painting from rim to rim, a quarter smaller than painted | `long: 1588` | `scripts/derive-brand-marks.mjs` |
| The words on the arrow | Lora bold, 33 px, `#1E0801`, the ink of the painted words | `size: 33, colour: '#1E0801', baseline: 36` | `scripts/derive-brand-marks.mjs` |
| The plaque | 640 px wide, a little over half the card | `CARD_PLAQUE = Object.freeze({ width: 640, top: 176 })` | `scripts/derive-brand-marks.mjs` |
| The line on the sheet | Lora bold, 74 px, two lines, `#1B1408` | `size: 74, colour: '#1B1408', top: 293, step: 83` | `scripts/derive-brand-marks.mjs` |
| Its small word "For" | Light Lora italic, 52 px, leaning 12 degrees more than by itself, its top level with the words beside it | `word: 'For', size: 52, lean: 12` | `scripts/derive-brand-marks.mjs` |
| The line on the ribbon | Lora italic, 34 px, `#D9B566`, leaning 10 degrees more than by itself | `size: 34, colour: '#D9B566', top: 578, lean: 10` | `scripts/derive-brand-marks.mjs` |
| The ribbon | From 556 px down, `#1B1408` on the left to `#2C2210` on the right | `CARD_RIBBON = Object.freeze({ top: 556, wander: 7, soft: 20, noise: 'card:ribbon:1', waves: Object.freeze([40, 160]), tones: Object.freeze(['#1B1408', '#2C2210']) })` | `scripts/derive-brand-marks.mjs` |
| By night, the sheet | The dark side of the vellum, `#2A2217` | `tone: '#2A2217'` | `scripts/derive-brand-marks.mjs` |
| By night, the veil | 0.5 of that tone | `veil: 0.5` | `scripts/derive-brand-marks.mjs` |
| By night, the letters | `#E4B760` on the arrow, `#ECE0C6` on the sheet; the ribbon's line stays as it is | `words: '#E4B760', headline: '#ECE0C6'` | `scripts/derive-brand-marks.mjs` |

The drawn card (`supabase/functions/og-image/index.ts`) is the same page with a settlement's own words on it. On the three
lengths of the arrow's wood stand its size, its people and its age ("Town", "2,400 people", "312 years"); where one of them is
not known, the land takes its place. In the middle of the card stands its name on a patch of vellum, and round it the painting
of its size. On the ribbon stand the site's name with the seal in it, at the left, and "by" with the maker's name, at the right.
Blanks too many in a name are left out. A name that Lora cannot write gets the site's own card, and so does every link whose
settlement cannot be read.

No two settlements have the same fades. How far the paper reaches, how softly it ends, where its edge wanders and how the ribbon
is torn are worked out from the settlement's own link: the same link always gives the same card. The paper never fades from
under a letter.

A link that ends in `look=night` gets the card by night: the same painting under a darker veil, the arrow in ebony with its
words in gold, dark vellum with the name in cream, and the seal in blue wax. The fades are those of the day.

What is the same for all settlements lies ready in `public/cards/`, laid by `scripts/derive-brand-marks.mjs` with
`scripts/lib/settlementCards.mjs`. The card itself is put together when somebody asks for it.

| What | Value | Rule | File |
|---|---|---|---|
| Its painting | Thorpe for a thorpe and a hamlet, village for a village and a town, city for a city and a metropolis | `thorp: 'thorpe', thorpe: 'thorpe', hamlet: 'thorpe', village: 'village', town: 'village', city: 'city', metropolis: 'city'` | `supabase/functions/og-image/card.js` |
| The veil over it | 0.22 of the paper's tone, by night 0.3 | `veil: 0.22` `veil: 0.3` | `scripts/lib/settlementCards.mjs` |
| The words on the arrow | Lora bold, 33 px, `#1E0801`, by night `#E4B760`; smaller where one is wider than 264 px | `room: 264, size: 33, baseline: 36, day: '#1E0801', night: '#E4B760'` | `supabase/functions/og-image/card.js` |
| The name | Lora bold, 104 px, `#1B1408`, by night `#ECE0C6`; smaller where it is wider than 900 px | `x: 600, y: 315, room: 900, size: 104` `day: '#1B1408', night: '#ECE0C6'` | `supabase/functions/og-image/card.js` |
| A long name | On two lines of at most 80 px, where one line alone would be under 66 px | `small: 66, two: 80` | `supabase/functions/og-image/card.js` |
| The patch's edge | Half gone 50 to 120 px beside the name, 26 to 50 px above and below it | `name.wide / 2 - some(50, 120)` `name.high / 2 - some(26, 50)` | `supabase/functions/og-image/card.js` |
| How softly it ends | Over 110 to 230 px at the sides, 66 to 116 px above and below | `left: some(110, 230), right: some(110, 230), top: some(66, 116), bottom: some(66, 116)` | `supabase/functions/og-image/card.js` |
| The site's name on the ribbon | Lora bold, 40 px, in the gold of the maker's name, the seal 1.66 times as wide as a capital is high | `size: 40, left: 30` `wide: 1.66` `colour: MAKER.colour` | `scripts/lib/settlementCards.mjs` |
| The maker | Lora italic, 33 px, `#D9B566`, leaning 10 degrees more than by itself, at most 640 px wide | `right: 1168, room: 640, size: 33, baseline: 604, lean: 10, colour: '#D9B566'` | `supabase/functions/og-image/card.js` |

What carries over: the arrow, the ribbon, the vellum and its soft edge, the inks, Lora, the plaque. What does not: the menu,
blots, anything that can be pressed.

### Mails

A mail is plain text. It has no pictures, no colours, no buttons and no logo, so it reads the same in every program. The
parts are a subject, a short text, one full address on a line of its own, and the name with `https://settlementforge.com` as
the signature. The texts are in `supabase/functions/send-email/index.ts` and its neighbours, and go out through
`supabase/functions/_shared/mailAdapter.ts`.

What carries over: the name and the voice. The look does not.

### The printed dossier

The PDF is the settlement's own record book: kept by a clerk, filed by a modern office. It is drawn by `src/pdf/` in the
site's inks on the site's vellum. It has file tabs, page numbers and ruled registers with column heads. It has no cards, no
boxes, no bar beside a text, no bullets and no handwriting. There is no green and no gold in print.

| What | Value | Rule | File |
|---|---|---|---|
| Name on the cover, and on a title sheet | 46 pt; a longer name on the cover 34 pt, then 22 pt | `cover: 46, initial: 34, name: 22` | `src/pdf/theme.js` |
| Name of a page | 22 pt, line 1.15, a double line under it | `fontSize: SIZE.name, fontWeight: 700, color: palette.ink, lineHeight: 1.15` `name: 22` | `src/pdf/theme.js` |
| Part of a page | 14.5 pt, line 1.2, a black line above it | `fontSize: SIZE.section, fontWeight: 700, color: palette.ink, lineHeight: 1.2` `section: 14.5` | `src/pdf/theme.js` |
| Name of an entry | 11 pt | `entry: 11` | `src/pdf/theme.js` |
| Running text | 10 pt, line 1.5 | `fontSize: SIZE.body, color: palette.second, lineHeight: 1.5` `body: 10` | `src/pdf/theme.js` |
| Smaller lines | 8.8 pt, line 1.42 | `fontSize: SIZE.small, color: palette.second, lineHeight: 1.42` `small: 8.8` | `src/pdf/theme.js` |
| Label | 8 pt, 700, red capitals set 0.75 pt apart. Nothing is printed smaller. | `fontWeight: 700, color: palette.gold, textTransform: 'uppercase', letterSpacing: 0.75` `label: 8` | `src/pdf/theme.js` |
| Margins on A4 | above 58 pt, below 46 pt, sides 54 pt | `height: 841.89, marginTop: 58, marginBottom: 46, marginH: 54` | `src/pdf/theme.js` |
| Margins on US Letter | above 51 pt, below 46 pt, sides 48 pt | `marginTop: 51, marginBottom: 46, marginH: 48` | `src/pdf/theme.js` |
| Heads and names | `#1B1408` | `ink:     '#1B1408'` | `src/pdf/theme.js` |
| Body ink | `#2C2210` | `const SECOND = '#2C2210'` | `src/pdf/theme.js` |
| Quiet ink | `#5C4630` | `muted:   '#5C4630'` | `src/pdf/theme.js` |
| Red, the site's own | `#8B2E2E` | `gold:    '#8B2E2E'` | `src/pdf/theme.js` |
| Lines between rows | `#B09C70` | `border:  '#B09C70'` | `src/pdf/theme.js` |
| Dotted lines for notes | `#8F7B54` | `dots:    '#8F7B54'` | `src/pdf/theme.js` |
| Tall first letter | `#6B4E12`, 34 pt | `initial: '#6B4E12'` `initial: 34` | `src/pdf/theme.js` |
| Vellum where no leaf lies | `#F5EBD3` | `export const PAPER = '#F5EBD3'` | `src/pdf/theme.js` |

The book follows the site. Each of the four tabs has a title sheet: the drawn map above and below, in the middle the tab's name
between the settlement's emblem and a list of its pages. Every page of the dossier begins a new sheet. At the head of a sheet
stands the settlement's name, from a page's second sheet on with the page's name and "continued", and at the right the tabs; the
open one has no line under it. At the foot stand the seal, "SettlementForge" and "Page 3 of 46". Contents, the title sheets and
the tabs can be pressed on a screen, and the file has the same pages as bookmarks.

The cover shows the painting of the settlement's size. Under it stand the name, one line of what the place is, and ruled fields: who
governs, prosperity, safety, a crisis, the day of printing, and a line for the campaign that can be typed in. At its foot stand
the seal with the motto and, across from it, the settlement's emblem.

Labels are red capitals: the name of a fact, of a group, of a part of a list. Inside an entry, under a name, they are quiet brown, and so are
column heads.

A list that runs on to another sheet says there what it is: its column heads, or the name it stands under and the word
"continued". Free room at the end of a page is ruled for notes; where fewer than
four lines fit, it stays bare. A mark on a word is explained under the list it stands in, and only where it stands.

The paper is a choice, and so is its size: A4 or US Letter, vellum or plain. On vellum, sheets that lie open together show the same
side of the skin: hair to hair, flesh to flesh. No two neighbours are the same sheet. Nothing flat is laid over it. Plain is a
white sheet without vellum, painting or map, for a printer at home. Lines and words are the same.

| File | Size | What it is |
|---|---|---|
| `public/print/leaf-hair-1.jpg` | 992 × 1403 | The hair side: yellower, with the marks of the hair. A second one, and two of the flesh side, stand beside it. Made by arithmetic (`scripts/gen-print-leaves.py`). |
| `public/print/cover-town.jpg` | 1323 × 1870 | The cover of a town. Each of the six sizes has one, composed from its painting (`scripts/compose-print-art.mjs`). |
| `public/print/title-summary.jpg` | 1323 × 1870 | The title sheet of a tab. Each of the four has one, from the drawn map and the same script. |

A cover weighs at most 330 KB, a title sheet at most 210 KB and a leaf at most 100 KB. They are JPEG, since a PDF takes no WebP.

What carries over from the site: fonts, inks, vellum, paintings, hairlines, red labels, the seal. What does not: blots, the arrow, movement.

### The Foundry export

The module for Foundry VTT holds journal pages in plain Markdown (`src/foundry/journalPages.js`). The words, their order,
the headings and the lists carry over. Fonts, colours and pictures do not: the journal takes the look that the table has
chosen in Foundry. The module brings no style sheet.

## 10 Movement

Movement answers something the reader did, and is over quickly. Nothing moves by itself to be noticed. The film behind a
forging is the one exception: it runs while the reader waits.

| Name in the code | Value | Used for |
|---|---|---|
| `--oc-motion-press` | `120ms` | A button gives way. A link takes its sign. |
| `--oc-motion-ink` | `180ms` | Black comes and goes under the mouse. |
| `--oc-motion-strike` | `300ms` | A line is struck through. |
| `--oc-motion-settle` | `420ms` | A page or a sheet comes to rest. |
| `--oc-motion-lay` | `640ms` | A page is laid down. The longest. |
| `--oc-ease-ink` | `cubic-bezier(0.33, 0, 0.2, 1)` | Ink. |
| `--oc-ease-settle` | `cubic-bezier(0.22, 1, 0.36, 1)` | Coming to rest. |
| `--oc-ease-press` | `cubic-bezier(0.4, 0, 0.6, 1)` | Pressing. |

`src/design/organic/motion.js` names twelve movements, and a page uses no other: laying a page down, unfolding, drawing a
rule, darkening, pressing, a slip sliding in, turning a leaf, a seal being pressed, one pulse of ink, dimming the page
behind a pop-up, a draft settling, striking out a line. Nothing bounces, swings or overshoots.

A second table in `src/design/tokens.js` says how a whole part of a page arrives.

| Name in the code | Value | Used for |
|---|---|---|
| `MOTION.none.durationMs` | 0 | Most things. |
| `MOTION.settle.durationMs` | 320 | A part comes to rest. |
| `MOTION.settle.translateYPx` | 6 | How far it rises. |
| `MOTION.reveal.durationMs` | 640 | A solemn page. |

| What moves | Value | Rule | File |
|---|---|---|---|
| The edge of a blot under the mouse | One round in 3 s, 2 px at most | `sf-blot-wave 3s ease-in-out infinite paused` `--sf-wave-w: 2px` | `src/styles/a11y.css` |
| The same, coming to rest | 600 ms | `transition: --sf-wave-reach 600ms ease-out` | `src/styles/a11y.css` |
| The wheel of a waiting button | One turn in 1.2 s | `sf-spin 1.2s linear infinite` | `src/index.css` |
| The sheet, pulled down at the top of a page to show the painting | Back in 380 ms | `BACK_MS = 380` | `src/lib/topPicture.js` |
| The pause at the top before it can be pulled | 700 ms | `PAUSE_MS = 700` | `src/lib/topPicture.js` |
| No turn of the wheel for so long, and the sheet goes back | 160 ms | `QUIET_MS = 160` | `src/lib/topPicture.js` |

**The picture at the top.** Who scrolls up at the top of a page, or pulls down with a finger, slides the sheet away and sees
the painting clear and whole. A scroll that only arrives at the top stops there: the page rests for the pause above, and
only a hand that is still turning after it begins the slide. When the hand stops, the sheet glides back. After a flick,
whose last turns only die away, the picture stays half as long as they last, so the page is soon back to be read
(`src/lib/topPicture.js`).

A press that leads to another place on the same page moves there smoothly, and at once for a reader who asked for less movement.

The wave runs only while the mouse or the keyboard is on the blot. The fog on the home page moves only when the page is
scrolled.

**A reader who asked for less movement** (`prefers-reduced-motion`) gets every change at once: no wave, no fog, no film, no
rising page, no pull at the top. Everything that a movement showed is there without it. Test a new page both ways.

## 11 Every reader

| Reader | What a page must have |
|---|---|
| Everybody | Contrast as in section 3. Text that can be doubled in size without anything being cut or covered. A meaning never told by colour alone. |
| With the keyboard | Everything can be reached and used. The order follows the page. The ring (section 5) is one and the same everywhere but on the painted head (section 7). A pop-up behaves as section 7 says. |
| With a screen reader | One title, headings in order. Real buttons and real links. A state told by its attribute. Pictures described as in section 8. Notices read out. Capitals made by the style sheet. |
| With less movement | Section 10. |
| With more contrast | A stronger outline behind each choice. |
| With their own colours | Boxes in place of blots. The ring and the line under a field still show. |
| On a tablet | Everything of the desk. Nothing depends on a mouse: what is explained under the mouse is also shown when a name is tapped. |
| On a phone | Section 5's phone form and section 6's size to touch. Nothing scrolls sideways but a row of tabs and a wide table. The foot bar never covers a control. |

What a phone does not offer: changing a settlement (it is read there), and the realm map. The actions are simply not there.
The Guide says so at its head; a sentence where a reader would look for them is still missing.

| Name in the code | Value | Used for |
|---|---|---|
| `CHROME.bottomNav` | 57 | Height of the bar at the foot. |
| `CHROME.mainPadMobile` | 100 | Room under a page on a phone that has no paper. On the paper the foot of the site keeps the bar clear, and the page adds nothing. |
| `CHROME.footerPadMobile` | 88 | The same under the foot. |
| `CHROME.stickyTop` | 12 | Room over something that stays in view. |

`tests/design/contrast.test.js` holds the contrast of the tokens. The rules for ring, size to touch and less movement are in
`src/styles/a11y.css`.

## 12 Where it lives, and the list before a page goes out

| Thing | File |
|---|---|
| Colours, type, spaces, times | `src/design/tokens.js` |
| Inks | `src/design/organic/ink.js` |
| Inks of buttons | `src/design/organic/instruments.js` |
| The twelve movements | `src/design/organic/motion.js` |
| Smallest sizes of text | `src/design/proseScale.js` |
| Short names for old parts, measures of the frame | `src/components/theme.js` |
| Fonts, page ground | `src/index.css` |
| A sheet and its parts | `src/styles/siteGrammar.css` |
| Paper over a painting, its width and its foot | `src/styles/siteWash.css` |
| The letter and the paper of a dossier | `src/styles/dossierFrame.css` |
| Torn edges | `src/design/paperEdge.js` |
| Which painting lies under which page | `src/config/pageBackgrounds.js` |
| Ink blots | `src/styles/blot.css` |
| Links, ring, checkbox, link past the head, sizes to touch, less movement | `src/styles/a11y.css` |
| The home page | `src/styles/siteLate.css` |
| The foot of every page | `src/styles/footerStrip.css` |
| "Jump to" | `src/components/nav/JumpTo.jsx` |
| "Back to top" | `src/components/nav/BackToTop.jsx` |
| "On" and "Off" | `src/components/account/OnOff.jsx` |
| A question before a loss | `src/components/primitives/InPlaceQuestion.jsx` |
| The picture at the top of a page | `src/lib/topPicture.js` |
| Pages that stand alone | `public/status.html` |
| Buttons | `src/components/primitives/Button.jsx` |
| Pop-ups | `src/components/primitives/Dialog.jsx` |
| The arrow | `src/components/nav/arrowGeometry.js` |
| The parts of a dossier | `src/styles/organicDevices.css` |
| The dark bar | `src/components/organic/dossierBar.css` |
| The bookmark | `src/components/organic/dossierRail.css` |
| Forms and choices | `src/styles/createForms.css` |
| Library | `src/styles/librarySheet.css` |
| Gallery | `src/styles/galleryPage.css` |
| Compendium | `src/styles/compendiumPage.css` |
| Account | `src/styles/accountSheet.css` |
| Pricing | `src/styles/pricingPage.css` |
| Search | `src/styles/searchPage.css` |
| Pages that change a settlement | `src/components/townPages/townPages.css` |
| Editing words | `src/styles/editKitPage.css` |
| Forging | `src/components/generate/pipelineReveal.css` |
| Signing in | `src/styles/signinSheet.css` |
| Marks | `public/brand/` |
| How marks are made | `scripts/derive-brand-marks.mjs` |
| The card of a shared link | `api/_galleryMeta.js` |
| The drawn card of a settlement | `supabase/functions/og-image/card.js` |
| Mails | `supabase/functions/send-email/index.ts` |
| The PDF | `src/pdf/theme.js` |
| Foundry | `src/foundry/moduleBuilder.js` |

### Begin a new page

1. Give it its address and its title in `src/lib/routes.js`.
2. In `src/config/pageBackgrounds.js` give it a painting, the paper of every page (`working`), and the name of its paper's
   edge. A new edge is made by `scripts/generate-wash-outlines.mjs`; an edge that is there may be shared.
3. Import `src/styles/siteGrammar.css`, `src/styles/siteWash.css` and the edge's own file from `src/styles/wash/` in the page.
4. Build it from the classes of `src/styles/siteGrammar.css`. They hold the width and the sizes; the page writes none.
5. If it has two sections or more, put `JumpTo` under its head.

```html
<div class="sg">
  <div class="sg-sheet">
    <div class="sg-head">
      <h1>The title</h1>
      <p class="sg-deck">One line under it.</p>
    </div>
    <section class="sg-block sg-prose">
      <h2>A section</h2>
      <p>Running text.</p>
    </section>
    <hr class="sg-rule">
    <div class="sg-actions">
      <button class="sg-btn sg-btn--main">Save</button>
      <button class="sg-btn sg-btn--plain">Cancel</button>
    </div>
  </div>
</div>
```

In a component write the shared `Button` (`src/components/primitives/Button.jsx`), not a plain button: the linter asks for it.

### Three pages to copy from

- A page you read: Privacy. Title, "Jump to", sections, lines over the full paper.
- A page you work on: the Library. Search, rows, one red button to a row.
- A page that changes a settlement: "Change institutions". Names, blots, the column at the right.

### Before a page goes out

Look

- [ ] The one paper, with the right painting under it. No width written by hand.
- [ ] Every line runs to the paper's end or to what stands beside it. The paper ends with the last line.
- [ ] Two sections or more: "Jump to" under the head.
- [ ] One title. It names the page as the menu does.
- [ ] Every colour, space and size comes from a token. No value written by hand.
- [ ] One gold blot at most in each part of the page. A red button only for what is gone for good.
- [ ] No box, tint or shadow round something that is read. No round corner.
- [ ] Nothing under 14 px at a desk, no pressed words under 14 px anywhere.
- [ ] No sign where a word would do.

Use

- [ ] Every state is there: at rest, mouse, held, chosen, switched off, waiting, keyboard.
- [ ] Empty, waiting and failed have each been looked at.
- [ ] What is chosen is black, what the settlement had is grey.
- [ ] Deleting and throwing away ask in place, and the question says what will be gone.

Readers

- [ ] Used once with the keyboard alone.
- [ ] Looked at 390 px, 820 px, 1440 px and 2560 px wide. Nothing moves sideways, nothing is cut, nothing stands lost on a
  wide paper.
- [ ] Text doubled in size.
- [ ] Less movement switched on.
- [ ] Every picture has its description, or an empty one on purpose.
- [ ] Printed once, if anybody might print it.

Words

- [ ] Read against part two.

---

# Part two: the voice

Part two is about words: what a page says, how a sentence is made, and which word is used for which thing.
Every example is a line that the site prints. The file beside it says where the line stands, and
`tests/docs/brandAndStyle.test.js` looks it up there. When a line changes, change it here in the same commit.

## 13 How the site speaks

### Who reads

A game master, often in a hurry, sometimes with the players already at the table. Some have never run a game. Some
read English as their second language. So the words are the usual ones, the sentences are short, and what they say is
clear the first time.

### Three voices

| Voice | Where it speaks | How it sounds |
|---|---|---|
| The page | Everywhere you do something: Forge, the Library, the Gallery, the Compendium, the Account, and every page that changes a settlement | Plain. It names a thing, says how it stands, and offers what can be done next. |
| The welcome | The home page and Pricing | It invites, by showing something out of a settlement. It says what you get and what it costs. It does not praise itself. |
| The settlement | Whatever is told of a place: the dossier, the rumours, the arrival scene | Someone who knows the place tells you about it: who, what, where, and why. |

| The site says | Voice | File |
|---|---|---|
| "No crisis at present." | The page | `src/copy/townPages.js` |
| "Choose a name from the list." | The page | `src/copy/townPages.js` |
| "Each comes with its economy, its people and the quarrel it is having this week." | The welcome | `src/copy/landing.js` |
| "Free. No account needed." | The welcome | `src/copy/landing.js` |
| "{settlement} has {institution} because of the {resource} all around it." | The settlement | `src/data/dossierStateProse/general.generated.js` |
| "Storerooms are fuller than their owners admit, and purses are emptier" | The settlement | `src/data/readyLines/tensions.js` |

The three are never mixed in one sentence. A button in a dossier is still the page. A line about a town on the home
page is still the town.

Two places go their own way. The Guide tells you how to do a task, one step after another. "Who we are" is one person's
own account in the first person, and nobody changes it but the person who wrote it.

### In all three

- It is true: of this page, of this settlement, for this reader, now.
- It is as short as it can be and still be clear.
- It is said once.
- It uses the word that a person would use when talking.
- It leaves the reader to decide what to feel.

## 14 What a page may say

A page where you do something has six kinds of words. What is none of the six comes out.

| Kind | What it does | The site says | File |
|---|---|---|---|
| A name | Says what a thing is | "Trade route" | `src/copy/townPages.js` |
| An act | Says what a press does | "Take a snapshot" | `src/copy/versions.js` |
| How it stands | Says what is so at this moment | "Your shared page is up to date." | `src/copy/sharing.js` |
| What went wrong | Says what did not happen, then what to do | "Your reply was not sent. Try again." | `src/copy/en.js` |
| What you can count on | One fact about what is kept, hidden or charged | "Credits bought in a pack do not expire." | `src/copy/pricingPage.js` |
| A reason | One sentence beside something that is asked of you | "Answer your recovery question to confirm this account is yours." | `src/copy/en.js` |

Beside the six:

- **An instruction** stands in the Guide, or in the note behind a "?". A page that changes a settlement may have one line
  of it, under the title, where a reader could not know what to press: "Press a name to add or remove it."
- **An invitation** stands on the home page and on Pricing. No other page asks a reader to buy, to subscribe or to try
  something. Nothing breaks into a task to sell, and nobody is asked for money before they have used the thing.
- **A title** does not come back in the line under it, nor a picture in its caption.
- **No sentence is about the page**: what it holds, how it is laid out, how to read it.
- **A line that would be true on every page** stands on none.
- **Where there is nothing to say**, nothing is said. An empty place is not filled with words.

## 15 How a sentence is made

| Do | Not |
|---|---|
| Put the thing first, then what it does. | A condition, a reason or a mood at the front. |
| Give each sentence one idea. Past about 25 words, make two. | Two ideas held together by a dash or a semicolon. |
| Keep a paragraph to one, two or three sentences. | A block that has to be worked through. |
| Say what is. | Say what it is not, and then what it is. |
| Write in the present. | "Will", for what happens at once. |
| Call the reader "you". | "Users", "the user", "one". |
| Name a control by the word that is on it: press "Save". | "This button", "the option above", "click here". |
| Write "press". It is true of a mouse, a finger and a key. | "Click", "tap", "hit". |
| Leave out who did it where that does not matter: "Your reply was not sent." | "We could not send your reply." |
| Shorten as in speech: "When you’re done". Where something is refused, write it out: "cannot". | "Can’t" in a refusal. |
| Let long and short sentences follow the matter. | Three short ones in a row, for effect. |
| Stop when it has been said. | A last line that sums up, comforts or jokes. |

Words that are left out: please, sorry, oops, just, simply, easily, of course, as you can see.

"We", "us" and "our" do not stand where the site speaks of itself. The few lines that keep one are listed in
`tests/lint/appVoice.register.json`, each with its reason, and the list only gets shorter.

## 16 One word for one thing

The same thing has the same name on every page, in the Guide, in the mails and in the print. The third column holds the
words that turn up in drafts.

### Settlements

| The thing | The word | Not |
|---|---|---|
| What the site makes | settlement | world, place, map, project. "Town" is a size. |
| To make one | forge | generate, create, build |
| To have a part made again | regenerate | reroll, reforge, refresh |
| Its pages, together | dossier | report, sheet, file |
| One that is not saved | draft | temporary settlement |
| One that is | saved settlement | save, slot |
| How big it is | size: thorpe, hamlet, village, town, city, metropolis | tier, level, scale |
| A trouble that lies on it | crisis | stress, stressor, disaster |
| A house, a guild, a temple, a watch | institution | building, facility |
| A group that has a say in it | power | faction |
| A person in it | NPC | character |
| Someone's standing against another | against | vs, versus |
| What goes in and what goes out | imports, exports | inflow, outflow |
| What comes out of the ground, the woods and the water | resource | raw material |
| What must stand in it, and what must not | forced, excluded | required, banned |

### Acts

| The thing | The word | Not |
|---|---|---|
| To go into a settlement | Visit | View, Load |
| To keep a change | Save | Submit, Apply, Confirm |
| To take a part out of a settlement | Remove | Delete |
| To end something for good | Delete, in red | Erase, Clear, Destroy |
| To let go of what is not saved | Discard, in red | Abandon, Reset |
| To take the last change back, and to make it again | Undo, Redo | Revert |
| To keep a settlement as it stands now | Take a snapshot | Back up |
| To go back to one | Restore | Roll back |
| To bring in a settlement that somebody else shares | Import | Fork, Clone |
| To look at your own page as others see it | Preview as reader | Public view |
| To come in and to go out | Sign in, Sign out | Log in, Log out |
| To put a setting on or off | On, Off | Enable, Disable |

### Places and people

| The thing | The word | Not |
|---|---|---|
| Where your settlements are | Library | My settlements, Dashboard |
| Where other people's are | Gallery | Community, Marketplace |
| The book of everything a settlement can hold | Compendium | Wiki, Encyclopedia |
| How a thing is done | Guide | Help centre, Docs, Tutorial |
| Where to write when something is wrong | Support | Customer service, Help desk |
| The one who runs the game | DM. "Game master" where a page speaks to people who are new here. GM only in two names, "GM’s Tab" and "GM notes" | GM, referee, storyteller |
| Those who play | the players. In a settlement's own story, the party | PCs, users |
| What a person pays for | plan: Wanderer, Cartographer. A Founder has a chair | tier, package, seat |
| What pays for an enhancement | credits | tokens, coins |
| Prose that an AI writes for a settlement | enhancement. The two texts are Enhanced and Simulated | AI content, narration |
| The AI that answers questions about a settlement | the Surveyor | assistant, bot |
| The map that settlements share | Realm | world, campaign |
| What is not open yet | Available at launch, or under development | Coming soon, Beta |

The names of the site's places, of the plans and of the Surveyor have a capital wherever they stand. The names of
things in a settlement have none: institution, power, crisis.

## 17 Texts by place

| Place | Rule |
|---|---|
| Title of a page | The name that the menu gives it, one to three words. |
| Name of a section | What is in it. Neither a sentence nor a question. It is clear without the text under it, and no word in it is cut short. |
| Button | The act, one to three words, the verb first; a fourth where the object has to be named. Where several stand in a row, each says what it is for: "Visit" and the settlement's name. |
| Label and value | Joined by a colon: "Price: double". |
| Name of a field | One or two words over the field. What the field asks for is never only the pale text inside it, since that is gone at the first letter. |
| Note at a field | What the entry must meet, before it is wrong. |
| A wait | The step that is running, and "…". No word on how long it takes. |
| Something failed | What did not happen, then the one thing to do. The code, if there is one, goes to the console. |
| Something is refused | What cannot be done, and the way out. |
| An empty page | What belongs there, and the act that puts it there, if there is one. |
| Something worked | The result. Then nothing more. |
| A question before a loss | It names what will be gone. The answers are acts, and the red one is the loss. "Yes" and "No" stand only right under the question that they answer. |
| Signing in | One line on what an account is for. |
| The note behind a "?" | Two sentences at most, on the matter and not on the page. |
| Compendium entry | What the thing is, wherever it stands, and what a settlement needs to have it. |
| Guide | The heading is the task and begins with a verb. The steps are numbered, one press to a step, eight to fifteen words, and name each control by the words on it. "If" stands only where something can go wrong. |
| A list of named things | In groups, the groups A to Z and the names in each A to Z. What fits nowhere stands last. |
| A list of changes | The newest first, each with its date, one plain sentence for each. |
| Mail | The subject says what has happened or what will. The first line is the matter itself. One matter to a mail. |
| Browser tab | The section, then the page, then the site, with a middle dot between them. |
| Description of a picture | What is to be seen. Section 8 has the cases. |
| Print | The words of the page. |

| The site says | Place | File |
|---|---|---|
| "What changes" | Name of a section | `src/copy/townPages.js` |
| "Change trade goods" | Button | `src/copy/townPages.js` |
| "Visit {name}" | Button, one of several | `src/copy/landing.js` |
| "Terrain" | Name of a field | `src/copy/townPages.js` |
| "At least eight characters." | Note at a field | `src/copy/en.js` |
| "Taking a snapshot…" | A wait | `src/copy/versions.js` |
| "The preview did not open. Try again." | Something failed | `src/copy/versions.js` |
| "The Library is full. Delete a saved settlement, then save again." | Something is refused | `src/copy/en.js` |
| "That comment cannot be posted. If this is wrong, write to Support." | Something is refused | `src/copy/en.js` |
| "No versions yet." | An empty page | `src/copy/versions.js` |
| "Your shared page is up to date." | Something worked | `src/copy/sharing.js` |
| "This cannot be undone." | A question before a loss | `src/copy/en.js` |
| "A free account saves your settlements and opens every size." | Signing in | `src/copy/en.js` |
| "Your credits are low" | Subject of a mail | `src/lib/emailTemplates.js` |
| "SettlementForge: Living Worlds For Game Masters" | Description of a picture | `src/lib/seo.js` |

## 18 Spelling, signs, figures and dates

| What | Rule |
|---|---|
| Spelling | British, with -ize: colour, defence, grey, neighbour, traveller, organize, recognize. A key in the code keeps the spelling that it has; the page prints the British one. |
| Capitals | The first word and names, in a heading and on a button as in a sentence. No word is in capitals for weight. A label in small capitals is typed in ordinary letters; the style sheet does the rest. |
| Full stop | After a sentence. None after a name, a button, a heading, or a row that is no sentence. |
| Exclamation mark | None. |
| Dash | No long dash. A short one stands only between two figures: 75–400. |
| Colon | Between a name and its value, and before a list. |
| Semicolon | Rare. Mostly it should be a full stop. |
| Brackets | For what a reader may skip. Never for a rule or a price. |
| Quotation marks and apostrophes | Curly: “ ” and ’. A control named in a sentence stands in them, and so does what somebody in a settlement says. |
| "…" | Only for a wait. |
| "and" | Written out. "&" stands nowhere a reader sees it, not in a heading or a name either. A name that is stored with it keeps it; the step that prints it writes "and". |
| Figures | In figures wherever the reader counts, compares or pays: 3 settlements, 14 days. In a settlement's own text a number is a word. |
| Thousands | With a comma: 2,500. |
| Money | The sign, the figure, then the time in words: $5.99 a month. The sum that will be charged is the largest figure, and stands beside the control that buys. |
| Dates | 21 March 2027. In a narrow list the month may be cut to three letters. |
| Short forms | DM, NPC, PDF and AI. Every other one is written out. |

## 19 What is never written

| Not | Why |
|---|---|
| The machinery: engine, pipeline, generator, server, seed, token, cache, database | The reader forges a settlement. How it is done is the maker's business. The Privacy policy may name what the law wants named. |
| A pledge: always, never, forever, guaranteed, we promise | What is so is said once, as a fact, and holds as long as it is so. |
| Praise of the site: powerful, seamless, immersive, rich, unique | It cannot be checked, and every other site says it. |
| Another product, by name or by a nod | The site speaks for itself. |
| How long a wait will be | It is wrong for somebody. |
| What the site is not | Say what it is. |
| A text that an AI wrote, without a word on it | The page says so beside the text: "AI writes the enhancement. You can remove it." |
| Hurry or fear: last chance, don’t miss | A reader who is pushed stops trusting the rest. |
| Something the site cannot do today: a safety that is not proved, a control that is not there, a next step that cannot be taken now | The first reader who tries it stops believing the page. |
| Blame: invalid, illegal, you failed | Say what the entry has to be. |
| How a person looks, how old they are, how they talk, what they fidget with | That is for the DM to decide. |
| Districts and taverns of a settlement, and how its streets lie | There is no map yet that would hold them. |
| A real people, faith or country, a name out of a published setting, a slur | A settlement belongs to no world but the DM's. |

### Turns that say little

They read smoothly and leave nothing behind. Most come in when a draft is polished once too often.

| The turn | What to do |
|---|---|
| Not only one thing, but another | Say the other. |
| Three of everything | Name as many as there are. |
| A question, and the answer to it | Say the answer. |
| A colon that holds its breath: "The result:" | Say the result. |
| A tail with "-ing" that explains the sentence before it | Cut it, or make it a sentence that adds a fact. |
| A last line with a moral | Cut it. |
| Every heading of a page built alike, every entry with one shape | Let the matter decide. |
| "From cellars to rooftops" | Name the two things that matter, or one. |
| Delve, tapestry, testament to, nestled, bustling, vibrant, in the heart of | Name what is there. |
| Quietly, subtly, deeply, truly | Cut the word, and see that nothing is missing. |
| "Some say", "it is whispered" | Say who says it, or say it as a fact. |

## 20 A settlement's own text

One reader sees one line of a kind. A DM who forges ten settlements sees ten. A line has to hold for both.

- **It is true of this settlement.** A line speaks only of what stands there: the institutions it has, the crisis it is
  in, the road that reaches it. How a line says what it needs before it may be drawn is in
  [`content/SOP_POOLS_AND_CONDITIONS.md`](./content/SOP_POOLS_AND_CONDITIONS.md).
- **It gives a DM something to use at the table**: a name, a place, a reason, somebody who wants something.
- **It names things.** A barrel of salt, a bridge, a debt. Not a mood.
- **It gives the reason, plainly**: "because".
- **It stands in ordinary order.** Who, did what, then the rest.
- **Lines of one kind differ** in how they begin, how long they are and how they end. A few have nothing clever in them.
- **It speaks of prices only as the Services page does**, with the words of `src/domain/display/priceWords.js`.
- **It gives no figure** that no page of the settlement holds.
- **It says the same as every other page.** A fact is worked out in one place, and each page reads it there.
- **What people say** is marked as what people say, and what is true stands under "DM truth".
- **An enhancement tells the same settlement again.** It adds no fact, changes none, and can be taken off. It wears slate, a
  colour that nothing else wears, so that a reader sees which text an AI wrote.
- **Names are printed as the site prints them.** The settlement goes by its own name, an institution by the name in the
  Compendium, a person by the whole name at first.

| The site says | Why it holds | File |
|---|---|---|
| "Nobody wants to pay for guards until there's trouble." | A person's view, in a person's words. | `src/data/voices/saidLines.js` |
| "The cats are fed at common expense, because of the rats." | A thing one can see, and its reason. | `src/data/readyLines/income.js` |
| "Nothing big has ever happened here, as far as anyone knows" | Plain, where there is nothing to tell. | `src/generators/narrativeText.js` |
| "{settlement} is closed because of the sickness, and the guards turn back travellers and traders." | What the party meets at the gate, and why. | `src/data/dossierStateProse/defense.generated.js` |

## 21 Where the words live, who guards them, and the list before they go out

### Where they live

| Words | File |
|---|---|
| Most pages: messages, errors, signing in, the Account, the Library, the Gallery | `src/copy/en.js` |
| The home page | `src/copy/landing.js` |
| Pricing | `src/copy/pricingPage.js` |
| The pages that change a settlement | `src/copy/townPages.js` and `src/copy/townFit.js` |
| Sharing | `src/copy/sharing.js` and `src/copy/shareSettings.js` |
| Versions, and Undo | `src/copy/versions.js` and `src/copy/undo.js` |
| Private messages | `src/copy/privateMessages.js` |
| The foot of every page | `src/copy/footer.js` |
| The mails | `src/lib/emailTemplates.js` |
| The Guide | `src/components/HowToUse.jsx` |
| Terms, Privacy, Refunds | `src/components/legal/` |
| How a stored name is printed | `src/domain/display/printedNames.js` and the files beside it |
| A settlement's lines | `docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`, `src/data/` and `src/generators/` |

A file whose name ends in `.generated.js` is made by a script from its source. Change the source.

### Words that are held

These are read by the owner of the site before they change, even by a comma: prices, plans and what they hold; the
legal pages; what a shared page shows and hides; signing in, passwords and the end of an account; what is recorded
about a reader, and how to stop it.

### What a machine checks

| It holds | Test |
|---|---|
| No long dash and no exclamation mark; no rulebook's own terms | `tests/copy/voiceMechanics.test.js` |
| No key, code or placeholder on a page | `tests/copy/proseLeak.test.js` |
| No machinery, no forecast of a wait, no "we", no old word for a new one | `tests/lint/appVoice.walker.test.js` |
| One spelling for each word | `tests/lint/oneSpelling.walker.test.js` |
| British names, services, contacts and labels | `tests/copy/houseNamesBritish.test.js`, `tests/copy/serviceNamesBritish.test.jsx`, `tests/copy/contactDescBritish.test.js`, `tests/copy/siteLabelsBritish.test.js` |
| One address for Support | `tests/copy/oneSupportAddress.test.js` |
| No word in green | `tests/lint/noGreenWords.test.js` |
| A settlement's line speaks of nothing that may not be there | `tests/lint/presumedThings.walker.test.js` |
| The Guide names each control by the words on it | `tests/components/doorsGuideHowToUse.test.jsx` |
| Every example in this part stands in its file | `tests/docs/brandAndStyle.test.js` |

What no machine checks: whether it is true, whether it is needed, and whether it is clear.

### Before words go out

- [ ] Each sentence is one of the six kinds, or stands where an instruction or an invitation may stand.
- [ ] It is true for everyone who can see it: signed in or not, with each plan, on a phone.
- [ ] Nothing on the page says it already.
- [ ] The word for each thing is the one in chapter 16.
- [ ] A control is named by the words that are on it today.
- [ ] A failure says what did not happen, and what to do.
- [ ] Read aloud once. Where the voice trips, the sentence is wrong.
- [ ] Shown to someone who has not seen the page. What they ask is what is missing.
- [ ] A held word has been read by the owner.
