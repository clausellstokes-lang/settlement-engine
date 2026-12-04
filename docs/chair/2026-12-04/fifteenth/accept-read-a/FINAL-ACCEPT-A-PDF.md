# ACCEPT READ A: the draft PDF, whole, in three Create-default towns (task B)

Reader: ACCEPT READ A, for the fifteenth chair. Tree read: `lane/close-2026-12-02` at
9ef2cdc3a6aed8da40f7a829ccfc0c6bb493cd8b. Production for S2: `master` 813e14228. The births, tools and plan are the same
as in [FINAL-ACCEPT-A.md](FINAL-ACCEPT-A.md); `tools/overlap.py` is new (it finds words drawn over other words in a PDF's
`pdftotext -bbox` output).

Scope: the draft PDF (`draft_brief`, phase draft) of w1-town-1 Novoichi (the first-run town), w1-town-3 Kitatang and
w1-town-5 Palaiopetra. Every section was read whole and checked against the PDF's other sections and against the owner's
page for the same facts: counts, names, seats, grades, who holds what, what is sold, what is abandoned, who is related to
whom. Stops only: S1 (the page contradicts itself, or prints what a table would laugh at) and S2 (worse than production).

## Stops (12 to 20), each CONFIRMED by a re-render with identical text

Re-renders: Palaiopetra 18:26:58 UTC (fingerprint ebf2fab1e2a606d9), Novoichi 18:33:28 (7db629931ea65ff3), Kitatang
18:38:40 (4bb1a32842aa2045). Each stop was sent to the chair as it was confirmed.

| # | Town, page | The PDF says | Against | Production 813e14228 |
|---|---|---|---|---|
| 12 | all 10; Palaiopetra p.13 | 06 Institutions strip "Impaired 0 · Degraded 0 · Vulnerable 0" | p.10 six chains Impaired; p.15 Carpenters "Short of timber"; owner's tab: Carpenters Impaired, 12 houses Vulnerable | the same in 10/10: PRE-EXISTING |
| 13 | Novoichi p.21 | "Viable: it feeds itself and needs no outside trade to survive." | p.3/p.14 Produced 1307, Needed 1514; grain imported; p.21 "buying in some of what its own land and trades do not provide" | "VIABLE WITH CRITICAL DEPENDENCIES": new, and worse |
| 14 | Novoichi p.16 | "It sends out pig iron and iron bars." | p.14 EXPORTS (eleven goods, neither); the same page lists them as export potential | "Exports ." (empty): new |
| 15 | Novoichi p.17 | "Mages govern, and their magic is their claim to rule." | p.18 ruling three: the wizard, the granary keeper, the master butcher; p.22 roster: one wizard among eleven members | no ruling three, no such line: new |
| 16 | Novoichi | the brickworks "Abandoned: a failed venture" (p.11, p.16) | p.13 "a workshop ready to work"; p.9/p.15 its chain with no status and EXPORT yes; p.6, p.26 its master's apprentice, clients, council proposals; p.16 "No one here works the stone" against the chain's stone export | no abandonment: new (the stone part pre-existing in kind) |
| 17 | Novoichi p.8 | "Magical services 1 option" | the scribe "Sells spell scrolls" (p.10, p.20); spellcasting, enchanting and potions running, exported and earning (p.8, p.14) | the same split: PRE-EXISTING |
| 18 | Kitatang p.29 | "Those who work magic here have more asked of them than they can give." | p.21 "No arcane practitioners on the rolls"; p.22 "without a practitioner in it" | no such line: new |
| 19 | Kitatang p.26, p.27; Novoichi p.25; Palaiopetra p.31, p.32 | mentors who made the careers of people decades older (e.g. an early-twenties innkeeper vouched for the late-forties watch captain's first post) | chapter 12's own ages | its pairs carry no age check either: PRE-EXISTING in kind |
| 20 | Palaiopetra p.24 | "It leans on magic to hold." (chapter 10's head) | p.24 "who would answer a threat worked by magic ... nobody would"; p.25 "No arcane practitioner stands with the defence" | "· magic-dependent" in the same head: PRE-EXISTING in kind |

Already ruled, so no new number:
- Kitatang: "Crime well-suppressed" beside "The criminals outmatch those who keep order" is AR-9.
- Kitatang: "has no crisis on its hands" is AR-11.
- Novoichi: "Its income rests on sacred wood" is AR-12.
- Novoichi: the brick goods counted among "34 buyable" is AR-14.
- Novoichi p.17 also carries AR-13's pair.
- Palaiopetra p.23: Merchant Guilds "They hold the Guild Council's seat" (and the owner's "Ruler: Merchant Guilds"), against "Ekaterini Choniates ... holds the seat of the Guild Council", is AR-13's council's-first-seat observation.
- All three: "Internal Security Weak" over "Internal security: <label>" is AR-6.

Judged and not sent:
- Novoichi: "It gets all its work could yield" beside the idle brickworks. The figure measures the economy's drags, not missing inputs.
- Palaiopetra: H4 "Care for the sick is short here". R24-A1 lets H4 stand where care exists but is short.
- Kitatang: a forest town that imports timber.
- Origins that differ between 01 and 17 but can be reconciled (road and grove; river and market).

Broken, as a DM would see it (pre-existing): a card that reaches the foot of a page is overprinted, with its own lines or the footer drawn over each other. Examples: Palaiopetra p.16, where the charter hall card cannot be read; Novoichi p.10 and p.11; Kitatang p.10 to p.12. Production does the same or worse (Palaiopetra p.16: 93 overlapping word pairs against 27). Separately, Palaiopetra p.29 prints one raw key: "bringing mountain_timber in". Production printed raw keys in 9 of its 10 PDFs.

## Sections read (W = whole)

| Section | Novoichi | Kitatang | Palaiopetra |
|---|---|---|---|
| Cover | W | W | W |
| 02 Tonight | W | W | W |
| 03 Current State, layout | W | W | W (page image checked) |
| 04 Plot Hooks | W | W | W |
| 05 Services and chains | W | W | W |
| 06 Institutions | W | W | W |
| 07 Economics, the rest | W | W | W |
| 08 Resources | W | W | W |
| 09 Power | W | W | W |
| 10 Defense, the rest | W | W | W |
| 11 Viability | W | W | W |
| 12 NPC index | W | W | W |
| 13 NPC sheets | W | W | W |
| 14 Relationships | W | W | W |
| 15 Identity and Daily Life | W | W | W |
| 17 History | W | W | W |

Not read: `canon_dossier` (the same text at this phase), any other PDF variant, any device. The owner's pages were not
re-read whole; they were checked for the facts above, including power shares, seat holders and relationship counts
(18, 21 and 27, the same on both surfaces).
