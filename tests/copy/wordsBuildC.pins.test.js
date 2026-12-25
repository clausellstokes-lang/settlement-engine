/**
 * wordsBuildC.pins.test.js — WORDS-BUILD C's ruled rows, held in the source (the seventeenth chair's words wave).
 *
 * One row a line: the ruling, the row's id, the file that prints it, the line the ruling replaced (OLD) and the
 * line it ruled (NEW). Each arm reads the file and asserts NEW is there and OLD is gone. A cut row has NEW null.
 * Rows that a component test already holds are held there too; this table is the one list of every line the lane
 * changed, so the owner's veto of a row (by its id) finds its file here. Run with
 * `WORDS_BUILD_C_PRINT=1` to print each row's file and line.
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');

/** @type {Array<[ruling: string, row: string, file: string, oldText: string, newText: string | null]>} */
export const ROWS = [
  // RULED-1: the footer's mark.
  ['RULED-1', 'F', 'src/copy/footer.js', "'Simulated, not AI-generated.'", "'Simulated from constraints.'"],
  // RULED-9: the frame.
  ['RULED-9', 'AM6', 'src/components/AccountMenu.jsx', '{creditBalance} credits</span>', "{creditBalance === 1 ? 'credit' : 'credits'}"],
  ['RULED-9', 'FW2', 'src/components/FeedbackWidget.jsx', 'Feedback, questions, comments, concerns, or troubleshooting. It goes straight to the team.', null],
  ['RULED-9', 'FW3', 'src/components/FeedbackWidget.jsx', 'Thank you. Your note reached the team.', 'Message sent.'],
  // FIXES 7, iv-37 (the chair's word of 2026-12-20): the one apostrophe of this line is the curly one; no other word moved.
  ['RULED-9', 'FW8', 'src/components/FeedbackWidget.jsx', 'Sent from your account, so we can follow up.', "Sent with your account’s ID and email address."],
  ['RULED-9', 'RB2', 'src/App.jsx', 'Reload to pull the latest, or try again.', null], // cut by STRICT J 1, row 38 (the unit's file (b))
  ['RULED-9', 'FE1', 'src/components/FeatureErrorBoundary.jsx', "'This page would not open.'", "'This could not be shown.'"],
  ['RULED-9', 'FE2', 'src/components/FeatureErrorBoundary.jsx', 'The rest of the realm stands. Try again, or turn elsewhere.', null],
  // RE-AIMED (NOT FOUND 1, unit (n4); the chair's ruling of 13:11 UTC on 2026-12-16): the root card's words live in
  // components/pageFailedCopy.js; the heading without its full stop, and the second line cut.
  ['RULED-9', 'RT1', 'src/components/pageFailedCopy.js', '<h2>Render Error</h2>', "heading: 'This page could not be shown',"],
  ['RULED-9', 'RT3', 'src/components/pageFailedCopy.js', 'Reload the page to try again.', null],
  ['RULED-9', 'LD2', 'src/components/primitives/AvailableAtLaunchDialog.jsx', 'your settlement is saved and will be ready', "'Exports open at launch. Your saved work stays in your Library.'"],
  ['RULED-9', 'SE1', 'src/components/SessionEvictedBanner.jsx', 'Unsaved work stays only while this page is open.', 'To keep unsaved work, leave this page open and sign in here with your password,'], // re-pointed by ENGINE-CURE 8 (B3-1): the owner's new row beside SE1; STRICT J 1, row 53 (the chair, 04:17 UTC)
  ['RULED-9', 'CS1', 'src/components/CampaignSyncBanner.jsx', "'Saving changes…'", '`Saving ${changes(syncing)}…`'],
  ['RULED-9', 'CS2', 'src/components/CampaignSyncBanner.jsx', "'Some changes could not be saved to your account.'", 'not saved to your account. Check your connection, then try again.`'],
  ['RULED-9', 'CS3', 'src/components/CampaignSyncBanner.jsx', '`${failed} not saved`', '`${changes(failed)} '],
  ['RULED-9', 'CS4', 'src/store/campaignEntryReporting.js', 'could not be saved to your account', "'Some changes were not saved to your account. '\n  + 'Check your connection, then try again.'"], // STRICT J 1, row 136
  ['RULED-9', 'CS5', 'src/store/campaignLoadSession.js', 'Your campaigns could not be loaded.', "'Your campaigns did not load. Check your connection, then try again.'"], // STRICT J 1, row 137
  ['RULED-9', 'CS6', 'src/components/SiteNotices.jsx', 'Dismiss cloud-sync warning', '              Dismiss\n'], // STRICT J 1, row 52
  ['RULED-9', 'EA3', 'src/components/surveyor/surveyorPanelKit.jsx', '>Early access</Badge>', '>In testing</Badge>'],
  // RULED-7: the Library and the DM Screen.
  ['RULED-7', 'N1', 'src/lib/routes.js', "title: 'Your Library'", "path: '/settlements',           title: 'Library',"],
  ['RULED-7', 'N4', 'src/components/SettlementsPanel.jsx', 'eyebrow="Your settlements"', 'title="Library"'],
  ['RULED-7', 'N6', 'src/components/settlements/UnassignedLedger.jsx', "{campaignsExist ? 'Unassigned' : 'Settlements'}", '{campaignsExist && ('],
  ['RULED-7', 'N8', 'src/copy/en.js', 'The library was restored', 'The Library is back as it was.'],
  ['RULED-7', 'N8', 'src/components/settlements/DestroySettlementControl.jsx', 'The dossier stays in your library', '{expected} stays in your Library, marked destroyed.'],
  ['RULED-7', 'H1', 'src/components/SettlementsPanel.jsx', 'Reopen a town or export a dossier for the table.', null],
  ['RULED-7', 'H3', 'src/components/settlements/SaveQuotaMeter.jsx', '>· at cap</strong>', '` saved settlement${left === 1 ? \'\' : \'s\'} on ${plan}.`'],
  // RE-AIMED (JOIN 23, the chair; the approved row of the Library's search field): the field reads "Search this Library: {example}";
  // the ruled words of before, ", NPCs and powers", are held absent.
  ['RULED-7', 'T2', 'src/components/library/LibraryToolbar.jsx', ', NPCs and powers', 'Search this Library: ${example}'],
  // ^ re-aimed by FIXES 8 (L): the Library's field now says "Search your N settlements, NPCs and powers, e.g. <name>",
  ['RULED-7', 'T5', 'src/components/library/LibraryToolbar.jsx', "label: 'Tier'", "tier:   { label: 'Size',"],
  ['RULED-7', 'T11', 'src/components/library/LibraryToolbar.jsx', '` · ${activeFilterCount} filter', '`, ${activeFilterCount} filter'],
  ['RULED-7', 'S4', 'src/copy/en.js', 'after freeing one of your three free slots', "'You have 3 active settlements, the limit. Delete one, then reactivate this one.'"],
  ['RULED-7', 'S5', 'src/copy/en.js', 'Your three free settlement slots are already active.', "'You have 3 active settlements, the limit. Delete one, then try again.'"],
  ['RULED-7', 'S6', 'src/copy/en.js', "'That settlement could not be reactivated. Try again.'", "'That settlement was not reactivated. Try again.'"],
  ['RULED-7', 'C6', 'src/components/settlements/SettlementCard.jsx', 'Free a slot or Upgrade', "color:GOLD_TXT, fontWeight:700 }}>\n                      Upgrade\n"],
  ['RULED-7', 'C7', 'src/components/settlements/SettlementCard.jsx', "'Restoring...'", "'Reactivating…'"],
  ['RULED-7', 'C8', 'src/components/settlements/SettlementCard.jsx', 'yours to keep even while frozen', null],
  // RE-AIMED (JOIN 23, the chair; the approved row of the bulk bar's campaign menu with none): the line's new words stand,
  // the ruled words of before are held absent. The campaigns unfold as a row on the paper since 2026-12-24, no menu: the line is a paragraph.
  ['RULED-7', 'B3', 'src/components/settlements/BulkActionBar.jsx', 'No campaigns. Make one with New campaign.', '>No campaigns yet. Create one with “New campaign”.</p>'],
  ['RULED-7', 'B5', 'src/hooks/useLibraryBulkSelect.js', 'or export settlements individually', "'The file was not made. Try again.'"],
  ['RULED-7', 'B8', 'src/components/settlements/libraryDeleteHandlers.js', 'Give it a moment.', "'Another deletion is still updating this campaign. Try again when it finishes.'"],
  ['RULED-7', 'F6', 'src/components/settlements/CampaignFolder.jsx', 'the full record, for your eyes', 'line="a page for each settlement, for the DM"'],
  ['RULED-7', 'F11', 'src/components/settlements/CampaignFolder.jsx', 'They will become unassigned, not deleted.', "`Its ${allSettlements.length} ${allSettlements.length === 1 ? 'settlement stays' : 'settlements stay'} in your Library.`"],
  ['RULED-7', 'D1', 'src/components/screen/DmScreen.jsx', 'eyebrow="At the table"', 'title="DM Screen"'],
  ['RULED-7', 'D3', 'src/components/screen/DmScreen.jsx', 'the two faces of the table', 'title="DM Screen"'],
  ['RULED-7', 'D5', 'src/components/screen/DmScreen.jsx', 'Nothing on the table yet', '<h3>No settlement open</h3>'],
  ['RULED-7', 'D6', 'src/components/screen/DmScreen.jsx', 'to set the table: its dossier', "'Open a settlement from the Library.'"],
  ['RULED-7', 'D7', 'src/components/screen/DmScreen.jsx', "'What the table sees' : 'At a glance'", 'Player view</Badge>'],
  ['RULED-7', 'V2', 'src/components/settlements/SaveQuotaMeter.jsx', 'and keep them across sessions', 'Save up to {FREE_SAVE_LIMIT} settlements with'],
  // V5's control left with the note it dismissed (the chair's N-136 point 2 (f)): no ruled line stands; the old one stays out.
  ['RULED-7', 'V5', 'src/components/settlements/SampleDashboard.jsx', 'Dismiss the library note', null],
  ['RULED-7', 'V6', 'src/components/settlements/SampleDashboard.jsx', 'Or roll your own', 'Samples\n'],
  ['RULED-7', 'V7', 'src/components/settlements/SampleDashboard.jsx', 'hand-picked seeds', "{isAnon ? 'Forge your own from a sample.' : 'Save a settlement you forge, or forge your own from a sample.'}"],
  // RULED-4 section 5 (the Account page's head, errors and Data), T-1, DS4.
  // Re-aimed by ACCOUNT SHEET 1 (the page on the grammar's sheet): the same title and the same line, in the grammar's head.
  ['RULED-4', 'A1', 'src/components/AccountPage.jsx', 'eyebrow="Your account"', '          <h1>Account</h1>\n          <p className="sg-deck">{auth.user.email}</p>'],
  ['RULED-4', 'E1', 'src/copy/en.js', "'Profile update failed'", "'Your AI model was not saved. Try again.'"],
  ['RULED-4', 'E2', 'src/copy/en.js', "'Billing portal failed'", "'The billing page did not open. Try again, or write to Support.'"],
  ['RULED-4', 'D4', 'src/components/account/AccountDataPrivacySection.jsx', 'never overwriting unrelated work', 'Nothing you have is overwritten.'],
  ['RULED-4', 'D9', 'src/lib/accountData.js', 'could not be loaded. Please try again.', "'Your saved settlements did not load, so nothing was exported. Try again.'"],
  ['RULED-4', 'D11', 'src/components/account/AccountDataPrivacySection.jsx', 'Permanently remove all your saved content.', 'Delete every saved settlement or every campaign. This cannot be undone.'],
  ['RULED-4', 'D12', 'src/components/account/AccountDataPrivacySection.jsx', 'This permanently removes', "' Your right to download a PDF you bought goes with them.'"],
  // D15: RULED-5 withdrew RULED-4's D15; the line is ruled by message. The withdrawn line must be gone too.
  ['BY-MESSAGE', 'D15', 'src/components/account/AccountDeleteAccount.jsx', 'This requests permanent deletion', 'After a {DELETION_GRACE_DAYS}-day grace period your account is closed, any subscription ends, and your'],
  ['BY-MESSAGE', 'D15', 'src/components/account/AccountDeleteAccount.jsx', 'and its saved work to be deleted', 'lists what is kept.'],
  ['RULED-4', 'D16', 'src/components/account/AccountDeleteAccount.jsx', 'Permanently delete', "            Delete account\n"],
  // X7 (D17's line, ruled by message after RULED-4's D17).
  ['BY-MESSAGE', 'X7', 'src/components/account/AccountDeleteAccount.jsx', 'we are signing you out now. Contact support', 'Deletion requested. You are being signed out. Write to Support if this was a mistake.'],
  ['BY-MESSAGE', 'X7', 'src/components/account/AccountDeleteAccount.jsx', 'Your account is scheduled for removal', 'You are being signed out.'],
  ['RULED-4', 'D18', 'src/components/account/AccountDeleteAccount.jsx', 'erases your data per our privacy policy', null],
  ['RULED-4', 'AC4', 'src/components/account/AccountAiKeysSection.jsx', 'used only server-side, and never shown again', 'encrypted, read only on the server, and not shown again.'],
  ['RULED-4', 'T-1', 'src/components/account/AccountSeatTransferPanel.jsx', 'Transfers\n            are coming under the published terms.', 'if (!available) return buybackEligible ? <BuybackAffordance onDone={refresh} /> : null;'],
  // RE-AIMED (the twenty-second chair's ruling for CURES AFTER 2, L8): the line STRICT K 1 built as ruled (row 25 of
  // the strict K table); the line it replaced stays absent.
  ['RULED-4', 'DS4', 'src/components/settlements/CampaignImportPanel.jsx', 'never changes the mechanics', 'Kept as written and shown in the chronicle; they change nothing in play.'],
  // RULED-6: the privacy panel, the image block, the recovery prose, Preferences, deletion.
  ['RULED-6', 'P10', 'src/components/PrivacySettings.jsx', "You're helping improve the generator", 'id="research" title="Forge research"'],
  ['RULED-6', 'P14', 'src/components/PrivacySettings.jsx', 'AI-prose research (coming later)', null], // row 988 (LONG PAGES 3): the switch left; was 'id="ai_prose" title="AI-prose research"'
  ['RULED-6', 'P15', 'src/components/PrivacySettings.jsx', 'Reserved for future prose-quality research.', null], // row 988: its line left with it; was 'desc="This switch is off and controls nothing."'
  ['RULED-6', 'P16', 'src/components/PrivacySettings.jsx', 'note="Not used yet."', null],
  ['RULED-6', 'ID3', 'src/components/account/AccountIdentitySection.jsx', 'never leaves this browser', "file, and anything your camera recorded in it, is not sent."],
  ['RULED-6', 'ID4', 'src/components/account/AccountIdentitySection.jsx', 'which is a perfectly good way to appear', null],
  ['RULED-6', 'SQ2', 'src/copy/en.js', 'We will ask one of them at random', null],
  ['RULED-6', 'SQ7', 'src/copy/en.js', 'we will ask one of them at random', "you answer one of your two questions, chosen at random, to show the account is yours."],
  ['RULED-6', 'EP3', 'src/components/account/AccountEmailPreferencesSection.jsx', 'No consent setting was assumed.', "'Email preferences did not load.'"],
  ['RULED-6', 'EP6', 'src/lib/emailPreferences.js', 'Rare, never a newsletter.', "description: 'Emails about new features.',"],
  ['RULED-6', 'EP8', 'src/lib/emailPreferences.js', "label: 'Realm activity'", null],
  // RULED-7 the Session Ledger and DS4's ledger half (the chair's ruling by measure: mounted only on the DM Screen).
  ['RULED-7', 'L1', 'src/components/tableLedger/TableLedgerPanel.jsx', '  return (\n    <Card title="The Session Ledger" kicker="At the table">', '  return (\n    <Card title="Session ledger">'],
  ['RULED-7', 'L2', 'src/components/tableLedger/TableLedgerPanel.jsx', 'typed, bounded line the world', null],
  ['RULED-7', 'L9', 'src/components/tableLedger/TableLedgerPanel.jsx', 'recorded, awaiting the world', '{tableEvents.length} to apply</span>'],
  ['RULED-7', 'L10', 'src/components/tableLedger/TableLedgerPanel.jsx', 'Let the world feel it', 'onClick={commitTableEvents}>Apply them</Button>'],
  ['RULED-4', 'DS4', 'src/components/tableLedger/TableLedgerPanel.jsx', 'Never fed to the engine.', 'Your words are kept as written; they do not change the effect.'],
  ['RULED-6', 'X2', 'src/components/account/AccountDataPrivacySection.jsx', 'They will become unassigned', "' The settlements in them stay in your Library.'"],
  // The rows ruled by message: the privacy panel, Preferences, Profile, Support.
  ['BY-MESSAGE', 'P5', 'src/components/PrivacySettings.jsx', 'NPC secrets, and notes are never collected', 'Whatever you choose here, usage and research data hold none of your campaign text or notes.'],
  ['BY-MESSAGE', 'P6', 'src/components/PrivacySettings.jsx', 'deleting your account erases your data', "You can change these settings at any time."],
  ['BY-MESSAGE', 'P7', 'src/components/PrivacySettings.jsx', 'so all telemetry is off regardless of these toggles', 'so these switches are off and no usage or research data is sent.'],
  ['BY-MESSAGE', 'P11', 'src/components/PrivacySettings.jsx', 'studies the anonymous structure of settlements', 'desc="SettlementForge studies the structure of settlements (sizes, counts, conditions) and their seeds, under a pseudonym, to make the forge better. It does not copy the names or text you write. It is off until you turn it on."'],
  ['BY-MESSAGE', 'P12', 'src/components/PrivacySettings.jsx', 'title="Anonymous market research"', 'id="market" title="Market research"'],
  ['BY-MESSAGE', 'P13', 'src/components/PrivacySettings.jsx', 'anonymous, aggregate market research', "desc=\"Include your usage in market research: which kinds of settlement you make, and which settings you choose. It may be shared with the worldbuilding market or licensed to it, only as totals across many people. It is off until you turn it on.\""],
  ['BY-MESSAGE', 'EP7', 'src/lib/emailPreferences.js', "label: 'Referral rewards'", null],
  ['BY-MESSAGE', 'EP9', 'src/components/account/AccountEmailPreferencesSection.jsx', 'are always sent and are not affected by these settings', "Email about your account is sent whatever these settings say."],
  ['BY-MESSAGE', 'ID7', 'src/components/account/AccountIdentitySection.jsx', 'Show my name and image publicly', "Anyone can see your public name: on your page in the Gallery, on what you share and on your comments. Your\n        image stands beside it on the settlements you share in the Gallery."], // (54), the chair's (52)(e): was 'Your public name appears on what you publish to the Gallery. Your image is shown only on this page.'
  ['BY-MESSAGE', 'TK9', 'src/components/account/AccountTickets.jsx', "{creating ? 'Creating…' : 'Create ticket'}\n          </Button>\n        </div>", 'The ticket records your browser and system.'],
  // C17 and B6 (ruled by message): the Library's delete confirms. The export sentence stays: a free account can export
  // a copy today (Account, Data and privacy, "Export data").
  // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
  // RE-AIMED (the second pass, sheet 8, row 772): the question's line moved to its one helper, which both presses call,
  // and the bulk press says the neighbour sentence only where a chosen settlement has a link.
  ['BY-MESSAGE', 'C17', 'src/components/settlements/SettlementCard.jsx', 'Deleting it will remove those relationships from linked settlements.', 'details={deleteDetails([s], [bought])}'],
  ['BY-MESSAGE', 'C17', 'src/components/settlements/SettlementCard.jsx', "'This settlement will be gone for good.", null],
  ['BY-MESSAGE', 'C17', 'src/components/settlements/deleteQuestion.js', 'Deleting it will remove those relationships', 'lost.push(`Its ${linked[0]} neighbour links go with it.`)'],
  ['BY-MESSAGE', 'C17', 'src/components/settlements/deleteQuestion.js', 'gone for good', "'This cannot be undone.'"],
  ['BY-MESSAGE', 'B6', 'src/components/settlements/BulkActionBar.jsx', 'These settlements will be gone for good', 'details={deleteDetails(chosenSaves, chosenSaves.map(save => bought(save.id)))}'],
  ['BY-MESSAGE', 'B6', 'src/components/settlements/deleteQuestion.js', 'These settlements will be gone for good', "lost.push('Their neighbour links go with them.')"],
  // L11 (ruled by message): the clerk's affordance is withheld; the panel renders it only behind the constant.
  ['BY-MESSAGE', 'L11', 'src/components/tableLedger/TableLedgerPanel.jsx', '        <TableClerkAffordance\n', '{TABLE_CLERK_OFFERED && <TableClerkAffordance'],
  ['BY-MESSAGE', 'L11', 'src/lib/tableClerkOffered.js', 'export const TABLE_CLERK_OFFERED = true;', 'export const TABLE_CLERK_OFFERED = false;'],
  // RULED-8 (group 1): Profile, the founder's bio, Security, the recovery questions.
  ['RULED-8', 'PS5', 'src/copy/en.js', "civilityName:        'That name can’t be used here. Think this is wrong? Feedback & support.'", "'That name cannot be used. If this is wrong, write to Support.'"],
  ['RULED-8', 'FB2', 'src/components/account/FounderChairBio.jsx', 'Leave it empty and the chair speaks for itself.', 'It appears on your chair&rsquo;s plate while “Show your public name as a founder” is ticked.\n'],
  ['RULED-8', 'FB3', 'src/components/account/FounderChairBio.jsx', 'A little more, please', 'return `Write at least ${HALL_BIO_MIN} characters.`;'],
  ['RULED-8', 'FB3', 'src/components/account/FounderChairBio.jsx', 'A plate is not a blog', 'return `Keep this under ${HALL_BIO_MAX} characters.`;'],
  ['RULED-8', 'FB4', 'src/components/account/FounderChairBio.jsx', 'That wording can’t be used here. Think this is wrong?', "'That wording cannot be used. If this is wrong, write to Support.'"],
  ['RULED-8', 'SE5', 'src/components/account/AccountSecuritySection.jsx', 'For your security we re-check', null],
  ['RULED-8', 'SE10', 'src/components/account/AccountSecuritySection.jsx', 'one-time magic link', "{PROVIDER_LABELS.email}</span>"],
  ['RULED-8', 'SE11', 'src/components/account/AccountSecuritySection.jsx', 'Two-factor authentication', null],
  ['RULED-8', 'SE13', 'src/components/account/AccountSecuritySection.jsx', 'Lost a device? Sign out everywhere to revoke every session.', null],
  ['RULED-8', 'SE14', 'src/components/account/AccountSecuritySection.jsx', 'Sign out all', '              Sign out everywhere\n'],
  ['RULED-8', 'RQ2', 'src/copy/en.js', "statusLoadFailed: 'You have not set", "statusLoadFailed: 'Your recovery questions did not load. Reload the page.',"],
  // RULED-8 (group 2): Subscription, past purchases, auto-reload, referral and redeem.
  ['RULED-8', 'SB2', 'src/copy/en.js', "'Current Tier'", "cardCurrentTier:       'Plan',"],
  ['RULED-8', 'SB2', 'src/copy/en.js', "'Narrative Credits'", "cardCredits:           'Credits',"],
  ['RULED-8', 'SB2', 'src/copy/en.js', "'Saved Settlements'", "cardSaves:             'Saved settlements',"],
  ['RULED-8', 'SB2', 'src/copy/en.js', "'Full Access'", "fullAccess:            'Full access',"],
  ['RULED-8', 'SB4', 'src/components/account/AccountSubscriptionSection.jsx', 'First credit free.', null],
  ['RULED-8', 'SB6', 'src/components/account/AccountSubscriptionSection.jsx', 'Cartographer = unlimited saves.', 'Cartographer has unlimited saved settlements.'],
  ['RULED-8', 'SB9', 'src/copy/en.js', "'Purchase Credits (Volume Discounts)'", "seeCreditPacks:        'See credit packs',"],
  ['RULED-8', 'PH2', 'src/components/account/AccountPurchaseHistoryPanel.jsx', "Couldn't load your purchases just now.", "'Your purchases did not load. Reload the page.'"],
  // RE-AIMED (POP-UPS 11, the chair's ruling of 17:46 UTC on 2026-12-21, under the owner's order of about 15:56 UTC,
  // "Remove this entirely"): the "Save my card" control left with the purchase part, so the sentence that named it is
  // cut. OLD NEW: the first sentence, then "To save or change a card, buy a credit pack with "Save my card" checked.";
  // NEW: the first sentence letter for letter, and the paragraph closes on it (the cut sentence cannot stand there).
  ['RULED-8', 'AR2', 'src/components/account/AccountAutoReloadPanel.jsx', 'or use the billing portal above', "When an AI task leaves your balance below the amount you set, it is topped up and the card of\n            your Cartographer subscription is charged. Buying a pack does not save a card, so without a\n            subscription nothing is reloaded.\n          </p>"],
  ['RULED-8', 'AR6', 'src/components/account/AccountAutoReloadPanel.jsx', 'if (alive) setForm({ ...AUTO_RELOAD_DEFAULTS', 'Your auto-reload settings did not load. Reload the page.'],
  ['RULED-8', 'RF1', 'src/copy/en.js', "'Refer a Friend'", "referralLabel:         'Refer a friend',"],
  ['RULED-8', 'RF2', 'src/copy/en.js', 'you both get a month on us.', "'Give your account ID to a friend. When they enter it at their first subscription and pay for their first month, you each get a free month of Cartographer. Only one free month can wait on your account at a time.'"],
  ['RULED-8', 'RD1', 'src/copy/en.js', "'Redeem a Code'", "redeemLabel:           'Redeem code',"],
  ['RULED-8', 'RD2', 'src/copy/en.js', 'Enter a code and we will check it', null],
  ['RULED-8', 'RD4', 'src/copy/en.js', 'It will be applied at checkout.', "redeemValid:           'Code accepted.',"],
  ['RULED-8', 'RD6', 'src/copy/en.js', "'That code is not live.'", "'That code is not valid. Check it and try again.'"],
  // RULED-8 (group 3): Messages, Support and tickets, Data, Preferences, AI and keys, the sign-out.
  // RE-POINTED (MESSAGES 2, 2026-12-23): the page's words live in one file, the site's reply in the conversation's; no word moved.
  ['RULED-8', 'MS2', 'src/copy/privateMessages.js', "'Messages could not be loaded.'", "loadFailed: 'Your messages did not load.'"],
  ['RULED-8', 'MS3', 'src/copy/privateMessages.js', 'invalid pagination cursor', "earlierFailed: 'Earlier messages did not load.'"],
  ['RULED-8', 'MS3', 'src/copy/privateMessages.js', 'More messages could not be loaded.', "earlierFailed: 'Earlier messages did not load.'"],
  ['RULED-8', 'MS5', 'src/copy/privateMessages.js', 'SettlementForge · {senderRoleLabel', "site: 'SettlementForge'"],
  ['RULED-8', 'MS6', 'src/components/account/mail/MailConversation.jsx', 'Reply via Feedback &amp; support', 'Reply in Support'],
  ['RULED-8', 'MS8', 'src/copy/privateMessages.js', 'Bringing in earlier messages…', "earlier: 'Show earlier messages', loadingEarlier: 'Loading earlier messages\\u2026'"],
  ['RULED-8', 'SU2', 'src/components/account/AccountTickets.jsx', 'we will follow up here and by email', "Support answers here, and an email tells you when it has. You can also write to"],
  ['RULED-8', 'TK2', 'src/copy/en.js', "'Failed to load tickets'", "'Your tickets did not load. Press “Reload”.'"],
  ['RULED-8', 'TK3', 'src/copy/en.js', "'Failed to load thread'", "'This ticket did not load. Go back to tickets and open it again.'"],
  ['RULED-8', 'TK4', 'src/copy/en.js', "'Failed to create ticket'", "'Your ticket was not created. Try again.'"],
  ['RULED-8', 'TK5', 'src/copy/en.js', "'Failed to send reply'", "'Your reply was not sent. Try again.'"],
  ['RULED-8', 'TK7', 'src/components/account/AccountTickets.jsx', 'This support ticket will stay linked', 'This ticket is about a message from SettlementForge.'],
  ['RULED-8', 'DA1', 'src/copy/en.js', 'too large to import safely', "importTooLarge:      'That file is over 32 MB, the most that can be imported.',"],
  ['RULED-8', 'DA3', 'src/components/account/AccountDataPrivacySection.jsx', 'Import failed. Please try again.', "'The import did not finish. Check your Library before you try again.'"],
  ['RULED-8', 'DA4', 'src/components/account/AccountDataPrivacySection.jsx', 'Could not delete your content.', "'Not everything was deleted. Try again.'"],
  ['RULED-8', 'DA5', 'src/copy/en.js', 'Could not submit your request.', "'Your deletion request was not sent, and you are still signed in. Try again, or write to Support.'"],
  ['RULED-8', 'DA10', 'src/components/account/AccountDataPrivacySection.jsx', 'Campaign import needs premium', 'Campaigns need Cartographer, so this file’s campaigns are skipped.'],
  ['RULED-8', 'DA11', 'src/store/accountImportBody.js', 'Campaign import needs premium', "reason: 'Campaigns come with Cartographer.',"],
  ['RULED-8', 'PP1-PP6', 'src/components/AccountPage.jsx', '<AccountPreferencesSection />', null],
  ['RULED-8', 'AK1', 'src/components/account/AccountAiKeysSection.jsx', '>AI provider &amp; keys</h2>', '>AI provider and keys</h2>'],
  ['RULED-8', 'AK2', 'src/components/account/AccountAiKeysSection.jsx', 'Bring your own provider key so Surveyor runs inference', "Add your own provider key, and what you ask the Surveyor runs on your provider account. A narration does\n          not use it."],
  ['RULED-8', 'AK4', 'src/components/account/AccountAiKeysSection.jsx', "'Run capability probe'", "'Run the check'"],
  ['RULED-8', 'AK6', 'src/components/account/AccountAiKeysSection.jsx', 'The check files three sample requests', 'The check sends three sample requests through your key. It costs no credits; your provider\n              charges for the three requests.'],
  ['RULED-8', 'AK8', 'src/components/account/AccountAiKeysSection.jsx', '{m.id} · retention:', "{modelNameOf(m.id)}</option>"],
  ['RULED-8', 'AK9', 'src/components/account/AccountAiKeysSection.jsx', 'data-retention posture for that model, shown honestly', "Your provider’s own terms say how long it keeps what it is sent."],
  ['RULED-8', 'AK11', 'src/components/account/AccountAiKeysSection.jsx', "'Daily est-$'", "['daily_usd_cap', 'Daily cost estimate ($)'],"],
  ['RULED-8', 'AK11', 'src/components/account/AccountAiKeysSection.jsx', "'Weekly est-$'", "['weekly_usd_cap', 'Weekly cost estimate ($)'],"],
  ['RULED-8', 'AK13', 'src/components/account/AccountAiKeysSection.jsx', 'Pause all AI usage', "{paused ? 'The Surveyor is paused' : 'Pause the Surveyor'}"],
  ['RULED-8', 'AK14', 'src/components/account/AccountAiKeysSection.jsx', 'Caps are enforced at the edge', "Over a cap or paused, what you ask the Surveyor is refused before it runs, and nothing is charged. A\n            narration is not stopped by either."],
  ['RULED-8', 'AK15', 'src/components/account/AccountAiKeysSection.jsx', "'Something went wrong.'", "probe: 'The check did not run. Try again.',"],
  ['RULED-8', 'AU2', 'src/copy/en.js', "'Could not load usage.'", "'Your usage did not load. Reload the page.'"],
  ['RULED-8', 'AU3', 'src/components/account/AiUsageDashboard.jsx', 'No provider exposes a live balance', "Costs are <strong>estimates</strong>. Your provider’s account shows what you were charged. Narrations are counted\n        here too, and are paid in credits instead."],
  // Re-aimed by ACCOUNT SHEET 1 (the control moved to the menu's foot): the same words, in the menu's file.
  ['RULED-8', 'SO1', 'src/components/account/AccountNav.jsx', '          Sign Out\n', '            Sign out\n'],
  ['RULED-8', 'PP1-PP6', 'src/components/AccountPage.jsx', "preferences: 'Product Preferences',", "preferences: 'Preferences',"],
  ['RULED-8', 'AK1', 'src/components/AccountPage.jsx', "ai: 'AI provider & keys',", "ai: 'AI provider and keys',\n};"],
  // RULED-10: one verb and one name (this lane's rows, section 8).
  ['RULED-10', 'N5', 'src/components/account/AccountSubscriptionSection.jsx', "Turn this town's data", null],
  ['RULED-10', 'N6', 'src/components/SettlementsPanel.jsx', 'Group towns into one world.', null],
  ['RULED-10', 'A19', 'src/components/surveyor/ConstructionPanel.jsx', "'Generate & compare'", "{generating ? 'Forging…' : 'Forge and compare'}"],
  ['RULED-10', 'A19', 'src/components/surveyor/ConstructionPanel.jsx', "'Generating…'", "{generating ? 'Forging…' : 'Forge and compare'}"],
  ['RULED-10', 'A20', 'src/components/surveyor/ConstructionPanel.jsx', "'Create the settlement'", "{scope === 'realm' ? 'Place the realm' : 'Save the settlement'}"],
  ['RULED-10', 'A21', 'src/components/surveyor/ConstructionPanel.jsx', "'Created as a draft save in your library.'", "detail: 'Saved to your Library as a draft.'"],
  // PLAIN REST 1 (the owner's point 15, "the app does not speak of itself"; 2026-12-14): the lines above that this
  // lane ruled again, each pinned at its new state (the row above it re-aimed, this row holding the line it replaced).
  ['PLAIN-REST-1', 'RB2', 'src/App.jsx', 'This can happen after an update.', null], // cut by STRICT J 1, row 38
  ['PLAIN-REST-1', 'FE1', 'src/components/FeatureErrorBoundary.jsx', "'This part of the page could not be shown.'", "'This could not be shown.'"],
  ['PLAIN-REST-1', 'FE2', 'src/components/FeatureErrorBoundary.jsx', 'The rest of the page still works.', null],
  ['PLAIN-REST-1', 'H1', 'src/components/SettlementsPanel.jsx', 'Your saved settlements and campaigns.', null],
  ['PLAIN-REST-1', 'N6', 'src/components/SettlementsPanel.jsx', 'Group settlements into one world.', null],
  ['PLAIN-REST-1', 'C6', 'src/components/settlements/SettlementCard.jsx', 'Free a slot or upgrade', "color:GOLD_TXT, fontWeight:700 }}>\n                      Upgrade\n"],
  ['PLAIN-REST-1', 'C8', 'src/components/settlements/SettlementCard.jsx', 'Export this settlement as a PDF.', null],
  ['PLAIN-REST-1', 'B8', 'src/components/settlements/libraryDeleteHandlers.js', 'Try again in a moment.', "'Another deletion is still updating this campaign. Try again when it finishes.'"],
  // PLAIN REST 1, unit 4 (the account pages): the lines above that this lane ruled again, each row holding the line it
  // replaced absent (the row above it re-aimed to the new state, or to null where the line was cut).
  ['PLAIN-REST-1', 'EP3', 'src/components/account/AccountEmailPreferencesSection.jsx', 'Nothing was changed; press Retry.', "'Email preferences did not load.'"],
  ['PLAIN-REST-1', 'SE5', 'src/components/account/AccountSecuritySection.jsx', 'Your current password is checked before it is changed.', null],
  ['PLAIN-REST-1', 'SE10', 'src/components/account/AccountSecuritySection.jsx', 'You can also ask the sign-in screen to email you a sign-in link.', "{PROVIDER_LABELS.email}</span>"],
  ['PLAIN-REST-1', 'SE13', 'src/components/account/AccountSecuritySection.jsx', 'If you lose a device, press Sign out everywhere.', null],
  ['PLAIN-REST-1', 'SB4', 'src/components/account/AccountSubscriptionSection.jsx', "{freeNarrationUnused && <>{' '}<span", null],
  ['PLAIN-REST-1', 'N5', 'src/components/account/AccountSubscriptionSection.jsx', 'Try Narrate.', null],
  ['PLAIN-REST-1', 'SU2', 'src/components/account/AccountTickets.jsx', 'Most questions are answered below.', "Support answers here, and an email tells you when it has. You can also write to"],
  ['PLAIN-REST-1', 'TK7', 'src/components/account/AccountTickets.jsx', 'You are replying to a direct message from SettlementForge.', 'This ticket is about a message from SettlementForge.'],
  ['PLAIN-REST-1', 'AU2', 'src/copy/en.js', 'The figures below are empty.', "'Your usage did not load. Reload the page.'"],
  ['PLAIN-REST-1', 'RD2', 'src/copy/en.js', "'Enter a code to check it before you choose a purchase.'", null],
  // PLAIN REST 1, unit 5 (the state layer and the screens): the line above that this lane ruled again, holding the
  // line it replaced absent (D6 above re-aimed to the new state).
  ['PLAIN-REST-1', 'D6', 'src/components/screen/DmScreen.jsx', 'Open a settlement from the Library to show it here.', "'Open a settlement from the Library.'"],
  // ...and the unit's other lines, by the census row's id.
  ['PLAIN-REST-1', '7144', 'src/components/session/SessionMode.jsx', 'Press Esc to return to the dossier', null],
  ['PLAIN-REST-1', '44991', 'src/hooks/useGalleryPageState.js', 'Report sent to the moderation queue.', "setActionNotice('Report sent.');"],
  ['PLAIN-REST-1', '46889', 'src/store/accountImportBody.js', 'Sign in or upgrade to import your data.', "error: 'Sign in to import settlements.'"],
  ['PLAIN-REST-1', '46939', 'src/store/accountImportBody.js', 'The durable campaign import service is unavailable.', "reason: 'It could not be imported.',"],
  ['PLAIN-REST-1', '46940', 'src/store/accountImportBody.js', 'Campaign persistence was not confirmed.', "reason: 'It may not have been saved. Look for it in your Library.'"],
  // PLAIN REST 1, unit 7 (the shell): the two lines above that this lane ruled again (FW2 and FW3 re-aimed), and the
  // unit's other lines, by the census row's id.
  ['PLAIN-REST-1', '400', 'src/components/FeedbackWidget.jsx', 'Thank you. Your note was sent.', 'Message sent.'],
  ['PLAIN-REST-1', '402', 'src/components/FeedbackWidget.jsx', 'Tell us what you found, or ask a question.', null],
  ['PLAIN-REST-1', '7', 'src/App.jsx', 'Payment received, not yet confirmed. Reload later', 'Your purchase is not confirmed yet. Reload the page later. If nothing has changed, send your Stripe receipt through Support.'], // STRICT J 1; re-aimed by the second pass, row 1014
  ['PLAIN-REST-1', '8637', 'src/copy/en.js', 'This page is out of date', "body:   'SettlementForge was updated. Reload the page.',"], // re-aimed: the second pass, row 1027
  ['PLAIN-REST-1', '8648', 'src/copy/en.js', 'Nothing is missing from your account', "body:   'Only the SettlementForge team can open this page.',"], // re-aimed: the second pass, row 1017
  ['PLAIN-REST-1', '9057', 'src/copy/en.js', "inputLabel:   'Jump to a page, a settlement, or a figure'", "inputLabel:   'Go to a page, a settlement or an NPC',"], // STRICT J 1, row 56
  ['PLAIN-REST-1', '9058', 'src/copy/en.js', "placeholder:  'Jump to a page, a settlement, or a figure…'", "placeholder:  'Search this site: Gallery',"], // STRICT J 1, row 57
  ['PLAIN-REST-1', '9062', 'src/copy/en.js', 'Nothing by that name in this realm.', "emptyNoMatch: 'No page, settlement or NPC by that name.',"],
  ['PLAIN-REST-1', '9146', 'src/copy/en.js', 'Save it. Come back tomorrow.', "headline: 'Saved to your Library.',"],
  ['PLAIN-REST-1', '9147', 'src/copy/en.js', 'plenty for a campaign’s first arc', "body:     'Free tier holds 3 saves.',"],
  // PLAIN REST 1, unit 8: the About pages, the footer, the founders' pages, the roadmap, the settings a person reads.
  ['PLAIN-REST-1', '3552', 'src/components/howto/AboutManifesto.jsx', 'The same seed yields the', 'the regional threat and a few other conditions. A settlement is forged to fit them, with its institutions'], // re-aimed: the pass over every sentence, 2026-12-25
  ['PLAIN-REST-1', '3553', 'src/components/howto/AboutManifesto.jsx', 'The engine derives the dossier', 'You set the first. Each of the others is forged from what stands before it.'],
  ['PLAIN-REST-1', '3564', 'src/components/howto/AboutManifesto.jsx', 'Your seed, your constraints', null],
  ['PLAIN-REST-1', '3565', 'src/components/howto/ForgeExactDemo.jsx', 'The same seed and the same history give the same world.', ', the village on the home page, lies in the mountains on a road. Visit it, then open'], // re-aimed: the pass over every sentence, 2026-12-25
  ['PLAIN-REST-1', '3566', 'src/components/howto/ForgeExactDemo.jsx', 'You can forge it yourself at the bottom of this page.', null],
  ['PLAIN-REST-1', '3570', 'src/components/howto/AboutManifesto.jsx', 'operations the engine can perform', '>Operations</A> lists the'],
  ['PLAIN-REST-1', '3574', 'src/components/howto/AboutManifesto.jsx', 'the engine finds the most', 'Change any of them and you get a different settlement.'],
  ['PLAIN-REST-1', '3595', 'src/components/howto/AboutManifesto.jsx', 'the architecture below limits', null], // the section on the AI left About (the owner, 2026-12-24)
  ['PLAIN-REST-1', '3596', 'src/components/howto/AboutManifesto.jsx', 'the facts the engine already derived', null], // with its section (the owner, 2026-12-24)
  ['PLAIN-REST-1', '3601', 'src/components/howto/AboutManifesto.jsx', 'tell us what you were looking at', 'and say what you were looking at.'],
  ['PLAIN-REST-1', '3603', 'src/components/howto/AboutManifesto.jsx', 'our support inbox', '>by email</A>'],
  ['PLAIN-REST-1', '3560', 'src/components/howto/AboutManifesto.jsx', 'Reroll the draft', 'Play the settlement you were given, or forge another'],
  ['PLAIN-REST-1', '3561', 'src/components/howto/AboutManifesto.jsx', 'working houses', 'is a named person who wants something'],
  ['PLAIN-REST-1', '3650', 'src/components/howto/aboutSchematics.jsx', "['Engine', 'Dossier'", "['Conditions', 'Institutions', 'Economy', 'Powers', 'People']"],
  ['PLAIN-REST-1', '1010', 'src/components/about/CompareSection.jsx', 'history inside its towns', 'so draw the world and its streets there, then forge the settlements here.'], // re-aimed: the pass over every sentence, 2026-12-25
  ['PLAIN-REST-1', '1011', 'src/components/about/CompareSection.jsx', '<strong>create</strong>', 'Forge them here, export them, and keep them in your wiki.'],
  ['PLAIN-REST-1', '3646', 'src/components/howto/RoadmapPage.jsx', 'what we are building', null],
  ['PLAIN-REST-1', '3647', 'src/components/howto/RoadmapPage.jsx', 'What ships, ships when it is ready.', null],
  ['PLAIN-REST-1', '3649', 'src/components/howto/RoadmapPage.jsx', 'The best way to see where this is going', null],
  ['PLAIN-REST-1', '32318', 'src/data/roadmapLedger.js', 'Same seed, same world, forever', null],
  ['PLAIN-REST-1', '32319', 'src/data/roadmapLedger.js', 'The same seed always builds the same place', null],
  ['PLAIN-REST-1', '32329', 'src/data/roadmapLedger.js', 'let the engine fill in', 'and the rest is forged to fit them.'],
  ['PLAIN-REST-1', '32330', 'src/data/roadmapLedger.js', "'A town that wears its history'", "'What events leave behind'"], // re-aimed: the pass over every sentence, 2026-12-25
  ['PLAIN-REST-1', '2800', 'src/components/founders/ChairDrawer.jsx', 'The chair speaks for itself.', 'This founder has not written a line for their plate.'],
  ['PLAIN-REST-1', '2809', 'src/components/founders/FirstHundredPage.jsx', 'while the world was still being built.</p>', null],
  ['PLAIN-REST-1', '2810', 'src/components/founders/FirstHundredPage.jsx', 'These are ours.', null],
  // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): licence, the noun, in its British form.
  // RE-AIMED (HUNDRED 1, the owner's order of 2026-12-21, "For the first 100 it requires them to sign in."): NEW was
  // '...the first hundred people to make a home in SettlementForge.', now the order's sentence, letter for letter.
  ['PLAIN-REST-1', '2811', 'src/components/founders/FirstHundredPage.jsx', 'thank-you, nothing more', 'A place here is a thank-you to the first hundred people to sign in to SettlementForge.'],
  ['PLAIN-REST-1', '2812', 'src/components/founders/FirstHundredPage.jsx', 'a separate thing, with their own page', 'The founder chairs are a separate roll, in'], // NEW WORDS 2, row 40
  ['PLAIN-REST-1', '2817', 'src/components/founders/FirstHundredPage.jsx', 'quietly counted', 'places held`}'], // NEW WORDS 2, rows 32, 33
  ['PLAIN-REST-1', '2822', 'src/components/founders/FoundersHallPage.jsx', 'could carry itself.', null],
  ['PLAIN-REST-1', '2827', 'src/components/founders/FoundersHallPage.jsx', 'a different roll, and an open one', 'is a separate roll, for the first hundred people to sign in.'], // NEW WORDS 2, row 39
  ['PLAIN-REST-1', '2835', 'src/components/founders/RequestChairLetter.jsx', 'This is a letter.', "return 'Write a line or two more.';"],
  ['PLAIN-REST-1', '2842', 'src/components/founders/RequestChairLetter.jsx', 'There is nothing to track.', '<p>Letter sent.</p>'],
  ['PLAIN-REST-1', '45561', 'src/lib/foundersHall.js', 'nothing to qualify on', null],
  ['PLAIN-REST-1', '45132', 'src/lib/aiAnalyst.js', "'the engine does not record this'", "'not on record'"],
  ['PLAIN-REST-1', '45132b', 'src/components/AiAnalystPanel.jsx', 'the engine does not record this', '◇ not on record'],
  ['PLAIN-REST-1', '46073', 'src/lib/surveyorByok.js', 'You can still save and verify it.', 'A provider key starts with “sk-ant-”.'],
  // WORDS 3, group A (2026-12-21): the two lines that group A cut, each held absent (ID4 and SQ2 above end in null).
  ['WORDS-3-A', 'ID4', 'src/components/account/AccountIdentitySection.jsx', 'Without an image, your initial shows.', null],
  ['WORDS-3-A', 'SQ2', 'src/copy/en.js', 'One of these is asked if you forget your password.', null],
];

const read = (/** @type {string} */ f) => readFileSync(join(ROOT, f), 'utf8');

describe('WORDS-BUILD C: every ruled row it built stands in the source', () => {
  for (const [ruling, row, file, oldText, newText] of ROWS) {
    test(`${ruling} ${row}: ${file}`, () => {
      const src = read(file);
      if (newText !== null) expect(src, `${ruling} ${row}: the ruled line is missing`).toContain(newText);
      expect(src.includes(oldText), `${ruling} ${row}: the replaced line still prints`).toBe(false);
      if (process.env.WORDS_BUILD_C_PRINT && newText !== null) {
        const line = src.slice(0, src.indexOf(newText)).split('\n').length;
        console.log(`${ruling}\t${row}\t${file}:${line}`);
      }
    });
  }
});

/**
 * The presumed-things walker's rows this lane wrote BY HAND (the seventeenth chair's ruling T-31): per reason, the
 * file and the hash of each row. The register's rows under that reason, in the files this list names, equal the list.
 * `after-base: words-2026-12`: a ruled rewording naming the same thing as its shrunk row (file, thing, old hash, new
 * hash in STATE-C.md). `after-base: site-library-2026-12`: a line that names the site's own Library page.
 * `after-base: site-verb-2026-12`: a line of the site's chrome that uses the site's verb "forge" (RULED-10 A19).
 * @type {Record<string, Array<[file: string, thing: string, hash: string]>>}
 */
export const HAND_BANKED = {
  'after-base: site-library-2026-12': [
    ['src/components/account/AccountDataPrivacySection.jsx', 'house: library', '91bcd9571c79f9cb'],
    ['src/components/account/AccountDataPrivacySection.jsx', 'house: library', '548ce1b13f578ee8'],
    ['src/components/primitives/AvailableAtLaunchDialog.jsx', 'house: library', '07a3472be8c7d003'],
    // PLAIN REST 1, unit 5: re-keyed by identity from 6b4073c49958532e (D6's "... to show it here." cut).
    ['src/components/screen/DmScreen.jsx', 'house: library', '07912b09d91c0faf'],
    // CampaignFolder.jsx's row fe1ffd9e6115b12f left with its sentence, by the door at 02b1f6452a (RUN 8).
    // RE-PINNED (the chair's ruling of 16:16 UTC on 2026-12-19): from 78021194a1fc27e8; the line drawn now, "This
    // cannot be undone. {expected} stays in your Library, marked destroyed.", was written by `e474954e03` (STRICT F 1,
    // the Library's and the DM Screen's words built by the table), by `git log -S` on merge 18 `2836fee819a9`.
    ['src/components/settlements/DestroySettlementControl.jsx', 'house: library', '7868c9ed2bf0df25'],
    // RULED-10 A21: the old row 6f68372971ffaad1 ("... draft save in your library.") left by --shrink.
    ['src/components/surveyor/ConstructionPanel.jsx', 'house: library', 'cc9d4df179c1b3ac'],
  ],
  'after-base: words-2026-12': [
    // P13 (by message): re-keyed by identity from 1011d9def0e473a6; P12's row 3317f0f84e18e01b left with no successor
    // (its new title, "Market research", is under the walker's three-word floor and is not read).
    // Re-keyed by identity from 16345c6df416a581 at 02b1f6452a: the sentence as ef2e057b88 left it (RUN 8).
    ['src/components/PrivacySettings.jsx', 'market', 'cd8bdd71fcd9fb49'],
  ],
  'after-base: site-verb-2026-12': [
    ['src/components/surveyor/ConstructionPanel.jsx', 'smith', '43af114b270a1472'],
  ],
};

describe('WORDS-BUILD C: the walker rows it banked by hand are exactly its list', () => {
  const reg = JSON.parse(read('tests/lint/presumedThings.widened.register.json'));
  for (const [reason, rows] of Object.entries(HAND_BANKED)) {
    test(reason, () => {
      expect(reg.reasons[reason], `${reason}: the reason is missing`).toBeTypeOf('string');
      const files = new Set(rows.map((r) => r[0]));
      const banked = Object.entries(reg.arm1)
        .filter(([f]) => files.has(f))
        .flatMap(([f, list]) => list.filter((r) => r[1] === reason).map((r) => [f, r[0], r[3]]));
      expect(banked.map((r) => r.join('\t')).sort()).toEqual(rows.map((r) => r.join('\t')).sort());
    });
  }
});

describe('WORDS-BUILD C: EP7, the email preferences list as it prints', () => {
  test('the list holds product updates alone (EP7 and EP8 cut); the stored columns are not read from it', async () => {
    const { EMAIL_CATEGORIES } = await import('../../src/lib/emailPreferences.js');
    expect(EMAIL_CATEGORIES.map((c) => c.id)).toEqual(['product_updates']);
  });
});
