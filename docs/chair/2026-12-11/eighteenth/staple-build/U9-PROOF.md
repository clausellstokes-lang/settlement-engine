# STAPLE BUILD 9: UNIT 5'S SIGNED KINDS (N-41 point 3), AND THE CARD WITH NO HOUSE (N-43)

The base: `49baf6563517` (this lane, STAPLE BUILD 8's close). Each unit red first, a commit of its own with a plant, the
plant taken out and the file's sha256 shown equal.

## THE CARD THAT NAMES NO HOUSE PRINTS NO "Via" LINE (the chair's ruling of 14:23 UTC, N-43, on this seat's stop at K3)

Written 14:47 UTC on 2026-12-13.

- THE STOP (sent 14:19 UTC): K3 proposal 1, built in a scratch tree, printed `r2r-hamlet-40`'s Grain & Bread card on the
  Economics tab as "From: Grain fields · Via: [nothing] · Outputs: ...", a label left hanging, which N-41 point 3 (b)'s
  condition forbids. The same label already hung at the base in the 12 births whose grain chain K7 emptied
  (`r2r-metropolis-6`: "From: Grain fields (depleted) · Via: [nothing]"). RULED (A): the card that names no house prints
  no "Via" line, in the two hosts, before K3.
- THE CURE (two files, three lines, each changed in place; no line added, so no line-keyed register row moves): the
  Economics tab's chain card prints its "Via" block only where the card names a house
  (`src/components/new/tabs/EconomicsTab.jsx`, the block's first and last lines); the proving ledger's flow entry takes
  its "Via" line only where it names one (`src/components/organic/proving/EconomicsLedger.jsx`, the line in place). No
  word changes. A card that names a house prints its "Via" line exactly as before. The PDF's flow prints no label and is
  not touched.
- RED FIRST: `tests/ui/chainCardNoHouse.test.jsx` red 3 of 5 at `49baf6563517` (`r2r-metropolis-6` on the tab and in the
  ledger, and its grain card's own case; `r2r-hamlet-40`'s two cases green there, since it has no grain card before K3);
  in the scratch tree with K3 built, red 5 of 5 (`r2r-hamlet-40` red in both hosts). With the cure: green 5 of 5 at the
  base and in the scratch tree with K3.
- PLANTS, each red, each file restored with sha256 equal: the tab's old block (2 red; `EconomicsTab.jsx`
  7550fd4f2196d7a3 before and after); the ledger's old line (1 red; `EconomicsLedger.jsx` afba32de49237cc8 before and
  after).
- THE FIELD over the 1,245 (the 720 of `censusPlan('r2')` and the golden 525), each birth's tab (Economic Flows open)
  and ledger rendered with the old host and the new one in one process, their printed lines compared: 12 BIRTHS MOVE, 24
  CARDS (12 on the tab, 12 in the ledger). In every one the only change is one "Via" label leaving, after "Grain fields"
  (10 cards) or "Grain fields (depleted)" (14); every moved card is a grain chain whose stored list is empty; no other
  line of either host moves in any birth. They are K7's 12: `r2r-metropolis-6`,
  `r2s-politically_fractured-metropolis-0`, `r2s-indebted-village-0`, `r2s-indebted-city-0`,
  `r2s-infiltrated-metropolis-2`, `r2s-plague_onset-city-3`, `r2s-succession_void-metropolis-0`, and five golden
  Mesoamerican-inspired births (`town|mountain|road`, `city|riverside|river`, `metropolis|riverside|river`,
  `metropolis|mountain|road`, `metropolis|desert|road`, each `|civilized|golden-master-v3`).
- OLD BESIDE NEW, `r2r-metropolis-6`'s Grain & Bread card on the tab: old "Grain & Bread · Food security · ✦ Magically
  Sustained · From: Grain fields (depleted) · Via"; new "Grain & Bread · Food security · ✦ Magically Sustained · From:
  Grain fields (depleted)".
- FOR THE JOIN (named, not built): the Compendium's chain row (`src/components/new/SupplyChainsPanel.jsx :: ChainRow`)
  draws a chain's houses as flow nodes with no label; with none it draws the resource's arrow and the outputs' arrow side
  by side, and prints no hanging word. The look sample (`src/components/organic/samples/look/LookEconomics.jsx`) reads a
  saved page's printed runs into its From, Via and Outputs columns and prints what the runs hold. The service cards'
  "Via:" lines (both hosts) name the houses a service matched, never none. No other host of a chain's card prints "Via".
