# WORDS: sample 4, Create

SECOND PASS (rulings/create.md):
- Ruling 5: "Settlement size" became "Size" in two places, the field label and the closing list's key. "Size" is kind (a), from "Pick a size" on the first screen.
- Ruling 1 changes no words.
- Counts for the second pass, on the wash (1440 / 390):
  - Basic 243 / 242
  - Advanced, fold open, 377 / 325
  - first screen 197 / 196
  - signed in 192 / 191
- Where the size is labelled:

| Place | Today | First cut | Second pass |
|---|---|---|---|
| Basic / Advanced field label | Population | Settlement size | Size |
| Advanced closing list | Tier | Settlement size | Size |
| The field's "?" spoken name | Help: Settlement Tier | Help: Settlement size | Help: Size |
| First screen gauge (aria-label only, not printed) | Settlement size | Settlement size | Settlement size (product's own, not changed) |
| Field options | Thorp (5–30) … | Thorpe (5–30) … | Thorpe (5–30) … |

The tables below are the first cut's; read "Settlement size" in them as "Size".

The machine counts come from tells.cjs (`w.words`) on the live preview (work/m/*-tells.json, dsf 1). The shell (header, footer) is not counted.
Marks: **kept** means unchanged. **cut** means struck. **changed** lines carry their kind: (a) on this page today, (b) on another page today, (c) NEW.

## Machine counts

| State | 1440 old | 1440 new | 390 old | 390 new |
|---|---|---|---|---|
| First screen, visitor | 207 | 197 | 206 | 196 |
| First screen, signed in | 204 | 192 | 203 | 191 |
| Basic | 274 | 244 | 273 | 243 |
| Advanced, services fold open with search "inn" | 396 | 379 | 356 | 327 |
| Advanced, all folds closed (advanced-closed.html) | – | 344 | – | 327 |

The targets were: first screen about 197; Basic about 242 (this sample lands at 244, which is +1 for "Forge a draft" over "Generate Draft" and +1 for "Settlement size" over "Population"); Advanced, marked by me.

## First screen (visitor and signed in)

| Today | Sample | Mark |
|---|---|---|
| Most generators roll on a table. / This one simulates. | same | kept |
| First settlement or hundredth: the pieces explain each other. | same | kept |
| Forge a town → | Forge a town | changed: the arrow sign goes (a) |
| No account needed. … (1 free settlement today, plus 2 rerolls) | same | kept (honest line 1) |
| Free anonymous generations are capped at town size. Sign in to push further. ~~Sign in~~ . | Free anonymous … Sign in to push further. | ~~Sign in~~ cut (it repeats the line's own words and the header's SIGN IN) |
| Welcome back, Wanderer. | same | kept |
| Pick a size. Roll a settlement: instant generation, every size from thorp to metropolis. | Pick a size. Forge a settlement: every size from thorpe to metropolis. | changed (a): "Forge" and "thorpe" from the page; ~~Roll~~, ~~instant generation,~~ cut |
| Thorpe … Metropolis, figures | same | kept |
| Generate a town | Forge a town | changed (a) |
| Want full control? / Use one of the modes below. | same | kept |
| Basic Generate / Advanced Generate | Basic / Advanced | changed (a): ~~Generate~~ cut twice |
| Character + foundations. The rest is rolled. / Every dial: institutions, services, trade. | same | kept |
| Founding Worlds | same | kept |
| ~~Start somewhere already alive.~~ Fork one of these curated settlements into your own draft~~: no two the same~~, all deterministic from their seed. | Fork one of these … draft, all deterministic from their seed. | cut, struck |
| Card names, kinds, sentences, bullet lines | same | kept |
| Visit Cnocby / Visit Mossgate / Visit Black Crag | same | kept (the owner's copy of 2026-10-30, FoundingWorlds.jsx:8) |

## Basic (new side: basic.html)

| Today | Sample | Mark |
|---|---|---|
| ~~Create~~ (crumb) · Basic / Advanced | Basic / Advanced (switch) | crumb cut |
| ~~FORGE A SETTLEMENT~~ | – | cut (it moves into the heading) |
| Create a settlement | Forge a settlement | changed (a): page eyebrow words |
| ~~Pick a character and set the foundations, then generate.~~ The simulator fills in everything else. To shape institutions, services, and trade yourself, switch to Advanced. | The simulator fills in … switch to Advanced. | first sentence cut |
| Character | same | kept |
| ~~Pick a settlement archetype to shape it in one tap~~ | – | cut (the help line below says it) |
| Pick an archetype to shape the settlement. The simulator rolls the finer priorities for you. | same | kept |
| NEUTRAL … CIVIC, 18 archetype names | same | kept; "✓" removed from Balanced (the pressed fill says it) |
| 1 · Foundations ~~size, route, culture: the essentials~~ | 1 · Foundations | helper cut |
| SETTLEMENT NAME (OPTIONAL) | Settlement name (optional) | kept (capitals come from the label style) |
| Leave blank to generate automatically | Leave blank for a random name | changed (c) NEW: "for a random name" (2 words fewer, and Random written one way) |
| Population | Settlement size | changed (a): the gauge's own label, one name for size |
| Random / Thorp (5–30) … | Random / Thorpe (5–30) … | changed (a): "Thorpe" as the gauge spells it |
| Trade route; Random; Road … | same | kept |
| Terrain; Auto (from route) | Terrain; Random (from route) | changed (a): "Random" in place of "Auto" |
| Cultural tradition, list, help line | same | kept |
| Generated themes; Grounded; ~~Grounded is the default.~~ Grim explicitly permits generated slavery, trafficking, and torture themes. | Grim explicitly permits … | first sentence cut (the select already shows it) |
| Age; Auto | Age; Random | changed (a) |
| Regional threat, list, help line | same | kept |
| Magic in the world?; Yes. Magic exists / No. Historical mode | same, the "○" glyph removed | kept |
| Generate Draft | Forge a draft | changed (a): "Forge" and "draft" from the page |
| Roughly 10 to 20 seconds. Watch the pipeline as it runs. | same | kept (honest line 2) |

## Advanced (new side: advanced.html). These lines are added to the Basic lines above.

| Today | Sample | Mark |
|---|---|---|
| ~~Pick a character and the foundations.~~ Open Fine-tune and the deep constraints to control institutions, services, and trade. ~~Generate when ready.~~ | Open Fine-tune … trade. | two sentences cut |
| Pick an archetype to shape the five priorities, choose Random to roll them per generation, or set Custom and tune the sliders yourself. | same (desk) | kept |
| ✓ Random; Custom | Random; Custom | kept, tick removed |
| PRIORITIES; ~~Random rolls these five priorities fresh each generation. Drag a slider or pick an archetype to set them yourself.~~ | Priorities | helper cut (it repeats the line above) |
| Economy … Criminal; Medium · 50 ×5 | same | kept |
| FINE-TUNE: RESOURCES AND STRESS; Optional | same | kept |
| 2 · Institutions, services & trade ~~force or forbid specifics~~ | 2 · Institutions, services & trade | helper cut |
| nothing forced or forbidden yet; Clear all | same | kept |
| Institutions / Available services / Trade dynamics, with their hints | same | kept |
| Search services… (placeholder) | Search services (label) | changed (a) |
| Force All, Reset, Exclude All, Expand All, Collapse All | Force all, Reset, Exclude all, Expand all, Collapse all | changed (a): sentence case |
| No overrides active; All / Forced (0) / Excluded (0) | same | kept |
| row: "Coaching inn 2 allowed 4 ▼" ×7 | table heads Institution / Allowed / Services; rows "Coaching inn 2 4" ×7 | changed (a): "allowed" moves into one head; "Institution" and "Services" are the section's own words |
| Place in Region; premium; Assign this settlement … for years.; Upgrade; Available at launch | Place in region; same | kept |
| (phone) Hard constraints are best set on desktop. … and generate a draft. … | … and forge a draft. … | changed (a) |
| READY TO GENERATE | Ready to forge | changed (a) |
| Fully procedural; The simulator decides everything. Steer it with the controls above. | same | kept |
| Tier Random; Tradition Random; Themes Grounded; Trade route Random; Threat Random; Magic On | Settlement size Random; others the same | changed (a): "Tier" becomes "Settlement size" |

The cuts I marked on Advanced come to 55 words: Create (1); FORGE A SETTLEMENT (3); Pick a character and the foundations. (6); Generate when ready. (3); Pick a settlement archetype… (10); the Priorities helper (19); size, route, culture: the essentials (5); Grounded is the default. (4); force or forbid specifics (4).

## NEW words (kind c)

These four words, in one placeholder: "Leave blank for a random name". All other changed wording is taken from Create today.
