# The other printed books, the guide and the registers

Read from the code, before anything was built; nothing was run. HEAD: the export as it is on the joined copy.

================================================================
0. WHAT BITES THE BUILDER FIRST
================================================================
- No other document on the site imports the dossier's theme, primitives or sections. A theme change touches the dossier only.
- **Tests that WILL FAIL on the draft as it stands:**
  - tests/docs/brandAndStyle.test.js: 16 table rows, see section 2.
  - tests/pdf/printPaletteContract.test.js: `palette.card` must be L.CARD and is now PAPER; `palette.cool` must be L.BLUE and is now '#2C2210'. `ink` still equals the token, and gold/good/bad are at or darker than theirs.
  - tests/components/freeFieldGlyphNotice.test.jsx:385 (N8): it demands that theme roles `caption` and `sub` are Nunito. The draft makes both Lora (theme.js:122,132). The role table in the comment at src/pdf/lib/fontCoverage.js:89-91 also becomes wrong.
  - tests/build/brandDerivatives.test.js "the dossier cover mounts that seal beside the title, and small at its foot": expects exactly 2 images, widths [44,14].
  - tests/design/organicLogo.test.js:84-89: Cover.jsx must hold `<Image src={BRAND_SEAL_PNG}` twice (the draft has it once, Cover.jsx:197) and `{HOUSE_MOTTO}` (kept, :200).
  - tests/pdf/restoredSubsections.test.js:448-450 (B4): the cover must print "Free preview" for an anonymous export and "Founder edition" for a founder. The draft's Cover takes both props (Cover.jsx:128) and prints neither.
- **A free export loses its mark.** HEAD's cover prints "Free preview. Forge your own at settlementforge.com" when isAnonymous. That is a product rule, not decoration; it must be put back, with the founder and "Narrated" words.
- tests/pdf/coverFootApart.test.js: wants the texts 'SettlementForge', 'Campaign' and 'Printed <date>' as three separate texts in one row on the cover, at least 5.5 pt apart, inside `page.box.paddingRight`. The draft prints Campaign and Printed as ledger rows, so expect red.
- restoredSubsections calls `Cover({...})` as a plain function, so Cover must stay free of hooks.
- tests/ui/frozenExportRightsFloor.test.jsx:352: options of the $2.99 download `toEqual({ isAnonymous: false })`. Adding sheet size or paper to that call breaks it; use defaults inside generateSettlementPDF instead.

================================================================
1. OTHER DOCUMENTS
================================================================
**Imports of src/pdf/theme.js, primitives/*, sections/* from outside the SettlementPDF tree**
- From src/: NONE.
- Who imports the entry (SettlementPDF.jsx):
  - src/utils/pdfRender.worker.js:48
  - src/utils/generateSettlementPDF.js:238 (main-thread fallback)
  - scripts/census/sameness-census.render.census.jsx:46
  - scripts/review/readerCorpus.mjs:995
  - scripts/audit/soak-review/renderHarness.mjs:80
- Read as TEXT:
  - scripts/generate-custom-content-manifest.mjs:35 parses theme.js font `src:` lines. Adding or removing a face moves the generated character table; its --check runs in `npm run check`.
  - scripts/lib/writer-reach-scan.mjs:96 lists the SettlementPDF.jsx path.
  - scripts/census/sameness-census.classes.json (about :29-168) keys many rows by src/pdf/sections/*.jsx and lib/headlines.js. Moved or removed captions can orphan rows.
- Tests that import theme.js: tests/pdf/defenceChapterOnTheBarePage.test.jsx:15, statePrintParity.test.jsx:28, printPaletteContract.test.js:17, tests/ui/supplyInk.test.jsx:29.
- Tests that read theme.js as text: tests/pdf/fontRegistrationParity.test.js:32,70; tests/build/fontsAndMeta.test.js:43,118; tests/domain/customContentCharset.test.js:73,132; tests/components/freeFieldGlyphNotice.test.jsx:76,385; tests/lint/relationshipEdgeCriminalNetwork.test.js:64,125,135.

**Importers of src/pdf/lib and variants (the draft changes no tracked file there)**
- src/foundry/journalPages.js:31,35,43,58,59,64; src/foundry/generateFoundryModule.js:18
- src/components/settlement/ExportSheet.jsx:30 (variants)
- src/components/edit/CardEditorDialog.jsx:205 (fontCoverage)
- scripts/review/readerCorpus.mjs:542
- If the draft's extra pages are added through variants.js, Foundry and ExportSheet see them too.

**Each document**
| Document | Engine, own style | Effect of the new theme |
|---|---|---|
| Campaign PDF, src/utils/generateCampaignPDF.js | jsPDF, A4 only (:822), 14 mm margins, own palette (INK, PARCH, TAN, GOLD [160,118,42]); Lora via src/utils/jsPdfBookFont.js:53-55 | None. It keeps the old gold on parchment. Its comments "Colour palette (matches settlement PDF)" and header :13 "Same visual language as generateSettlementPDF.js at a higher altitude" become false. |
| World Book, src/utils/generateWorldBook.js | jsPDF A4 (:486), own palette (about :52-57), cover with a double gold frame (about :282-303); modes 'dm' and 'player' | None. Its header forbids mixing engines with src/pdf. The 'player' mode is the only players' file; no other handout export was found. |
| Foundry, src/foundry/* | Markdown journal, no style sheet | None, unless lib/ or variants.js change. |
| Share card src/lib/shareImage.js; map picture src/lib/realmMapExport.js:91; src/lib/mapThumb.js | canvas | None. |
| Browser print | `@media print` at src/styles/siteWash.css:220,615,640,675; siteLate.css:319,565; paperPop.css:51; footerStrip.css:20; dossierRail.css:230; src/components/organic/sectionList.css:75; samples/look/look-rail.css:132; look-f3.css:70; also src/lib/chromeInsets.js:197 and topPicture.js:278 (beforeprint) | None. No `@page`, no `window.print(`. |
| Mails | plain text; supabase/functions/send-email/index.ts:75-80 ("{settlementName} ({tier}) is exported as a dossier.") and :141-145 | None. |

- Campaign PDF and World Book are called from src/components/settlements/CampaignFolder.jsx:8-17,144,163. After the change the site prints two looks: dossier new, the two campaign books old.

**Wiring for the new choices (US Letter, Plain paper)**
- src/utils/generateSettlementPDF.js destructures its options (:275 onward; isFounder :303, isAnonymous :310) and builds `props` by hand (:391-392). `sheetSize`, a paper switch and `extraPages` must be added there or they are dropped. The worker forwards props whole.
- Dossier callers:
  - src/components/SettlementDetail.jsx:444 (`handlePdfExport(variant, useAi)`)
  - settlements/SettlementCard.jsx:193
  - generate/ExportDraftButton.jsx:69
  - SingleDossierSuccessPage.jsx:206-207
- ExportSheet's `onExport(variant, useAi)` has no place for size or paper.
- The draft has `sheetSize='A4'` and `extraPages=null` on SettlementPDF. It has NO plain-paper switch: the leaf, cover and title pictures always draw.
- For Letter, the draft's sheet.page, RunningHead and Foot still take page.A4 margins; no reader of `page.letter` was found in the parts read.

**Left-overs in the draft against the stated look**
- Timeline.jsx:59 has a 2 pt vertical bar at the left. Timeline is in the export behind `showTimeline`.
- Institutions.jsx:119-126 still draws a round coloured dot in its category head (I did not check that it is mounted).
- FaithWar.jsx:61 has a bordered box with a ground and radius; :286 "TREATIES" and :396 "REALM PANTHEON" are typed in capitals.
- Bars with old swatch '#F0E8D8': BarMeter.jsx:42, Visuals.jsx:35,142.
- `(bullet)` bullets in palette.gold (now red): FaithWar :342,420; Relationships :332.
- Relationships.jsx:353,372-375 keeps the ten tie colours (blue, violet and so on; green replaced). tests/lint/relationshipEdgeCriminalNetwork.test.js guards that shared table.
- Links between entries (EntityRef.jsx:48-52) are palette.gold, so now red and bold.
- `palette.ai` stays slate (theme.js:38): AIAppendix and every "Narrated" mark.

================================================================
2. docs/BRAND_AND_STYLE.md
================================================================
**The chapter, lines 1645-1677. Mark after each line: F = the draft makes it false, T = stays true**
```
1645 ### The printed dossier
1647 The PDF is a small book on cream paper, drawn by `src/pdf/`. Its colours are the site's, made darker where a thin ink would
1648 fade in print.                                                                                   F (vellum; label red is the site's own)
1650 | What | Value | Rule | File |
1652 | Name on the cover | 56 pt | `fontFamily: 'Lora', fontSize: 56, fontWeight: 700` | `src/pdf/theme.js` |        F: 46
1653 | Contents, a large head | 28 pt | `fontFamily: 'Lora', fontSize: 28, fontWeight: 700, color: palette.ink, lineHeight: 1.2` | theme.js |  F: 22 / 1.15
1654 | Head of a chapter | 16 pt, its number in gold before it at 10 pt | `fontSize: pt['16'] }}>{val(title)}` `marginRight: 8, fontSize: pt['10']` | `src/pdf/primitives/Dense.jsx` |  F: no number; type.page_head (Dense.jsx:64), double black rule under it (:67-68)
1655 | Section | 18 pt | `fontFamily: 'Lora', fontSize: 18, fontWeight: 700` | theme.js |   F: 14.5
1656 | Part of a section | 12 pt, 800, gold | `fontFamily: 'Nunito', fontSize: 12, fontWeight: 800, color: palette.gold` | theme.js |  F: Lora 14.5, 700, ink
1657 | Running text | 10 pt, line 1.45 | `fontFamily: 'Lora', fontSize: 10, color: palette.second, lineHeight: 1.45` | theme.js |  F: line 1.5
1658 | Longer prose | 10.5 pt, line 1.55 | `fontSize: 10.5, color: palette.second, lineHeight: 1.55` | theme.js |  F: 10 / 1.5
1659 | Label | 8.5 pt | `fontFamily: 'Nunito', fontSize: 8.5, color: palette.muted, fontWeight: 700` | theme.js |  F: 8 pt, red, capitals
1660 | Smallest print | 8 pt | `'6.5': 8, '7': 8, '7.5': 8` | theme.js |  F: the test still passes, because `'7.5': 8.8` contains `'7.5': 8`; the head's tab names print at 7.4 pt (PageChrome RunningHead)
1661 | Margins on A4 | above 51 pt, below 62 pt, sides 45 pt | `size: 'A4',` `marginTop: 51, marginBottom: 62, marginH: 45` | theme.js |  F: 58 / 46 / 54
1662 | Margins on US Letter | above 51 pt, below 62 pt, sides 48 pt | `size: 'LETTER', marginTop: 51, marginBottom: 62, marginH: 48` | theme.js |  F: 51 / 46 / 48
1663 | Body ink | `#3D2B1A` | `second: '#3d2b1a'` | theme.js |   F: #2C2210
1664 | Quiet ink | `#6B5340` | `muted: '#6b5340'` | theme.js |   F: #5C4630 (#6B5340 is now `faint`)
1665 | Gold | `#A0762A` | `gold: '#a0762a'` | theme.js |   F: no gold; the key `gold` now holds #8B2E2E
1666 | Red | `#8B1A1A` | `bad: '#8b1a1a'` | theme.js |   F: #8B2E2E, equal to the site's --oc-rubric (src/styles/organicVars.css:20)
1667 | Lines | `#E0D0B0` | `border: '#e0d0b0'` | theme.js |   F: #B09C70
1668 | Paper | `#FFFBF5` | `CARD: '#FFFBF5'` | `src/design/tokens.js` |   F as a statement (#F5EBD3 / vellum); the test still passes, tokens.js holds CARD
1670 From the second page on, the settlement's name stands at the upper left and "Settlement dossier" at the upper right,
1671 "SettlementForge" and "Page 3 of 12" at the foot. The cover has the name in capitals, made smaller until it fits, with
1672 "Settlement dossier" over it and the seal beside it. At its foot stand the seal once more, small, the settlement's emblem, a line for
1673 the campaign and the day of printing. The print keeps its own darker red, and has cards with a thick line at the left that
1674 the site does not have. There is no green in print.
1676 What carries over: fonts, inks, hairlines, red labels, the double line under a sum. What does not: paintings, blots, torn
1677 edges, everything that can be pressed.
```
- 1670-1674 is F except "There is no green in print" (T). Draft instead:
  - Head: name at the left, "name (middle dot) page, continued" from a page's second sheet, file tabs at the right.
  - Foot: seal, SettlementForge, "Page n of m".
  - Cover: name neither in capitals nor shrunk; seal once, at the foot, 46 pt high, name and motto beside it.
  - The settlement's emblem moves to the title sheets.
  - Printed and Campaign are ledger rows.
- 1676-1677 is F: paintings, a torn paper edge and pressable tabs now exist.

**The machine check of the table** (I compared each rule string with the files): the strings of 1652-1659, 1661 (second half), 1662-1667 no longer stand. 1660, the first half of 1661 and 1668 still do.

**Other lines on the PDF or print**
- 94: motto, "The foot of the printed cover | In small type, in the middle | src/pdf/sections/Cover.jsx". F: at the left, beside the seal, Lora 10 (Cover.jsx:200).
- 108: seal.png "...and the printed cover: beside the name and small at the foot". F: only at the cover's foot, and now in every page's foot at 16 pt (PageChrome.jsx:21).
- 142: "Seal in the print | 192 px | `PDF_SEAL_PX = 192`". T.
- 157-159: "One mark is enough in one view", a seal rule; note that the seal now stands on every sheet.
- 429: "Whatever leaves the screen: a printed page, a PDF, a mail, the card of a shared link." (light look). T.
- 510: "It is one red, `--oc-rubric`. A darker one, `#8B1A1A`, belongs to the print and is drawn on no page." F: the print now uses the one red.
- 543: "Each family has a TTF twin in `public/fonts/` for the printed dossier". T.
- 688: "Where a value is missing, the site prints the long dash held as `EMPTY_VALUE`..., the print and the table of plans on Pricing a shorter one." Not touched by the theme.
- 980, 1186: the edit mark and the bookmark are "not printed" (browser print). T.
- 1459-1463: "A page on paper": "Paper is light... The good way to print a settlement is its PDF, in section 9." T.
- 1559: "A painting under a page is at most 430 KB as WebP. The three of the sizes are at most 310 KB." Site pages; nothing covers print pictures, so a new line is needed.
- 1679-1683: Foundry. T.
- 1810: "The PDF | src/pdf/theme.js". T.
- 1879: "Printed once, if anybody might print it." T.
- 1980: "The same thing has the same name on every page, in the Guide, in the mails and in the print". T.
- 2066: "Print | The words of the page."
- 2090: "A label in small capitals is typed in ordinary letters; the style sheet does the rest." FaithWar's typed TREATIES and REALM PANTHEON contradict it.
- 2100, 2105: "and" written out; dates and the short forms DM, NPC, PDF, AI. Not touched by the look.

**Tests that hold the guide: tests/docs/brandAndStyle.test.js**
- "quotes rules that stand in the files it names, with the numbers they hold": every What|Value|Rule|File row; case-sensitive substring after collapsing spaces; every number and hex in Value must also be in Rule.
- "names no colour that its tables do not hold": #F5EBD3, #B09C70, #5C4630 and #2C2210 each need a table row before prose may name them.
- "names only files that exist"; "gives every picture its size" (File|Size rows read with sharp).
- "names every painting that lies under a page ... within the weight".
- "is written as the site is": no long dash, British spelling, -ize.
- The prose lines 94, 108, 510, 1647-1648 and 1670-1677 are held by NO guide test; change them by hand.
- scripts/mutation-sweep.sh:2326-2331 plants `font-size: 32px` in siteGrammar.css; unaffected.
- tests/pdf/printPaletteContract.test.js holds "at or darker than the site". Its header calls the palette tuned for "white stock"; reword with the change.

================================================================
3. REGISTERING PICTURES
================================================================
**Where a file goes decides the duty**
- scripts/ai-media-provenance.json with tests/build/aiMediaProvenance.test.js covers MEDIA_ROOTS (:118-124): public/backgrounds, public/brand, public/evolution, public/media/journey-legs/bg, public/videos.
- public/textures, public/fonts, public/landing-maps and any NEW directory (for example public/pdf) are not walked.

**A. Leaves of vellum made by arithmetic** (leaves.py beside this file: numpy/PIL, seeds; 87-98 KB each)
- Not AI: no credit and no register row.
- Keep them OUT of the media roots. A row there must be present, absent or n/a, and n/a is pinned to 23 files.
- Notice wording precedent: textures/paper-grain-*, "ours, from a seeded generator".

**B. A picture composed from a painting the site already has plus such a texture**
- It stays AI-generated media and carries the credit of its painting. Rule and precedent: register `_derived_marks` (:30), "so no shipped pixel of the master's art is unrecorded, even where the walker's roots do not reach".
- The draft's six (cover-town, cover-map, four title-*) carry NO credit: `strings` finds no xmpmeta. Each has one painting as its source, so one source per row fits.
- Exact row, modelled on public/backgrounds/compendium/tiers.webp (register :1312): origin "higgsfield:google-image@<date>", markers "present", master, job, model, agent, generated, credit "Made with Google AI", require ["<x:xmpmeta", "trainedAlgorithmicMedia", "NOT a C2PA manifest", "Made with Google AI", <job id>], forbid ["urn:c2pa"], derived_from, derived_by.
- If the credit is injected by our script, also mapped_by and restored:<date>, with `sfp:restoredOn="<date>"` in require (as public/brand/seal.png).
- Order of work: add the row with markers "absent" and its `restored` date; run `node scripts/inject-ai-provenance.mjs` (jpg, webp, png, mp4; refuses rows not "absent"); set it to "present". Alternative for a sharp re-encode: `.keepMetadata()`.
- Numbers to raise by hand when N files go under a media root:
  - `_counts` present 71 to 71+N, total 94 to 94+N (:364)
  - `PRESENT_COUNT = 71` (:151)
  - `UNMARKED_CEILING = 0` (:136) and `COHORT_A_COUNT = 23` (:139) must not move
  - the injectable list must end empty (:690)
- If the directory is outside the roots: add it to MEDIA_ROOTS and give every composed file a row (strictest; then put the plain leaves in a different directory), or add a named key under `_derived_marks` (allowed: the brandDerivatives test checks only its two existing keys).

**Sources and their jobs**
| Painting | Register line | Job | Credit |
|---|---|---|---|
| public/backgrounds/settlements.jpg | :741 | 9a56f06f-7304-456f-a7a5-84a1e4b48fad | Made with Google AI |
| evolution-1-thorp.jpg | :261 | 3d5ad072-5970-4b75-a589-6b4bd87d2c2b | yes |
| evolution-2-hamlet.jpg | not noted | 5415be9d-4843-4870-9ca6-5250720a67db | yes |
| evolution-3-village.jpg | :349 | 671cab71-394c-402f-9e9c-693447dd83e4 | **null**, model "not established" |
| evolution-4-town.jpg | :393 | c4a06873-ecc2-45aa-b483-77daef5a1a48 | yes |
| evolution-5-city.jpg | not noted | a61706a3-1dc3-4415-92c2-8843eff2f4ee | yes |
| evolution-6-metropolis.jpg | not noted | 16300457-ab0b-46ac-929a-3b05fd00f8e6 | yes |
- Village trap: a picture made from it must NOT claim the Google credit. The test (:427-447) pins the exact five-file list of such rows (credit null, mapped_by matching /pixel RMS/), so the list must grow with it.
- FORBIDDEN sources, 23 files of unrecorded origin:
  - about/city/compendium/gallery/settlements/world-map *.orig.jpg
  - account, create, pricing, settlement-progression, thorpe, village (.jpg/.webp)
  - landing/*-1400.jpg
  - THIRD-PARTY-NOTICES.md:664-666 and public/third-party-notices.html:541 state "none of them reaches a generated PDF or a paid artefact". Use the evolution-* set, never thorpe, village or city*.orig.

**Notices**
- THIRD-PARTY-NOTICES.md section 5 (:630-642) requires it and public/third-party-notices.html (rows :529-537) to change together when any shipped art directory changes.
- Section 6 table, columns Group | Files | Bytes | Origin | What states it: one row for the leaves (ours, seeded generator), one for the compositions (AI-generated, derived from backgrounds/...).
- Section 7 "The page paintings and the tier plates" (:687; html :547) should name their use in the PDF.
- No test enforces these rows: tests/build/thirdPartyNoticesPage.test.js compares only dependencies and elections.
- :669-672 also says the vendors' commercial terms were not examined.

**Other gates**
- A new script with `sharp(` in scripts/ must be declared in SHARP_SCRIPTS (aiMediaProvenance.test.js:179-220). "synthesise" means every sharp call takes raw, density, Buffer.from or create, and the source names no media root; "reencode" means every chain that writes has .keepMetadata(). So use two scripts. Python or Playwright-only scripts are not seen.
- tests/lint/shippedAssetLicence.test.js walks all of public/ for NC/SA licence declarations; no row needed.
- Size: no ceiling on public/ as a whole was found, and no census that a new directory would trip. Specific ceilings only: 4,200 B for grain tiles (tests/design/organicMaterial.test.js); 491,520 B for page webp (tests/build/pageBackgroundsAssets.test.js); the guide's 430 and 310 KB.
- Cache: no service worker. vercel.json has no Cache-Control for static files. Fonts use `?v=2`; a changed picture needs a new name or `?v=`. CSP (img-src 'self' data: blob:, connect-src 'self') allows the worker's fetch. A missing dotted path is a 404.
- .gitattributes already marks jpg, png and webp as binary.

**How react-pdf loads a picture** (scripts/derive-brand-marks.mjs:582-600, pdfWorkerShim.js)
- A string `src` is read from disk in node and by fetch in the worker. On failure it warns and draws NOTHING.
- A `/pdf/x.jpg` URL works in the browser but is blank in vitest. The seal is a data URI module (src/pdf/assets/brandSeal.js) for that reason.
- As data URIs the pictures add their weight to the worker's bundle: 4 leaves about 370 KB, each cover or title 242-356 KB, plus a third for base64.
- If fetched by URL, load the bytes first and fail visibly or fall back to plain paper.
- The worker graph must stay free of dynamic import().
- the print of the draft holds 9 distinct pictures in 1,815,949 bytes, so repeats are stored once.

**Must go from the draft**
- The paths that only node can open: `LEAF` (PageChrome.jsx), `COVER_ART` (Cover.jsx:187), four `art=` props (SettlementPDF.jsx).
- Module state that lives across exports in the kept-alive worker: `STOOD` in PageChrome.jsx; `PERSON_PAGE` in src/pdf/lib/personPage.js:2. Clear them per export.
- Import lines placed at the ends of SettlementPDF.jsx and Cover.jsx.

================================================================
4. METADATA, LINKS, ACCESSIBILITY
================================================================
**Set** (`<Document>`, SettlementPDF.jsx:216 in the draft, :208 at HEAD); the draft keeps all of it, confirmed in the print of the draft:
- title `${name}: Dossier`
- author and creator "SettlementForge", producer "SettlementForge (react-pdf)"
- creationDate (injectable)
- subject "Settlement dossier", plus " (narrated)" when narrated
- DisplayDocTitle true (set by the library)

**NOT set, at HEAD or in the draft**
- language; keywords; pageMode; pageLayout; pdfVersion (file is 1.3); modificationDate.
- Any bookmark: the outline of the print of the draft is empty.
- Tags: "Tagged: no". No alt text on any picture.

**What the library offers (4.5.1)**
- `<Document language="en-GB">` is written as /Lang.
- `pageMode="useOutlines"` and `keywords` pass through.
- `bookmark={{ title, ref, parent, expanded }}` works on any node with a box (render/lib/index.js:2466-2489). Natural places: the title sheet's Page and ChapterBand's View.

**Links**
- HEAD: only entry-to-entry links (EntityRef.jsx:87).
- Draft keeps them and adds:
  - `#chapter-<key>`: target Dense.jsx:62; links TableOfContents.jsx:17, PageChrome.jsx:72
  - `#part-<Title>`: target PageChrome.jsx:62; link in the running head :51
- the print of the draft: 121 named destinations, 120 link areas, none without a target. That town has no Notes part and no appendix, timeline or faithWar page, so those paths are unproved by this file.
- Every section that takes a `chapter` uses ChapterBand (or Section) with it. I did not check that Section.jsx sets the id, so AIAppendix's `#chapter-aiAppendix` needs a check.

**Lost in the draft**
- The "Narrated" mark at the page head: the narrativeMode prop is accepted at PageChrome.jsx:114 but not drawn. The "Narrated" label over a passage is kept (Dense.jsx:76).
- The cover's Narrated, Founder edition and Free preview words.
- "Settlement dossier" as a printed line in the head.

**Accessibility point:** "Notes" on free room is a drawn outline (src/pdf/lib/notesWord.json, PageChrome.jsx:93), not text, so it cannot be searched or read aloud.

================================================================
5. FONTS
================================================================
**Registered** (theme.js, unchanged by the draft), all TTF with `?v=2`:
- Lora: 400, 700, 400 italic, 700 italic
- Nunito: 400, 700, 800 (theme.js:103), 400 italic

**Used by the draft**
- Every fontWeight in src/pdf/**/*.jsx is 400, 700 or 800; no 300, 500, 600 or 900.
- 800 stands in Cover.jsx:86 and the chosen file tab in the running head (PageChrome.jsx:50); both appear to be Nunito.
- Italic is set on Lora roles in every place I could see (body, small, caption, prose, italic). `caption` with italic is safe only because caption is now Lora; it was Nunito 400 italic before, also registered.
- Trap: Nunito 700 or 800 italic is NOT registered. Anything on `label`, `label_em` or `pill` must not take `fontStyle: 'italic'`.
- the print of the draft embeds exactly Lora Regular, Bold, Italic and Nunito Regular, Bold, ExtraBold, all as subsets; no built-in PDF font.

**Answer: no, the draft uses no unregistered weight or style.** Two faces go unused in the print of the draft (Lora BoldItalic, Nunito Italic). Do not unregister them casually: tests/pdf/fontRegistrationParity.test.js demands the same file set in theme.js, fullDocByteRender.test.js and notableNpcsByteRender.test.js, and the character table is generated from the list.

**Sizes and widths:** the draft adds src/pdf/lib/loraItalicWidths.json, a hand-made table of Lora Italic widths. No test ties it to the font file; a font swap would silently falsify it.
