# The towns' printed words, measured

Measured 2026-12-06 on the read-only checkout `/home/user/wt/third-join` (commit 149fd6dd72). Nothing in the product was changed: `git -C /home/user/wt/third-join status --porcelain` printed nothing after the last run. This file proposes no new wording. Every line of a town's text is tied to stored reference figures that only the owner may re-sign.

The first measure (`OWN-WORDS.md`) counted strings of the stored public record across towns. This one counts what the dossier PRINTS, in the owner's own view, and counts repetition inside one town as well as across towns.

## How it was measured

CONFIRMED (executed):

```
node /home/user/wt/site-look/house/scripts/town-words-run.mjs --workers 3 --redo
node /home/user/wt/site-look/house/scripts/town-words-analyze.mjs
node /home/user/wt/site-look/house/scripts/town-words-tables.mjs > /tmp/claude-0/s/272501939186/scratchpad/townwords/tables.md
```

1. Births. The same sixty towns as `OWN-WORDS.md`: seeds `own-words-<size>-<n>`, ten of each size, built the same way: `generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed })`, then `withPublicProse(s, composePublicProse(s))`. The names and populations printed match the list in `OWN-WORDS.md` (Al-istan 24 through Qingba 30610).
2. Render. The road the product's own tests take, vitest with jsdom: `tests/components/pageCensus.walker.test.jsx` and its helper `tests/components/pageCensusWalk.shared.mjs`, run the way `scripts/census/page-census.mjs` runs its renderer (its own vitest config, root the checkout, cache outside it). My spec is `house/scripts/town-words-render.census.jsx`. It renders the real `OutputContainer` with the helper's own store (`storeFor`: premium, not read-only), the same four mocks, and clicks every group, every sub-tab and every `aria-expanded` disclosure. Single-valued accordions are opened in turn, as the shared walker does. All sixty towns rendered, in three workers, 77 seconds; 60 of 60 tests passed.
3. What I changed from the shared walk, so that repeats are not hidden:
   - A line printed twice in one view is kept twice. (The shared walker keeps it once.)
   - Across the snapshots of one panel, a line is new when its first text node, with that text, was not read before.
   - Every line carries a mark: read with every fold open at once, or read only after another fold closed. 2,092 lines (11,162 words, 1.7%) are of the second kind. Table B1 gives the repeat share both ways.
   - A chip, a flex or grid item, or a button not styled inline is its own piece of text, so a row of chips does not run together into one long "sentence".
4. Visible and hidden. jsdom has no layout, so visibility was read from the markup. Not counted: `<style>`, `<script>`, `<template>`, `<noscript>`, `<title>`; any element with the `hidden` attribute (386 element reads, all empty); inline `display: none` or `visibility: hidden` (none met); the classes `sr-only` and `*visually-hidden` and a bare Tailwind `hidden` (none met); an unselected `<option>` (none met); and the InfoPill help popup, which sits at `opacity: 0` until hovered or pinned (865 element reads, 8,127 words). A popup is not a fold, so the walk does not pin it. Attribute text (`aria-label`, `title`) is never read, because only text nodes are read. Text inside `aria-hidden="true"` was kept, because it is on the screen: 420 lines, all glyphs, 0 words.
5. Counting. A word is a run of letters or digits, with inner apostrophes, hyphens, points or commas allowed (`6,269` is one word). A sentence is a piece of a printed line, split after `.`, `!` or `?`, of five words or more; a line with no stop and five words or more is one sentence. Sentences are compared word for word, exactly as printed.
6. Tabs. The dossier has four groups and 22 tabs in every town, plus a Crisis tab that is shown in 15 of the sixty (the others have no crisis; it is "not shown", not zero). The frame above the tabs (the town name and figures in the header, the pipeline steps, the narrative panel, the tab names) is read once per town and kept out of the totals. Sections are the dossier's own section titles (`Section` and the collapsible headers in `src/components/new/Primitives.jsx` and the tabs); text above the first title of a tab has no section.
7. Sources. For the sentences in the lists, `town-words-analyze.mjs` runs `rg -F` over `src` for the longest plain run of words (names and figures cut out), preferring the dossier's own files to `src/pdf` and `src/foundry`. Five composed lines were found by hand with `rg` (marked "found by hand"). That the text sits at the file and line given is CONFIRMED by the search. That this line is what composes the printed sentence, and the symbol name (the nearest declaration above it, with the nearest object key), are PLAUSIBLE: read, not executed. Where the search matched a fragment only, the row says "by a fragment".

Rows behind every table: `house/town-words.tsv` (one row per town and tab, one per town, and the sentence rows of B4, D2 and E2 with their sources).

## What the figures say

- The sixty towns print 638,813 words in 41,000 sentences. A thorp prints about 3,000 words, a metropolis about 24,000.
- NPCs and Relationships are 39% of all printed words. Institutions and Services are a further 19%.
- Inside one town, the extra copies of sentences printed more than once cost a median 2.5% of a town's printed words (14,070 words over the sixty). Two thirds of those words (10,006) are a sentence printed on two or more tabs; a third (4,064) are a sentence printed more than once on one tab.
- Across towns, 2.7% of all printed words sit in sentences that thirty towns or more print word for word. For a thorp it is 7.2%; for a metropolis 1.5%. Of those 17,506 words, 11,088 (63%) are in D2 sentences whose source search lands in `src/components` or `src/copy`: the page's fixed help, label and notes lines, not town text (PLAUSIBLE: the attribution rests on the source search).

## Part A. Words printed

### A1. Words printed, median per town, by tab and size

| tab | thorp | hamlet | village | town | city | metropolis | share of all words |
|---|---:|---:|---:|---:|---:|---:|---:|
| Summary/Overview | 288.5 | 278 | 294 | 346.5 | 409 | 420.5 | 3.2% |
| Summary/Foundations | 62 | 62 | 62 | 63 | 63 | 63 | 0.6% |
| Summary/Plot Hooks | 137.5 | 186.5 | 338 | 665 | 1,478.5 | 1,948 | 7.4% |
| Systems/Institutions | 246 | 297 | 460.5 | 1,016.5 | 2,157 | 2,906.5 | 11% |
| Systems/Services | 138.5 | 233.5 | 251.5 | 750.5 | 1,676.5 | 2,170.5 | 8.1% |
| Systems/Economics | 277 | 347 | 430 | 720 | 1,292 | 1,495 | 7.1% |
| Systems/Resources | 98 | 98 | 104.5 | 127 | 132.5 | 101 | 1.1% |
| Systems/Power | 322 | 352.5 | 596 | 861 | 1,214 | 1,436 | 7.5% |
| Systems/Defense | 464 | 423.5 | 453 | 569.5 | 843 | 957.5 | 5.9% |
| Systems/Magic | 74.5 | 73 | 74.5 | 77.5 | 102.5 | 112.5 | 0.8% |
| Systems/Outlook | 26.5 | 27.5 | 27.5 | 27 | 27 | 28 | 0.3% |
| World/NPCs | 118 | 287 | 840 | 2,195.5 | 5,026.5 | 6,626 | 23.6% |
| World/Relationships | 11 | 172 | 466.5 | 1,371 | 3,374.5 | 4,464 | 15.6% |
| World/Daily Life | 183.5 | 164 | 173.5 | 162 | 154 | 156.5 | 1.6% |
| World/Traditions | 75.5 | 72 | 88.5 | 136.5 | 186.5 | 257 | 1.3% |
| World/History | 248.5 | 205 | 265 | 260 | 389.5 | 526 | 2.9% |
| World/Rumors & News | 31 | 31 | 31 | 31 | 31 | 31 | 0.3% |
| World/War | 21 | 21 | 21 | 21 | 21 | 21 | 0.2% |
| World/Faith | 47 | 47 | 45 | 44 | 45 | 50 | 0.4% |
| Notes/DM Notes | 13 | 13 | 13 | 13 | 13 | 13 | 0.1% |
| Notes/AI Notes | 59 | 59 | 59 | 59 | 59 | 59 | 0.6% |
| Notes/Chronicle | 3 | 3 | 3 | 3 | 3 | 3 | 0% |
| Summary/Crisis | 156.5 (4 towns) | 146.5 (2 towns) | 158 (3 towns) | 200 (3 towns) | 254 (1 town) | 233.5 (2 towns) | 0.4% |
| **total, all tabs** | **3,004** | **3,535** | **4,967.5** | **9,265** | **18,724.5** | **24,041.5** | 100% |
| frame above the tabs (not in the total) | 74 | 73 | 73 | 73 | 73 | 73 | |

### A2. The largest named sections, words over the sixty towns

| tab | section | words | towns that print it |
|---|---|---:|---:|
| World/Relationships | NPC Relationships | 98,373 | 52 |
| Systems/Economics | Economic Flows | 22,183 | 59 |
| Systems/Power | The Web | 16,933 | 41 |
| Systems/Power | The Powers | 16,787 | 60 |
| Systems/Defense | Armed Forces & Fortifications | 11,413 | 60 |

## Part B. Repeats inside one town

An extra copy is every copy of a sentence after the first in the same town. "On one tab" counts the copies after the first on each tab; "across tabs" counts one extra copy for each further tab that prints it. The two add up to all extra copies. The last column counts only lines read with every fold open at once.

### B1. Repeats inside one town, median per town by size

| size | words | sentences repeated on one tab | extra copies on one tab | sentences repeated across tabs | extra copies across tabs | words in extra copies | share of words | the same, folds open at once only |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| thorp | 3,004 | 1 | 1 | 11 | 13 | 150 | 4.9% | 4.9% |
| hamlet | 3,535 | 1 | 2 | 10 | 12 | 132.5 | 3.7% | 3.7% |
| village | 4,967.5 | 2.5 | 2.5 | 10 | 10.5 | 147.5 | 3% | 2.7% |
| town | 9,265 | 5 | 5 | 13 | 13 | 209.5 | 2.1% | 1.7% |
| city | 18,724.5 | 9.5 | 13.5 | 19.5 | 21.5 | 321.5 | 1.8% | 1.4% |
| metropolis | 24,041.5 | 15 | 19 | 24 | 25 | 452 | 1.9% | 1.6% |

### B2. Where the extra copies on one tab sit (sum over the sixty towns)

| tab | extra copies on the tab | words |
|---|---:|---:|
| Systems/Power | 181 | 2,045 |
| World/Relationships | 104 | 946 |
| Systems/Economics | 43 | 415 |
| Systems/Institutions | 33 | 270 |
| Systems/Services | 34 | 193 |
| World/NPCs | 19 | 166 |
| Systems/Resources | 4 | 24 |
| Summary/Overview | 1 | 5 |

### B3. Pairs of tabs that print the same sentence, by number of towns

| tabs | towns | sentences (all towns) | an example |
|---|---:|---:|---|
| Summary/Overview and World/History | 60 | 321 | "A settlement shaped by the accumulated weight of The Purge, The Succession Crisis and The Arcane Incident: no single defining moment, but enough of them that the character formed anyway" |
| Notes/AI Notes and Notes/DM Notes | 60 | 60 | Save this settlement to keep your notes with it. |
| Systems/Institutions and Systems/Services | 43 | 77 | Grain milling (a day away) |
| Summary/Overview and World/Relationships | 40 | 78 | Ghalib ibn Rashid's secret is about to come out by other means. |
| Systems/Defense and Systems/Institutions | 39 | 201 | One fit adult musters from every household when the alarm is raised. |
| Summary/Overview and Summary/Plot Hooks | 32 | 48 | Feudal Stewardship vs Manor Household |
| Systems/Institutions and Systems/Power | 30 | 32 | Access to a house of worship |
| Systems/Power and Systems/Services | 30 | 32 | Access to a house of worship |
| Systems/Economics and Systems/Institutions | 25 | 31 | Access to a house of worship |
| Systems/Economics and Systems/Services | 25 | 31 | Access to a house of worship |

### B4. The thirty sentences with the most extra copies inside one town

One row per sentence; the town shown is the one where it repeats most. "Towns" counts the towns where the sentence repeats inside the town at all.

| # | town | tabs and copies | extra copies | words | towns | sentence | source |
|---:|---|---|---:|---:|---:|---|---|
| 1 | Mintarmela (own-words-city-2) | Economics 8 | 7 | 7 | 1 | Contributes to Entrepôt Trade - 9% of income | `src/components/new/tabs/EconomicsTab.jsx` line 246, `EconomicFlowsSection` (found by hand) |
| 2 | Saraibuurt (own-words-metropolis-3) | NPCs 4, Relationships 4 | 7 | 5 | 11 | The Patron No One Names | `src/data/people/handlerTieLines.js` line 70, `HANDLER_TIE_LINES` (found by hand) |
| 3 | Svetodvor (own-words-hamlet-1) | Institutions 1, Services 4, Economics 1, Power 1 | 6 | 6 | 19 | Access to a house of worship | `src/domain/display/institutionDisplayName.js` line 90, `INSTITUTION_DISPLAY_NAMES` (found by hand) |
| 4 | Tihoka (own-words-metropolis-9) | Economics 6 | 5 | 7 | 2 | Contributes to Entrepôt Trade - 13% of income | `src/components/new/tabs/EconomicsTab.jsx` line 246, `EconomicFlowsSection` (found by hand) |
| 5 | Waldbrücke (own-words-metropolis-6) | Economics 6 | 5 | 7 | 1 | Contributes to Entrepôt Trade - 12% of income | `src/components/new/tabs/EconomicsTab.jsx` line 246, `EconomicFlowsSection` (found by hand) |
| 6 | Maloka (own-words-village-7) | Institutions 1, Services 3, NPCs 1 | 4 | 5 | 1 | Failing: a venture going under. | `src/domain/facts/supplyStory.js` line 492, `VENTURE_MARKS` |
| 7 | Sundsund (own-words-city-7) | Institutions 1, Services 1, Economics 1, Power 2 | 4 | 5 | 5 | Barge and river transport company | `src/data/institutionalCatalog.js` line 473, `INSTITUTION_FAMILIES` |
| 8 | Cnocbridge (own-words-city-3) | Institutions 1, Services 2, Power 2 | 4 | 5 | 10 | Burial grounds and charnel house | `src/data/institutionalCatalog.js` line 952, `INSTITUTION_FAMILIES.at` |
| 9 | Cnocfell (own-words-city-5) | Plot Hooks 1, NPCs 2, Relationships 2 | 4 | 5 | 1 | Fiachra Murray (the quarry master) | not traced (a name label composed at render) |
| 10 | Jintang (own-words-metropolis-8) | Plot Hooks 1, NPCs 2, Relationships 2 | 4 | 5 | 1 | Yuki Zhan (the luxury merchant) | not traced (a name label composed at render) |
| 11 | Tihoka (own-words-metropolis-9) | Relationships 4 | 3 | 12 | 10 | Neither mentions it, and both know exactly how much is still owed. | `src/data/npcData.js` line 2329, `STRESS_ECONOMIC_EFFECTS.old_debt` (by a fragment) |
| 12 | Ásvik (own-words-city-8) | Power 3 | 2 | 20 | 4 | The clergy have more say in public affairs, so the arcane orders work around them and never challenge them openly. | `src/generators/power/factionStanding.js` line 348, `annotateFactionStanding` (by a fragment) |
| 13 | Evangeagio (own-words-thorp-3) | Overview 1, Outlook 1, History 1 | 2 | 18 | 1 | Settlement cannot cover ~12 lbs of food per day (67% of needs) and has no dependable trade route. | `src/generators/economy/foodBalance.js` line 457, `deriveFoodBalanceAnalysis` (by a fragment) |
| 14 | Eldvik (own-words-thorp-9) | Overview 1, Outlook 1, History 1 | 2 | 18 | 1 | Settlement cannot cover ~28 lbs of food per day (64% of needs) and has no dependable trade route. | `src/generators/economy/foodBalance.js` line 457, `deriveFoodBalanceAnalysis` (by a fragment) |
| 15 | Mintarmela (own-words-city-2) | Power 3 | 2 | 18 | 6 | Market merchants who profit from the settlement's position; buy from one direction, sell to another, lobby for both. | `src/generators/power/rulingStructure.js` line 456, `generatePowerStructure` (by a fragment) |
| 16 | Mintarmela (own-words-city-2) | Overview 1, Outlook 1, History 1 | 2 | 18 | 2 | Newcomers keep arriving, and every one of them has to be fed from the same fields and stores. | `src/generators/economy/foodBalance.js` line 47, `siegeCutsImports` (by a fragment) |
| 17 | Mintarmela (own-words-city-2) | Power 3 | 2 | 18 | 1 | The arrival of skilled workers outside guild structures is an existential concern being discussed at every chapter meeting. | `src/generators/power/stressFactions.js` line 280, `applyStressEventFactions` (by a fragment) |
| 18 | Warmbach (own-words-city-10) | Power 3 | 2 | 18 | 1 | Noble families with hereditary land rights and traditional privileges; active in civic politics and competitive with merchant capital. | `src/generators/power/claimStanding.js` line 121, `nobleMinorRung` (by a fragment) |
| 19 | Cnocbridge (own-words-city-3) | Power 3 | 2 | 15 | 2 | The trades regulate their own production and apprenticeships, but carry little weight beyond the workshops. | `src/generators/power/claimStanding.js` line 111, `CRAFT_AT_MARGINS` (by a fragment) |
| 20 | Aristoagio (own-words-city-4) | Power 3 | 2 | 15 | 1 | Merchants with local reach; a consistent civic presence without yet being the dominant commercial voice. | `src/generators/power/claimStanding.js` line 80, `LOCAL_MERCHANTS` (by a fragment) |
| 21 | Mintarmela (own-words-city-1) | Economics 3 | 2 | 14 | 6 | Luxury clothing, fine jewellery and decorative goods here depend on luxury materials brought in. | `src/domain/display/chainNeedShown.js` line 128, `chainNeedLine` (found by hand) |
| 22 | Saraibuurt (own-words-metropolis-3) | Economics 3 | 2 | 14 | 2 | Fine metalwork, armour crafting and weapon commission here depend on metal ore brought in. | `src/domain/display/chainNeedShown.js` line 128, `chainNeedLine` (found by hand) |
| 23 | Maloka (own-words-village-7) | Institutions 1, Services 1, Economics 1 | 2 | 11 | 16 | A row marked short is what its house makes when supplied. | `src/domain/display/crisisStoppedRow.js` line 632, `SUPPLIED_LINE` (by a fragment) |
| 24 | Evangeagio (own-words-thorp-3) | Institutions 1, Services 1, Economics 1 | 2 | 10 | 2 | While the famine lasts, a row it touches is marked. | `src/domain/display/crisisStoppedRow.js` line 654, `ordinaryTimesLine` (by a fragment) |
| 25 | Polaki (own-words-hamlet-4) | Institutions 1, Services 1, Economics 1 | 2 | 10 | 1 | While the siege lasts, a row it touches is marked. | `src/domain/display/crisisStoppedRow.js` line 654, `ordinaryTimesLine` (by a fragment) |
| 26 | Tarkhangol (own-words-town-10) | Institutions 1, Services 1, Economics 1 | 2 | 10 | 1 | While the outbreak lasts, a row it touches is marked. | `src/domain/display/crisisStoppedRow.js` line 654, `ordinaryTimesLine` (by a fragment) |
| 27 | Mintarmela (own-words-city-2) | Relationships 3 | 2 | 10 | 13 | They cooperate efficiently and neither trusts the other at all. | `src/data/npcData.js` line 2182, `STRESS_ECONOMIC_EFFECTS.mutual_leverage` (by a fragment) |
| 28 | Jintang (own-words-metropolis-8) | Relationships 3 | 2 | 10 | 2 | They meet in private, bargain hard, and keep every bargain. | `src/data/npcData.js` line 2193, `STRESS_ECONOMIC_EFFECTS.mutual_leverage` (by a fragment) |
| 29 | Jintang (own-words-metropolis-8) | Relationships 3 | 2 | 10 | 5 | Neither has asked for more than the other could pay. | `src/data/npcData.js` line 2195, `STRESS_ECONOMIC_EFFECTS.mutual_leverage` (by a fragment) |
| 30 | Jintang (own-words-metropolis-8) | Relationships 3 | 2 | 9 | 2 | Neither has ever been more than one favour ahead. | `src/data/npcData.js` line 2188, `STRESS_ECONOMIC_EFFECTS.mutual_leverage` |

## Part C. Near repeats: figures only

This finds figures only: a number printed with the same one or two words before or after it on two tabs of one town (the header above the tabs counts as a place). The same fact told in other words is beyond a counter and is not found here. Only pairs found in more than thirty of the sixty towns are listed.

### C. The same figure with the same label on two tabs, in more than thirty towns

| tabs | label | towns | an example |
|---|---|---:|---|
| Frame (above the tabs) and Summary/Overview | N pop | 60 | Al-istan (own-words-thorp-1): 24 pop |
| Summary/Overview and World/History | N years | 60 | Al-istan (own-words-thorp-1): 106 years |
| Summary/Overview and World/Traditions | N years | 60 | Al-istan (own-words-thorp-1): 106 years |
| World/History and World/Traditions | N years | 60 | Al-istan (own-words-thorp-1): 106 years |
| Summary/Overview and World/History | N years old | 60 | Al-istan (own-words-thorp-1): 106 years old |

## Part D. Repeats across towns, on the printed page

A sentence is "common" when thirty towns or more print it word for word. Every printed copy of it is counted. "Median town" is the median of the ten towns' shares; "pooled" is the common words over all words of the ten.

### D1. Share of printed words in sentences printed word for word in thirty towns or more

| size | median town | pooled |
|---|---:|---:|
| thorp | 7.3% | 7.2% |
| hamlet | 6.4% | 6.2% |
| village | 5.3% | 5% |
| town | 3.7% | 3.5% |
| city | 1.8% | 1.9% |
| metropolis | 1.5% | 1.5% |
| all sixty | | 2.7% |

| tab | pooled share | words |
|---|---:|---:|
| Summary/Overview | 0% | 0 |
| Summary/Foundations | 9.3% | 360 |
| Summary/Plot Hooks | 2.4% | 1,128 |
| Systems/Institutions | 0.4% | 300 |
| Systems/Services | 2.1% | 1,080 |
| Systems/Economics | 0% | 0 |
| Systems/Resources | 0% | 0 |
| Systems/Power | 8.2% | 3,908 |
| Systems/Defense | 6.2% | 2,350 |
| Systems/Magic | 10.3% | 540 |
| Systems/Outlook | 22.8% | 480 |
| World/NPCs | 0.2% | 245 |
| World/Relationships | 1.3% | 1,279 |
| World/Daily Life | 0.5% | 55 |
| World/Traditions | 0% | 0 |
| World/History | 0% | 0 |
| World/Rumors & News | 32.3% | 600 |
| World/War | 0% | 0 |
| World/Faith | 48.9% | 1,341 |
| Notes/DM Notes | 69.2% | 540 |
| Notes/AI Notes | 93.2% | 3,300 |
| Notes/Chronicle | 0% | 0 |
| Summary/Crisis | 0% | 0 |

### D2. The thirty such sentences that cost the most words over the sixty towns

| # | towns | copies | words each | words in all | tabs | sentence | source |
|---:|---:|---:|---:|---:|---|---|---|
| 1 | 60 | 60 | 26 | 1,560 | Defense | Each bar shows how ready the settlement is for that threat, as judged at the first survey; Disasters & Famine is re-judged as your campaign goes on. | `src/components/new/tabs/DefenseTab.jsx` line 430, `DefenseTab` (by a fragment) |
| 2 | 60 | 120 | 9 | 1,080 | DM Notes, AI Notes | Save this settlement to keep your notes with it. | `src/components/new/tabs/NotesTab.jsx` line 157, `NotesTab` |
| 3 | 60 | 60 | 18 | 1,080 | AI Notes | It may therefore appear in generated prose, including shared narration if you publish it; otherwise it stays DM-private. | `src/components/new/tabs/NotesTab.jsx` line 132, `NotesTab` (by a fragment) |
| 4 | 59 | 59 | 15 | 885 | Faith | The faith’s god and the name of its house of worship are yours to set. | `src/domain/dossier/faithReading.js` line 368, `FAITH_YOURS_LINE` (by a fragment) |
| 5 | 60 | 60 | 13 | 780 | AI Notes | You confirm it before each AI run, and DM Notes are never included. | `src/components/new/tabs/NotesTab.jsx` line 132, `NotesTab` (by a fragment) |
| 6 | 60 | 65 | 11 | 715 | Power, Daily Life | Nothing here appears on a player view or a shared page. | `src/components/new/tabs/WhoRunsThisTownPanel.jsx` line 59, `WhoRunsThisTownPanel` (by a fragment) |
| 7 | 60 | 60 | 10 | 600 | Power | Assign a patron god to awaken the settlement’s religion layer. | `src/copy/deityAuthoring.js` line 90, `deityAuthoring.assign` (by a fragment) |
| 8 | 60 | 60 | 10 | 600 | Rumors & News | Beside each telling, what the DM knows to be true. | `src/components/new/tabs/RumorsTab.jsx` line 190, `RumorsTab` (by a fragment) |
| 9 | 30 | 30 | 19 | 570 | Plot Hooks | They have promised the same order to two buyers, and both are due to collect on the same morning. | `src/data/npcData.js` line 1262, `NPC_FACTION_LOYALTY.economy` (by a fragment) |
| 10 | 31 | 31 | 18 | 558 | Plot Hooks | Someone keeps paying off their small debts around the place before they can, and has left no name. | `src/data/npcData.js` line 1336, `NPC_FACTION_LOYALTY.other` (by a fragment) |
| 11 | 34 | 46 | 12 | 552 | Relationships | Neither mentions it, and both know exactly how much is still owed. | `src/data/npcData.js` line 2329, `STRESS_ECONOMIC_EFFECTS.old_debt` (by a fragment) |
| 12 | 60 | 60 | 9 | 540 | Power | Open a power to see the institutions behind it. | `src/components/new/tabs/power/PowerStrata.jsx` line 151, `ThePowers` |
| 13 | 60 | 60 | 9 | 540 | Magic | Reliance on magic, as judged at the first survey | `src/components/new/tabs/MagicTab.jsx` line 193, `MagicTab` |
| 14 | 41 | 41 | 13 | 533 | Power | How the powers stand to one another, grouped by the kind of tie. | `src/components/new/tabs/power/PowerStrata.jsx` line 430, `TheWeb` (by a fragment) |
| 15 | 60 | 60 | 8 | 480 | Outlook | Judged at the first survey; not re-run since. | `src/components/new/tabs/ViabilityTab.jsx` line 36, `FIRST_SURVEY_LABEL` |
| 16 | 60 | 60 | 8 | 480 | AI Notes | Woven into AI narration as established campaign flavor. | `src/components/new/tabs/NotesTab.jsx` line 132, `NotesTab` (by a fragment) |
| 17 | 57 | 57 | 8 | 456 | Faith | Most folk attend the rites through the year. | `src/domain/dossier/faithReading.js` line 399, `observanceOf` |
| 18 | 60 | 60 | 7 | 420 | Power | Who holds and who contests the seat. | `src/components/new/tabs/power/PowerStrata.jsx` line 151, `ThePowers` |
| 19 | 60 | 60 | 7 | 420 | AI Notes | Settlement facts still win where they conflict. | `src/components/new/tabs/NotesTab.jsx` line 132, `NotesTab` |
| 20 | 30 | 30 | 13 | 390 | Services | A room let in a private house, by the night or the week. | `src/data/institutionServices.js` line 1747, `INSTITUTION_SERVICES.Whisper market` (by a fragment) |
| 21 | 54 | 54 | 7 | 378 | Power | The seat is not in criminal hands. | `src/data/people/dmPowerLines.js` line 238, `CAPTURE_RUNG_LABELS` |
| 22 | 60 | 60 | 6 | 360 | Foundations | What is holding, what is strained | `src/components/new/tabs/SubstrateTab.jsx` line 217, `SubstrateTab` |
| 23 | 31 | 34 | 9 | 306 | Relationships | They are civil in public and unforgiving in private. | `src/data/npcData.js` line 2100, `STRESS_ECONOMIC_EFFECTS.peer_rivalry` |
| 24 | 60 | 60 | 5 | 300 | Institutions | The fabric of the place | `src/components/new/tabs/InstitutionsTab.jsx` line 32 |
| 25 | 60 | 60 | 5 | 300 | Power | to author and assign deities. | `src/copy/deityAuthoring.js` line 92, `deityAuthoring.assign` |
| 26 | 60 | 60 | 5 | 300 | Defense | A longer bar is safer. | `src/components/new/tabs/DefenseTab.jsx` line 430, `DefenseTab` |
| 27 | 35 | 35 | 8 | 280 | Defense | Wards, detection and counterspell are beyond this settlement. | `src/domain/display/defenseDisplay.js` line 254, `ARCANE_NONE` |
| 28 | 30 | 30 | 9 | 270 | Services | Grind grain into flour for bread and other foods. | `src/data/institutionServices.js` line 1126, `INSTITUTION_SERVICES.Merchant oligarchy` |
| 29 | 33 | 38 | 7 | 266 | Relationships | The two of them remember it differently. | `src/data/npcData.js` line 2136, `STRESS_ECONOMIC_EFFECTS.mentor_legacy` |
| 30 | 36 | 51 | 5 | 255 | Power | A house of this faith | `src/domain/dossier/powerSupport.js` line 93, `ALIGNED_BASIS` |

## Part E. Length of what is printed

### E1. Sentence length by tab

| tab | sentences | median words | share over 30 words | longest |
|---|---:|---:|---:|---:|
| Summary/Overview | 1,323 | 12 | 0.8% | 41 |
| Summary/Foundations | 90 | 6 | 0% | 10 |
| Summary/Plot Hooks | 2,782 | 17 | 0.3% | 40 |
| Systems/Institutions | 4,000 | 8 | 0.2% | 36 |
| Systems/Services | 3,915 | 7 | 0% | 24 |
| Systems/Economics | 2,083 | 11 | 0.7% | 34 |
| Systems/Resources | 237 | 11 | 1.3% | 32 |
| Systems/Power | 3,157 | 10 | 1.7% | 41 |
| Systems/Defense | 2,195 | 14 | 3.5% | 45 |
| Systems/Magic | 242 | 10 | 1.7% | 41 |
| Systems/Outlook | 159 | 9 | 0% | 29 |
| World/NPCs | 9,871 | 13 | 0% | 29 |
| World/Relationships | 7,455 | 10 | 0.1% | 32 |
| World/Daily Life | 664 | 14 | 0% | 30 |
| World/Traditions | 805 | 8 | 0% | 28 |
| World/History | 1,034 | 13 | 0.5% | 40 |
| World/Rumors & News | 120 | 14 | 0% | 18 |
| World/War | 60 | 18 | 0% | 18 |
| World/Faith | 215 | 11 | 0% | 23 |
| Notes/DM Notes | 60 | 9 | 0% | 9 |
| Notes/AI Notes | 300 | 9 | 0% | 18 |
| Notes/Chronicle | 0 | n/a | 0% | n/a |
| Summary/Crisis | 233 | 10 | 0% | 30 |
| all tabs | | 11 | 0.5% | |

### E2. The ten longest sentences printed

| # | words | town | tab | towns printing it | sentence | source |
|---:|---:|---|---|---:|---|---|
| 1 | 45 | own-words-thorp-7 | Defense | 1 | Food endurance: No granary: under siege the outlying fields would be lost; household stores would carry the thorp for about a month and a half at full rations, about two and a half months on half, and what is still harvested would stretch them further. | `src/domain/display/defenseDisplay.js` line 609, `foodEnduranceLine` (by a fragment) |
| 2 | 42 | own-words-thorp-1 | Defense | 6 | Food endurance: No granary: under siege the outlying fields would be lost; household stores would carry the thorp for about a month and a half at full rations, about three months on half, and what is still harvested would stretch them further. | `src/domain/display/defenseDisplay.js` line 609, `foodEnduranceLine` (by a fragment) |
| 3 | 42 | own-words-hamlet-1 | Defense | 6 | Food endurance: No granary: under siege the outlying fields would be lost; household stores would carry the hamlet for about a month and a half at full rations, about three months on half, and what is still harvested would stretch them further. | `src/domain/display/defenseDisplay.js` line 609, `foodEnduranceLine` (by a fragment) |
| 4 | 42 | own-words-village-4 | Defense | 1 | Food endurance: No granary: under siege the outlying fields would be lost; household stores would carry the village for about a month and a half at full rations, about three months on half, and what is still harvested would stretch them further. | `src/domain/display/defenseDisplay.js` line 609, `foodEnduranceLine` (by a fragment) |
| 5 | 41 | own-words-village-3 | Power | 1 | The Elder Council holds the seat and collects the taxes; the Religious Authorities have long told people that the Elder Council's rule is right and ordained, but the two are now at odds over a preacher who denounces the other power. | `src/generators/factionDynamics.js` line 440, `withConflictRelations` (by a fragment) |
| 6 | 41 | own-words-town-8 | Power | 1 | The Feudal Appointee holds the seat and collects the taxes; the Religious Authorities have long told people that the Feudal Appointee's rule is right and ordained, but the two are now at odds over who speaks for the place to outsiders. | `src/generators/factionDynamics.js` line 440, `withConflictRelations` (by a fragment) |
| 7 | 41 | own-words-city-7 | Overview | 1 | Sundsund has its back to the land and its face to the river; the approach by road brings you in the rear way, past the yards and the drying nets, into a settlement that plainly considers the water its front door. | `src/data/narrativeData.js` line 41, `ARRIVAL_SCENES.river` (by a fragment) |
| 8 | 41 | own-words-metropolis-3 | Power | 1 | The Ducal Governorship holds the seat and collects the taxes; the Religious Authorities have long told people that the Ducal Governorship's rule is right and ordained, but the two are now at odds over members leaving one power for the other. | `src/generators/factionDynamics.js` line 440, `withConflictRelations` (by a fragment) |
| 9 | 41 | own-words-metropolis-6 | Magic | 1 | Reliance on magic: Integral · for Grain & Bread, Foraging & Smallholding, Brewing & Malting, Herbalism & Remedies, Beekeeping & Wax, Spellcasting Services, Magical Items & Enchanting and food (druidic provision) · supplied by Mages' district, Academy of magic, Scroll scribe, Enchanter's shop, Elder Grove Council and Apothecary district | `src/domain/magicReliance.js` line 173, `FOOD_SUPPLY_DEPENDENT` (by a fragment) |
| 10 | 40 | own-words-hamlet-4 | Plot Hooks | 1 | No food comes in by trade now, and what is left here is in a few hands; those who hold it have quadrupled the price, and the locals are arguing over whether to pay, wait it out, or take it. | `src/generators/economy/foodBalance.js` line 47, `siegeCutsImports` (by a fragment) |


## Part F. One point printed more than once on one page

Facts only. "One page" is one tab as a reader sees it, with the header above the tabs.

1. Overview: the header above the tabs and the Overview's own first line both print the population, "N pop.", in 60 of 60 towns.
2. Power: 181 extra copies of a sentence on the tab, in 35 towns, 2,045 words. 174 of them appear as the powers are opened one after another (with every fold open at once, 7 copies in 5 towns). "Institutions behind this power (N)" 36 copies in 28 towns; "A house of this faith" 15 in 15; one faction description up to three times ("Market merchants who profit...", 9 copies in 6 towns).
3. Relationships: 104 extra copies in 16 towns, 946 words. "They cooperate efficiently and neither trusts the other at all." 18 copies in 13 towns; "Neither mentions it, and both know exactly how much is still owed." 12 in 10.
4. Economics, Economic Flows: 43 extra copies in 13 towns, 415 words. "Contributes to Entrepôt Trade - N% of income" 21 copies in 5 towns, up to 8 times in one town; "<trades> here depend on <goods> brought in." 17 copies in 10 towns.
5. Services: 34 extra copies in 23 towns. "Access to a house of worship" 23 copies in 15 towns, up to 4 times on the tab in one town.
6. Institutions: 33 extra copies in 33 towns, one per town. Each is a "Connection:" line naming the leader by title and trade ("Connection: Lord Mayor Folker Bauer, the senior guild master"), printed twice on the tab.
7. NPCs: 19 extra copies in 10 towns. "The Patron No One Names" 7 copies in 4 towns, and the same 7 on Relationships.

## Not measured, and limits

- Every tab of all sixty towns rendered. Nothing is "not measured" by failure. The Crisis tab is shown in 15 towns only; its medians are over those.
- The players' page and the shared page were not rendered: the task is the owner's view only.
- The InfoPill help popups (8,127 words over the sixty towns) are not counted, by the rule above. If they were read as folds, each tab would carry one more help line per section.
- jsdom has no stylesheet layout. Text hidden only by a class in a stylesheet other than those named above, or clipped by overflow, would be counted as visible. None of the product's hiding classes besides those was found in the tab components (PLAUSIBLE: a search of `src/components`, not a render check).
- Part C finds figures only: the same number with the same one or two words beside it on two tabs. The same fact told in other words is beyond it. A label that differs by one word between towns splits the count; with a one-word label all hits above are 60 of 60, and no pair falls between 15 and 30 towns.
- The section titles are read from markup and are approximate where a tab has blocks with no title; the share of a tab's words with no title is in the run's analysis file.
- Two renders made under one earlier walker version differed by 22 words in 622,627. The last two renders, under the final walker, gave the same 638,813 words. The cause of the earlier difference was not traced.
- The sources are where a search found the text. The symbols are PLAUSIBLE. Two name labels ("Fiachra Murray (the quarry master)", "Yuki Zhan (the luxury merchant)") are composed at render from a person's name and role; their composing code was not traced.
