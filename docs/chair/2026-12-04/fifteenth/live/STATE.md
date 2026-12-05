# LIVE — STATE (builder seat of the fifteenth chair; branch `lane/live-page-2026-12-05`)

The guarantees only. The receipts: `LIVE-REPORT.md` beside this file.

- A players' page on a party link follows the game master's saves without a reload only when the game master has
  turned "Update open pages live" on (off by default), and only while the page is visible.
- The page asks for an opaque stamp (a random value) and, when it moves, re-reads the town through the same read
  it opened with. The stamp carries no content.
- The stamp moves exactly when what the party link serves changes, and never on a save that changes nothing it
  serves, a gallery view, a gallery description, a gallery snapshot's refresh or the gallery page's mode; it
  stays so when a function of the chain is re-created.
- What a player sees keys on what the page prints, never on the stamp or the re-read: a re-read that prints the
  same page changes nothing visible and says nothing.
- 215's answer minus `live`, `$veil.at` and `$veil.mode` is byte-equal to 214's, for a visitor, a signed-in user
  and the owner; `live` is false on every row until a game master turns it on. The link's page, on the new client
  and on production's, renders the same with `$veil.at` and `$veil.mode` absent.
- A town whose switch is off runs no comparison on any save. On a live town, an error the comparison raises
  that can be caught leaves the stamp as it was and the save goes on; above 1,000,000 bytes (the row's town or
  narration as text) the comparison is skipped and the stamp stays: an open page then takes that save at a later change it prints, or at
  a reload.
- The private stamp table has row level security on and no policy; no client role reads or writes it.
