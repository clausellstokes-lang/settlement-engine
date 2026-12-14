# DOSSIER-LOOK — audit and build plan (2026-12-05, base e32398b0)

Evidence: dev server `npm run dev -- --mode e2e` (local data, mock premium auth), Playwright/Chromium.
Towns (seed look-<key>): thorp Torriporta (27), village Lidostagnum (334), town Stredgrad/look-town, city Dar-al-para (2,139),
metropolis Cerrocivitas (179,035), nomagic (town, magic off). Every tab × 1440/1024/390 × owner + players' page.
Players' page = the real PublicDossierView over its share projection, mounted in the dev page by Vite's loader (no
hosted backend locally; the public gallery route was NOT reachable).
Shots (not in the repository; the chair rules how they travel): the seat's scratchpad shots/<town>-<owner|player>-<tab>-<width>.png (+ -firstscreen-).
Thorp shots before the footer fix show the pinned footer mid-page (a full-page capture artifact, not a page fault).
DOM census: a Playwright script over the rendered panel per tab. Tells research: 16 sources; register research: 9 fetched + excerpts.

## Checklist (tells) — source
V1 coloured left-stripe on a box ("the most recognizable AI UI tell") — Impeccable /slop; pixelslop #15; Kosta
V2 border+tint+shadow on one element; nested boxes — Laith ux-skill wiki; pixelslop #9; Appian clutter guide
V3 everything in cards — pixelslop #23; NN/g cards ("poor choice when users need to compare")
V4 badge/pill/chip on everything; a level shown as bar AND badge — Laith; EU data-viz guide (colour sparingly)
V5 meters/sparklines for judgements; hero-metric big number — pixelslop #6/#11, Impeccable
V6 stat tiles for words — pixelslop S9; Impeccable
V7 uppercase letter-spaced eyebrows; icon over every heading/tab — Impeccable; pixelslop #18
V8 flat or crowded type scale; many tiny sizes; too much bold — Impeccable; Butterick
V9 uniform padding/one block style repeated — Kosta; pixelslop #21
V10 gradients (fills, text) and purple — 925 Studios; alanwest; pixelslop #1
V11 helper subtitle restating the head; Title Case; "X & Y" heads — pixelslop #19; Wikipedia Signs of AI writing
C1 not-X-but-Y; aphoristic closer on every block; triads — Pangram; Wikipedia; Impeccable
C2 generic example copy not about this page's subject — Kosta ("does it come from somewhere?"); Laith
Counter-signs: reading order; density where the reader works (Ström); tables for comparison (NN/g); whitespace+type
instead of borders (Appian; Butterick tables); one accent; domain words (Kosta); asymmetry following content.
Caveat (all sources): clusters, not single signs; stripping ornament becomes its own template (Impeccable; WDD).

## References — devices to borrow (register research)
B1 ruled entry under a holder heading, fixed key–value fields — Open Domesday; GOV.UK summary list (`<dl>`)
B2 figure column flush right, tabular lining figures, header aligned with data — Butterick alternate-figures; EU guide
B3 ruled subtotal / double-ruled total closing an account — Kent tithe apportionment transcription
B4 few rules, generous padding ("turn every border off, put back only what helps") — Butterick tables
B5 the clerk's finding as a word in the margin (italic/small caps), not a badge — court rolls (VCH; TNA excerpt); Open Domesday "Other information"
B6 sidenotes in the margin, folding inline on phones — Tufte CSS
B7 running head with the record's name and date; numbered entries; a glossary/key of sigla — calendars (Gale); Open Domesday; Bringhurst
B8 a fixed entry formula in a fixed order (port books E 190) — TNA
Refuse: script/"olde" text faces (Butterick goofy-fonts); faux materials (Pogue, SciAm); torn/burnt edges, stains, wax seals
(Pogue; Tuts+); coloured status pills and zebra stripes (EU guide).

## Inventory (code, dossier = OutputContainer + components/new + dossier + settlement + primitives; 174 files, 32,311 lines)
borderLeft 2–5px stripes 102 · uppercase 83 · letterSpacing 106 · italic 144 · weight 700/800 446 · gradients 20 ·
boxShadow 12 · borderRadius 33 · hover transforms 6 · fontSize 1,097 (FS tokens: 22 sizes used; xxs 10px ×289, xs 11px ×286,
sm 12px ×217, micro 9px ×101, pico 7px ×13) · raw hex 967 · lucide import lines 30 (16 tab icons) · glyphs: ✦ 20, ▲/▼ 34,
→ 30, ✓ 9, ✕ 9, ● 8, 🔒 1 (one emoji). Shared primitives barely used: Section 39, ProseBlock 21, EntityLink 24, Card 2, Tag 1.
Rendered census (town, owner, 1440, 23 tabs): 292 striped elements (Services 65/10 hues; Overview 14/12 hues); 268 full-bordered
boxes; nesting to 3; 618 bold runs (Economics 157); 15 of 23 tabs set ≥90% of their characters under 13px; up to 10 sizes and
21 text colours on one tab; 25 gradients; 1 em dash in printed text.

## What is already good (keep)
Parchment as setting; serif display + drop-cap prose ("The place"); Institutions as a typographic list; square corners and
almost no shadows; one emoji; em dashes nearly gone from copy; TabIntro subtitles already retired; uppercase removed from most
rungs by the label ladder; the flush rule (owner X-44).

## Findings (where · shot · tell · count · REGISTER VERSION)
1 Stripe boxes everywhere — Defense rows, flows, NPC cards, services, tiles, callouts · village-owner-defense-1440,
  city-owner-economics-1440, village-owner-npcs-1440, thorp-owner-services-1440 · V1 · 292 rendered / 102 in code ·
  REGISTER: ruled entry (hairline above, hanging head, no fill, no stripe); colour only as ink on a mark word.
2 Boxes in boxes (section > flow box > tinted note; food callout in a striped section) · city-owner-economics-1440 · V2 ·
  depth 3 · REGISTER: one level; notes become margin notes.
3 Chips/badges and double-stated levels — city Economics: 27 trade chips + ~40 flow chips + 2 badges per flow; Overview tile
  "Defense: Vulnerable" beside bar "Monster Defense: Adequate"; Defense bar+badge per threat; Power names the ruling house 5×
  ("Ruler", "Dominant", "Holds power", "76", "(dominant)") · city-owner-economics-1440, village-owner-power-1440 · V4 ·
  REGISTER: schedules (plain lists, sigla † * ‡ with a key); a level is one Mark, once.
4 Meters for judgements; gradient fills — Income Sources gradient bars (EconomicsTab, `linear-gradient(to right,prosColor,#b8860b)`),
  Overview 4 bars, Defense 5 bars, Power 76/24 bar · V5/V10 · REGISTER: Income as an account (source · note · share, figures
  right, ruled total 100); food as production/imported/need with a balance line.
5 Stat tiles for one word (Systems Health ×5, five hues); "75 Endorsed" hero number · thorp-owner-overview-1440,
  village-owner-power-1440 · V6 · REGISTER: a short field list "Prosperity …… Struggling" with the note in the margin.
6 Type: desktop prose = the 10–13px token (proseScale :: proseFontSize returns desktop size as is; phone floors to 14), so the
  desktop page is set smaller than the phone page; 22 sizes · V8 · REGISTER: five steps (head 20, entry 16, body 15,
  note 14, small caps 12.5), one heading weight, tabular figures.
7 Eyebrows, icons, toggles: "THREAT ASSESSMENT", "PATRON DEITY", centred "PRIESTLY GUIDANCE (3) ▲" dividers; an icon over
  every sub-tab; ▲ and "?" on most heads · V7 · REGISTER: record heads in sentence case; small caps only in the running head;
  sub-tabs as words; the collapse control quiet.
8 Italic closer after every block (DeskLines, voices) · city-owner-economics-1440 (6 on one tab) · C1 · REGISTER: the
  official's remarks in the margin column (≥1024), under the entry (390). Words unchanged.
9 Padding slip — EconomicsGlance.jsx :: DeskLines wrapper has no inset: closers sit on the panel edge (Economics ×2,
  Services, Resources, Daily Life) at 1440 and 390 · CONFIRMED · REGISTER: margin note.
10 Duplicates: identity 2× (owner) / 3× (players' page: page head "Village · 0 Views", dark band, Overview identity) ·
  village-player-firstscreen-1440; Defense summary paragraph restates the two boxes above it (village-owner-defense-1440);
  "Produced locally" repeats exports in Title Case · REGISTER: one sheet header; each fact once.
11 First screen: three tinted callouts (FirstDossierCallouts) fill the phone's first screen before any town content; copy is
  generic and wrong for the town ("The captain is corrupt because the wall fund is short" on a 27-person thorp; "Supply chains
  aren't flavor, they're fuel."; "That's the difference between a simulator and a roller.") · thorp-owner-firstscreen-390 ·
  V7/C1/C2 · REGISTER: one preface line under the sheet header (copy: owner's veto).
12 Tab furniture: search + 4 big bordered group buttons + icon sub-strip with chevrons before content · every firstscreen ·
  REGISTER: a running head (town, part) and a contents line of words; search in the head.
13 Purple: Export PDF / Generate Narrative in the launch skin (regal purple gloss + shimmering gold letters) — RULED by the owner
  2026-11-01 (X-39); flagged only. Violet AI residue in DossierNarrativeBanner / DossierActionBand / DossierTabStrip dm_compass
  (contradicts C13 slate) — not visible in the default state.
14 "Ask the Surveyor" door: a blank 44×44 slate square at the left edge, overlapping the column at 390 (label hover-only by
  ruling; CSS asks 96px tall) · thorp-owner-firstscreen-390 · PLAUSIBLE cause Button sm height · estate chrome, out of scope.
15 Title Case and "X & Y" heads beside sentence-case heads ("Income Sources", "Criminal Architecture & Public Order",
  "Taverns & Social Life" vs "The place", "The shape of authority") · V11 · REGISTER: sentence case (a text change: veto).
16 Helper subtitles under heads ("Who holds and who contests the seat. Open a power…", "Each bar shows how ready…") · V11 ·
  REGISTER: into the head's note or gone (veto).
17 Institutions: good list, but each house is 4 rows with 3 label styles ("Connection:", "Backs", "SERVICES") and loose gaps ·
  village-owner-institutions-1440 · REGISTER: the roll — name/kind | keeper | backers | services in aligned columns, stacked at 390.
"flags" button: DEV-gated in App.jsx (CONFIRMED by code, not by a prod build).
