# The sample pages: sources (a working snapshot, taken 10:19 UTC on 2026-12-06)

The six sample pages show one page of ours old beside new before any of it is built in the product. They are
design proposals. Nothing here ships and nothing here is wired into the app.

This folder holds the SOURCES only: each sample's fragments and stylesheet, its word and measure tables, the tools
that mount a fragment on the built site and take its pictures, the briefs and the chair's rulings. The pictures
are not filed; they are re-made from these sources with `grammar/mount.cjs` on a build of the site
(`grammar/GRAMMAR.md` says how).

| Folder | What |
|---|---|
| `COMMON-SAMPLE-BRIEF.md`, `SECOND-PASS-BRIEF.md`, `briefs/`, `rulings/` | what bound each builder; the chair's rulings on each first cut |
| `grammar/` | the page grammar: thirteen devices under one root class, its specimen, the mounting tool |
| `wash2/` | the ground the owner proposed (the wash): the outline's generator, its stylesheet, the chair's capture and measuring scripts |
| `terms/` | sample 1, accepted |
| `pricing/`, `compendium/`, `create/`, `gallery/`, `landing/` | samples 2 to 6: the second pass (the landing and Pricing a third), read and accepted by the chair and shown to the owner. `first-cut/` inside a folder is the first cut whole; `SECOND-PASS.md` says what the pass changed |
| `grammar/ground/` | the wash inside the grammar's own mounting tool (`mount.cjs --ground=wash`), with the phone's head |

Paths inside these files point at the chair's scratch folders as they were; they are not valid elsewhere.
