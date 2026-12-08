# Lane C's words, old beside new: the frame of every page, the Account page, the Library, the DM Screen

Pages: the frame of every page (the account menu, the footer, the banners, the feedback panel, the error cards, the launch dialog); the Account page with its privacy settings; the Library; the DM Screen; the Surveyor's workshop, for RULED-10's rows that print on none of these: lane C's part.
Compares: e5ce0621e7 (the commit lane C was cut from) with fcc5aa28ad (lane C's tip). Only the lane's own commits are read; what its one merge brought is left out.
The frame of every page: 20 rows: 18 changed, 1 new, 1 cut. Printed words: the builder did not measure the pages; the words of these rows are 170 before, 147 after.
The Account page: 96 rows: 8 cut, 86 changed, 2 new. Printed words: the builder did not measure the page; the words of these rows are 1103 before, 1035 after.
The Library: 31 rows: 29 changed, 2 cut. Printed words: the builder did not measure the page; the words of these rows are 312 before, 259 after.
The DM Screen: 11 rows: 6 cut, 5 changed. Printed words: the builder did not measure the page; the words of these rows are 101 before, 42 after.
The Surveyor's workshop (the rows of RULED-10 that print on none of the pages above): 4 rows: 4 changed. The words of these rows are 15 before, 15 after.

Each row: where it prints, then OLD, then NEW, then the mark, the row's id and its wave. A cut passage over sixty words shows its first ten and last ten words; the whole passage is in PART-C-CUTS.md under the same id.

## The frame of every page

What prints on every page or over it: the account menu, the footer, the banners, the feedback panel, the error cards and the launch dialog.

The account menu, the credits row's figure, when the balance is one
OLD: “1 credits”
NEW: “1 credit”
At any other balance it reads as before (“5 credits”).
CHANGED · AM6 · wave 1

The account menu, the credits row's name as a screen reader speaks it, when the balance is one
OLD: “Manage subscription & credits, 1 credits remaining”
NEW: “Manage subscription & credits, 1 credit remaining”
CHANGED · AM6 (read aloud) · wave 1

The footer's mark, at the foot of every page
OLD: “© 2026 SettlementForge · Simulated, not AI-generated.”
NEW: “© 2026 SettlementForge. Simulated from constraints.”
CHANGED · F · wave 1

The banner across the top when the account signs in on another device
OLD: “Signed out because your account signed in on another device. Your work is saved.”
NEW: “Signed out because your account signed in on another device. Your work on this page is kept.”
CHANGED · SE1 · wave 1

The saving banner across the top, while changes are being saved
OLD: “Saving your changes to the cloud…”
NEW: “Saving your changes…”
CHANGED · CS1 · wave 1

The saving banner, when a change could not be saved
OLD: “Some changes could not be saved to the cloud.”
NEW: “Some changes could not be saved to your account.”
CHANGED · CS2 · wave 1

The saving banner, the counts after its sentence
OLD: “2 syncing · 1 failed”
NEW: “2 saving, 1 not saved”
In brackets after the banner’s sentence. The figures are an example; each part prints only when its count is above nothing.
CHANGED · CS3 · wave 1

The saving banner, when a change was refused by the server
OLD: “Some changes could not be saved to the cloud. They are applied locally but may not persist: check your connection, then reload to confirm.”
NEW: “Some changes could not be saved to your account. Check your connection, then press Retry.”
CHANGED · CS4 · wave 1

The saving banner, when the campaigns could not be loaded
OLD: “Campaign data could not be safely loaded. Retry to validate it again before continuing.”
NEW: “Your campaigns could not be loaded. Press Retry.”
CHANGED · CS5 · wave 1

The saving banner's close button, as a screen reader speaks it
OLD: “Dismiss cloud-sync warning”
NEW: “Dismiss this warning”
CHANGED · CS6 · wave 1

The feedback panel, the line at its top
OLD: “Feedback, questions, comments, concerns, or troubleshooting. It goes straight to the team.”
NEW: “Tell us what you found, or ask a question.”
CHANGED · FW2 · wave 1

The feedback panel, after a note is sent
OLD: “Thank you. Your note reached the team.”
NEW: “Thank you. Your note was sent.”
CHANGED · FW3 · wave 1

The feedback panel, the line above the Send button when signed in
OLD: “Sent from your account, so we can follow up.”
NEW: “Sent with your account's ID and email address.”
CHANGED · FW8 · wave 1

The error card when a page fails to open, the line under its heading
OLD: “This can happen after an update. Reload to pull the latest, or try again.”
NEW: “This can happen after an update. Reload the page, or try again.”
CHANGED · RB2 · wave 1

The error card when one part of a page fails, its heading
OLD: “This page would not open.”
NEW: “This part of the page could not be shown.”
CHANGED · FE1 · wave 1

The same card, the line under its heading
OLD: “The rest of the realm stands. Try again, or turn elsewhere.”
NEW: “The rest of the page still works.”
CHANGED · FE2 · wave 1

The error page when the whole site fails to open, its heading
OLD: “Render Error”
NEW: “This page could not be shown.”
CHANGED · RT1 · wave 1

The same page, the line under the heading (with the row above)
NEW: “Reload the page to try again.”
NEW · RT3 · wave 1

The same page, under the heading, on the live site
OLD: (the error's technical text, as the browser reports it)
The development build still prints it.
CUT · RT2 · wave 1

The dialog that opens when an export is pressed before launch
OLD: “Exports open when the site launches; your settlement is saved and will be ready.”
NEW: “Exports open at launch. Your saved work stays in your Library.”
CHANGED · LD2 · wave 1

## The Account page

Its parts as the rail at its left names them: Profile, Security, Subscription, Messages, Support, Data, Preferences, and AI & keys (which only an account with Surveyor sees). The Sign out button stands at the foot of every part.

The small label above the page’s heading, “Account”
OLD: “Your account”
CUT · A1 · wave 1

Profile, when the profile was not saved and the server gave no reason of its own
OLD: “Profile update failed”
NEW: “Your profile was not saved. Try again.”
CHANGED · E1 · wave 1

Profile, when a display name is refused
OLD: “That name can’t be used here. Think this is wrong? Feedback & support.”
NEW: “That name can’t be used here. If you think this is wrong, write to Customer Support.”
CHANGED · PS5 · wave 1

Profile, the line under the image’s buttons
OLD: “PNG, JPEG, or WebP, at least 128 pixels square. You’ll crop it to a circle. Cropping happens on your device. The original file, and anything your camera recorded in it, never leaves this browser.”
NEW: “PNG, JPEG, or WebP, at least 128 pixels square. You’ll crop it to a circle. Cropping happens on your device. The original file, and anything your camera recorded in it, stays in this browser.”
CHANGED · ID3 · wave 1

Profile, under that line, when there is no image
OLD: “Without an image you keep your initial, which is a perfectly good way to appear.”
NEW: “Without an image you keep your initial.”
CHANGED · ID4 · wave 1

Profile, the last line under the image
OLD: “Your name and image appear on your published settlements, maps, and campaigns, and (if you hold a chair) the Founders’ Hall. Turn this off and both disappear from every public page at once; your image stays in your account.”
NEW: “Your public name appears on what you publish to the Gallery. Your image is shown only on this page.”
The switch above the old line, “Show my name and image publicly”, is gone with it.
CHANGED · ID7 · wave 1

Profile, for an account that holds a founder’s chair: the line under “Your line in the Founders’ Hall”
OLD: “Optional. It appears on your chair’s plate, under the same display consent as your name. Leave it empty and the chair speaks for itself.”
NEW: “Optional. It appears on your chair’s plate, under the same display consent as your name.”
CHANGED · FB2 · wave 1

The same, when that line is too short
OLD: “A little more, please: at least 20 characters.”
NEW: “Write at least 20 characters.”
CHANGED · FB3 (short) · wave 1

The same, when that line is too long
OLD: “A plate is not a blog: keep this under 600 characters.”
NEW: “Keep this under 600 characters.”
CHANGED · FB3 (long) · wave 1

The same, when that line’s wording is refused
OLD: “That wording can’t be used here. Think this is wrong? Feedback & support.”
NEW: “That wording can’t be used here. If you think this is wrong, write to Customer Support.”
CHANGED · FB4 · wave 1

Security, the line in the password form
OLD: “For your security we re-check your current password before changing it.”
NEW: “Your current password is checked before it is changed.”
CHANGED · SE5 · wave 1

Security, under the linked sign-ins
OLD: “Email & password is connected. You can also sign in with a one-time magic link from the sign-in screen.”
NEW: “Email & password is connected. You can also ask the sign-in screen to email you a sign-in link.”
CHANGED · SE10 · wave 1

Security, the two-factor block: its heading “Two-factor authentication”, a “Coming soon” tag, its line, and a “Set up” button that could not be pressed
OLD: “Add an authenticator-app code on top of your password. We will let you know when it is ready.”
The whole block is gone, its heading, tag and button with the line.
CUT · SE11 · wave 1

Security, the line under this device’s session
OLD: “Your account allows one active session at a time. Signing in on another device signs this one out. Lost a device? Sign out everywhere to revoke every session.”
NEW: “Your account allows one active session at a time. Signing in on another device signs this one out. If you lose a device, press Sign out everywhere.”
CHANGED · SE13 · wave 1

Security, the button under it
OLD: “Sign out all”
NEW: “Sign out everywhere”
CHANGED · SE14 · wave 1

Security, under “Account recovery questions”, the line under the heading
OLD: “Set two questions and answers. If you ever forget your password, we will ask one of them at random to confirm the account is yours.”
NEW: “Set two questions and answers. If you forget your password, you are asked one of them, chosen at random, to confirm the account is yours.”
CHANGED · SQ7 · wave 1

The same part, the status line, when the questions could not be read
OLD: “You have not set any recovery questions yet.”
NEW: “Your recovery questions did not load. Reload the page to try again.”
When they are read and none is set, it reads “You have not set any recovery questions yet.” as before.
CHANGED · RQ2 · wave 1

The same part, the line at the top of the form that sets the questions
OLD: “Pick two questions and answer them. We will ask one of them at random if you ever need to recover your account.”
NEW: “Pick two questions and answer them. When you recover your account, you are asked one of them, chosen at random.”
CHANGED · SQ2 · wave 1

Subscription, the small label over the first card
OLD: “Current Tier”
NEW: “Current tier”
CHANGED · SB2 (tier) · wave 1

The same card’s value, for a staff account
OLD: “Full Access”
NEW: “Full access”
CHANGED · SB2 (full access) · wave 1

The small label over the second card
OLD: “Narrative Credits”
NEW: “Narrative credits”
CHANGED · SB2 (credits) · wave 1

The line under the second card, when the balance is nothing
OLD: “Try Narrate. Turn this town's data into table-ready prose. First credit free.”
NEW: “Try Narrate. Turn a settlement's data into table-ready prose. Your first narration is free.”
The last sentence prints only while the first narration is unused; once it is used, the line ends at “prose.”
CHANGED · SB4 and N5 · wave 1

The small label over the third card
OLD: “Saved Settlements”
NEW: “Saved settlements”
CHANGED · SB2 (saves) · wave 1

The line under the third card, one save from the limit
OLD: “One save left. Cartographer = unlimited saves.”
NEW: “One save left. Cartographer has unlimited saves.”
At the limit it begins “Saves full.” instead, as before.
CHANGED · SB6 · wave 1

Subscription, the heading over the credit packs
OLD: “Purchase Credits (Volume Discounts)”
NEW: “Buy credits”
CHANGED · SB9 · wave 1

Subscription, when the billing page did not open and the server gave no reason of its own
OLD: “Billing portal failed”
NEW: “The billing page did not open. Try again, or write to Customer Support.”
CHANGED · E2 · wave 1

Subscription, the list of past purchases, when it could not be read
OLD: “Couldn't load your purchases just now.”
NEW: “Your purchases did not load. Reload the page to try again.”
CHANGED · PH2 · wave 1

Subscription, under “Automatic credit reload”, its line
OLD: “When your balance falls below the threshold we top it back up to your target and charge your saved card. Off by default. To save or change a card, buy a credit pack with the “save my card” box checked, or use the billing portal above.”
NEW: “When your balance falls below the threshold, it is topped up to your target and your saved card is charged. Off by default. To save or change a card, buy a credit pack with “Save my card” checked.”
CHANGED · AR2 · wave 1

The same, when its settings could not be read
NEW: “Your auto-reload settings did not load. Reload the page to try again.”
Before, a failed read showed the form filled with the defaults, as if they were stored.
NEW · AR6 · wave 1

Subscription, for a founder, under “Founder seat transfer”
OLD: “Founder seats can change hands through the official transfer process. Transfers are coming under the published terms.”
With the transfer switch off, as it is, the whole panel is gone: its heading too, and the “Loading…” it showed while it read.
CUT · T-1 (G9) · wave 1

Subscription, the referral block’s heading
OLD: “Refer a Friend”
NEW: “Refer a friend”
CHANGED · RF1 · wave 1

The referral block’s line, for an account that is not a founder’s
OLD: “Share your account ID. When someone subscribes for the first time and names it, you both get a month on us.”
NEW: “Share your account ID. When someone subscribes for the first time and names it, you each get a reward: a free month of Cartographer, or 10 credits for a founder.”
CHANGED · RF2 · wave 1

Subscription, the code block’s heading
OLD: “Redeem a Code”
NEW: “Redeem a code”
CHANGED · RD1 · wave 1

The code block’s line
OLD: “Enter a code and we will check it before you pick a purchase.”
NEW: “Enter a code to check it before you choose a purchase.”
CHANGED · RD2 · wave 1

The code block, when a code is accepted
OLD: “Code accepted. It will be applied at checkout.”
NEW: “Code accepted. Choose a purchase to use it.”
CHANGED · RD4 · wave 1

The code block, when a code is refused
OLD: “That code is not live.”
NEW: “That code is not valid.”
CHANGED · RD6 · wave 1

Messages, when the messages could not be read
OLD: “Messages could not be loaded.”
NEW: “Your messages did not load. Press Retry.”
CHANGED · MS2 · wave 1

Messages, an open message’s sender
OLD: “SettlementForge · Developer team”
NEW: “SettlementForge, Developer team”
It changed the same way where the sender is “Administration” or “System notice”.
CHANGED · MS5 · wave 1

Messages, the reply button under an open message
OLD: “Reply via Feedback & support”
NEW: “Reply in Customer Support”
CHANGED · MS6 · wave 1

Messages, the button under the list while earlier messages load
OLD: “Bringing in earlier messages…”
NEW: “Loading…”
CHANGED · MS8 · wave 1

Messages, when earlier messages could not be read
OLD: “Messages returned an invalid pagination cursor.”
NEW: “Earlier messages did not load. Press Retry.”
A second failure of the same kind read “More messages could not be loaded.” and now reads the same new line.
CHANGED · MS3 · wave 1

Support, the line under “Frequently asked questions”
OLD: “Most questions are answered below. If none of these solve it, open a ticket and we will follow up here and by email. You can also email us directly at [the support address].”
NEW: “Most questions are answered below. If yours is not, open a ticket. Replies appear here and are sent to you by email. You can also write to [the support address].”
The support address prints where the brackets stand.
CHANGED · SU2 · wave 1

Support, when your tickets could not be read
OLD: “Failed to load tickets”
NEW: “Your tickets did not load. Press Refresh.”
CHANGED · TK2 · wave 1

Support, when one ticket could not be read
OLD: “Failed to load thread”
NEW: “This ticket did not load. Go back to tickets and open it again.”
CHANGED · TK3 · wave 1

Support, when a ticket was not created
OLD: “Failed to create ticket”
NEW: “Your ticket was not created. Try again.”
CHANGED · TK4 · wave 1

Support, when a reply was not sent
OLD: “Failed to send reply”
NEW: “Your reply was not sent. Try again.”
CHANGED · TK5 · wave 1

Support, the note over the ticket form, when you reply to a message
OLD: “Replying to a direct message from SettlementForge. This support ticket will stay linked to that notice.”
NEW: “You are replying to a direct message from SettlementForge. This ticket is linked to it.”
CHANGED · TK7 · wave 1

Support, under the button that creates a ticket
NEW: “The ticket also records which browser and system you use.”
NEW · TK9 · wave 1

Data, when an export could not read your saved settlements
OLD: “Your saved settlements could not be loaded. Please try again.”
NEW: “Your saved settlements did not load, so nothing was exported. Try again.”
CHANGED · D9 · wave 1

Data, when a file to import is too large
OLD: “That file is too large to import safely.”
NEW: “That file is too large to import.”
The Library prints the same line when a campaign file is too large.
CHANGED · DA1 · wave 1

Data, the line under “Import”
OLD: “Imported records are added under this account, never overwriting unrelated work.”
NEW: “Imported records are added to this account. Nothing you have is overwritten.”
CHANGED · D4 · wave 1

Data, the import’s preview, when the file holds campaigns and the account cannot import them
OLD: “Campaign import needs premium; campaigns in this file will be skipped.”
NEW: “Importing campaigns needs Cartographer, so the campaigns in this file are skipped.”
CHANGED · DA10 · wave 1

Data, the import’s result, the reason beside each campaign it skipped
OLD: “Campaign import needs premium.”
NEW: “Importing campaigns needs Cartographer.”
CHANGED · DA11 · wave 1

Data, when an import did not finish
OLD: “Import failed. Please try again.”
NEW: “The import did not finish. Check your Library before you try again.”
CHANGED · DA3 · wave 1

Data, the privacy settings, the first sentence of their line
OLD: “Your private campaign text, NPC secrets, and notes are never collected.”
NEW: “Your own campaign text and notes are not collected for this.”
CHANGED · P5 · wave 1

The same line, its second sentence (with the row above)
OLD: “Research is anonymous and off by default; you can change this anytime, and deleting your account erases your data.”
NEW: “Research is off by default and pseudonymous; you can change it at any time.”
CHANGED · P6 (and X9) · wave 1

The privacy settings, when the browser asks not to be tracked
OLD: “Your browser sends “Do Not Track”, so all telemetry is off regardless of these toggles.”
NEW: “Your browser sends “Do Not Track”, so these switches are off and no usage or research data is sent.”
CHANGED · P7 · wave 1

The first switch’s name
OLD: “You're helping improve the generator”
NEW: “Generator research”
CHANGED · P10 · wave 1

The first switch’s line
OLD: “SettlementForge studies the anonymous structure of settlements (tiers, counts, conditions) to make generation better. Never your names, prose, or secrets. It's off by default; you can turn it on or off here at any time.”
NEW: “SettlementForge studies the structure of settlements (sizes, counts, conditions) and their seeds, under a pseudonymous id, to make generation better. It does not copy the names or text you write. It is off by default; you can turn it on here at any time.”
CHANGED · P11 · wave 1

The second switch’s name
OLD: “Anonymous market research”
NEW: “Market research”
CHANGED · P12 · wave 1

The second switch’s line
OLD: “Include your usage in anonymous, aggregate market research (which systems and settlement shapes players build) that may be shared or licensed to the worldbuilding market. Aggregate-only and never tied to you: no names, prose, seeds, or campaign content. Off by default.”
NEW: “Include your usage in market research (which systems and settlement shapes players build) that may be shared or licensed to the worldbuilding market. Only totals across many players are shared. Off by default.”
CHANGED · P13 · wave 1

The third switch’s name
OLD: “AI-prose research (coming later)”
NEW: “AI-prose research”
CHANGED · P14 · wave 1

The third switch’s line
OLD: “Reserved for future prose-quality research. Off, and gates nothing today.”
NEW: “This switch is off and controls nothing.”
CHANGED · P15 · wave 1

The third switch’s note under its line
OLD: “Not used yet.”
CUT · P16 · wave 1

Data, the line under “Delete content”
OLD: “Permanently remove all your saved content. This cannot be undone.”
NEW: “Remove all your saved settlements or all your campaigns. This cannot be undone.”
CHANGED · D11 · wave 1

Data, the question before all settlements are deleted
OLD: “Delete all settlements? This permanently removes 12 settlements.”
NEW: “Delete all settlements? This removes 12 settlements.”
The count is an example.
CHANGED · D12 · wave 1

The same question before all campaigns are deleted
OLD: “Delete all campaigns? This permanently removes 3 campaigns.”
NEW: “Delete all campaigns? This removes 3 campaigns. The settlements in them stay in your Library.”
The count is an example.
CHANGED · X2 · wave 1

Data, when not everything could be deleted
OLD: “Could not delete your content. Please try again.”
NEW: “Not everything was deleted. Try again.”
CHANGED · DA4 · wave 1

Data, the line under “Delete my account”
OLD: “This requests permanent deletion of your account and all associated data. There is a short grace window during which you can contact support to cancel.”
NEW: “This asks for your account to be closed. After a short grace window your sign-in, email address and display name are removed; you can ask Customer Support to stop it before then. It does not delete your saved work or unpublish what you have shared: do that first. The Privacy page lists what is kept.”
“Privacy page” is a link.
CHANGED · D15 · wave 1

Data, the button that sends the request
OLD: “Permanently delete”
NEW: “Delete my account”
CHANGED · D16 · wave 1

Data, when the request was not sent
OLD: “Could not submit your request. Please contact support.”
NEW: “Your deletion request was not sent, and you are still signed in. Try again, or write to Customer Support.”
CHANGED · DA5 · wave 1

Data, after the request is sent
OLD: “Your deletion request has been received. Your account is scheduled for removal and we are signing you out now. Contact support if this was a mistake.”
NEW: “Your deletion request has been received, and you are being signed out. Write to Customer Support if this was a mistake.”
CHANGED · D17 and X7 · wave 1

Data, the line under the block that deletes the account
OLD: “Deleting your account erases your data per our privacy policy.”
CUT · D18 · wave 1

The browser tab’s title, on Preferences
OLD: “Product Preferences · Account”
NEW: “Email preferences · Account”
CHANGED · PP1-PP6 (the tab) · wave 1

Preferences, the “Product Preferences” block above the email settings: its line
OLD: “Defaults for new settlements, campaigns, and exports. These do not change anything you have already made.”
The whole block is gone: its heading; its two settings, “Narrate new settlements by default (uses credits)” with the line “Pre-check the narrated prose pass on the generator.” and “Default PDF / export style” with “The look applied to new PDF and print exports.”; and its footnote, “Preferences save automatically.” A third setting printed only behind a closed door.
CUT · PP1-PP6 · wave 1

Preferences, when the email settings could not be read
OLD: “Email preferences could not be loaded. No consent setting was assumed.”
NEW: “Email preferences did not load. Nothing was changed; press Retry.”
CHANGED · EP3 · wave 1

Preferences, the line under “Product updates”
OLD: “Occasional notes when a meaningful new feature ships. Rare, never a newsletter.”
NEW: “Notes when a new feature ships.”
CHANGED · EP6 · wave 1

Preferences, the switch “Referral rewards” and its line
OLD: “When a friend you referred subscribes and a reward lands on your account.”
The switch is gone with its line.
CUT · EP7 · wave 1

Preferences, the switch “Realm activity” and its line
OLD: “Nudges when a saved realm has stirred and there is something new to review.”
The switch is gone with its line.
CUT · EP8 · wave 1

Preferences, the footnote
OLD: “Account and payment emails (receipts, password resets, and email confirmations) are always sent and are not affected by these settings.”
NEW: “Other mails about your account are sent whatever these settings say.”
CHANGED · EP9 · wave 1

AI & keys, the heading
OLD: “AI provider & keys”
NEW: “AI provider and keys”
CHANGED · AK1 · wave 1

The browser tab’s title, on AI & keys
OLD: “AI provider & keys · Account”
NEW: “AI provider and keys · Account”
CHANGED · AK1 (the tab) · wave 1

AI & keys, the line under the heading, its first sentence
OLD: “Bring your own provider key so Surveyor runs inference on your account.”
NEW: “Add your own provider key, and Surveyor’s AI requests run on your provider account.”
CHANGED · AK2 · wave 1

The same line, the rest (with the row above)
OLD: “Your key is stored encrypted, used only server-side, and never shown again after you save it.”
NEW: “Your key is stored encrypted and read only on the server. It is not shown again after you save it.”
CHANGED · AC4 · wave 1

AI & keys, the button that runs the check
OLD: “Run capability probe”
NEW: “Run the capability check”
Once a check has run it reads “Check again”, as before.
CHANGED · AK4 · wave 1

AI & keys, the line under the check
OLD: “The check files three sample requests through your key and reads the result against the same rules the app itself enforces, so what it reports is what your model did, not what it says about itself. It costs no credits, though your provider does charge you for the three requests.”
NEW: “The check sends three sample requests through your key and grades the answers by the rules the app enforces. It costs no credits. Your provider charges you for the three requests.”
CHANGED · AK6 · wave 1

AI & keys, each model in the list
OLD: “[model] · retention: [class]”
NEW: “[model], retention: [class]”
The model’s name and its retention class print where the brackets stand.
CHANGED · AK8 · wave 1

AI & keys, the line under the list
OLD: “Retention is your provider’s data-retention posture for that model, shown honestly.”
NEW: “Retention is your provider’s data-retention class for that model.”
CHANGED · AK9 · wave 1

AI & keys, the name of the daily cap
OLD: “Daily est-$”
NEW: “Daily cost estimate ($)”
The weekly cap’s name changed the same way: “Weekly est-$” is now “Weekly cost estimate ($)”.
CHANGED · AK11 · wave 1

AI & keys, the pause button
OLD: “Pause all AI usage”
NEW: “Pause Surveyor”
Its name as a screen reader speaks it changed the same way.
CHANGED · AK13 · wave 1

The same button, while paused
OLD: “AI usage is PAUSED”
NEW: “Surveyor is paused”
CHANGED · AK13 (paused) · wave 1

AI & keys, the line under the caps
OLD: “Caps are enforced at the edge before anything runs. Over a cap or paused, a request is refused before it costs you (and nothing is charged). Blank fields mean uncapped.”
NEW: “Caps and the pause apply to Surveyor. Over a cap or paused, a Surveyor request is refused before it runs, and nothing is charged. Blank fields mean no cap.”
CHANGED · AK14 · wave 1

AI & keys, when an action fails and the server gave no reason of its own
OLD: “Something went wrong.”
NEW: “That did not finish. Try again.”
CHANGED · AK15 · wave 1

AI & keys, the usage meter, when it could not be read
OLD: “Could not load usage.”
NEW: “Your usage did not load. The figures below are empty.”
CHANGED · AU2 · wave 1

The usage meter, the line under it
OLD: “Costs are estimates from a maintained price table. No provider exposes a live balance, so this meter is your trend. Your provider’s console is the source of truth.”
NEW: “Costs are estimates from a price table. Your provider’s console shows what you were charged.”
CHANGED · AU3 · wave 1

The Sign out button at the foot of the page
OLD: “Sign Out”
NEW: “Sign out”
CHANGED · SO1 · wave 1

## The Library

The page of saved settlements and campaigns, as a visitor opens it from the header.

The browser tab’s title on the Library
OLD: “Your Library · SettlementForge”
NEW: “Library · SettlementForge”
CHANGED · N1 · wave 1

The small label above the page’s heading, “Library”
OLD: “Your settlements”
CUT · N4 · wave 1

The line under the heading
OLD: “Your saved settlements and campaigns. Reopen a town or export a dossier for the table.”
NEW: “Your saved settlements and campaigns.”
CHANGED · H1 · wave 1

The save meter at the top, when signed out
OLD: “Sign in free to save up to 3 settlements and keep them across sessions.”
NEW: “Sign in free to save up to 3 settlements.”
CHANGED · V2 · wave 1

The save meter, at the limit of a free account
OLD: “0 of 3 saves left on Wanderer · at cap”
NEW: “0 of 3 saves left on Wanderer.”
Below the limit it gains the same full stop (“2 of 3 saves left on Wanderer.”).
CHANGED · H3 · wave 1

The save meter as a screen reader speaks it, at the limit
OLD: “0 of 3 saves left on Wanderer. at cap”
NEW: “0 of 3 saves left on Wanderer.”
CHANGED · T-40 · wave 1

The samples’ note, its close button as a screen reader speaks it
OLD: “Dismiss the library note”
NEW: “Dismiss the note”
CHANGED · V5 · wave 1

The small capitals over the samples
OLD: “Start from a sample. Or roll your own”
NEW: “Start from a sample”
CHANGED · V6 · wave 1

The line under them
OLD: “Three hand-picked seeds you can fork into your own saves. Each forks with a unique character. Same setting, different settlement.”
NEW: “Three samples you can fork into your own saves.”
Signed out, “your own saves” reads “a draft”, as before.
CHANGED · V7 · wave 1

The search box, its grey hint
OLD: “Search 12 settlements + NPCs + powers…”
NEW: “Search 12 settlements, NPCs and powers…”
The count is an example.
CHANGED · T2 · wave 1

The sort menu, one of its choices
OLD: “Tier”
NEW: “Size”
CHANGED · T5 · wave 1

The count beside the search, when filters are on
OLD: “12 settlements · 2 filters”
NEW: “12 settlements, 2 filters”
The counts are an example.
CHANGED · T11 · wave 1

The line under the New campaign button
OLD: “Group towns into one world.”
NEW: “Group settlements into one world.”
CHANGED · N6 (RULED-10) · wave 1

A campaign’s export menu, the line under “World Book”
OLD: “the full record, for your eyes”
NEW: “the full record, for the DM”
CHANGED · F6 · wave 1

The dialog that imports a campaign’s notes, the field for your own words on each event
OLD: “Your words (kept verbatim, shown in the chronicle, never changes the mechanics)”
NEW: “Your words (kept verbatim, shown in the chronicle, does not change the mechanics)”
CHANGED · DS4 · wave 1

The question before a campaign is deleted
OLD: “This campaign contains 4 settlement(s). They will become unassigned, not deleted. The saved map state will be lost.”
NEW: “Its 4 settlements stay in your Library, unassigned. The rest of the campaign is deleted with it, its saved map included. This cannot be undone.”
The count is an example. The part about the map prints only when the campaign has a saved map.
CHANGED · F11 · wave 1

The menu that moves selected settlements, when there is no campaign
OLD: “No campaigns yet”
NEW: “No campaigns yet. Make one with New campaign.”
CHANGED · B3 · wave 1

The question before selected settlements are deleted
OLD: “These settlements will be gone for good, along with any neighbour links to them. Export a copy first if you want to keep one.”
NEW: “This deletes 5 settlements and their neighbour links. This cannot be undone. Export a copy first if you want one.”
The count is an example; for one it reads “This deletes 1 settlement and its neighbour links.”
CHANGED · B6 · wave 1

When an export of selected settlements fails
OLD: “That export could not be created. Try again, or export settlements individually.”
NEW: “That export could not be created. Try again.”
CHANGED · B5 · wave 1

When a settlement is deleted while another deletion is still updating its campaign
OLD: “Another settlement deletion is already updating this campaign. Give it a moment.”
NEW: “Another deletion is still updating this campaign. Try again in a moment.”
CHANGED · B8 · wave 1

The heading over the list of settlements, when there is no campaign
OLD: “Settlements (12)”
With campaigns it reads “Unassigned (12)”, as before. The count is an example.
CUT · N6 (RULED-7) · wave 1

A frozen settlement’s row, its button
OLD: “Free a slot or Upgrade”
NEW: “Free a slot or upgrade”
CHANGED · C6 · wave 1

A frozen settlement’s Reactivate button, while it works
OLD: “Restoring...”
NEW: “Reactivating…”
CHANGED · C7 · wave 1

When a settlement cannot be reactivated until a slot is free
OLD: “Choose an inactive settlement after freeing one of your three free slots.”
NEW: “Free one of your 3 active slots, then reactivate this settlement.”
CHANGED · S4 · wave 1

When every active slot is in use
OLD: “Your three free settlement slots are already active.”
NEW: “Your 3 active slots are in use. Free one, then try again.”
CHANGED · S5 · wave 1

When a reactivation fails
OLD: “That settlement could not be reactivated.”
NEW: “That settlement could not be reactivated. Try again.”
CHANGED · S6 · wave 1

A frozen settlement’s export button, its hint on hover
OLD: “Export this settlement as a PDF, yours to keep even while frozen.”
NEW: “Export this settlement as a PDF.”
CHANGED · C8 · wave 1

The question before one settlement is deleted, when it has neighbour links
OLD: “This settlement has 2 neighbour link(s). Deleting it will remove those relationships from linked settlements. This settlement will be gone for good. Export a copy first if you want to keep one.”
NEW: “Deleting it removes its 2 neighbour links. This cannot be undone. Export a copy first if you want one.”
The count is an example.
CHANGED · C17 · wave 1

The same question, when it has none
OLD: “This settlement will be gone for good. Export a copy first if you want to keep one.”
NEW: “This cannot be undone. Export a copy first if you want one.”
CHANGED · C17 (no links) · wave 1

When a deletion could not be saved and the Library was put back
OLD: “That change could not be saved. The library was restored to its previous state.”
NEW: “That change could not be saved. The Library was restored to its previous state.”
CHANGED · N8 · wave 1

The control that marks a campaign’s settlement destroyed, its line
OLD: “The dossier stays in your library, marked destroyed, so the campaign can still read what was there.”
NEW: “The dossier stays in your Library, marked destroyed, so the campaign can still read what was there.”
CHANGED · N8 (destroyed) · wave 1

## The DM Screen

The screen a DM keeps open at the table: a settlement’s dossier and its Session Ledger.

The small label above the page’s heading
OLD: “At the table”
CUT · D1 · wave 1

The line under the heading
OLD: “Your letter, your dossier, and the two faces of the table.”
CUT · D3 · wave 1

The card shown before a settlement is open, the small label over its title “Open a settlement”
OLD: “Nothing on the table yet”
CUT · D5 · wave 1

The same card, its line
OLD: “Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here.”
NEW: “Open a settlement from the Library to show it here.”
“the Library” is a link; before, “your library” was.
CHANGED · D6 · wave 1

The dossier card, the small label over its title “Dossier”
OLD: “At a glance”
In the players’ view it read “What the table sees”. The title and the “Player-safe” tag stay.
CUT · D7 · wave 1

The Session Ledger card, the small label over its title
OLD: “At the table”
CUT · L1 · wave 1

The Session Ledger, the line under its title
OLD: “Record what happened at your table. Each entry becomes a typed, bounded line the world remembers, and your own words are kept, verbatim, on the receipt.”
NEW: “Record what happened at your table. Your own words are kept with each entry.”
CHANGED · L2 · wave 1

The Session Ledger, the line under the box for your own words
OLD: “Kept verbatim on the receipt. Never fed to the engine. Flavor only.”
NEW: “Kept verbatim on the receipt. Flavor only: the engine does not read it.”
CHANGED · DS4 (the ledger) · wave 1

The Session Ledger, the count over the entries waiting
OLD: “3 recorded, awaiting the world”
NEW: “3 to apply”
The count is an example.
CHANGED · L9 · wave 1

The Session Ledger, the button under them
OLD: “Let the world feel it”
NEW: “Apply them”
CHANGED · L10 · wave 1

The Session Ledger, the fold-out “Let the clerk sort your words”: the grey hint in its box
OLD: “Tell the clerk, in a sentence, what happened…”
The whole fold-out is gone: its title, its box, and its button “Ask the clerk”. The picker filled by hand stays.
CUT · L11 · wave 1

## The Surveyor’s workshop

The rows of RULED-10 that print on none of the pages above, and one tag of the same workshop. Only an account with Surveyor opens it.

The small tag on each stage that writes
OLD: “Early access”
NEW: “In testing”
CHANGED · EA3 · wave 1

The Build stage, its button
OLD: “Generate & compare”
NEW: “Forge and compare”
While it works it read “Generating…” and now reads “Forging…”.
CHANGED · A19 · wave 1

The Build stage, the button that keeps a settlement
OLD: “Create the settlement”
NEW: “Save the settlement”
For a realm it reads “Place the realm”, as before; that choice prints only behind a closed door.
CHANGED · A20 · wave 1

The line after that button saves
OLD: “Created as a draft save in your library.”
NEW: “Saved to your Library as a draft.”
CHANGED · A21 · wave 1

## Ruled and not yet built

The frame: E8 and E10 (two cuts), E12, E14 and DE1: each is a line of a town's own pages, which are not this lane's.

The Account page: SB3, the clauses of DA8, DA9, DA12, DA14 and DA15: each waits on the doors' reader. PP5: the setting behind the realm's closed door, in a block now withheld. SB1's names, SB7, PH4, AR4 and TK10: the ruling lists them for the owner and builds none.

The Library: V4, the Surveyor's note: the ruled line needs two files the ruling did not open, so the builder listed it. N3: not accepted for this release.

The DM Screen and the Surveyor's workshop: none.

## Behind a closed door

The frame: NV2, FE5, T4 and LD4 print only behind a closed door; the ruling gives them to the doors and rules no wording for them.

The Account page: none. The block withheld from Preferences held one setting behind a closed door (the row of the Product Preferences block says so).

The Library: H4, H5, C13, F4, F14 and B7 print only behind a closed door; not built.

The DM Screen: D10, D11 and D12 (the DM Screen's rows of those ids, not the Account page's) print only behind a closed door; not built.

The Surveyor's workshop: the Build stage's choice for a realm, “Place the realm”, prints only behind a closed door; its wording did not change.

## Changed, and printed nowhere today

None on any page of this part.
