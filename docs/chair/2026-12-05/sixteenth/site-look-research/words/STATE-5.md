# SITE-WORDS 5: state

Written 2026-12-06 18:27 UTC. Branch `lane/site-words-5-2026-12-06`. Table: `PAGE-legal.md`. Read on the join, 209acefc40.

## Parts

| Part | State |
|---|---|
| 1, the Terms sentence by sentence | DONE (section 1) |
| 2, the Privacy page and the inventory | DONE (section 2); ten disclosures by message, particulars in the seat's final message only |
| 3, the pages against each other | DONE (section 3, 13 pairs) |
| 4, the measure and the builder's list | DONE (section 4) |

## Counts by verdict

| Page | Rows | HOLDS | SAYS MORE | CONTRADICTS | CITES RETIRED | OWNER'S FACT | By message | Rule B |
|---|---|---|---|---|---|---|---|---|
| Terms | 30 | 23 | 2 | 0 | 1 | 3 | 0 | 1 |
| Privacy | 34 | 25 | 1 | 2 | 0 | 2 | 4 wholly; 10 disclosures | 0 |
| Descriptions, footer, banner | 5 | 3 | 0 | 1 | 0 | 0 | 0 | 0 |

## Files read

Whole: CLAUDE.md; docs/OPERATING_STANDARD.md; docs/chair/2026-12-01/fourteenth/COMMON-FOURTEENTH.md; WORDS-RULES.md;
RULED-4.md; on the join, TermsPage.jsx, PrivacyPage.jsx, LegalPage.jsx, policyVersion.js; consent.js (by range,
all lines that bear on defaults and Do Not Track). By row: PLEDGES.md sections 0 and 9; RULED-3.md FQ5, FQ9;
PAGE-account-2.md section 6; NOT-AI.md rows 1 and 22; PAGE-guide-2.md FQ5. By range on the join: seo.js,
footer.js, pricing.js (240-380), analytics.js, analyticsProvider.js, analyticsQueue.js, errorReporter.js,
researchCapture.js (1-40), PrivacySettings.jsx (1-200), AccountDataPrivacySection.jsx (619-622),
GalleryDetail.jsx (183-192), SaveToLibraryButton.jsx (74-82), create-checkout/index.ts (113),
ingest-events/index.ts, accountDeletionCleanup.ts (1-40, 330-350), migrations 015 (1-14), 036, 057 (225-245),
081 (1-45), 167, 175 (140-165, 370-400), 179 (1-30), 194 (1915-1930); tests privacyPolicyParity.test.js,
termsRefundsSection.test.jsx, privacySettings.test.jsx, founderPurchasePathAbsent.test.jsx (their assertions).

## The inventory's sources (the searches, by pattern, on 209acefc40)

- `git grep -o -E "https?://[a-zA-Z0-9.-]+" -- src index.html public supabase/functions` (tests, .md, sitemap left out), each host then located by `git grep -l`.
- `(local|session)Storage\.setItem\(` and `document\.cookie` in `src`; key constants by `const (KEY|LOCAL_KEY|STORAGE_KEY|...)`.
- `add column ... <name>` and `create table` in `supabase/migrations`, filtered for names of a person, mail, picture, network or payment ids.
- The send paths: `sendBeacon|functions/v1` in `src/lib`; the ingest function's inserts; the error sink's table; the deletion path's updates and deletes.

## PLAUSIBLE (not read in the code by this seat)

T1, T3, T5, T6, T8, T9, T10's reading, R2 (the grant's function, 017, not read), R4, L2c, L2f, L6b, L6c, P2, P8,
P15's writer, P17's stamp, P18, P19, P20, P22 for outside services, L7b, L7e; X5's "bundle" against the PDF.
Rows marked "CONFIRMED (chair)" rest on RULED-4's reads, not re-read here.

## By message, by row only

BM1 to BM10 (PAGE-legal.md, section 2.3). Their particulars are in the final message of this seat's turn.

## Context

About 150k tokens used by the seat's own count at this push.
