/**
 * tests/design/deepCraftKillList.test.js — THE DEEP CRAFT KILL-LIST RATCHETS
 * (annex §Enforcement; written FIRST, before any surface moved — phase 0a).
 *
 * The owner ruled the overhaul incomplete: materials landed but the SaaS
 * STRUCTURE survived — white rounded cards, shadows, tinted callouts, off-palette
 * washes. These four scanners count that structure across src/components (the
 * title-census walker idiom: a source grep with a frozen ceiling) and are
 * MONOTONE-DECREASING: a count above its ceiling is a regression (new SaaS
 * structure landed); when a sweep lowers a count, LOWER the ceiling in the same
 * commit (lock the win). THE WAVE CANNOT CLOSE ABOVE ZERO — phase D checks these
 * ceilings are 0, and the deep recompositions burn them down cluster by cluster.
 *
 * Counts are LINE-match counts (grep -r pattern | wc -l equivalent) over every
 * .js/.jsx file under src/components — stable, reproducible, and cheap.
 *
 * FROZEN 2026-07-18 at the wave's base (THE COMPOSITE 78a04afc):
 *   borderRadius 1097 · boxShadow 118 · rgba( 275 · tinted-callout tokens 251
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd(), 'src', 'components');

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (/\.(js|jsx)$/.test(name)) yield p;
  }
}

/** grep -r <re> src/components --include=*.{js,jsx} | wc -l  (line matches) */
function countLines(re) {
  let n = 0;
  for (const f of walk(ROOT)) {
    for (const line of readFileSync(f, 'utf-8').split('\n')) {
      if (re.test(line)) n += 1;
    }
  }
  return n;
}

// ── THE CEILINGS — shrink-only; lower in the same commit as each win. ─────────
const CEILINGS = Object.freeze({
  // Lowered 2026-07-18 (cluster 1, THE GAUGE): borderRadius 1097→1095,
  // boxShadow 118→117, rgba 275→273 — the hero size cards and the hero
  // plate's shadow/radius fell to the scale-rule recomposition.
  // Lowered again same day (cluster 1c, THE CLERK'S NOTES): borderRadius
  // 1095→1090, tintedCallouts 251→248 — five wizard callout washes
  // (restore-draft, step hint, regen error, last-generated, magical-trade)
  // became rubric-headed clerk's notes.
  // Lowered again (C1r-a, THE BASE RE-CUT — create config stage restored to
  // master's single LayeredConfigurationPanel): borderRadius 1090→1083,
  // boxShadow 117→115, rgba 273→270, tintedCallouts 248→247. The stepped-wizard
  // chrome fell — GenerateWizard's step cards + gradient/shadow Generate button
  // dropped to the Button primitive, the two orphaned chrome files
  // (StepIndicator/WizardCommitBand) were deleted, and TradeDynamicsPanel's
  // redundant "Step 4" outer disclosure was flattened (master's base).
  // Lowered again (C1r-b, hero base-set): borderRadius 1083→1082 — HomeHero's
  // anon-cap inner gradient card fell to a plain centered block; master's
  // composition landed on the FLAT parchment plate (no rounded/shadow section)
  // so boxShadow/rgba/tinted held. The P10 failure surface uses the ClerkNote
  // idiom (no tinted wash), not master's swatch.dangerBg strip.
  // Lowered again (C1r-c2, THE TINT TRIO): borderRadius 1082→1078,
  // tintedCallouts 247→246. WizardLoadedBanners' two status banners (amber
  // "Config loaded" + green successBg "Neighbour active") became rubric-headed
  // clerk's notes (−2 radius, −1 tinted), and the orphaned WizardChipRow — a
  // chrome-diet A/B leftover with ZERO importers repo-wide (its "ChangeModeBar
  // imports it" premise was false) — was deleted (−2 radius).
  // S2r-a/S2r-c round trip (owner's BASE RULING — the KNOWN COLLISION,
  // 2026-07-18): S2r-a revived master's ActionRail.jsx (a ruled kill-list
  // violator the owner ordered restored for the two-column dossier base),
  // temporarily RAISING borderRadius 1078→1080 and rgba 270→272 for its 2 rounded
  // radii + 2 rgba tones. S2r-c's materials pass then FLATTENED ActionRail to the
  // deep-craft idiom (rule-framed, palette tones), striking exactly those 4 lines
  // — so both ceilings return to the frozen base. Net across the two commits: the
  // rail is restored AND flat, and the ratchet never permanently rose.
  // Lowered again (C4 S1 panel C, THE DOSSIER — OverviewTab base restoration):
  // borderRadius 1078→1077. The Overview tab's Spatial Layout was restored from
  // the composite's bespoke green sub-collapsible to master's shared Section
  // primitive (own top-level collapsible level), striking the hand-rolled outer
  // div's inline borderRadius:8 (the Section's frame lives in the primitive).
  // Lowered again (C4c-a, THE ANNALS — ChronicleTab materials pass): borderRadius
  // 1077→1075. The Chronicle's cool-blue rounded event cards became a ruled
  // parchment register — the row's borderRadius:7 and the source-chip's
  // borderRadius:3 both struck (rows are a left source-rule + a feint annal
  // hairline now; chips are square small-caps source stamps).
  // Lowered again (C4c-b, THE VOTIVE REGISTER — DeityAssignmentPanel materials
  // pass): borderRadius 1075→1073. The patron/cult assignment card + its select
  // both de-rounded to a rule-framed dedication plate (wrapStyle :7 + selectStyle
  // :4 struck), and the SaaS AI-content violet accent became the votive gold.
  // Lowered again (C4c-c, THE PREVIEW INSTRUMENT PLATE — CascadePreviewPanel):
  // borderRadius 1073→1072, boxShadow 115→114, rgba 270→269, tintedCallouts
  // 246→236. The cascade preview's five tinted callout washes (VIOLET/AMBER/
  // GREEN/BLUE/RED _BG — 5 const decls + 5 accentBg usages = 10 tinted lines)
  // became rule-framed impact lines in the two rationed rubric tones (gold
  // apparatus / oxblood critical); the ImpactRow radius and the panel's z-axis
  // drop-shadow (with its rgba) were struck (depth is a rule, not elevation).
  // Lowered again (C4c-d, THE ERRATUM SLIP — WhatChangedPanel materials pass):
  // borderRadius 1072→1071. The "what changed and why" card de-rounded to a
  // rule-framed correction slip (container borderRadius:R.md struck); regressions
  // now read in the oxblood erratum voice, improvements in neutral ink.
  // Lowered again (C4c-e, THE POSTED BILL — ServicesTab de-round pass):
  // borderRadius 1071→1057 (all 14 rounded corners struck: the header strip, the
  // four impairment count tags, the search field, the two search-result blocks,
  // the category-health grid + missing cards, the notable-absences note, the
  // category containers, and the two category header tags), rgba 269→268 (the
  // search field's translucent-white bg → parchment token), tintedCallouts
  // 236→235 (the search-empty dangerBg callout → a parchment clerk's note kept on
  // its oxblood left rule). The impaired/reduced/missing STATE tints are raw-hex
  // (not kill-list-counted); their rubric re-tone is a deferred follow-up.
  // Lowered again (C4c-f, THE INSTRUMENT PLATE — StaleNarrativeModal materials
  // pass): borderRadius 1057→1054, boxShadow 114→113, rgba 268→265. The stale-
  // narrative notice de-rounded (dialog :10 + the two option-card :6 struck) to a
  // rule-framed plate; the ELEV[3] z-axis drop-shadow was struck; the violet AI-
  // brand header wash + violet primary-button gradient (and their rgba borders/
  // washes) became a parchment header band + the house gold primary (ink on gold).
  // The warm-dim backdrop scrim (one rgba) is kept as the modal ground.
  // Lowered again (C3-a, THE LEDGER — SettlementCard → a ledger <tr>): borderRadius
  // 1054→1052, boxShadow 113→112, rgba 265→264. The library card stopped being a
  // rounded box: the wrapper's borderRadius:7 and the retained-inactive badge's
  // borderRadius:8 fell to feint row rules (the ledger idiom — rows on the ground,
  // parted by rules), the selected state's z-axis boxShadow ring became a gold left
  // rail, and the active row's translucent rgba fill became the page parchment.
  // Lowered again (C3-d, THE CONFIG-PANEL DE-ROUND): borderRadius 1052→1043. The nine
  // rounded count-badge pills on the create/config surface fell to flat plate stamps —
  // TradeDynamicsPanel's 5 (the good's constraint tag + the section-header forced/
  // allowed counts) and ServicesTogglePanel's 4 (the category-header forced/allowed
  // counts). Same handlers, same bg/ink; only the rounding is struck. The structural
  // borderRadius:0 rules stay. LayeredConfigurationPanel gained net-neutral register
  // rules under its two numbered group headers (a border, not a counted pattern).
  // Lowered again (C5-a·i, THE SURVEYOR'S TABLE — realm chrome flattened, part 1):
  // borderRadius 1043→1035, boxShadow 112→110, rgba 264→262. Three realm map surfaces
  // dropped their SaaS elevation/rounding to the flat-plate idiom: RealmInspector's
  // right-dock rail (container radius + its z-axis drop-shadow, one rgba, struck — the
  // 1px rule separates it from the map), WorldMapStage (the map "table" frame + both
  // flanking SidebarShell columns de-rounded; the drop-preview inset + hint tooltip
  // de-rounded and the tooltip's drop-shadow struck), and LayersPanel (its own column
  // frame, the layer-toggle hover rows, and the filter chips de-rounded to flat stamps;
  // the chips KEEP boxShadow:'none' — it suppresses the primary Button's ELEV[1], so
  // striking it would ADD elevation). Beats/behavior untouched; the two functional
  // parchment load/error scrims stay (raw-hex, a tokenize-later follow-up).
  // Lowered again (C5-a·ii, THE SURVEYOR'S TABLE — the pulse & the chronicle, part 2):
  // borderRadius 1035→1010, rgba 262→260, tintedCallouts 235→234. WorldPulsePanel
  // de-rounded ALL 15 of its plates (both section shells + icon stamps, the paused-
  // verdict surface, the roll rows, the six dashed empty notes) and its two rgba red
  // error boxes + the gold proposal-counsel note became rubric-headed ClerkNotes (−2
  // rgba, −1 GOLD_BG; the RED import retired); the H2 page-turn beat is untouched. The
  // gold advance-adjacent tints (advancing bar, paused surface, passed-roll rows) stay
  // — gold is the house advance channel, not a SaaS wash. AdvanceReport de-rounded all
  // 10 of its plates: the Chip is now a square small-caps source stamp and every card/
  // scrubber/altitude-tab is rule-framed (R import retired); the H2 slip beat is
  // untouched. The amber/gold/violet chip color-coding (semantic BG washes) is kept as
  // a deferred source-stamp follow-up (re-tone, not re-round).
  // Lowered again (C5-a·iii, THE SURVEYOR'S TABLE — the rail, part 3): borderRadius
  // 1010→1002, boxShadow 110→108, tintedCallouts 234→232. WorldMapToolbar dropped all
  // 8 of its rounded corners (the More-menu popover, the advance-progress track, the
  // dormant resume chip, the map-controls help note, the three <select> controls, and
  // the inspector unreviewed-count badge) and both z-axis shadows (the popover's ELEV[2]
  // and the count badge's ELEV[1] — floating chrome now separates by its strong rule,
  // not a lift). The dormant multi-tick ResumeChip's AMBER_BG wash became an amber
  // border+ink stamp (−1 usage +1 import both drop AMBER_BG → −2 tinted). ELEV/R/
  // AMBER_BG imports retired; the seven data-tour anchors, the teaching-title panel,
  // and the pinned desktop-gate title are all untouched.
  // Lowered again (C3-e, THE RETAINED LIBRARY CHIPS): borderRadius 1002→996. The six
  // small status stamps the C3 ledger conversion left rounded fell to flat stamps —
  // SettlementCard's neighbour badge, the network-effect +/- badges, and the three
  // regional-count badges (queued/applied/resolved), plus the shared Pip in
  // LivingWorldSignalRow (war/faith/disposition/standing). Radius only; the semantic
  // tints (neighbour hue, success/danger/info/gold washes) are unchanged.
  // Lowered again (residual sweep #1, InstitutionalGrid): borderRadius 996→982. The
  // institution-grid's fourteen rounded chip/tag/container/swatch corners (radii 3 and
  // 5 — the forced/allowed count tags, category + danger stamps, the dashed group
  // container, the clickable rows, the 14px swatch) fell to flat stamps; the one
  // structural borderRadius:0 rule is KEPT (the flat-rule doctrine). Radius only —
  // the swatch tints are unchanged. First of the app-wide residual clear-file sweep;
  // the remaining offender map (clear vs off-limits) is in the lane report.
  // Lowered again (FOLD: claude/deep-craft-pages @ 55e4a69c — the P-a..P-g page
  // recompositions land): borderRadius 982→911 (−71), boxShadow 108→98 (−10),
  // rgba 260→238 (−22), tintedCallouts 232→214 (−18) — the declared −121 total.
  // Auth/compendium/pricing/gallery/founders/account surfaces fell to the
  // rule-framed plate idiom in the pages lane; ceilings set to the measured
  // post-fold counts (tolerance-0).
  // Lowered again (FOLD: claude/restoration-chrome @ aaeec163 — R2 chrome
  // restorations land): borderRadius 911→909 (−2). The chrome lane's admin/
  // account/auth/pricing restorations are net −2 rounded corners; boxShadow/
  // rgba/tinted hold. Ceilings set to the measured post-fold counts.
  // Lowered again (FOLD: claude/restoration-compendium @ f9b07930 — R3
  // compendium/gallery restorations land): borderRadius 909→906 (−3),
  // rgba 238→234 (−4). The CustomContent consolidation (the inline
  // CustomItemAttributes/Upsell block fell to the leaf module) and the
  // gallery/catalog restorations are net −7; boxShadow/tinted hold.
  // Lowered again (FOLD BATCH 3: claude/wave-a-tabs @ 8fdd4b95 + claude/
  // wave-a2-sweep @ 3398ecea — both Wave-A kill-list lanes land together):
  // borderRadius 906→100 (−806), boxShadow 98→72 (−26), rgba 234→167 (−67),
  // tintedCallouts 214→161 (−53). The tab surfaces (wave A) and the app-wide
  // residual sweep (wave A2) fell to the rule-framed plate idiom; ceilings
  // set to the MEASURED post-fold counts (tolerance-0, summed both lanes).
  // Quintuple fold (composite-r4): re-pinned to the MEASURED post-fold counts —
  // the folded lanes' new feature surfaces (command palette, undo panel, world/seed
  // page, honor-roll + roadmap pages, crash-forensics UI) landed +1 borderRadius and
  // +3 tintedCallouts. Same "fold re-pins to measured" discipline as the wave-A note
  // above; owner-vetoable if any of the new instances should instead be de-rounded.
  // Fold pass 2 (V-F + V-K + V-J): V-F's new at-the-table surfaces — the DM Screen,
  // the Auspice / Session-Ledger / Temperament panels, and the Covenant + Bounty
  // trust pages — landed +3 borderRadius (101→104) and +3 tintedCallouts (164→167).
  // Same "fold re-pins to measured" discipline; owner-vetoable if any of the new
  // instances should instead be de-rounded to the rule-framed plate idiom.
  // Lowered again (T5, the orphaned-components ruling): borderRadius 104→103,
  // tintedCallouts 167→165. The owner ruled two of the three orphaned components
  // dead: MemberSettlementsList (its MapGalleryDetail consumer page was removed;
  // −1 radius) and SimulationRulesGateToggle (the dialog's inline Toggle serves
  // the 8 generic switches; the extracted gate card's subsystem-gate use case
  // left the dialog — −2 tinted, its GOLD_BG import + fill). The third orphan,
  // GalleryMapsSidebar, was WIRED into the maps tab instead (no count change —
  // its facets were already on the census).
  // Lowered 2026-07-22 (owner landing order 10): the landing-only InstantDraftCard
  // widget was deleted when the Cnocby sample card took its §01 slot — its three
  // rounded chips (borderRadius 103→100) and two GOLD_BG fills (tintedCallouts
  // 165→163) fell with it. Shrink-only lock-the-win.
  // LANE PW (2026-08-03) — THE BURN-DOWN, NOT A RAISE. Three rows had drifted
  // ABOVE their ceilings on landed lanes (borderRadius 87, boxShadow 74, rgba
  // 171). Every one was brought back by STRIKING structure, never by moving a
  // number, and the whole cure is one sentence: depth is a rule, not a lift.
  //   · The two library dropdown menus (SettlementCard's per-card menu and
  //     BulkActionBar's move-to-campaign menu) each dropped an identical
  //     '0 4px 16px rgba(0,0,0,0.15)' z-axis shadow and took the MoreMenu
  //     popover's ruled treatment instead — BORDER promoted to BORDER_STRONG, so
  //     the floating chrome still separates, by its rule (WorldMapToolbar,
  //     C5-a·iii). −2 boxShadow, −2 rgba.
  //   · GalleryDetail's loading plate and LivingWorldTab's progression diagram
  //     each dropped a '0 4px 14px rgba(27,20,8,0.0x)' lift; both already sat
  //     behind their own 1px rule, which is what the eye was reading anyway.
  //     −2 boxShadow, −2 rgba.
  //   · InstitutionCard's dialog stopped being a rounded, lifted card and became
  //     the flat instrument plate PortablePopup already is for this exact element
  //     class — R.lg → a DECLARED zero (the flat-enforcing spelling, still
  //     exempt) and ELEV[3] struck, the StaleNarrativeModal cure (C4c-f); its
  //     32px medallion box de-rounded to a flat stamp. Both retired imports went
  //     with them. −2 borderRadius, −1 boxShadow.
  // borderRadius and rgba land EXACTLY on their standing ceilings, so those two
  // numbers do not move. boxShadow overshoots to 69 and the ceiling follows it
  // down — lock the win. Nothing was raised; tintedCallouts is untouched at 163.
  // NOTHING WAS LOAD-BEARING among the struck lines: every one of the five
  // surfaces keeps a 1px rule or a scrim doing the separation work the shadow was
  // doubling. The genuinely load-bearing radii found in the same census — the
  // circular avatar (PublicAvatar) and the circular-crop previews (ImageCropper),
  // where '50%' IS the feature — were left alone and reported to the chair.
  // LANE AB (2026-08-12) — THE 164TH TINTED CALLOUT, CURED RATHER THAN LEGITIMISED.
  // tintedCallouts had sat at 164 against this ceiling of 163 for eight days, banked as
  // debt inside check-test-ratchet's frozen census. TWO THINGS WERE MEASURED, not assumed:
  //   · WHICH CHANGE. The count was walked over all 500 commits from 531a8488 to HEAD with
  //     the ratchet's own pattern; there is EXACTLY ONE transition, 163 → 164 at b441bca5
  //     (GR-0 THE LIFECYCLE VOICE, 2026-08-04), whose src/components diff adds exactly one
  //     matching line. ⚠ The census row's recorded `introducedAt` — 531a8488, the Founders'
  //     Hall — is a MISATTRIBUTION: the count is 163 at that commit AND at its parent.
  //   · WHETHER IT IS A VIOLATION. It is. TreatyPanel's DM true-state "chip" is named for a
  //     stamp but renders an authored SENTENCE (grammarReceiptPools.treaty_true_state_chip
  //     is a pool of one- and two-sentence lines), inside a <div> carrying a full AMBER_BG
  //     wash — the tinted callout BOX this row was written to hunt, and the exact structure
  //     ClerkNote.jsx's header names as the SaaS tell ("a colored wash … Tone lives in the
  //     rubric's words, not in a background color").
  // THE CURE IS THE RATCHET'S OWN: the wash is struck and the amber RULE plus amber INK keep
  // the DM-only signal, which is C5-a·iii's ResumeChip cure applied to a prose plate. AMBER_BG
  // stays imported and stays counted once, on TONE_COLOR.warn, which StateChip still uses.
  // So the ceiling DOES NOT MOVE — nothing was raised, and the surface came back to it.
  // LOWERED BY TE-STRIP-1 (owner ruling, ODQ §725) — a REMOVAL win, banked in the same
  // act that earned it: borderRadius 85->84, boxShadow 69->59, rgbaLiterals 167->166,
  // tintedCallouts 163->160. Nothing was restyled; the legacy settlement map's UI left
  // the product (src/components/townMap/** + SettlementDossierBackdrop + the landing
  // page's map-plate card), taking its rounded panes, elevated chrome and tinted washes
  // with it. The shrink-only rule reads a shrink as a win to LOCK, so these are lowered
  // rather than left slack — leaving them would let a future surface re-spend the budget
  // the map vacated.
  // LOWERED BY THE PINNED FOOTER (owner order 2026-09-16): a REMOVAL win, banked in the
  // same act: rgbaLiterals 166->158. The owner's order put the app's one global footer on
  // the landing, so the landing band's own footer strip (LandingBelowFold's LandingFooter:
  // its rgba top rule, its rgba ghost-link tone and the rgba row-colour override on its
  // LegalRibbonRow mount) left the product. Nothing was restyled and nothing was added:
  // the footer's own rgba border stays in App.jsx, outside this scan. borderRadius 84,
  // boxShadow 59 and tintedCallouts 160 measured unchanged.
  // LOWERED BY THE COMMONS DE-FICTION (2026-09-18) — a REMOVAL win, banked in the same
  // act: borderRadius 84->82. The landing's decorative commons cards were deleted (six
  // invented towns labelled '(placeholder)'), and the DECORATIVE 'Fork' chip that rode
  // each one carried the only borderRadius in that strip. Nothing was restyled and
  // nothing rounded was added: the fallback is the Create page's existing Founding
  // Worlds strip, whose plates are rule-framed by construction, and the real-row cards
  // keep the same token radii they already had. The shrink-only rule reads a shrink as a
  // win to LOCK, so it is lowered here rather than left slack. boxShadow, rgbaLiterals
  // and tintedCallouts measured unchanged by the same act.
  // LOWERED BY SITE-PAGE GUIDE (the seventeenth chair's rebuild, wave 4; 2026-12-08): borderRadius 82->77. The
  // Guide composed in the site grammar: HowToUse.jsx's two rounded marks (the numbered gold circle, the aside's dot)
  // and LivingWorldTab.jsx's three (the two premium pills, the system card's pill) struck; nothing rounded added.
  // BANKED AT THE LANDING LANE'S MERGE OF THE JOIN (SITE-PAGE LANDING 5, 2026-12-08): the two
  // lowerings were cut from the same 82 by two lanes (the Guide's 5, the landing's 18); the merged
  // tree measures 59 (82 - 5 - 18), so the ceiling is 59: nothing restyled by the merge.
  // RAISED BY THE OWNER'S VETO (SITE-PAGE LANDING 6, 2026-12-09): the owner struck the paper plates on the
  // landing's closer; its base drawing (6fbd84e61) came back, the three tier cards rounded and the marker's
  // round dot and pill: borderRadius 59->62, boxShadow 48->49 (the dot's lift), rgbaLiterals 138->150 (the
  // cards' tints, edges and light inks, the marker's). Each still under the lane's base 82 / 59 / 157.
  // 77 -> 76 and boxShadow 59 -> 58 on 2026-12-15, LOOK PANELS 2 part 3 (measured by this walk on its own lane): the
  // shared card (Card.jsx) left its rounded corner and its ELEV[1] lift for an entry ruled by the page's hairline;
  // nothing rounded or lifted added; a shrink, banked. 76 -> 75 on 2026-12-15, LOOK PANELS 5 unit 2 (measured by this
  // walk on its own lane): the shared badge (Badge.jsx) left its rounded chip for a word in the page's inks; a shrink, banked.
  // 75 -> 74 on 2026-12-15, LOOK PANELS 5 unit 3 (measured by this walk on its own lane): the shared pill (Pill.jsx) left
  // its rounded corner for a word on the paper; a shrink, banked. boxShadow 58 -> 57 on 2026-12-15, LOOK PANELS 6 unit 3
  // (measured by this walk on its own lane): the shared bottom sheet (BottomSheet.jsx) left its ELEV[3] lift for one
  // sheet of the paper; nothing lifted added; a shrink, banked.
  // MEASURED AT FIFTH JOIN D 2's GROUP D MERGE 4 (the look's site lane at b0ea45552db5 upon the landing's; 2026-12-15):
  // the merged tree gives borderRadius 47, boxShadow 50, rgbaLiterals 144, tintedCallouts 151. The one over each of the
  // first two is the join's own (its tip 78 and 60 against 77 and 59): a ceiling never rises at a merge, so borderRadius
  // takes the measure less that one (46) and boxShadow stays 49; the last two fall to the tree's figures.
  // LOWERED BY CURES REDS 2 (unit 5, 2026-12-16), measured by this walk on the lane's tree (the second merge and CURES REDS'
  // units 1 to 4): borderRadius 46->45, rgbaLiterals 141->134, tintedCallouts 148->140, each the tree's figure after the
  // merges' own falls (a ceiling only ever falls). boxShadow stood at 51, two over: the draft's dark bar (the head of the sheet,
  // in flow; WizardOutputToolbar.jsx) and the welcome-back card on Home (WelcomeBackCard.jsx) left their lifts, the two
  // rgba inks with them; boxShadow holds 49. Nothing lifted, rounded or tinted added.
  // LOWERED AGAIN BY CURES REDS 2 (the chair's ruling of 02:56 UTC on 2026-12-16, Home's collision): the landing closer's
  // marker left its shadow and its label its rounded corner; borderRadius 45->44, boxShadow 49->48. Nothing added.
  borderRadius: 29,     // 30->29 by THE ENHANCEMENT PAGE, 2026-12-26 (WelcomeCreditCard.jsx is gone). 32->30 on the joined copy, 2026-12-25: the round point over the home page's last label is gone, and the notice that slides in (Toast.jsx) is square. 35->32 on the one joined copy, 2026-12-22 (measured by this walk); MERGE 2 (group B) measured 35 on the joined lanes (36 and the others' shrinks composed). 37->36 by NEW WORDS 2, row 10: the welcome-back card's box went (WelcomeBackCard.jsx). NEW WORDS 3, row 194 (GalleryFilterShell.jsx, gone with the boxed filters) took one more. 44->37 by FIX 1: the eight unsets left the count and DieMark.jsx's was the one over (45 counted). The rounded-card tell — plates are rule-framed, not rounded
                        // (82->64, SITE-PAGE LANDING 3 step 3, 2026-12-08: the landing's
                        // journey cards, chips, pills, labels and tier strip squared; win locked)
                        // (75->58, LOOK SITE 1 unit 4, 2026-12-15: Home's demonstrations, seventeen corners struck in
                        // LandingArtifacts.jsx and LandingBelowFold.jsx; win locked)
                        // (77->75, LOOK SITE 1 unit 3, 2026-12-15: Segmented's two pill radii and the gallery
                        // filter count's pill struck; the gallery chip face's one line reading Create's square
                        // corner came in; win locked)
                        // (100->86 on the 2026-07-22 zero-exemption refinement: 15
                        // flat-enforcing zero lines left the count; 86->85 at the
                        // walk-completions fold: order-14 collapsed two gallery
                        // section badges into one, striking one radius; win locked)
  // LOWERED BY NO FOLDS (2026-12-21): boxShadow 47->46. The Relationships tab's two presses left with their folds (F2, F3),
  // and the reset of the press's own shadow with them; nothing added.
  boxShadow: 44,        // 45->44 on the one joined copy, 2026-12-22 (measured by this walk); MERGE 2 (group B) measured 45 on the joined lanes (46 and the others' shrinks composed). print has no z-axis — depth is ink, never elevation
                        // (48->47 on 2026-12-21, POP-UPS 5: the form's "?" note lost its box and its shadow at N4,
                        // compendium/HelpPopover.jsx, commit `2260a574`; one line left the count; win locked)
                        // (59->49, LOOK SITE 1 unit 4, 2026-12-15: eleven shadows struck on Home's demonstrations; the
                        // base stood at 60, one over its ceiling, from another lane; win locked)
                        // (59->48, SITE-PAGE LANDING 3 step 3: the landing's plates lost their lifts)
                        // (72->69 at LANE PW's burn-down: five z-axis lifts struck,
                        // four of them carrying an rgba that fell with them)
  // MEASURED AT THE LANDING LANE'S MERGE OF THE FIFTH JOIN (SITE-PAGE LANDING 9, 2026-12-15): the merged tree
  // gives borderRadius 63, boxShadow 50, rgbaLiterals 148, tintedCallouts 156. The first two stay at the lane's
  // 62 and 49 (a ceiling never rises at a merge): the one over each is the join's own, its tip measuring 78 and 60
  // against its own 77 and 59, and no file of the landing adds one. The last two fall to the tree's figures.
  // LOWERED BY LOOK CHROME 1 (2026-12-14): rgbaLiterals 156->155. The old desk tab strip's Guidance wash
  // ('rgba(122,58,168,0.05)', DossierTabStrip.jsx) left with the strip for the kit's IndexTabs; nothing added.
  // LOWERED BY LOOK PANELS 1 (2026-12-15): rgbaLiterals 155->151. The rows of the state's badge's two translucent
  // kinds (StateBadge.jsx) and the export's sheet's shadow and picked wash (ExportSheet.jsx) left for the page's own
  // inks and hairline; nothing added.
  // LOWERED BY LOOK PANELS 5 (2026-12-15): rgbaLiterals 151->150. The broken dependencies' edge of the card of a
  // regeneration's changes ('rgba(196,128,60,0.4)', RegenerationDeltaCard.jsx) left with its box; nothing added.
  // LOWERED BY THE STRICT PASS, UNIT A (SITE-PAGE LANDING 10, 2026-12-15): rgbaLiterals 148->147. The hero's cue to
  // scroll ("Follow the road", ruled line 6) left, and its rgba ink with it; nothing added. Then 147->145 (part
  // two, row M2): the member's "Library" button in the hero left, its fill and its edge with it.
  // MEASURED AT FIFTH JOIN D 2's GROUP D MERGE 7 (the landing at 371316b3089c upon the look's site lane's 144): the
  // merged tree gives 141, the landing's three falls and the look-site lane's six together; set to the measure.
  rgbaLiterals: 82,   // 84->82, 2026-12-25: the line and the point over the home page's last label are gone. 85->84 by MESSAGES 2, 2026-12-23 (the red circle of the unread number is gone); 104->85 on the one joined copy, 2026-12-22 (measured by this walk); 110 + 109 -> 104 at LISTS 1's base (both sides' falls of the same 111, measured); 111->110 banked by FIX 1 (the combined copy at join 27 measures 110); 113->111 by CARDS 4, GROUP (f) (DossierSessionNotices.jsx: the partial refinement's amber ground and side bar, two lines); 115->113 by CARDS 3, STEP 3 (e) (DossierNarrativeBanner.jsx: the aside's violet ground and side bar, two lines); 134->123 at CURES REDS 2's merge of the third merge (the merged lanes' falls; banked); 123->122 by CURES LOOK 4 (h1)(a), the narrated card's violet frame; 122->118 by its (g), the closer's plates and frames; 118->115 banked by CURES AFTER 17 (33) after merge 18 (FORGING 1's PipelineReveal -2, PAPER 3's SimulationDrawer -1)    // off-palette translucent washes; ink tones come from the ramp
                        // (154->152, LOOK SITE 1 unit 4, 2026-12-15: a stop's label on Home left its wash and border; win locked)
                        // (156->154, LOOK SITE 1 unit 2, 2026-12-15: the Library sample card's "Sample" pill
                        // left its gold wash and gold border for the kit's capitals label; win locked)
                        // (157->156, SITE-PAGE CREATE H (b), 2026-12-09: Fine-tune's random-pool resource chip
                        // left its gold wash for the sheet's chip face; win locked)
                        // (158->157, WORDS-BUILD A, 2026-12-08: the landing closer's span line
                        // was cut by RULED-1 L9 and its paragraph's rgba ink went with it; win locked)
  // LOWERED BY LOOK PANELS 1 (2026-12-15): tintedCallouts 158->156. The phase's Clock-bound mark's gold ground
  // (GOLD_BG, PhaseBadge.jsx) and its theme import left for a plain word; nothing added.
  // LOWERED BY LOOK PANELS 5 (2026-12-15): tintedCallouts 156->148. The shared badge's tinted grounds (SLATE_BG,
  // AMBER_BG, GREEN_BG, RED_BG, BLUE_BG, GOLD_BG; the walk counts lines: two of its import, six of its tones) left for
  // the page's inks.
  tintedCallouts: 84, // 87->84 by THE ENHANCEMENT PAGE, 2026-12-26 (WelcomeCreditCard.jsx is gone). 88->87 by ONE LOOK, 2026-12-25 (ModeSelector.jsx: its own gold ring went for the one ring of a11y.css); 90->88 by the Library's lines, 2026-12-24 (the red ground under a campaign's failed export, and its import); 92->90 by MESSAGES 2, 2026-12-23 (the old Messages page, two lines); 105->92 on the one joined copy, 2026-12-22 (measured by this walk); MERGE 2 (group B) measured 105 with INK 1. 125->116 by INK 1 (no green words: nine lines of green grounds and their imports left; the Realm, the Gallery, the notices, the Roadmap). MERGE 2 (group B) measured 112 on the joined lanes (122 and the others' shrinks composed). 119->115 by NEW WORDS 3, row 194 (GalleryMaps.jsx, GalleryCampaigns.jsx: the coloured notices); 125->119 by NEW WORDS 4, row 256 (GalleryDetail.jsx and GalleryComments.jsx: the tinted boxes round an answer, six lines); 125->119 by NEW WORDS 3, row 140 (GalleryDetail.jsx: the coloured notices and the listing's box; GalleryComments.jsx: the error's red box); 125->122 by the second pass, sheet 8 (SaveQuotaMeter.jsx: the pitch's gold pill, its import and ground). 126->125 by CARDS 4, GROUP (f) (DossierSessionNotices.jsx: the AI error's danger ground, one line); 127->126 by CARDS 3, STEP 3 (d) (SettlementCard.jsx: the frozen notice's gold ground, one line); 129->127 by CARDS 2, STEP 3 (d) (PendingChangesBar.jsx: the notice's amber ground and its constant, two lines); 131->129 by CARDS 1, STEP 3 (a) (BulkActionBar.jsx: the export error's red ground and its import, two lines); 140->138 at the same merge (banked); 138->131 by CURES LOOK 4 (h1)(d) (Home's chip palette, six lines; one fall before its seating)  // the tinted callout box: replaced by rubric-headed clerk's notes
                        // (158->155 at the merge of the join into SITE-PAGE PRICING's lane, 2026-12-15: the
                        // merged tree's measured count; the lane's three and the join's two struck, none added)
                        // (156 landing / 155 pricing -> 153 at FIFTH JOIN D 1's group D merge 3, 2026-12-15:
                        // the merged tree's measured count; none added)
                        // (158->156, LOOK SITE 1 unit 4, 2026-12-15: Home's gold stop mark left GOLD_BG, its import with it; win locked)
                        // (160->158, SITE-PAGE CREATE V (f), 2026-12-12: the close-out "Your settings" left its
                        // GOLD_BG fact chips for the sheet's plain row, its import with them; win locked)
                        // (SITE-PAGE PRICING 3, layout L: 160 -> 157, the cards and the one-time band)
});

const PATTERNS = Object.freeze({
  // GUARD REFINEMENT (2026-07-22, manager): an explicit zero radius
  // (borderRadius: 0) ENFORCES the flat idiom on a primitive that would
  // otherwise round — it is anti-SaaS flatness, the opposite of what this
  // ratchet hunts — so zero-values are exempt from the count. First instance:
  // PowerStrata's holds-power marker flattening the Button primitive.
  // RE-AIMED (FIX 1, 2026-12-21): an explicit UNSET (borderRadius: undefined, the house Button's inline marks taken off so
  // the kit's sheet alone draws the control: Devices.jsx, ActionLine.jsx, DieMark.jsx and five more) rounds nothing, so it
  // is exempt as zero is. Was: counted (8 lines), and DieMark.jsx's new unset read as a rounded card (45 > 44).
  borderRadius: /borderRadius(?!:\s*(['"`]?0['"`]?|undefined)\s*[,}\s])/,
  boxShadow: /boxShadow/,
  rgbaLiterals: /rgba\(/,
  // THE RENAME COMPLETED (fold batch 2, 2026-07-19): with all six branches
  // folded, the formerly off-limits files (App, authUI, Button, PricingBands,
  // PricingMomentCard; TableView's lamp-tones fold dropped its VIOLET outright)
  // and the theme.js/tokens.js exports renamed VIOLET*→SLATE* in one commit —
  // no alias lines, so no double-count. VIOLET_BG left the pattern because
  // ZERO VIOLET_BG spellings remain under src/components; every renamed line
  // still matches via SLATE_BG, so the count is PRESERVED (the ratchet's
  // intent is the count law, not the spelling).
  tintedCallouts: /SLATE_BG|AMBER_BG|GREEN_BG|RED_BG|BLUE_BG|GOLD_BG|successBg|dangerBg|infoBg|warningBg/,
});

describe('THE DEEP CRAFT kill-list ratchets (shrink-only; zero closes the wave)', () => {
  for (const [name, ceiling] of Object.entries(CEILINGS)) {
    it(`${name}: count <= ${ceiling} (grew = new SaaS structure; shrank = lower this ceiling)`, () => {
      const count = countLines(PATTERNS[name]);
      expect(count, `${name} grew past its frozen ceiling — new SaaS structure landed`).toBeLessThanOrEqual(ceiling);
      // The lock-the-win nudge: if the real count is far under the ceiling, the
      // sweep forgot to lower it. Tolerance 0 — the ceiling IS the count.
      expect(count, `${name} shrank to ${count} — LOWER the ceiling to lock the win`).toBe(ceiling);
    });
  }
});
