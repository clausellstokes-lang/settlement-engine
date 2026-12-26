/**
 * rawColorLiteral.test.js — A+ design-a11y.1.
 *
 * Two things:
 *   1. RuleTester proof that visual-budget/no-raw-color-literal detects a raw
 *      pure-hex string literal ANYWHERE (object value, JSX attr, …) — broadening
 *      color governance past no-raw-color (JSX style props only) and
 *      no-forked-color-const (`const X='#hex'` only) — while exempting the token
 *      DEFINITION files and the sanctioned exact-value escape hatch swatch['#HEX'].
 *   2. The live ratchet: an OCCURRENCE BUDGET. There is a large grandfathered
 *      population of legitimate local design data (per-tab accent maps, the PDF
 *      theme, palettes), so the rule is not wired into the gate (it would emit
 *      ~1500 warnings). Instead this budget asserts the total count of raw color
 *      literals can only SHRINK — net-new raw color fails the gate, and the debt
 *      monotonically burns down toward zero (at which point flip the rule on).
 *
 * Occurrence count is split/move-invariant, so decomposition never trips it — only
 * migrating a literal onto a token/swatch lowers it. Lower BUDGET as that happens.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { afterAll, describe, it, expect } from 'vitest';
import { RuleTester } from 'eslint';
import { parse } from 'espree';
import visualBudget from '../../scripts/eslint-plugin-visual-budget.js';

// ── 1. RuleTester proof ──────────────────────────────────────────────────────
RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: 2024, sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
});

ruleTester.run('no-raw-color-literal', visualBudget.rules['no-raw-color-literal'], {
  valid: [
    { code: "const x = swatch['#FFFFFF'];" },          // sanctioned escape hatch
    { code: "const x = swatch['#abc'];" },
    { code: "const x = 'rgba(0,0,0,0.4)';" },           // not a pure hex
    { code: "const x = 'var(--color-gold-500)';" },     // css var
    { code: "const x = 'linear-gradient(#fff, #000)';" }, // hex inside a larger string is not a pure-hex literal
    { code: "const c = '#ffffff';", filename: 'src/design/tokens.js' },     // definition file exempt
    { code: "const c = '#ffffff';", filename: 'src/components/theme.js' },  // definition file exempt
  ],
  invalid: [
    { code: "const o = { color: '#ffffff' };", errors: 1 },
    { code: "const o = { accent: '#abc' };", errors: 1 },
    { code: 'const el = <rect fill="#abc123" />;', errors: 1 }, // JSX attribute literal
    { code: "const pair = ['#111111', '#222222'];", errors: 2 }, // array of hexes
  ],
});

// ── 2. Occurrence-budget ratchet ─────────────────────────────────────────────
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
// LOWERED 1335 → 1330 on 2026-08-29 by TE-STRIP-1: five raw-color occurrences left with the
// legacy settlement map's UI (src/components/townMap/** + SettlementDossierBackdrop.jsx + the
// landing map-plate card). Nothing was re-tokenised; the surfaces that carried them are gone.
// LOWERED 1330 → 1329 on 2026-08-30 by TE-STRIP-4 (ODQ §725/§772): ONE more occurrence left with
// the legacy map's DRAW stack — the presentation delete. ⚠ Worth its own line because the size of
// the delete and the size of the delta do not match at all: twenty-seven source modules went and
// they carried exactly ONE raw colour between them. That is the renderers having been disciplined
// about the styles registry, not the ratchet under-counting; measured out of its own red run
// ("expected 1329 to be 1330"), never inferred from the file count.
// LOWERED 1329 → 1326 on 2026-09-16 by THE PAINTED ARROW HEADER (owner orders: "Replace the arrow
// ribbon entirely with the following image"): three occurrences left with
// src/components/nav/FletchBand.jsx, the procedural fletching's SVG band, deleted with the rest of
// the ribbon. Nothing was re-tokenised; the new header adds none (its art is the owner's painting).
// Measured out of its own red run ("raw color literals: 1326 (committed 1329)") and attributed by
// re-executing this file's counter on the deleted module (3) and on every other retired or new
// header module (0 each).
// LOWERED 1329 → 1320 on 2026-09-16 by the COMPENDIUM TRIM (owner order: the map lenses and
// interior pages removed from the Compendium): nine `accent="#…"` Card literals left with the
// Lenses hub (five: furniture, hazard glyphs, anchor glyphs, contrast levels, district
// categories) and the Facets hub (four: natures, interior, room and furnishing kinds) in
// src/components/compendium/CatalogHubs.jsx. Nothing was re-tokenised; the hubs are gone.
// Measured out of its own red run ("expected 1320 to be 1329").
// COMBINED on the arrow-header branch (both landings stacked): 1329 - 3 - 9 = 1317, measured below.
// LOWERED 1317 → 1313 on 2026-09-17 by THE PADLOCK REMOVAL (owner order: "remove the other
// padlocks"): the never-rendered LOCKED kind left src/components/primitives/StateBadge.jsx with
// its three literals (bg, fg, border), and the roster-row padlock left
// src/components/new/npcComponents.jsx with its one unlocked-glyph colour (`'#b8a898'`; the
// pin beside it keeps its own). Nothing was re-tokenised; the controls are gone. Measured out of
// its own red run ("raw color literals: 1313 (committed 1317)").
// BUILD-T3 (dossier consolidation, 2026-10-30): the chair's CUTS in the World group removed
// whole blocks with their inline colours (the Relationships crossConns card and the Known
// Contacts rows, the History Recent Events slice and inline plot-hook kickers, the Faith
// patron-seat and niche blocks): 1303 -> 1291, measured out of its own red run. Nothing was
// re-tokenised; the blocks are gone.
// CURE LANE T10 (2026-10-30, the composed tip after twelve lane merges): 1291 -> 1244, measured
// out of its own red run ("raw color literals: 1244 (committed 1291)") and attributed commit by
// commit by re-executing this file's counter on each commit and its parent since T3's banking
// (6a996286 measured 1291). Every movement is a RULED cut or move; nothing was re-tokenised:
//   lane S  -23: 66d7f048 (RS-14, RS-2) tabConstants.js -11, the category labels' one source;
//                10b9f2f7 (RS-15..RS-17) ServicesTab.jsx -12, the grid and footer cut.
//   lane T2 -11: d97793c1 (T2-1..T2-8) SupplyChainsPanel.jsx -5, EconomicsTab.jsx -1;
//                97d9e66a (T2-14) the generation receipt MOVED ViabilityTab -> VersionsTab.jsx
//                (its four literals with it; the commit nets +2 in ViabilityTab's restyled
//                magic block), then cb596a5f (T2-15) took that block to the Magic tab, -2;
//                cd9b3df2 (T2-17..T2-19) PowerTab.jsx -5.
//   lane T1 -13: 133a7ada (T1-3) OverviewTab.jsx -1; 9de14b94 (T1-14, T1-15) the Overview's
//                Institutions roster cut, -21, and the new InstitutionsTab.jsx +9.
// ⚠ OF THOSE +9, SIX are the provenance badge and legend moved verbatim from the Overview, and
// THREE are fresh: statusOf's '#8a4010' and '#7a5010' and the service rule's '#d8c8a0' fallback.
// The net shrink absorbs them; they are named here so the next burn-down finds them first.
// CURE LANE T11 U10 (2026-10-30, the coordinator's order after T10's merge): those THREE fresh
// InstitutionsTab.jsx literals are routed through `swatch` (statusOf's swatch['#8A4010'] and
// swatch['#7A5010'], both existing tokens, and the service rule's swatch['#D8C8A0'], the one token
// added to src/design/tokens.js for it): 1244 -> 1241, measured out of its own red run.
// 1241 -> 1233 (2026-10-31, measured at the W2-VEIL-B merge out of this test's own red run): the wave-2 lanes
// built the curate screen, the search bar and the links on the primitives; eight raw literals left with the
// surfaces they replaced. A shrink, banked.
// 1233 -> 1232 (2026-11-01, X-37, measured out of this test's own red run): the Overview's spatial layout left
// the summary page (the owner's word), and the layout chip's raw border literal left with it. A shrink, banked.
// 1232 -> 1230 (2026-11-04, REGISTERS-4 door 8, measured out of this test's own red run at the composed tip): two raw
// literals left with the DEFENSE lane's compose (396933ae9), bisected over the integration branch's first-parent chain
// (1232 at c79891676, 1230 from 396933ae9 on). A shrink, banked.
// 1230 -> 1229 (2026-11-07, LANDING-R2, measured out of this test's own red run at the pool census composed): the
// Structural Crises section's `accent='#8b1a1a'` left ViabilityTab.jsx with reader-r1 unit 2 (d3b9280f6, the critical
// lists made one), measured by this file's counter on that commit and its parent (21 -> 20); every other src file is
// unmoved between rung 1's final tip 1bff51c6d and the composed tip. A shrink, banked.
// 1229 + 1229 -> 1228 (2026-11-08, MERGE-CAR): both sides' shrinks of the same base 1230 composed — the rung-2 landing's
// (ViabilityTab's accent, d3b9280f6) and the people car's (PEOPLE-3 HOOKS: the `relationship` hook category's colour);
// measured by this file's counter at the merged tip. A shrink, banked.
// 849 -> 847 (2026-12-21, NO FOLDS, unit P): the two raw colours of the inline card's pin (npcComponents.jsx: its pinned edge and
// its resting ink) left with the pin (the owner's words, "Please remove the pins."). A shrink, banked.
// 847 -> 843 (2026-12-22, NO FOLDS, unit B): four of the raw colours of the notice of the overlay's findings
// (AiOverlayViolations.jsx) left with its box, for the inks of the notice beside it. A shrink, banked.
// 840 -> 803 (2026-12-22, PRINT 1, measured by this walk): the print's tints, its greens and its boxes left (rows 1472 and 1473). A shrink, banked.
// LOWERED 723 → 721 on 2026-12-26 by THE PRINTED DOSSIER'S NEW LOOK: the ground of the print's fields to type in left
// (src/pdf/primitives/Editable.jsx), and the theme of the print names its repeated inks once. Measured by this file's own red run.
const BUDGET = 721; // committed raw-color-literal occurrences. EXACT. Lower on a shrink; never raise. 724 -> 723 on the joined copy, 2026-12-25: the ground of the Account's own switch left with the switch (account/OnOff.jsx). 727 -> 724 on 2026-12-25, ONE LOOK (measured by this walk): one red of danger, read from the token (authUI.jsx, IconButton.jsx, EditableInline.jsx); a shrink, banked. 731 -> 727 on 2026-12-24, THE TWO MARKS (measured by this walk): the hand-drawn four-colour "G" (authUI.jsx) gave way to Google's own file; a shrink, banked. 748 -> 731 on 2026-12-24, ONE SET OF WORDS (measured by this walk): the old service parts (serviceComponents.jsx) and the state palettes of tabHelpers.js left; a shrink, banked. 749 -> 748 on 2026-12-23, JOIN 1 (measured by this walk at the joined copy): the staff's older trends left with two (d05e9213ed), the faint blot's ink came with one (c854f95fd1); banked. 777 and 818 -> 749 on 2026-12-22, the one joined copy (measured by this walk): the three groups' shrinks composed. 813 and 803 -> 777 on 2026-12-22, MERGE 1, group A (measured by this walk): both sides' shrinks of the same 840 composed. 840 -> 813 on 2026-12-22, NEW WORDS 20, rows 1447 and 1448 (measured by this walk): the custom content page left its violet, its tints and its boxes; a shrink, banked. 844 + 843 -> 840 on 2026-12-22, LISTS 3's first merge (measured by this walk): both sides' shrinks of the same 847 composed. 846 + 847 -> 844 on 2026-12-22, LINKS 1, THE GROUND (measured by this walk): both sides' shrinks of the same 849 composed. 848 -> 846 on 2026-12-21, POP-UPS 10, unit (e) (measured by this walk): the purchase part (PurchaseModal.jsx) left with its two raw literals (the owner's word: "Remove this entirely"); a shrink, banked. 849 -> 848 on 2026-12-21, POP-UPS 7, K2 (measured by this walk, 849 without K2): the export sheet left its own paper ground ('#fffbf5') when it became a part of the page's flow; a shrink, banked. 855 -> 849 on 2026-12-18, CURES AFTER 7 (L43; measured by this walk, which read 857, red): the phone drawings of CURES LOOK 4 (j) had added four raw literals, the paper of their discs and boxes; About's schematics (aboutSchematics.jsx) now read that paper once from the swatch map (the same hex), its eight literals gone; the avatar's ring in the house's named gold (PublicAvatar.jsx, CURES AFTER 5) left one; a shrink, banked. 902 + 1074 -> 855 on 2026-12-15, FIFTH JOIN 14 merge 74 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): group D's batch three (Create's first screen, the landing, the look's site lane, the Compendium and the Gallery) joined; a shrink, banked. 1076 -> 1074 on 2026-12-15, SITE-PAGE COMPENDIUM 13, the Living World section (measured by this walk): the two cards' accent inks ("#1a3a7a", "#a0762a") left with their stripes, the section in the roll's form; a shrink, banked. 1083 -> 1076 on 2026-12-15, SITE-PAGE COMPENDIUM 13, the Operations section (measured by this walk): the three class inks ('#8b1a1a', '#3a1a7a', '#6b5340') and the receipt and undo chips' inks and grounds ('#1a5a2814', '#1a5a28', '#1a3a7a14', '#1a3a7a') left with the cards' stripes and tags, the section in the roll's form; a shrink, banked. 1088 -> 1083 on 2026-12-15, SITE-PAGE COMPENDIUM 12, the Magic and Religion section (measured by this walk): its five entries' accent inks ('#3a1a7a', '#5a2a8a', '#4a1a4a', '#1a4a2a', '#2a1a6a') left with their stripes, the section in the roll's form; a shrink, banked. 1093 -> 1088 on 2026-12-15, SITE-PAGE COMPENDIUM 12, the Powers section (measured by this walk): the archetypes' category inks ('#8b1a1a', '#1a4a2a', '#3a1a7a', '#4a1a4a', '#1a3a7a') left with their stripes and tags, the section in the roll's form; a shrink, banked. 1094 -> 1093 on 2026-12-15, SITE-PAGE COMPENDIUM 11, the Economy section (measured by this walk): the Exports & Imports card's own accent ink '#1a5a28' left with the card, the section in the roll's form; a shrink, banked. 1121 -> 1094 on 2026-12-15, SITE-PAGE COMPENDIUM 11's merge of the fifth join's tip 997fec6966 into its lane (measured by this walk at the merged tree, never a sum): the Compendium's front page, its Institutions page and its Tiers & Routes page joined in the site grammar (the lane banked 1193 -> 1166 on its own lane, SITE-PAGE COMPENDIUM 2, 3 and 5); a shrink, banked. 924 + 1077 -> 902 on 2026-12-15, FIFTH JOIN 14 merge 71 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): the panels' shared parts (LOOK PANELS 1 to 5) joined; a shrink, banked. 1089 -> 1077 on 2026-12-15, LOOK PANELS 5 unit 1 (measured by this walk on its own lane): the card of a regeneration's changes (RegenerationDeltaCard.jsx) left its twelve own colours (its ground, edge, inks and the nine sections' hues) for the page's own inks and hairline read from the root; a shrink, banked. 1099 -> 1089 on 2026-12-15, LOOK PANELS 2 part 3 (measured by this walk on its own lane): the shared card (Card.jsx) left its four variants' grounds, edges and titles' own colours for an entry in the page's own inks and hairline; a shrink, banked. 996 + 1019 -> 924 on 2026-12-15, FIFTH JOIN 14 merge 66 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): group B's branch (FIFTH JOIN B 2's batches one and two) joined; a shrink, banked. 1057 + 1083 -> 1019 on 2026-12-15, FIFTH JOIN B 2 group B merge 10 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK PANELS 1 parts 1 to 3 and LOOK PANELS B 1 and 2, which the lane holds, composed with group B merges 1 to 9; a shrink, banked. 1091 -> 1083 on 2026-12-15, LOOK PANELS B 2 part 2.10 (measured by this walk on its own lane): the network's effects (SettlementDetailNetworkEffectsPanel.jsx) left its tint, its bars' green and red fills and its figures' green and red inks for the kit's rating and the page's own inks; a shrink, banked. 1092 -> 1091 on 2026-12-15, LOOK PANELS B 2 part 2.9 (measured by this walk on its own lane): the narrative archive (NarrativeArchivePanel.jsx) left its open header's tint for a verb of the kit and ruled lines; a shrink, banked. 1094 -> 1092 on 2026-12-15, LOOK PANELS B 1 part 2.6 (measured by this walk on its own lane): the panel of coherence (CoherencePanel.jsx) left its amber box and its two severity inks for ruled lines in the page's own inks; a shrink, banked. 1095 -> 1094 on 2026-12-15, LOOK PANELS B 1 part 2.5 (measured by this walk on its own lane): the edit of names (SettlementDetailEditNames.jsx) left its open header's tint for a verb of the kit and ruled lines; a shrink, banked. 1099 -> 1095 on 2026-12-15, LOOK PANELS B 1 part 2.4 (measured by this walk on its own lane): the Edit face's neighbour link and neighbour network (SettlementDetail.jsx) and the link's card (SettlementDetailLinkNeighbourCard.jsx) left their tints, blue edges, stripe and dots for ruled lines in the page's own inks; a shrink, banked. 1101 -> 1099 on 2026-12-15, LOOK PANELS 1 part 3 (measured by this walk on its own lane): the export's sheet (ExportSheet.jsx) left its cards' white ground and tan edges for ruled entries in the page's own hairline; a shrink, banked. 1107 -> 1101 on 2026-12-15, LOOK PANELS 1 part 2 (measured by this walk on its own lane): the phase's chip (PhaseBadge.jsx) left its two phases' grounds, edges and inks for the page's own inks read from the root; a shrink, banked. 1121 -> 1107 on 2026-12-15, LOOK PANELS 1 part 1 (measured by this walk on its own lane): the shared state's badge (StateBadge.jsx) left its six kinds' grounds, edges and inks for the page's own inks read from the root; a shrink, banked. 1061 + 1117 -> 1057 on 2026-12-15, FIFTH JOIN B 2 group B merge 9 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK NOTES B 1 composed with group B merges 1 to 8; a shrink, banked. 1121 -> 1117 on 2026-12-15, LOOK NOTES B 1 (measured by this walk on its own lane; in the joined tree the joiner's own measure is the figure): Versions set in the kit's devices, the generation receipt leaving its two grounds and two edges ('#fdf4f4', '#f4faf5', '#e8c0c0', '#b8d8bd' in VersionsTab.jsx); a shrink, banked. 1062 + 1120 -> 1061 on 2026-12-15, FIFTH JOIN B 2 group B merge 8 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK NOTES C 1 composed with group B merges 1 to 7; a shrink, banked. 1121 -> 1120 on 2026-12-15, LOOK NOTES C 1 (measured by this walk on its own lane; T-37 point 1 (c)): the notes' tab set in the kit's devices, its field's own ground '#fffbf5' left; a shrink, banked. 1067 + 1121 -> 1062 on 2026-12-15, FIFTH JOIN B 2 group B merge 7 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): the join's merges 52 to 56, which the lane holds, composed with group B merges 1 to 6 (LOOK WORLD B's Faith, War, Rumors and News move no raw colour); a shrink, banked. 1086 + 1129 -> 1067 on 2026-12-15, FIFTH JOIN B 2 group B merge 5 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK SYSTEMS 3's Defense composed with group B merges 1 to 4; a shrink, banked. 1148 -> 1129 on 2026-12-15, LOOK SYSTEMS 3 (measured by this walk): Defense (DefenseTab.jsx) rebuilt in place in the new look, its readiness, threat, order, crime, force and capability palettes, grounds and edges left for the kit's sheet; a shrink, banked. 1096 + 1143 -> 1086 on 2026-12-15, FIFTH JOIN B 2 group B merge 4 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK SUMMARY 2's Foundations and LOOK SUMMARY 3's Guidance composed with group B merges 1 to 3; a shrink, banked. 1151 -> 1143 on 2026-12-15, LOOK SUMMARY 3, Guidance in the new look (measured by this walk): DMCompassTab.jsx left its panels' accents, its row dashes' tones and its friction cards' ground and edges for the kit's devices in the page's ink; a shrink, banked. 1153 -> 1151 on 2026-12-15, LOOK SUMMARY 2, Foundations in the new look (measured by this walk): SubstrateTab.jsx left its band pills' two raw tones ('#3f7d3f', '#b15a1f') for the kit's field list in the page's ink; a shrink, banked. 1016 + 1148 -> 996 on 2026-12-15, FIFTH JOIN 14 merge 65 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): Power (TABS SWITCH F) joined; a shrink, banked. 1074 + 1168 -> 1016 on 2026-12-15, FIFTH JOIN 14 merge 64 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): Economics (TABS SWITCH C) joined; a shrink, banked. 1168 -> 1148 on 2026-12-15, TABS SWITCH F 2 (measured by this walk, per file, on the lane's tip and on the join's 374158f6fd): the old Power tab's own code left at its switch (TABS SWITCH F 1, T-19 point 2) with its twenty raw literals (its cards', chips' and bands' tints), all twenty in src/components/new/tabs/PowerTab.jsx at the base; the rebuilt tab at that path draws none; every other file unmoved; a shrink, banked. 1091 + 1151 -> 1074 on 2026-12-15, FIFTH JOIN 13 merge 61 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): People and Resources (TABS SWITCH A 1 and 2) joined; a shrink, banked. 1168 -> 1151 on 2026-12-15, TABS SWITCH A 2 (measured by this walk on its lane; T-29 point 5: the joiner's own measure is the joined tree's figure): the old Resources tab's page left at the switch with its terrain tints, chips' grounds and edges, the gaps' tones and the exports' edges (ResourcesTab.jsx; the kept ResourceChainCard keeps its own); a shrink, banked. 1121 + 1096 -> 1091 on 2026-12-15, FIFTH JOIN 13 merge 60 (measured by this walk at the joined tree, never a sum; T-29 point 5; START-JOIN-LOOK-FIRST (e)): FIFTH JOIN B 1's group one (the Outlook with Magic, Plot Hooks with the Overview, Traditions and Daily Life with History) composed with the join's merges 52 to 56; a shrink, banked. 1136 -> 1121 on 2026-12-15, FIFTH JOIN 11 merge 56 (measured by this walk at the joined tree, never a sum; T-29 point 5): History joined (LOOK WORLD A 1 banked 1168 -> 1153 on its own lane, the History tab set in the kit's devices); a shrink, banked. 1151 -> 1136 on 2026-12-15, FIFTH JOIN 11 merge 55 (measured by this walk at the joined tree, never a sum; T-29 point 5): the Overview joined (LOOK SUMMARY 1 banked 1168 -> 1153 on its own lane, OverviewTab.jsx leaving its strip's gradient, its grounds, edges and chips); a shrink, banked. 1156 -> 1151 on 2026-12-15, FIFTH JOIN 11 merge 54 (measured by this walk at the joined tree, never a sum; the chair's ruling, T-29 point 5): the index of tabs and the search joined (LOOK CHROME 1 banked 1168 -> 1163 on its own lane, the old desk tab strip DossierTabStrip.jsx leaving with its own inks and grounds); a shrink, banked. 1121 + 1143 -> 1096 on 2026-12-15, FIFTH JOIN B 1 group B merge 3 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK WORLD A's History, Daily Life and Traditions composed with group B merges 1 and 2; a shrink, banked. 1136 + 1153 -> 1121 on 2026-12-15, FIFTH JOIN B 1 group B merge 2 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): LOOK SUMMARY 1's Overview and Plot Hooks composed with group B merge 1; a shrink, banked. 1153 -> 1143 on 2026-12-15, LOOK WORLD A 2 (measured by this walk): the Daily Life tab set in the kit's devices left its facts' tiles, their accents and edges, the lines' box and the owner's box for the kit's sheet (DailyLifeTab.jsx); a shrink, banked. 1168 -> 1153 on 2026-12-14, LOOK WORLD A 1 (measured by this walk): the History tab set in the kit's devices left its cards' edges, grounds, chips and the strip's dots, axis and legend squares for the kit's sheet (HistoryTab.jsx); a shrink, banked. 1156 + 1148 -> 1136 on 2026-12-15, FIFTH JOIN B 1 group B merge 1 (measured by this walk at the merged tree, never a sum; the chair's ruling that a joiner sets this figure at each merge, for the one signing): the join's Services switch (merge 51) and LOOK SYSTEMS 1's Outlook rebuilt composed; a shrink, banked. 1168 -> 1153 on 2026-12-14, LOOK SUMMARY 1, the Overview in the new look (measured by this walk): OverviewTab.jsx left its strip's gradient, its tags' and cards' grounds and edges, its conflict chips and its coherence notes' tints for the kit's devices and sheet; a shrink, banked. 1168 -> 1156 on 2026-12-15, FIFTH JOIN 11 merge 51 (measured by this walk at the joined tree, never a sum; the chair's ruling that the joiner sets this figure at each merge, for the one signing): the Services tab switched in place, the old tab's code left; a shrink, banked. 1168 -> 1148 on 2026-12-14, LOOK SYSTEMS 1 (measured by this walk): the Outlook (ViabilityTab.jsx) rebuilt in place in the new look, its verdict palette, severity tints, grounds and edges left for the kit's sheet; a shrink, banked. 1185 -> 1168 on 2026-12-09, SITE-PAGE CREATE I section (e), Trade (measured by this walk): Trade Dynamics on Advanced at a desk left its category tints, grounds, gold stripe and edges for the sheet (TradeDynamicsPanel.jsx); a shrink, banked. 1193 -> 1185 on 2026-12-09, SITE-PAGE CREATE H section (b) (measured by this walk): Fine-tune's resource chips on Advanced at a desk left their four state tones, grounds and edges and the legend's swatches for the sheet's chip face (ConfigurationPanel.jsx NearbyResourcesPanel); a shrink, banked. 1194 -> 1193 on 2026-12-06, SITE-DEFECTS B P21b (measured by this walk; the chair's ruling): the wait's steps done no longer draw in their own brown '#a08060'; a shrink, banked. 1198 -> 1194 on 2026-12-06, SITE-DEFECTS B of the sixteenth chair (measured by this walk; the chair's ruling): row T's three first-dossier teaching cards left with their three grounds, and P21's wait no longer draws a step to come in its own brown; a shrink, banked. 1200 -> 1198 on 2026-12-01, point 129 U1 (measured by this walk at 6c6eb36a6): the owner's Provenance seed row left with its code chip's ink and paper ('#3a2a18', '#f3ead8'); a shrink, banked. 1203 -> 1200 on 2026-11-20, PAGE-4's merge of PAGE-1 OUTPUT (F3b; measured by this walk at the merged tree, never a sum): the Economics header's Output chip left with its "n/100" and its three-tone figure colour ('#1a5a28', '#a0762a', '#8b1a1a'); a shrink, banked. 1206 -> 1203 on 2026-11-20, PAGE-1 CARD (F4; measured by this walk): the people card's influence dots left with the band they printed (a keyword misread at birth), and with them their three tones '#a0762a', '#6b5340', '#9c8068' (npcComponents.jsx `infColor`); a shrink, banked. 1216 -> 1206 on 2026-11-14, JOIN-2 (the true join, lane/join-2026-11-14; MEASURED by this walk at the joined tree, never a sum): the branch side's 1216 (the powers lane's) composed with r2-code-b's and the other lanes' removals (r2-code-b's own tip read 1221 against its own base; the walk at JOIN-1's 9e3880dd1 read 1212); a shrink, banked. 1225 -> 1216 on 2026-11-13, COHERENCE-POWERS-7 (measured by this walk): the Power tab's legitimacy breakdown chips (three tones of background, ink and border, nine literals) left with the points they printed (the owner: ratings, never the machinery). 1228 -> 1225 on 2026-11-09, OWNER-WORDS-DOSSIER item 3 (measured by this walk): the Power tab's standalone vignette paragraph and its border ternary left with the three governance pieces; the one paragraph that replaces them adds a single bordered block. 1230 -> 1229 on 2026-11-07, PEOPLE-3 HOOKS: the `relationship` hook category (unemitted since X-2) left the PLOT_HOOK_CATEGORIES registry with its colour '#5a3a1a'. 1313 -> 1303 on 2026-09-19: the fixes consist's label ladder and the band-primitive deletion removed ten raw literals.
// Pure-hex TEMPLATE elements are their OWN population with their OWN number. They are NOT
// folded into BUDGET: one number per population, so a future movement stays attributable to
// the population that moved. The last occurrence (src/components/ConfigurationPanel.jsx's random-pool resource chip,
// `color:`#8a6020``) left on 2026-12-09 with SITE-PAGE CREATE H section (b) (measured by this walk: 1 -> 0; banked).
const TEMPLATE_BUDGET = 0; // committed pure-hex TemplateElement occurrences, EXACT.
// 2026-08-16 (GVF-1, micro-batch train `gvf`): 1405→1335, AND both budgets become EXACT
// equality rather than `≤`. Two separate defects are being retired here.
//   (1) THE UNBANKED SHRINK. Under `≤`, a shrink is invisible: the da/dom landings retired 53
//       raw literals and the ceiling never followed, so 70 literals of silent headroom had
//       accumulated — net-new raw color could ship green against a ceiling nobody had lowered.
//       EXACT equality makes a shrink red until it is banked, which is the only way the
//       monotone-down ratchet actually stays monotone.
//   (2) THE TEMPLATE BLIND SPOT. The counter below reads `Literal` nodes only, so a hex
//       written as `` `#abc123` `` was invisible at every ceiling this file ever recorded.
//   Both numbers were MEASURED at this commit's own base by re-executing the counter in this
//   file — never inherited from a plan, a burn-down report, or an earlier lane's figure:
//     npx vitest run tests/lint/rawColorLiteral.test.js
//   ⚠ Re-record BOTH by measurement. Do not hand-edit either number to make a red go away.
// 2026-07-21 (K-1 fold-triage, ledgered): 1403→1405 records the +2 that shipped with the
// K-0b fold (d4747d6c) but was never re-triaged there — src/domain/townMap/arch/spike.js
// holds two engraving-plate literals (INK '#2b2622', PAPER '#efe7d6') for the DORMANT K-0
// gothic plate. spike.js is a byte-GOLDEN-pinned leaf (k0Determinism pins its exact SVG/PNG
// output), so tokenizing those two hexes would alter the pinned plate bytes — the raise is the
// only PROMISE-safe move. Not a license: a genuine measured inheritance from the K-0b fold,
// isolated to one dormant leaf. Monotone-down resumes from 1405.
// 2026-07-19 (FOLD BATCH 2 closing re-triage): 1443→1403 lowers the ceiling to the
// count MEASURED on the folded tree (pages/chrome/compendium/c14c15/c16/pdf all
// landed; the six branches NET-REMOVED 40 raw literals — the page recompositions
// and the CustomContent consolidation retired more literals than the restorations
// added). The VIOLET*→SLATE* rename itself is count-neutral: identifier renames
// touch no hex literals, and the retired swatch-key renames ('#7B4FCF'→'#5A6E82',
// '#EBE2FA'→'#E4E9EE', '#EBE2FA80'→'#E4E9EE80') live at swatch['#HEX'] call
// sites, the sanctioned exempt form. Monotone-down, gate-green on this lineage.
// 2026-07-19 (deep-craft burn-down, C16-lock): 1450→1443 lowers the ceiling to the
// MEASURED count on claude/deep-craft, locking the current tree's position (the
// deep-craft materials/burn-down work has added no raw literals). ⚠ HEADROOM NOTE for
// the manager: this consumes the last of the +23 fold-triage slack below — the ceiling
// now equals the count, so fold batch 2 (deep-craft-c14c15/c16/pages + restoration-*)
// re-triages this budget at fold time exactly as the 1427→1450 exception did if any
// branch lands net-new literals. Monotone-down and gate-green on this lineage.
// 2026-07-18 fold-triage EXCEPTION (ledgered): 1427→1450 records +23 literals that shipped
// across the S7/doc-wave/interiors/ladder folds while this global test sat outside the
// lanes' focused gates. NOT a license: the full suite now runs at every fold, and the
// ROUND 3 fix program carries the named task to tokenize these 23 back down.
// W5 (2026-07-12): ratcheted 1546 -> 1427. The W5 cosmetic wave migrated its
// map/threat palette onto swatch tokens (settlementThreat + the two AA swatches
// in design/tokens.js) rather than raw literals. W5's own lineage measured 1424;
// this review-fixes lineage (post W5 re-apply) carries 3 additional raw-color
// literals from its own advanced work, so the floor lands at the MEASURED 1427
// — still a monotone-down ratchet from 1546 (−119), gate green.

const PURE_HEX = /^#[0-9a-fA-F]{3,8}$/;
const isTokenSource = (rel) => /(?:design\/tokens|components\/theme)\b|src\/design\//.test(rel);

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx?|tsx?)$/.test(e)) out.push(p);
  }
  return out;
}

/**
 * Count BOTH raw-color populations in one source string, kept apart.
 *
 * `literals`  — `Literal` string nodes whose whole value is a pure hex, minus the sanctioned
 *               `swatch['#HEX']` escape hatch.
 * `templates` — `TemplateElement` cooked values whose whole chunk is a pure hex, i.e. the
 *               `` `#abc123` `` form. A hex embedded in a longer chunk (`` `1px solid #abc` ``)
 *               is NOT counted, mirroring the literal side's whole-value rule exactly.
 *
 * Taking a SOURCE STRING rather than walking the corpus is what lets the control arms below
 * execute the counter on a fixture. A budget guard whose counter can only be run over the whole
 * repository can never demonstrate that it counts the thing it claims to count.
 */
export function countColorsInSource(src) {
  let literals = 0; let templates = 0;
  let ast;
  try { ast = parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } }); }
  catch { return { literals, templates, parsed: false }; }
  const stack = [{ n: ast, parent: null }];
  while (stack.length) {
    const { n, parent } = stack.pop();
    if (!n || typeof n !== 'object') continue;
    if (n.type === 'Literal' && typeof n.value === 'string' && PURE_HEX.test(n.value.trim())) {
      const sw = parent && parent.type === 'MemberExpression' && parent.computed
        && parent.property === n && parent.object && parent.object.type === 'Identifier'
        && parent.object.name === 'swatch';
      if (!sw) literals++;
    }
    if (n.type === 'TemplateElement' && typeof n.value?.cooked === 'string'
      && PURE_HEX.test(n.value.cooked.trim())) templates++;
    for (const k in n) {
      if (k === 'loc' || k === 'range' || k === 'parent') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') stack.push({ n: x, parent: n }); }
      else if (v && typeof v.type === 'string') stack.push({ n: v, parent: n });
    }
  }
  return { literals, templates, parsed: true };
}

function countRawColorLiterals() {
  let literals = 0; let templates = 0; let scanned = 0;
  for (const abs of walk(join(ROOT, 'src'))) {
    const rel = relative(ROOT, abs).replace(/\\/g, '/');
    if (isTokenSource(rel)) continue;
    const c = countColorsInSource(readFileSync(abs, 'utf8'));
    if (!c.parsed) continue;
    literals += c.literals; templates += c.templates; scanned++;
  }
  return { literals, templates, scanned };
}

describe('raw-color-literal occurrence budget (A+ design-a11y.1)', () => {
  const counted = countRawColorLiterals();

  it('scans a non-empty corpus (the budget itself is not vacuous)', () => {
    // Without this, a broken walk would report 0 literals and 0 templates, and BOTH budget
    // arms below would be satisfied by having scanned nothing at all.
    expect(counted.scanned, 'parsed src files').toBeGreaterThanOrEqual(200);
  });

  it('raw-color literals match the committed budget exactly', () => {
    expect(
      counted.literals,
      `raw color literals: ${counted.literals} (committed ${BUDGET}). If you ADDED raw color, route it`
      + ` through a token or swatch['#HEX']. If you REMOVED some, bank the shrink: set BUDGET to`
      + ` ${counted.literals} with a dated note. This ratchet is EXACT so a shrink cannot go unbanked.`,
    ).toBe(BUDGET);
  });

  it('pure-hex template elements match their own committed budget exactly', () => {
    expect(
      counted.templates,
      `pure-hex template elements: ${counted.templates} (committed ${TEMPLATE_BUDGET}). A hex written`
      + ' as `#abc123` is raw color too. Route it through a token, or bank the change here.',
    ).toBe(TEMPLATE_BUDGET);
  });
});

// ── Control arms: prove the counter counts what it claims, on fixtures it is handed ────────
describe('raw-color-literal counter — control arms (not vacuous)', () => {
  it('counts a raw hex literal and exempts the sanctioned swatch escape hatch', () => {
    expect(countColorsInSource("const o = { color: '#ffffff' };").literals).toBe(1);
    expect(countColorsInSource("const x = swatch['#FFFFFF'];").literals).toBe(0);
    expect(countColorsInSource("const x = 'rgba(0,0,0,0.4)';").literals).toBe(0);
  });

  it('sees a pure-hex TEMPLATE element that the literal population cannot', () => {
    // THE LOAD-BEARING ARM. This is the exact shape every budget before this commit was blind
    // to: the template side must count it AND the literal side must still report zero, or the
    // second budget is measuring nothing that the first was not already measuring.
    const found = countColorsInSource('const c = { color: `#123400` };');
    expect(found.templates).toBe(1);
    expect(found.literals).toBe(0);
  });

  it('does not count a hex embedded in a longer template chunk', () => {
    // The negative control for the arm above: whole-chunk only, exactly as the literal side
    // requires a whole-value match. Otherwise the new budget becomes a false-positive machine.
    expect(countColorsInSource('const c = { border: `1px solid #c8a84a` };').templates).toBe(0);
  });

  it('reports parsed:false rather than a clean count when the source will not parse', () => {
    // "nothing was scanned" and "nothing was found" must never be the same value.
    expect(countColorsInSource('const = = ;').parsed).toBe(false);
  });
});
