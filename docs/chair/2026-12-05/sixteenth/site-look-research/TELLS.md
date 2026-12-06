# TELLS: the signs that a page was put together by a machine (version 1)

Written 2026-12-06 00:15 UTC by the sixteenth chair. Version 1 rests on the house design law and on what the chair knows of the trade. Reading pass R4 checks it against what practitioners name; every later change is marked with its version.

## 0. What this is for

The owner, 2026-12-05 23:57 UTC: "And make sure to avoid and remove any of the tell tell signs of being constructed by AI."

The chair reads that as the pages a visitor sees, in the dossier and on the rest of the site: how they are laid out, how they are dressed and how they are worded. It is not read as an order about the repository's working record.

Two things this list does not do.

- It removes no honest record of how something was made. The realm video carries a provenance manifest that a test pins; that stays. Where a picture or a film was made with a model, the site goes on saying so wherever it says so today.
- It adds no claim of hand making that is not true. A page that stops looking machine-made by claiming a workshop it does not have is worse than the page it replaced.

## 1. How a tell is counted

A count is a candidate. A tell is a candidate the eye confirms on the capture. Three instruments, always in this order:

1. **The source scanners** (`tests/design/deepCraftKillList.test.js`): rounded corners, shadows, off-palette colour literals and tinted callouts over `src/components`. They exist, they are frozen, their ceilings only fall.
2. **The rendered counter** (`tools/tells.cjs`): one tool for every page in the study, ours and theirs, run on the live page at 1440 and at 390. It prints the D counts and the W counts below with up to five examples of each.
3. **The eye**: the inspector, then the chair, on the capture opened as an image. The E marks below have no counter. The eye also strikes a candidate that is not a tell (three real things in a list are a list; a generator's proper name in capitals is a name).

The counter is run on the other sites too. That gives the reading its ground: which of these devices are simply what commercial sites of this trade carry in 2026, and which mark a page as assembled from a template.

## 2. The list

### S. The skeleton of a page (the eye, E1 to E5)

| id | the tell | how it is seen |
|---|---|---|
| E1 | The template run: a centred headline with two buttons, then three or six feature cards, then picture and text rows that swap sides, then a row of praise, then price cards, then a list of questions that fold, then a band asking you to start, then a deep footer | four or more of these in that order on one page |
| E2 | The uniform card grid: every item the same card of glyph, title and two lines | by eye, with `uniformGrids` and `uniformGridMax` |
| E3 | Every section built alike: a small label in capitals, a heading, one sentence under it, a grid | three or more sections in a row |
| E4 | A picture that tells nothing: glow, shapes, a tilted screenshot, where the real output could stand | by eye |
| E5 | The same skeleton as the page before, whatever the page is for | by eye, across a site's captures |

The house law names E1 already: "hero / three cards / feature rows, containers inside containers" (ORGANIC_CRAFT).

### D. Devices on the rendered page (the counter)

| id | the tell | counter field | house law |
|---|---|---|---|
| D1 | Rounded cards | `roundedBoxes` (a filled or bordered block of 120 by 48 or more, corner 6px or more; controls counted apart as `roundedControls`) | kill list: card radii |
| D2 | Drop shadows | `shadows` (inset-only apart) | "print has no z-axis"; only a true overlay may cast one |
| D3 | Gradient fills and gradient text | `gradients`, `gradientText` | a feather over artwork is the one allowed seam |
| D4 | Pills, chips and badges | `pills`, `pillButtons`; the "?" pills apart as `qPills` | the chip law |
| D5 | Tinted callout boxes | `callouts` (tinted fill and a coloured left edge together), `tintedBoxes` | kill list: tinted callouts |
| D6 | Coloured left stripes | `leftStripes` | none yet; the dossier roadmap refuses them |
| D7 | Bars, gauges and rings for what is not progress | `bars`, `barLike` | the size gauge on Create is the one named instrument |
| D8 | Library glyphs and emoji as illustration | `svgBig`, `svgDisplay`, `iconFont`, `smallIconImgs`, `emoji`, `emojiKinds` | a named tell at display size; house marks are hand-drawn |
| D9 | Containers inside containers | `nestMax`, `nest3plus`, `boxes` | "containers are the residue of failed typesetting" |
| D10 | Everything centred | `centredBlocks` of `textBlocks` | none yet |
| D11 | Small labels in spaced capitals; false small caps | `capsLabels`, `smallCapsRule` | false small caps are banned |
| D12 | One sans-serif at many sizes, or too many faces | `fontFamilies`, `fontFamilyCount`, `fontSizeCount` | one text serif, a display face from about 24px |
| D13 | Motion by reflex | `animated`, `transitions` | the closed vocabulary: settle, reveal, scrub, none |
| D14 | Grey text that fails contrast | `lowContrast` of `contrastChecked` | 4.5 to 1 body, 3 to 1 large, at the worst pixel |
| D15 | Phone targets under 44px | `tapSmall` of `interactive` at 390 (`tapSmallInline` apart) | 44 to 48px |
| D16 | Controls with no name | `noName` | instruments are accessible |
| D17 | Glass: a blurred backdrop, a floating blurred header | `glass`, `stickyBars` | none yet |

### W. Wording (the counter on the page's own text, then the eye)

| id | the tell | counter field |
|---|---|---|
| W1 | "Not just X, but Y"; "it's not X, it's Y"; "more than a" | `notJust`; `xNotY` for the short form |
| W2 | Three by reflex: three adjectives, three verbs, three one-word sentences | `triadWords`, `triadSentences`; the eye strikes real lists |
| W3 | Stock words: seamless, effortless, elevate, unleash, unlock, empower, powerful, intuitive, immersive, stunning, ultimate and the rest of the counter's list | `stock` |
| W4 | A sentence that says what the section holds: "Here's everything you need" | `signpost` |
| W5 | A closing line that sums up: "In short", "Ultimately", "The result?" | `closers`, `colonReveal` |
| W6 | "Whether you're a ... or a ..."; "Ready to ...?"; "Get started in seconds" | `whether`, `readyTo` |
| W7 | Counts replaced by fog: countless, endless, "and much more" | `vague` |
| W8 | The cheerful machine: "Oops!", "Awesome!", "You're all set" | `botVoice`, `exclamations` |
| W9 | Benefit talk in place of the thing: "helps you", "lets you", "makes it easy", "in seconds", "to life" | `benefit` |
| W10 | Dashes as breath: long dashes through the copy | `emDashes`, `spacedEnDashes` against `words` |
| W11 | Every heading and button in Title Case; headings that end in a colon | `headingsTitleCase` of `headings`, `buttonsTitleCase` of `buttons`, `headingsColon` |
| W12 | "No sign-up. No card. No catch." | `noNo` |
| W13 | Helper text that repeats its label; a tooltip that repeats its button | the eye |
| W14 | In-world words and software words mixed in one line | the eye, against the four registers of BOUND_BOOK |

Words of the fiction are not stock words. "Realm", "journey" and "ledger" name things this product has. The eye strikes them when they name the thing and keeps them when they only decorate.

### B. Behaviour and states (the eye, E6 to E12)

| id | the tell | how it is seen |
|---|---|---|
| E6 | The main path is dressed and the edges are stock: empty, error, loading, not found, signed out, phone | each state captured and compared with the page it belongs to |
| E7 | A control and a display cannot be told apart at a glance | by eye |
| E8 | The phone page is the desktop page folded, not composed | the 390 capture |
| E9 | Left-overs: filler text, a default title or description, a default share picture, a wrong year, "coming soon" | `title`, `metaDescription`, and by eye |
| E10 | Praise nobody gave: invented quotes, stock faces, "trusted by 10,000" with no source | by eye; every figure on a page must have a source in the code |
| E11 | Links and buttons that go nowhere; a search that does not search | by pressing them |
| E12 | Legal pages that read as a form letter with the names filled in | by reading |

## 3. What the owner has ruled and stays

These are counted and reported, and are not treated as faults: the purple launch skin; the "?" pills; the Crisis tab's black and red; the criminal services' band. The protected delights of BOUND_BOOK stand too: the gold letter-circle avatar, the flags pill, the footer's maker's mark, the italic serif taglines, the painted artwork, the muted-gold register.

If a ruled thing reads as a tell on the capture, the chair says so to the owner in the roadmap's list for him. The chair does not remove it.

## 4. The census

Each bucket adds two files.

- `tells.jsonl`: the counter's line for every captured page and width, as printed.
- `tells.tsv`: one row per page and width, columns `file site page_type width` then the D and W fields above, then `E_marks` (the E ids the inspector saw on the capture, or `none`) and `struck` (candidates the eye struck, with the reason).

For our own site the census also lists, word for word with file and line, every place a page says how the product or its pictures were made.

## 5. What a count leads to

The roadmap sets a figure for each page of ours and each tell: today's count, the count after the work, and the guard that holds it. The source scanners' ceilings go on falling. A wording scanner joins them with its ceiling frozen at the day's count. A sample page shows zero before any live page moves.
