# NEW WORDS 13: STATE

Seat: NEW WORDS 13, a builder of the twenty-fifth chair (session_01FbPLbfh7dQQL1Kuspv9seL). Lane
`lane/new-words-13-2026-12-21`, cut from `lane/words-base-2026-12-21` at 7d322e6ac9; first commit merges
`lane/mend-two-2026-12-21` at d3a3f7b4de (12c42c1350, no clash). Rows 883 to 1009 of `second-pass/sheet-9.json`: 127 rows; and, by the chair's
word of 02:17 UTC on 2026-12-22, 1224 of `second-pass/sheet-10.json`.

## COUNTS
- built: 127, the added 1224 among them (886 stood already, by MEND 2 (J) in the merged lane)
- not built: 1 (988)
- elsewhere: 5 lines, below
- held: 35 commits, below

## ROWS (number, commit)
| rows | commit |
|---|---|
| 883, 884, 885, 895 | ee5b079241 HELD |
| 892 (the sign-in's half), 901 (kept in the register, not printed) | 9cacd1803e HELD |
| 886 (stood already), 887, 888, 890, 891 (the page), 893 (two forms), 894, 896 (the sign-in's files), 897 to 900, 902 to 906 | 40ba4bb7a2 HELD |
| 889 | a5cb8e8644 HELD |
| 891, 892, 893, 896 (Account), 907, 908 (Security), 922, 923, 924, 929, 952, 958, 973, 974, 975 | a57cd23730 HELD |
| 949 | 2283b0c351 HELD |
| 950 | efc4524ee1 HELD |
| 908 (Support) | e1bb6d8834 HELD |
| 896 (tickets), 914, 919, 920, 925, 928, 960, 966 (tickets), 969, 998 | 786247058f |
| 916 | 65f885ca63 HELD |
| 972 | b4455a00c2 HELD |
| pins of 907, 908, 914, 958 | 4f1e945870 |
| 912, 936, 940, 977, 995 | 65dda0eac5 HELD |
| 918, 951, 968 | 86a915f648 HELD |
| 915, 926, 959, 962, 967 | 08964e949b HELD |
| 913, 971 | bd0e0ed1d9 |
| 910, 927, 930, 965, 966, 978, 979 (Messages) | ee3edda58d |
| 911 | 3e44b08566 HELD |
| 921, 981 | 2592de9d9c HELD |
| 948, 953 | d3e91e020a HELD |
| 999 | 9ade9efa04 HELD |
| 909, 964, 970, 976, 980 | af60252817 |
| 956, 957, 961, 982 | 74a69d47ca |
| 946, 994, 996, 1000, 1001 | 5cd64daf6b |
| 917, 938, 963, 984 | 942afad5d5 |
| 933, 937, 939, 947, 989, 990, 997 | 25abe9e6cd HELD |
| 955 | ce6f27a339 HELD |
| 985, 986, 987 | 164314b083 HELD |
| 931, 932, 934, 935, 941 to 945, 954, 978 (the key), 983, 991, 992, 993 | 109c280fa5 HELD |
| 1002 to 1009, and 979 (Preferences) | 45fc372bc0 |
| 1005 (the recovery questions, a guarded file) | 4187356787 HELD |
| 1224 (sheet 10) | fb8923b06d HELD |

## CURES AFTER READER 5 (the chair's message of 02:17 UTC on 2026-12-22)
| point | rows | commit |
|---|---|---|
| 1 | 908: a reply that was sent is never said to have not been | 4f0ac9a5fd HELD |
| 2 | 950: signing out writes the whole shape of the sign-in | 51397e59c5 HELD |
| 2 | 907, 908, 914, 918, 936, 990: the failures stand in `src/copy/en.js`; the raw press's row is out | 1480d45ac1 HELD |
| 3 | 915: the comment | 1e43b35409 HELD |
| 4 | 937: messages, consent records | 4cef548582 HELD |
| 5 | 997: "Delete all" waits for the answer about a bought PDF | 6d5f3a6a17 HELD |
| 6 | 950 on Pricing | b347e0e291 HELD |
| 7 | 940: what waits for the bank is not counted | 13de142871 HELD |
| 8 | 959, new words | 3e348dc848 HELD |
| 9 | 953, new words | a26763f772 HELD |
| 10 | 944: a failed reading keeps the section | b8e4708301 HELD |
| cases owed | 892, 949 (two), 918, 950 (the Library, and the store's four roads), 947 | 7f4b9c29e9 |

## TRIAL MERGE WITH NEW WORDS 9 (its tip as fetched after the cures)
- `PricingPage.jsx`, `en.js`, `authSlice.js`, `App.jsx`: no clash. Three clashes:
- `AccountPage.jsx`: theirs keeps `handlePurchase` for the credit packs in Account; row 968 took the packs away: take this
  lane's side.
- `dossierEntitlements.js`: two new functions in one place: keep both.
- `launchPillHostWrap.walker.test.js`: 34 here, 33 there, both down from 35: the joined copy should count 32.

## HELD (for the second reader)
ee5b079241, 9cacd1803e, 40ba4bb7a2, a5cb8e8644, a57cd23730, 2283b0c351, efc4524ee1, e1bb6d8834, 65f885ca63, b4455a00c2,
65dda0eac5, 86a915f648, 08964e949b, 3e44b08566, 2592de9d9c, d3e91e020a, 9ade9efa04, 25abe9e6cd, ce6f27a339, 164314b083,
109c280fa5, 4187356787, 51397e59c5, 4f0ac9a5fd, 1480d45ac1, 1e43b35409, 4cef548582, 6d5f3a6a17, b347e0e291, 13de142871,
3e348dc848, a26763f772, b8e4708301, fb8923b06d; and 33bfee75ce (the merge's lint, see FOR STRIKING).

## NOT BUILT
- 988: left by the chair's word: the Privacy page is written again as one text, its count of settings goes from four to three
  there, and its builder takes 988 with it.
- Halves that live under `supabase/`, not mine: 886 (the shortest length in `config.toml`), 914 (the tickets' emails in
  account-actions and admin-actions), 977 (the item's name in the payment webhook's receipt text).

## FOR LAUNCH
- 929: the sign-in service must be told to allow {the address of the site}/account?section=security.
- 912, 936: the database comes before the pages: without its new readings, past purchases and auto-reload say "did not load"
  to everybody.

## ELSEWHERE (left as they stand)
- 889: the Terms do not cover accounts made with Discord, Google or the emailed link.
- 944: `src/components/HowToUse.jsx:466` explains "AI provider and keys", which is not drawn while the Surveyor is hidden.
- 944: `src/copy/pricingPage.js:40` and `src/copy/landing.js:304` offer a key of one's own while it is of no use.
- 950: `src/lib/stripe.js:365` (fetchProfileTier) answers a failed reading with the free plan; nothing prints it.
- 911, 948: `src/copy/en.js`, errors.namingFail is as it was.

## FOR STRIKING
- 889: each of the two links opens in a new tab, so that nothing typed is lost.
- 895: the browser's tab says what the heading says.
- 901: the line above the words stays in the refusals' register (its guard asks for one); the sign-in does not print it.
- 912: a failed earlier page prints the same line as a failed first one.
- 915: while the reading fails, "Manage subscription" stays.
- 928: Support's reason is kept after the state.
- 931: the warning share is no longer sent with the caps.
- 936: the month's figure is left out while unread.
- 937: one general line where no reason is known. One call reads messages and consent records: if the call itself fails, the
  messages' line stands.
- 997: the press "Delete all" inside the question is the one that waits.
- 1224: of the two payout presses side by side, only the pressed one names a wait.
- 944: where the first reading fails and the section's own succeeds, the section stands whole, key or none; a lapsed account with a key saved does not see the section (the server's gate stands).
- 950: while the plan is unread, no "of" figure and no press to subscribe; on Pricing the free plan's
  press then reads as a visitor's.
- 984: the export's line names custom content again by the door's own switch.
- 997: the singular "1 of them is in the Gallery: its page"; the sentence of the bought PDF is left out if its reading fails.
- 1002: "Display name", "Public name", "AI model", "Replies and mentions" take the same form; the red of "Delete account" stays.
- 1004: replies stand one under the other, at one edge; who wrote is named, as before.
- 1007: "Full access" and an unlimited figure take the brown too.
- 1008: "Back to messages", "Done" and "Try another file" begin at the line too; the replies in a question stay set in.
- No green word is left in Account: "Linked", "Verified", "Saved.", "Password changed." and their like are in the body's ink.
- 33bfee75ce: the merge of the two lanes reds the lint in `src/components/gallery/MakerSharing.jsx`: one function moved whole
  below the names it reads, not changed.

## CHOICES NOT BUILT
- 887: "Create account" could name no network and too many attempts, as "Sign in" does; the row gives one line.
- 920: the text of a link that is not a settlement's is not sent on to Support.
- 1004: the thin frames round the account ID, the key's state and the model's grade are not named by the row and stand.
- 1005: the withheld "Product Preferences" (not drawn anywhere) keeps its own field.

## TESTS RE-AIMED (to the row's line, in the row's commit)
- 883 to 906: `signinSheet`, `confirmEmailHeadingContract`, `authPanelSignInErrorWords`, `passwordLength`, `setNewPasswordPage`,
  `forgotPasswordFlow`, `signInNextReason`, `oneList.register.json` (one text), `e2e/signin-one-container.spec.js`,
  `e2e/signin-escape-and-new-password.spec.js`.
- Security: `authSecurity`, `accountSecuritySection`, `recoveryQuestionsLoadFailed`, `accountRecoveryQuestionsSection`.
- Support and Messages: `accountTickets`, `accountTicketsUnconfigured`, `accountMessages`, `galleryCommentNotices`.
- Subscription: `purchaseHistory`, `autoReloadClient`, `accountPurchaseHistory`, `accountAutoReload`, `autoReloadAttemptInk`,
  `launchLock.account`, `launchControlsHidden.account`, `accountSubscriptionSectionCta`, `accountRuled8Reads`,
  `doorsCuresCensusRows`, `accountReferralRedeem`.
- Profile: `accountPublicName`, `foundersRoll`, `avatarUpload`, `copy.test`, `accountPage.smoke`, `lookSiteIconWords`, `accountW4d`.
- Data, Preferences, the key: `dossierBookmarksSide`, `accountNavAiGate`, `accountDataPrivacySection`, `accountData`,
  `doorsCuresImportIntro`, `privacySettings`, `privacyDefaultWordsContract`, `privacyPolicyParity`, `accountAiKeysSection`,
  `surveyorByok`, `authProfileSource`.
- Every pinned line of these rows in `tests/copy/wordsBuildC.pins.test.js`.
- After READER 5: `operatorMessageExport`, `accountPage.deleteAllCampaigns`, `settlementsPanelLibraryLoad`,
  `pricingPageHydrationGate` (cases added).
- New files: `accountSeatTransferPanelWaits`, `authReturnOpensSignIn`, `accountBillingFailure`, `failedReadingsAccount`, `accountIdentityErrors`, `accountModelPreferenceCost`, `accountKeysShown`, `aiUsageDashboard`.

## SIGNED BY THE SEAT
- 00749953fc, `tests/lint/launchPillHostWrap.walker.test.js`: 35 marks to 34, and the row of AccountSubscriptionSection out:
  the tile of the credit packs left Account (row 968).
- 9289982a8e, `tests/lint/appVoice.register.json`: one kept row follows its sentence to row 991's words; its keeper is unchanged.
- 0683a84250, `tests/design/deepCraftKillList.test.js`: tinted boxes 125 to 118 (rows 1004, 1005).
- 1480d45ac1, `scripts/.raw-button-baseline.json`: AccountSubscriptionSection out (it has no raw press left).

## RED ON THE BASE (not mine)
- 410 files run by name on 12c42c1350: 63 files, 117 cases red, nearly all walkers under `tests/lint`.
- `tests/components/npcAuthoringScope.test.jsx`, all sixteen cases.
- `tests/components/successorPromptNoPricingMoment.test.jsx`, one case; `tests/ui/pricingPageBands.test.jsx`, one case.
- `tests/components/doorsCuresShownTraditions.test.jsx`, two cases ("a draft's export").
- `e2e/signin-one-container.spec.js`: "New password, ready, working" at both widths.
- `tests/ui/forgotPasswordFlow.test.jsx`: five cases red on the base, green now.
- The 410 names were run again after the looks, before READER 5's cures, and 107 files that name the account, the sign-in, the
  plans and money, `tests/security` among them, after the last cure: no case is red that is not red on the base.
- `tests/build/vendorPdfLazy.test.js` shows two more of its cases where a build stands beside it; their cause (a first-paint
  module that reads a prose leaf) is on the base.
- The lint and the build pass.

## PICTURES
- `pictures/`: every section at 1440 and at 390, the old beside the new; fixed sample data; a model's name, the provider's name
  and the support address are replaced in the pictures alone.

## RESUME PLAN
1. The list and READER 5's ten points are done. Left: a strike by the owner (take the row back by its number), the second reader's answers on HELD.
2. 988 is the Privacy page's builder's.
3. READER 5's three last cases (997 twice, 908) stand in `dossierRightsReading`, `accountDataPrivacySection`, `accountTickets`.
