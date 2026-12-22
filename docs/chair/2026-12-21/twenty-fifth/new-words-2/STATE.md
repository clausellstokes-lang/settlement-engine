# NEW WORDS 2: STATE

- Lane `lane/new-words-2-2026-12-21`, cut from `lane/words-base-2026-12-21` at
  `7d322e6ac9b0323df414b41bdc564c7ddb589a20`.
- The list: rows 1 to 44, 70 and 71 of `second-pass/sheet-1.json`, 46 rows.
- Counts: built 46 (one of them, row 24, less its second title), elsewhere 3 lines, held 7 rows.

## THE TABLE

| row | commit |
| --- | --- |
| 1 | 34417b6275 |
| 2 | 34417b6275 |
| 3 | 0a45f27e3a HELD |
| 4 | d8eb0ddd2f |
| 5 | 53d75e94c2, 30ed222616 |
| 6 | 53d75e94c2 |
| 7 | 34417b6275 |
| 8 | 8c9c4d8f84 |
| 9 | d8eb0ddd2f |
| 10 | 7b19bbe0b5, b3e6a6965c |
| 11 | 449dc407f8 HELD |
| 12 | e4a313fed6 HELD |
| 13 | 520df302a3 |
| 14 | 520df302a3 |
| 15 | 520df302a3 |
| 16 | 520df302a3 |
| 17 | 520df302a3 |
| 18 | 520df302a3 |
| 19 | 520df302a3 |
| 20 | 520df302a3 |
| 21 | 520df302a3 |
| 22 | 520df302a3 |
| 23 | a88068ce87 HELD |
| 24 | 520df302a3 |
| 25 | 5dbe8def04 |
| 26 | 26e1cb9e27 |
| 27 | 26e1cb9e27 |
| 28 | 26e1cb9e27 |
| 29 | 26b75ad0e9, 299b99ccf7 |
| 30 | dfd9f7ace2 HELD |
| 31 | 5dbe8def04 |
| 32 | 5dbe8def04 |
| 33 | 5dbe8def04 |
| 34 | fa958aed9e HELD |
| 35 | 9c0d8ba05b HELD |
| 36 | 26e1cb9e27 |
| 37 | 26e1cb9e27 |
| 38 | 26e1cb9e27 |
| 39 | 26e1cb9e27 |
| 40 | 5dbe8def04 |
| 41 | 26e1cb9e27 |
| 42 | 3160de0d66 |
| 43 | 3160de0d66 |
| 44 | 3160de0d66 |
| 70 | 15ff4341ae |
| 71 | cdefd0a0fb |

## NOT BUILT

- Row 24, one part: the title "Stress and stability" of the Compendium's section "takes the new name of its section", and
  no sheet up to 3 names it. The title stands as it was (`src/lib/seoCompendium.js`, key `stress`), in row 15's form.
  Smallest answer proposed: "Crisis and stability", on the section, its tab and the Guide's list in one row.

## ELSEWHERE

- "Think this is wrong? Feedback & support." (row 27): `src/copy/en.js:1182` (the share text's refusal);
  `supabase/migrations/195_civility_guard_and_public_identity.sql:320, 370`; `221_gallery_comment_replies.sql:258, 314`.
- "Stress and stability", "Each stress, its severity, and how stresses combine." (row 24): `src/components/HowToUse.jsx:317`;
  the section's own name: `src/components/CompendiumPanel.jsx:71`, `src/components/compendium/CatalogTabs.jsx:327`.
- "Feedback & support" as a name (row 27): `src/components/admin/AdminDirectMessageDialog.jsx:13, 19, 25, 31`.

## HELD (for the second reader)

- `0a45f27e3a` NEW WORDS 2: the Gallery's line on importing, on the home page (row 3, plans)
- `9c0d8ba05b` NEW WORDS 2: the First Hundred grants no chair and no plan (row 35, plans)
- `fa958aed9e` NEW WORDS 2: the Covenant's last line (row 34, consent)
- `dfd9f7ace2` NEW WORDS 2: the plate's last line goes (row 30, consent)
- `449dc407f8` NEW WORDS 2: the title on the card of the bare address (row 11, share)
- `e4a313fed6` NEW WORDS 2: the refund policy's search line (row 12, money)
- `a88068ce87` NEW WORDS 2: a shared settlement's line, in both heads (row 23, share)

## STORED

- None: no row's words are written into a settlement when it is forged.

## FOR STRIKING (gaps closed with the smallest thing)

- Row 23: a shared settlement with a figure and no size: "{name}, a settlement of 640 people. Forged and shared on
  SettlementForge."; with a size and no figure: "{name}, a town. Forged and shared on SettlementForge."
- Row 24: the same sentence on the Compendium page's own head follows ("faiths, crises, and calamities").
- Row 15: the front page's own head follows ("Compendium", then the site's name), as the row says it reads.
- Row 26: the rule before the section goes with it. A full Hall still says so to everyone.
- Row 5: a broken faith pact picked for the war's place is tagged "betrayal"; picked for the faith's place, "faith".
- Row 10: "Close" stood in the corner of the box; on a phone it lay under "Open {name}" (see the old picture). The two
  stand in one line now, "Open" first.
- Row 42: the page after a purchase loses its own tone, which was the same gold.

## CHOICES NOT BUILT

- Row 70 is the tab's title. The site's pass still writes the general DESCRIPTION over a shared settlement's own in the
  page's head after it loads (the crawler's head, served first, is right).
- Row 29: the hairline inside the plate is still the old dark register's pale one.

## THE TESTS RE-AIMED

Sentences, each in its row's commit: `landingProseGrounding`, `homeLanding`, `landingNarrationGrounding`,
`landingChronicleTagCategory` (one loose word became three, each over its own events), `seo`, `seoCompendium`,
`doorsCuresSearchLines`, `compendiumSectionRoutes`, `compendiumHubs`, `prerenderRoutes`, `injectGalleryMeta`,
`terrainReaderRouting`, `terrainReadSingleSource` (the two heads read no terrain now, in any spelling), `firstHundredPage`,
`firstHundredGrammar`, `foundersHallPage`, `foundersHallGrammar`, `chairPlateInPlace`, `buttonInkBlot`,
`wordsBuildC.pins` (rows 2812, 2817, 2827), the pin `hall-words.txt`, the two stored pages `foundingWorlds.*.html`.

SIGNED BY THE SEAT, counts, each alone in its commit:
- `5a8972a720` NEW WORDS 2: the count of rounded corners falls by the one that went (row 10)
- `1d2b4d2255` NEW WORDS 2: the count of raw colours falls by the two that went (row 10)
- `f2f5509ea4` NEW WORDS 2: two ceilings of un-anchored negatives fall (row 23)

New: `tests/lib/founderChairSendRefusal.test.js` (28), `tests/ui/galleryTitleContract.test.jsx` (70),
`tests/ui/savedSettlementTitleContract.test.jsx` (71), a case in `foundersHallPage` (26). Each was red before its cure.

## RED ON THE BASE BEFORE ANYTHING WAS TOUCHED (and red still, not mine)

- `vendorPdfLazy` (6); `phoneChromeFloor.census` (3: /feedback has no row; /settlements and the shell; the walk's floor
  of 1192, which read 1182 and reads 1179 since row 29); `voiceMechanics` (1); `deepCraftKillList` (shadows, rgba);
  `foundersHallGrammar` (f) (it looks for the old dialog); `terrainReaderRouting` (2, the detail's meta line);
  `terrainReadSingleSource` (1, GalleryDetail); `homeLanding` (2, the exact forge); `landingFixtureFreshness` (2);
  `createFirstScreen.guards` (2, the stored pages); `docCounts` (1); `contractTestAntiVacuity` (1);
  `negativeAssertionAnchor` (3); `sovereigntyLightingContract` (2); `partyLinkView` (1).

## PICTURES (`pictures/`, the old beside the new, or above it where the picture is wide)

- Rows 8, 10, 29, 42, 43 and 44, at 1440 and at 390. Row 8 has no picture at 390: the home page draws no Realm there.

## RESUME PLAN

1. The whole list is built. A struck row is taken back by its number: the table gives its commit.
2. Row 24's second title waits for the section's new name.
3. The held commits wait for the second reader.
