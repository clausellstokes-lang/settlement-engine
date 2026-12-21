# WORDS 3 (lane/words-c-2026-12-21) STATE

Base: d11b07462b409c46026431d2bb60310ca32ff3ce (tip of lane/fifth-join-2026-12-13). Updated 2026-12-21 (UTC, see each push).

## BUILT
- Group A (account, sign-in messages, plans and buying): 7b10c057, the group's rows alone; read by the chair and a second reader.
- Group A fix: 04f4bfaf (the pins file's banked list follows the market row's re-key).
- Group A, the readers' cures: 6ccbec55.
- Group B plain (About, the Guide, the Founders' letter line): abd5ee81.
- Group B held (About's share paragraph, the Founders' prompt note cut, the Guide's Account sentence, the legal h1s and the note under each head): e3b452fd.

## RED AND WHY
- Red on the base already, not mine, unchanged by group A (same failures, same counts, run on an export of the base):
  tests/build/vendorPdfLazy.test.js; tests/copy/voiceMechanics.test.js; tests/lint/loadingNarrationRatchet.test.js
  (silent boundaries 37 vs 36); tests/lint/presumedThings.walker.test.js (ARM 1 x2, ARM 3; base debt only);
  tests/lint/sovereigntyLightingContract.walker.test.js; tests/store/campaignRuntimeCallerCoverage.test.js;
  tests/ui/forgotPasswordFlow.test.jsx (email placeholder /email address/); tests/ui/pricingPageBands.test.jsx;
  tests/copy/defencePrinted.test.jsx; tests/design/deepCraftKillList.test.js (borderRadius, rgbaLiterals);
  tests/lint/guideControls.guard.test.js (known: the Guide names "Link a Neighbouring Settlement", a control that left the site;
  not cured here by the chair's order).
- tests/lint/sourceCitationIntegrity.walker.test.js: red on the base; groups A and B add past-the-end citations in older
  chairs' notes (they cite lines of PurchaseModal.jsx, AccountSubscriptionSection.jsx, AboutManifesto.jsx, CompareSection.jsx,
  which are shorter now). Their notes are not mine to edit; for the chair at the join.
- Red by group B, a meeting at the join: tests/components/aboutCurrent.test.jsx (each label is the dossier's own) and
  tests/ui/howToUseLivingWorld.test.jsx (F17): the Guide's tab names follow the tabs' approved names (Plot hooks, Daily life,
  DM notes, AI notes), which another lane builds; on this base the tabs keep the old names.

## NOT FOUND
- Data, delete content failures: "library" found in 3 of the 7 lines (src/components/AccountPage.jsx), not 4; the 3 built.

## NOT BUILT
- Guide, the Share row (src/components/HowToUse.jsx SHARE_ENTRY_SENTENCES): stopped by its guards (each sentence verbatim from the Sharing page's words; the entry keeps the Canon sentence), the chair's ruling.
- Legal text, the support link's words inside the legal sentence (TermsPage.jsx, three places): the chair's order (a legal sentence).
- Section 6 (the feedback dialog's line) and the two tab titles (src/lib/routes.js, Terms and Privacy): built on other lanes, left as they are.
- Set a new password, the two placeholders "New password" / "Confirm new password" (src/components/auth/SetNewPasswordPage.jsx:158 and :166): no label is drawn above either field on this base, so the placeholder is the field's only visible name (the chair's ruling).

## FOR STRIKING
- Support choices: a label map in src/components/account/AccountTickets.jsx (CATEGORY_LABEL, PRIORITY_LABEL); values sent and stored unchanged (lower case).
- Reset waits: auth.button.working replaced by three keys in src/copy/en.js (findingAccount, checkingAnswer, settingPassword); the step 1 and step 2 words do not depend on the answer.

## CHECKS NAMED BY THE ORDER
- Guide: the Support row's label follows the footer press renamed on another lane; GUIDE_CONTROLS gets no entry for it (the press's file on this base still prints the old words; the row's label is not quoted, so the guard does not read it).
- Legal note: the day from POLICY_EFFECTIVE (Intl 'en-GB', dateStyle long, timeZone UTC) and the version from POLICY_VERSION, src/lib/policyVersion.js; nothing typed; pinned by tests/copy/legalNoteWords.test.jsx from the two stored values. POLICY_STATUS and POLICY_LABEL are no longer printed (left in the file).
- "organizes" keeps the -ize form.
- Consent: CONSENT_MODEL_VERSION at src/lib/consent.js:68 stays 3, unchanged; no switch's text or title is stored or sent (the stored keys 'research' and 'market' are unchanged). The privacy text (src/components/legal/PrivacyPage.jsx:31) untouched.
- Left: the unused full-card heading "Privacy &amp; data" (src/components/PrivacySettings.jsx, the h3 drawn only when not `bare`; the Account draws it `bare`); the row is the section's spoken name.
- Profile: "The image did not upload. Try again." unchanged (the chair's ruling on "(the same)").
- Support mail subject "Settlement bundle not confirmed" at both links of SingleDossierSuccessPage.jsx; src/lib/routes.js /checkout/success title 'Confirming your purchase...' (the chair's rulings).
- Still off at the start: save-my-card box src/components/PurchaseModal.jsx:47 useState(false); auto-reload src/lib/autoReloadClient.js:21 enabled: false; market research src/lib/consent.js:80 MARKET_INSIGHTS_DEFAULT = false.
- Auto-reload switch: the "Available at launch" mark and the closed state unchanged (AccountAutoReloadPanel.jsx, the label's pill and `disabled`).
- Subscribing still offered: the plans page (src/components/PricingPage.jsx, the Cartographer button of the plan table) and the Account (src/components/account/AccountSubscriptionSection.jsx, "See Cartographer", which opens the plans page).
- Config value nothing prints now: `discount` of each pack in src/config/pricing.js (left as is).
- Dates: en-GB, same instant, same time zone handling: SingleDossierSuccessPage.jsx (receipt), AccountSecuritySection.jsx (signed in), AccountSeatTransferPanel.jsx, AccountMessagesSection.jsx.
- Left: src/components/account/GalleryCommentNoticeList.jsx:13 prints its own date with 'en' (no row).
- Left: "Cartographer has unlimited saves." in src/components/account/AccountDataPrivacySection.jsx (the import note; the row is the Subscription's).
- Left: src/lib/avatarUpload.js and src/lib/imageUpload.js keep their own error sentences (the rows are the en.js keys the Profile prints).
- "Messages did not load.": both throws feed the Account's Messages page only (src/lib/operatorMessages.js, src/lib/galleryCommentReplies.js).
- Sign-in provider buttons: the cut hover note leaves the visible name, which is the button's name.

## TESTS RE-AIMED (file: old -> new, cause: group A rows; quoted words in ASCII here, letter for letter in the files)
- tests/copy/copy.test.js: auth.button.working 'Working...' -> the three step keys and their words.
- tests/ui/checkoutTitleContract.test.jsx: 'Confirming your purchase' -> 'Confirming your purchase...'.
- e2e/flow-f-single-dossier.spec.js: /Your dossier is ready/i -> /The dossier is ready/i (x2).
- tests/design/signinSheet.test.jsx: 'Email confirmed. You can close this tab.' -> 'Email confirmed. Your original window is signing you in.'
- tests/copy/wordsBuildC.pins.test.js: ID4 and SQ2 -> null (cut); SB6, E1, E2, AR2, D15 -> the new words.
- tests/ui/accountSubscriptionSectionCta.test.jsx: '...unlimited saves.' -> '...unlimited saved settlements.'
- tests/components/accountRuled8Reads.test.jsx, tests/components/launchLock.account.test.jsx, tests/components/accountAutoReload.test.jsx: 'Enable auto-reload' -> 'Reload credits automatically'; 'Loading...' -> 'Loading auto-reload...'.
- tests/components/founderChairBio.test.jsx: non-vacuity 'optional' -> 'it appears on your chair's plate'.
- tests/components/purchaseModal.test.jsx (2 cases) and tests/components/launchLock.pricing.test.jsx (1 case): the upsell blocked -> no subscription offered in the dialog at all (the upsell was cut).
- tests/lint/launchPillHostWrap.walker.test.js: PurchaseModal hosts 3 -> 2 (the upsell's link button cut).
- tests/lint/premiumGateSingleSource.test.js: PurchaseModal's census row out (its one raw premium comparison was the upsell's).
- tests/lint/presumedThings.widened.register.json: 3 AccountPage rows re-keyed to the "Library" text and its hash; the PrivacySettings market row re-keyed (its whole line changed); 2 PrivacySettings rows added under the reason "after-base: site-verb-2026-12" (the walker reads the site's word "forge" as a smithy).
- tests/lint/appVoice.register.json: the two PrivacySettings rows ("Generator research"; the consents' line with "the generator") out: the lines no longer hold the word.
- tests/copy/wordsBuildC.pins.test.js: P6, P10, P11, P13 -> the new title and lines.
- tests/ui/privacySettings.test.jsx, tests/ui/privacyDefaultWordsContract.test.jsx, tests/components/lookSiteAccount.test.jsx: 'Generator research' -> 'Forge research'; 'under a pseudonymous id' -> 'under a pseudonym, to make the forge better'; the lead's 'turn it off at any time' -> 'You can turn it off at any time'.
- Readers' cures (6ccbec55): tests/copy/wordsBuildC.pins.test.js two rows hold the cut lines absent; e2e/signin-escape-and-new-password.spec.js 'Working...' -> 'Setting password...' (x2, count 0); tests/components/launchLock.pricing.test.jsx an anchor that the packs are drawn.
- Group B: tests/ui/aboutManifesto.test.jsx (the AI line -> the new line; the cut line held absent; the close -> 'through Support, or email support'); tests/ui/howToUseLivingWorld.test.jsx ('meets every condition' held absent, cut); tests/components/doorsCuresGuide.test.jsx (-> 'Send the team a message from the footer.'); tests/components/foundersHallPage.test.jsx and tests/copy/pins/hall-words.txt (-> 'Not every letter is answered with a chair.'); tests/components/lookSiteFiveSteps.test.jsx (the caption without 'always'); tests/copy/wordsBuildC.pins.test.js 3561, 3564, 3565, 3566 (null, cut), 3595, 3601, 1010, 1011 -> the new words.
- Group B: tests/lint/presumedThings.widened.register.json: 5 AboutManifesto rows re-keyed (the same paragraph and caption, new text); the 2 aboutSchematics rows out (the spoken names hold no thing now); 2 CompareSection rows added under "after-base: site-verb-2026-12".
- Group B held: tests/copy/pins/legal-terms.txt and legal-privacy.txt, the h1 and the note's line -> the approved words (by hand, those two lines each).
- Group B held: tests/design/legalLinkInk.test.jsx, the two page hashes re-pinned (the h1 and the note alone; legalTextPin shows no other line moved).
- Group B held: tests/lint/presumedThings.widened.register.json, the reason "after-base: site-legal-2026-12" and one row under it (LegalPage.jsx, notary, the note's text, fe4a513c9b01a714), the chair's ruling.
- Group B held: tests/copy/legalNoteWords.test.jsx, new: the note's whole sentence from POLICY_EFFECTIVE and POLICY_VERSION.

## RESUME PLAN
1. Read COMMON-TWENTY-FIFTH (record branch lane/chair-2026-11-08) and this file.
2. Groups A and B: built and pushed (shas in BUILT); B joins after the two readings.
3. Group C comes by message after B's push; fetch lane/fifth-join-2026-12-13 and merge the tip the chair names first.
4. Every group: plain rows in one commit, held rows in another; run by name; list each re-aim here; one line to the chair per push.
