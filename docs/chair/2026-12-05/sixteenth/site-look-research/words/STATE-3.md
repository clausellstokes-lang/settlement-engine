# SITE-WORDS 3: state

Updated 2026-12-06T16:39Z. Branch `lane/site-words-3-2026-12-06`. Product words read at 209acefc40 (`lane/fourth-join-2026-12-06`). Nothing built, run or changed in the product.

## Unit 1, the Guide's rest: DONE (`PAGE-guide-2.md`)

- Files read whole: `src/components/howto/LivingWorldTab.jsx`, `src/components/account/AccountFAQ.jsx`; read round the line: `src/components/HowToUse.jsx:300-560`, `src/copy/en.js:720-770`, `:1757-1858`, `src/store/campaignAdvanceSession.js:1385-1475`, `src/domain/worldPulse/simulationRules.js:44-110`, `:1318-1390`, `src/config/pricing.js:240-320`, `src/components/map/WorldMapToolbar.jsx:455-480`, `src/components/map/SimulationRulesAxes.jsx` (labels), `src/components/map/LayersPanel.jsx:140-167`; searches for every named control and figure.
- Counts: 74 rows. This file's rows 1,475 words today, 1,253 after. The whole Guide with `PAGE-guide.md`: 2,702 to 2,138 (21%); words to a point about 23 to 19 (peers 7.5, 7.6, 9.4); devices about 21 to 4 (peers 1).
- Signs before and after (this file): RULE B 1 to 0; W1 2 to 0; W2 5 to 0; W3 1 to 0; W4 1 to 0; W5 2 to 0; W6 2 to 0; W9 2 to 0; W11 8 to 0; A1 3 to 0; A8 7 to 0; A10 5 to 0; A13 5 to 0; A16 4 to 0.
- Found: three promises the code does not keep as worded, held for the owner (FQ7, FQ9, FQ11). Two control names the product does not print ("Relations", "Chains"; printed "Relationships", "Supply chains"). "a month at a time" against the four steps the realm offers. The Guide never said what a Living realm does on reopening: added in Pricing's ruled words (SY4n). "each one ... off until you turn it on" against the two switches that exist (SY0). The sample pantheon's "dark cult" against its own labels (PT3). The name `PAGE-guide.md` P2s1 lacked: "Link a neighbour".
- Pins that hold a changed line: `tests/ui/howToUseLivingWorld.test.jsx:80, 92, 96`; `tests/copy/pricingP9.test.js:97, 111, 133-134`. None changed.
- PLAUSIBLE: listed in `PAGE-guide-2.md` section 7.

## Unit 2, Account and the sign-in pages: STOPPED by the context limit (`PAGE-account.md`)

- Tabled: the parts list; the sign-in family whole (sign in, register, the dialog, reset, set a new password, the link by mail, verify, confirmed; their errors); the mails welcome, the daily cap without an account, the Founder's mail and the retention notice.
- STOPPED BEFORE: `src/components/AccountPage.jsx` and its sections in `src/components/account/` (AccountFAQ is tabled in `PAGE-guide-2.md`), signing out, deleting an account (`DeleteConfirmation.jsx`, `AccountDataPrivacySection.jsx`), and four mails line by line. The next seat starts at `AccountPage.jsx`.
- Files read: `en.js:213-405` (the `auth` copy), `SignInPage.jsx:60-123`, `AuthPanel.jsx` round its error lines and form (`:69-173`, `:180-348`), `RegisterPage.jsx` and `ResetPasswordPage.jsx` footers, `authUI.jsx` (labels), `src/lib/auth.js:112-124`, `:250-263`, `emailTemplates.js` (its printed lines), `supabase/config.toml` (three settings), `send-email/index.ts` (searches).
- Counts: 45 rows. Sign-in family 443 words to 430; mails 184 to 173. Peers' class "signup": 15 words a point for register (peers 24.5, 15, 12); devices 1, a name.
- Signs before and after: RULE B 1 to 0; W4 1 to 0; W5 1 to 0; W8 1 to 0 (a wiring); W10 2 to 0; W11 8 to 0; A13 1 to 0; said twice 4 to 0.
- Found: the cap mail promises a free account "Up to Town size" and "PDF export of any saved dossier", both against the config; the Founder's mail promises against the invitation-only tier; sign-in errors print the service's raw message while the written lines are read by nothing; 23 copy keys print nowhere; the mails are kept in two copies that have drifted. A privacy question on the recovery path, for the chair by the report only.
- Pins that hold a changed line: `tests/copy/copy.test.js` (S15); `tests/lib/emailTemplates.test.js:118-122` (M3). None changed.

## Context

About 190k tokens at the end (own count). Stopped under the 200k line.
