# ACCEPT READ B: the re-read at JOIN-1 (2026-12-05)

**Verdict:** all 8 earlier stops are CURED, and the cures introduced no new stop. The report went to the chair at 01:05 UTC.

**The tree:** `lane/close-2026-12-02` at 240f365c6. It joins the close line with HEADLINES, FAITH-CURE, PAGE-CURE and PDF-CURE, then
AR-25c. The chair sent it at 00:54 UTC.

**The towns:** the same seeds and dials as the main read (`plan.json`):
- W3-2 Kulubatl, W3-3 Uaxachuitz, W3-4 Becanha, W3-5 Uaymhuacan and W4-4 Al-mahal: every surface (the owner's page, the players' page,
  both PDFs and the session card);
- W3-1 Quirigpan: its players' page only, for STOP 1.

**Method:**
- The tools were run against the joined tree from a worktree outside the repository, after a clean `npm ci`. All renders finished by
  00:59 UTC (`date -u`), with exit code 0 and no console errors.
- Each surface was diffed against the read's renders at 9ef2cdc3a, and every changed line was read in place.
- Production (master 813e14228) is the main read's own renders.

## One row per earlier stop

| Stop | Town · surface | As printed at 240f365c6 | Verdict |
|---|---|---|---|
| 1 (AR-3) | W3-1 · players' page, Foundations | The "Criminal opportunity" and "Law & order" rows are absent. Defense still says "Crime here is common, and nobody pretends otherwise…", with no grade against it. | CURED |
| 2 (AR-8) | W3-4 · Faith tab and PDF; W3-5 · PDF | "The temple in Becanha hunts heresy openly: anyone suspected of working magic against the faith is denounced at the rites and handed to the authorities." Both PDFs head it "The faith and the town's other powers". | CURED |
| 3 (AR-10) | W3-4 · headline (owner's page, players' page, PDF) | "Visitors sometimes ask why the people here seem so personally invested in theological questions that most settlements leave to the priests. The Heresy Trials is the explanation" | CURED |
| 4 (AR-11) | W3-2 · draft PDF | "Comfortable. Kulubatl, a city of 2,223." The clause is withheld in all five towns; the Survival Crisis hook stands. | CURED |
| 5 (AR-18) | W3-3 · PDF (also W3-4 and W4-4) | "What is grown here and brought in meets what people eat each day, with nothing spare against a bad year." | CURED |
| 6 (AR-22) | W3-3 · PDF, Defense | "Readiness Fortress · Safety Unsafe · Food resilience 63". No "Watch to population" row in any of the five. | CURED |
| AR-17 | W4-4 · players' page, with the owner's page beside it | The players' page prints "Connection: Sovereign Fatima al-Umayyad" and a "Sovereign" card; the owner's page keeps "Queen". Across the six players' pages, Landlord, Merchant Prince and King each appear 0 times. | CURED |
| AR-8b | W3-4 · the faith composer (`warFaithStateProse.js`) | On the joined record with magic off, 400 seeded draws per band print only the suspicion lines. | CURED |

The ruled pairs found again in W3-3's draft PDF now read as intended:

| Ruling | As printed now |
|---|---|
| AR-6 | "Safety: Unsafe. Arrest, trial and gaol all work here." |
| AR-11 | The clause is withheld. |
| AR-12 | "Its top export is hardwood beams." |
| AR-16 | "Total 59 · Categories 9" |
| AR-20 | "Export potential: bread and animal feed." |

## New S1 or S2 introduced by the cures: none

**What changed, against 9ef2cdc3a:**

| Surface | Changed lines |
|---|---|
| Owner's pages | 39 |
| Draft PDFs | 163 out, 119 in |
| Canon PDFs | the same counts as the drafts |
| Session cards | none |

**What I checked on those lines:**
- **The 16 mentor lines written elder first:** in each, the elder is the mentor, and every pronoun and role follows the right person
  (checked against the records).
- **Export counts:** each "Diversified exports (N)" equals the printed list: 12, 14, 14, 12 and 18.
- **The machine:** 0 raw keys and 0 console errors. Every cut-text flag was already there at 9ef2cdc3a. The section labels that only
  production prints are the same set as before, so no S2.
- **The births:** 4 of 5 differ by record fingerprint (W3-3 is identical). No page change goes beyond the cures' footprint.

**One line reads oddly but is not a stop:** W3-4's PDF Services prints "Pottery and ceramics (Failing: a failed venture.)". The owner's
page already printed "Failing: a failed venture." at 9ef2cdc3a, and the PDF now matches it.

## Not checked

- W3-1's owner's page and PDF.
- Lines unchanged since 9ef2cdc3a; they were read in the main read.
- Relationship sentences that name a role the page hides elsewhere. The chair cures these in JOIN-2.
- W4-1 and the other towns.
- A browser, a phone, hosted data and AI narration.
- The gates. The stored reference figures are not refreshed yet, so tests are red by design.
