# One verb and one name, ruled (the tenth words ruling)

The seventeenth chair, 2026-12-08 17:10 UTC. It rules `NAMES-AND-VERBS.md` (SITE-WORDS 11, `SITE-WORDS 11 BUILT` at 3b622a9e3 on
`lane/site-words-11-2026-12-08`), the table of item 4 of the owner's list. The product was read on the fourth join at
e5ce0621e7. The chair read the table whole and, in the code at that commit, every line an amendment below rests on (named
at each). Nothing is applied by this file: the words builders build it (section 8). Every line is the owner's to veto:
name its row. Old beside new for a row not written out here is in the table, at its row.

## 1. The five questions the table put

1. "DRAFT". RULED AGAINST THE TABLE: "Draft" names a settlement that is not canon, saved or not. The Library keeps its
   badge "Draft" and its filter "All; Drafts; Canon" (D9, D10 not changed), and the Guide's line stays (D12; RULED-2 L0).
   Why: the Library's column is the phase, and the product has two phases, draft and canon (`LibraryToolbar.jsx:209-218`,
   "Filter settlements by phase"; `SettlementCard.jsx:323-325`). Every row of a Library is saved, so a badge "Saved"
   would tell a reader nothing, and under a filter "All; Saved; Canon" a canon settlement, which is saved, would fall
   outside "Saved". The same word in the same sense names the PDF ("Draft Brief" beside "Canon Dossier"), the landing's
   "Canonize the draft" and the import notices. Item 4's fourth name is read so: one not yet saved is a draft too, and
   where what matters is that it is not saved, the line says "unsaved". FOR THE OWNER: this is the one place where the
   chair's reading narrows item 4; the table's pick was "Saved".
2. THE ONE NAME FOR SIZE: "Size", as tabled. "Tier" is also the paid plans' word and "Population" is a headcount. In a
   sentence "settlement size" is the same name.
3. THE MODES: "Basic" and "Advanced", as the roadmap's 4.B2 decided. In a sentence: "Basic mode", "Advanced mode". The
   Guide's lines that earlier rulings wrote with the old names follow (section 5).
4. "FORGE AGAIN", not "Reforge": one verb in its plain form. "Reforge" would be a second verb of making, and a smith's
   reforging reworks the same piece, where this control discards the draft and draws another.
5. THE ESSAYS: not reached, as tabled. "Town" stays where About's and the Guide's prose speaks of towns as places. It
   becomes "settlement" only in a sentence that names what the product makes or what the reader does with it; the one
   such line this table names is RULED-3's LW1 (section 5). The lane that lays those pages reads their sentences
   against this rule.

## 2. Accepted as tabled

| Where | Rows | What the owner reads |
|---|---|---|
| The hero, signed in | A1, A3 | The button reads "Forge a {size}", as a visitor's does. Over it: "Pick a size and forge a settlement, from thorpe to metropolis." |
| Create's headers | A4, A5, A6 | One heading, "Forge a settlement". The small capitals line over it, which said the title again with another verb, is cut. Under the first screen's heading: "Pick a mode." |
| The modes | A7, A16 | "Basic" and "Advanced". Read aloud on the bar: "Create, change mode" |
| The form's button | A8 | "Forge a draft"; while it works, "Forging…" |
| The recall note | A10 | "Last forged" |
| The closing step | A12 | "Forging from your chosen foundations below." |
| The draft's toolbar | A13 | "Forge again"; while it works, "Forging…"; on hover, "Forge a new draft from the same configuration. The current draft is discarded." The name read aloud is the button's own words |
| After a purchase | A15 | "Forge another" |
| The landing's sample | A18 | "A whole settlement from the simulator. Yours is forged in about eight seconds." See the note under this table |
| The Surveyor's Build stage | A19, A20 | "Forge and compare"; "Forging…". The button that saves what was forged reads "Save the settlement" |
| The Roadmap page | A22 | "The best way to see where this is going is to forge one." |
| Search descriptions | A24, A25, N8 | Create's: "Forge a living tabletop-RPG settlement: economy, factions, NPCs, institutions and history, ready for the table." Pricing's two forms open "SettlementForge pricing. Forge and save settlements free, or unlock ...". The site's: "Living tabletop-RPG settlements with economies, factions, NPCs and history, simulated as a world that keeps running." Each is shorter than today's, which the file's own note asks for |
| Create's working lines | A27 | "A settlement may have none; ..."; "A random compatible subset is selected each time you forge."; "In random pool. Eligible for this settlement. The pick is made when it is forged, based on route and terrain." |
| The general noun | N1, N2, N3, N4, N5, N6 | "settlement" for "town" where any size is meant: the landing's card, the share dialog's three lines and the Guide's copy of one, the unlisted link's bar, the Account's line ("Turn a settlement's data into table-ready prose."), the Library's hint |
| The size | S1, S3, S4, S5, S6 | "Size" on Create's label, its closing chip and the Gallery's filter; "No services at this size." and "Raise the size, or widen the filters above ..."; the note's body, "Thorpe through Metropolis. Each size sets ..." |
| Random | X1, X2, X5 | The two toggles read "Random" pressed or not: the pressed state shows in the button's fill and is read aloud (`ConfigurationPanel.jsx:91`, read). Age's first choice reads "Random". The name field: "Leave blank for a random name" |

KEPT AS TABLED: N7, D3, X3 ("Auto (from route)": the terrain is random only when the route is, `resolveConfig.js:113-114`,
read), and the other acts the table lists and leaves ("Fork", "Reroll", "roll" for a draw, "Build" for a realm).

A18, THE FIGURE. The table says no measure stands behind "eight seconds". One does, in part, read by the chair: the
reveal a visitor watches runs for a set window, and for a town that window is 6 to 9 seconds
(`PipelineReveal.jsx:53-65`). So "about eight seconds" is the reveal's set pace for the visitor's one size. The
engine's own time on top of it is the measure still owed to the landing's wave.

## 3. Amended by the chair

- A9 with D2, THE LEAVE DIALOG. Title: "Leave this draft?" Body: "This draft isn't saved, and the same result won't
  come back. Your configuration is kept, so you can forge again." 23 words for 30. The table's form dropped the fact
  that the draft is not saved, which question 1 no longer lets the word "draft" carry, and brought in "seed", a word
  the form never shows. That the same result does not return is CONFIRMED: the form has no seed field, and each press
  draws a new seed (`resolveConfig.js:65-66`).
- A11, UNDER "Or start a new settlement": "Pick a mode to forge another." The second sentence, "Your last settlement
  remains saved above.", is CUT: it says "saved" of a settlement that may never have been saved, and the code's own
  note says that picking a mode clears it (`GenerateWizard.jsx:646-649`). A BUILDER'S CONDITION, no words: say in
  STATE whether picking a mode there passes through the leave dialog when the draft is unsaved. If it does not, that
  is a defect to name, not to mend.
- A14, THE COACH'S LAST LINE: "Forge another", and under it "Same settings for a new draft, or switch modes to start
  over." The table's form used the verb twice and grew the line.
- A21: "Saved to your Library as a draft." The table cut "as a draft"; by question 1 it stays, and it tells the reader
  the settlement is not canon yet.
- A23, THE COMPENDIUM'S LIVING WORLD LEAD: "A settlement is forged; the living world then runs its region for years."
  "in seconds" is cut here: it prints once on the site, in the owner's line on Pricing (RULED-3, LW1's note). The
  under-development mark still hangs at this sentence's end.
- A27, ONE MORE LINE OF THE SAME BLOCK (`ConfigurationPanel.jsx:87`): "Each selected stress is applied to the
  settlement." for "... to the generated settlement."
- A28: "... fresh for each settlement."; "... to roll them for each settlement ..."; "Roll all five priorities fresh
  for each settlement". The table's "for every settlement you forge" grew three lines by four words.
- S2, THE NOTE'S TITLE: "Settlement size" for "Settlement Tier". A note's title stands alone in its card.

## 4. Not changed, against the table

- A2, THE HERO'S NAME READ ALOUD ("Anonymous settlement generator"; "Welcome back. Instant generator"). It names the
  widget, the maker, which this table leaves by its own rule; no sighted reader sees it; and 23 e2e locators in
  four files hang on it. Listed with the maker's names (section 7).
- D1, THE RESTORE NOTE: "Your unsaved {size} "{name}" is still here." stays. Its rubric is "A save was interrupted":
  that the thing is not saved is the point of the line.
- D9, D10: question 1.
- THE KEYS NO PAGE READS (the table's section 8). None is cut by this ruling. A dead key prints nowhere, so no reader's
  word changes; cutting one is a cleanup that touches every locale file. RULED-1's B3 and B4 stand.

## 5. Earlier rulings that follow this one

These were written with the names the product printed then, or before item 4 was decided. Each is now built in the
form below; nothing else of its row changes.

| Ruling and row | As ruled | Now |
|---|---|---|
| RULED-2 Q2 (`HowToUse.jsx:250`) | "... Basic Generate for minimal config (tier, route, threat, terrain) or Advanced Generate for ..." | "Signed in, pick a mode on the Create tab: Basic for minimal config (size, route, threat, terrain) or Advanced for the full step-by-step wizard with priority sliders, institution toggles, services, and trade dynamics." |
| RULED-2 Q5 (`:255`) | "... then force that institution in Advanced Generate's Institutions step." | "... then force that institution in Advanced mode's Institutions step." |
| RULED-2 P1s1 (`:290`) | "In Advanced Generate's Institutions step, ... regardless of tier. ..." | "In Advanced mode's Institutions step, force or exclude specific institutions. A temple-city forces a Cathedral regardless of size. A hermit kingdom excludes all trade infrastructure." |
| RULED-2 P2p (`:299-300`) | kept: "Generate settlements that know about each other." | "Forge settlements that know about each other." In step 3 of the same block (`:306`), where RULED-2 keeps it, "before generation" becomes "before the settlement is forged" |
| RULED-3 RF6 (`:375`) | "The form that makes a settlement, in Basic Generate or Advanced Generate." | "Where you forge a settlement, in Basic or Advanced mode." |
| RULED-3 LW1 (`en.js:1762`) | "Forge a town, then run its region for years." | "Forge a settlement, then run its region for years." The owner's own line on Pricing says "settlement" for the same thought |
| RULED-3 LW3 (`LivingWorldTab.jsx:236`) | kept: "... across the six tiers ..." | "... across the six sizes ..." |
| RULED-7 C2, T6; RULED-2 L0 | kept | kept: question 1 |

## 6. Held on a measure

S7, "All tiers" to "All sizes" (`ControlsStrip.jsx:84`). The table names that the same strip prints in the dossier's
grids. Its builder first says where the strip mounts and what "tiers" filters at each mount. It is built only if no
mount is in the dossier's own files, or if the dossier's pins (`tests/ui/safetyReaderBytes.test.jsx` and every other
test that reads those grids) are equal before and after. Otherwise it is held and listed.

## 7. Listed for the owner, not changed

- THE MAKER'S FOUR NAMES: "the forge" (the refusals), "the simulator", "the engine", "the generator". Item 4 names the
  act, not the maker. The chair's view, his to overturn: leave them for after the release. Each does its own work (the
  product's name, the method, the technical part, the kind of thing), and none sits on a button.
- THE LEGAL PAGES name the act by other verbs in six lines (the table's section 1, "23 are on the legal pages"). Legal
  text is his and his reviewer's.
- THE MAIL "Anonymous generation cap reached" (`lib/emailTemplates.js:143-147`): server text, listed with the mails.
- THE COMPENDIUM: its section "Tiers & Routes" (S10), its reference text and its search description say "tiers". To
  the Compendium's lane, with the page.
- THE LIFE LINE under a new town reads "Draft, Saved, Canon" (the dossier's own primitive), and the dossier's rail
  says "Save Draft" (D11). By question 1 both hold as they stand: "Saved" there is a step, and the thing at that step
  is a saved draft. Named for the dossier's own pass.

## 8. Who builds what

A row is built by the builder whose page it names (T-27).

- WORDS-BUILD A (the landing, Pricing and the buying flow, the Compendium, Create, the Gallery): A1, A3 to A16 (A9 with
  D2, A11 and A14 as amended), A18, A23, A24, A25, A27, A28, N1, N2 and N3 in the share dialog, N4, S1 to S6, S7 on
  its measure, X1, X2, X5.
- WORDS-BUILD B (the About family, the Guide): A22, N2's copy in the Guide (`HowToUse.jsx:440`), every row of
  section 5.
- WORDS-BUILD C (the Account, the Library, the shell, and what no page names): N5, N6, N8, A19, A20, A21.

## 9. The pins

Listed by row in the table's section 9. A builder moves a pin in the commit that changes its line; a pin that holds a
line for another reason is a stop. Two the chair names: A4 and A5 cut a line with its element, so the builder reads
`tests/components/createHeadersOnPlates.test.jsx:145` first and stops if it holds the small capitals line for the
plate's sake; A23's sentence is the constant of a doors test (`tests/components/doorsGuideRegistryHubs.test.jsx:26`),
which is re-cast to the new sentence and to nothing else.
