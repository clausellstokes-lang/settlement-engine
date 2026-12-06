# SITE-WORDS 4: state

Written 2026-12-06T17:00Z. Branch `lane/site-words-4-2026-12-06`. The product's words read at 209acefc40.

## Unit 1, the census of pledges: `PLEDGES.md`. DONE

- Files read whole: CLAUDE.md, docs/OPERATING_STANDARD.md, COMMON-FOURTEENTH.md, WORDS-RULES.md, RULED-1/2/3,
  KILL-LIST.md, TELLS-V2 section 3 (W). By row: PAGE-about.md (C-e to C-1, M-*, X-1b). In the product:
  CovenantPage.jsx, BountyPage.jsx, HallCovenant.jsx, the printed part of FoundersHallPage.jsx,
  RequestChairLetter.jsx (printed part), src/copy/pricingPage.js, src/copy/landing.js (printed values),
  src/copy/support.js, tests/components/covenantClaimsParity.test.js, bountyPageWords.test.jsx, the pinned
  sentences of foundersHallPage.test.jsx; by line: pricing.js:240-330, saves.js delete, saveAccess.js quota,
  migrations 023/024/033/165/215 (named lines), the deletion worker's header, stripe-webhook grantCredits.
- Counts: 2,760 hits; 583 after binaries, vendor code and comments; 467 shaped like prose; about 200 printed
  (by hand, PLAUSIBLE); 102 pledge rows: P 39, X 38, T 8, D 3, L 9, G 5; table G 8 rows.
- Ten things the code does not keep, first in the file (section 0). The worst: the Covenant says a visitor can
  save with no account (the Save button opens sign-in, SaveToLibraryButton.jsx:4-7, :76-81).
- Signs before and after: the New column was read against W1 to W13, A8, A10, A12, A13: none after.
- Pins named (none changed): section 11 of PLEDGES.md.
- PLAUSIBLE: the printed-line count; whether en.js:645/:705/:649/:707/:1128 print; the plate test; the map
  renderer (C6-m); the lifecycle kernel's enforcement (C5-m); that the feedback widget shows on a town's page;
  whether monthly credits expire.

## Unit 2, the Account page: `PAGE-account-2.md`. STOPPED at the context line (2026-12-06T17:03Z)

- Tabled: the head and section list; the page's own errors; Data and privacy (printed lines from :330 to the
  end); DeleteConfirmation; the four mails; the two traces; the Account pledges AC1 to AC8.
- Not tabled, for the next seat: Profile, Security (recovery questions), Subscription, Messages, Support,
  Preferences, AI and keys (beyond AC4), the sign-out label. Page order was not kept: Data was read first
  because the census needed its deletion lines.
- Found: three of the four mails have no sender (notifySaved, notifyExported, notifyCreditLow have no caller);
  credit_low says settlements never use credits, but the Surveyor's tasks do.
- Traces: (a) a deleted save frees its place, CONFIRMED (033:131-135, saves.js:858-865). (b) the retention
  purge is scheduled daily (024:410, :449-452) and spares a settlement with a bought bundle (165:7-20):
  CONFIRMED in the migrations; that the hosted database runs it, PLAUSIBLE.
- The census count is corrected there: 8 Account rows, not 6; 104 pledge rows in all.
- Pins: tests/lib/emailTemplates.test.js and the second copy of the mails; the Data lines not searched in tests.
- PLAUSIBLE: campaign deletion's path; the import store action; the recovery path; the research capture.

## Context

About 185k tokens at this write, by my own count. Stopped here.
