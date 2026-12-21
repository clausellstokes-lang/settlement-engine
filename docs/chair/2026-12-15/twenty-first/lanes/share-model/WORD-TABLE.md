# SHARE MODEL 1: THE WORD TABLE (the share settings, what they mount, the Actions line, S1's words, the new name)

For the chair's word before S2 builds any line (the chair's message of 09:56 UTC, point 4). Kinds: RULED (the chair's words,
built as given), KEPT, REWRITE (a draft, the reason beside it), GONE, HELD (a line saying what a page shows or withholds, what is
kept private, or what a choice consents to: it stays as it reads today until the chair rules it, and no draft is offered).
Sources are the files on the base `828f1782`; S1's words are 222's.

## 1. Ruled (seating message (i) and the chair's message of 09:56 UTC); built as given

| Where | Words |
|---|---|
| Choice | "Public", under it "Listed in the Gallery. Anyone can find it." |
| Choice | "Private link", under it "For your players. Not listed; anyone with the link can open it." |
| Note, a private link exists and Public is chosen | "Your private link will open the public page." |
| Note, Public and Private link is chosen | "It leaves the Gallery. Its Gallery address stops working." |
| Choice (only while shared) | "Stop sharing", under it "Only you can open it until you share it again." |
| Field | "Summary", under it "Shown whole on its Gallery card." |
| Field | "Description", under it "Shown in its Community tab." |
| Actions line, shared either way | "Edit share", hint "Change how it's shared, or stop sharing." |
| Apply button (drafts standing by the 09:56 message) | "Share", "Save", "Switch to Public", "Switch to private link", "Stop sharing" |

## 2. The share settings (`ShareToGallery.jsx`)

| # | Today | Kind | New, or the reason |
|---|---|---|---|
| 1 | "Save first to share publicly" (a draft not saved) | REWRITE | "Save first to share." A Private link needs a save as well. |
| 2 | "Share" (the panel's heading, `SettlementDetail.jsx`) | KEPT | |
| 3 | "Export to gallery" / "Exporting…" (button), its title "Make this dossier readable to anyone with the link" | GONE | The choice "Public" and the apply button replace it. |
| 4 | "Unlisted link" (button) | GONE | The choice "Private link" replaces it. |
| 5 | "Details" (button) | GONE | The Gallery's fields show under Public when it is chosen. |
| 6 | "Manage gallery" (button and its region's name) | GONE | Its controls show under the choice they belong to. |
| 7 | "Public" (the green mark) | GONE | The chosen option is the state. |
| 8 | "Copy link" / "Copied" | KEPT | Under the current way only. |
| 9 | "Copy public URL" (the button's title) | GONE | The button says what it does. |
| 10 | "Public dossiers appear in the gallery. Your name and email stay private. Your settlement's event chronicle (event titles and summaries) is publicly visible on the gallery page." | HELD | The promise line under Public. |
| 11 | "An unlisted link is for your players." | GONE | Replaced by the ruled line under "Private link". |
| 12 | "It stays the same for as long as this settlement exists, and it always shows your latest changes." | HELD | What the link shows. |
| 13 | "Rotate it to get a new link." | GONE | Instruction; the new-link control says it (row 33). |
| 14 | "A settlement can be listed in the gallery and have an unlisted link at the same time." (twice) | GONE | Ruling (b): no page says a settlement can be both. |
| 15 | "Remove from gallery to take it down." | GONE | "Stop sharing" replaces it. |
| 16 | "{Mark Canon} before sharing the dossier publicly." (`errors.shareCanonFirst`) | KEPT | An error with its remedy. |
| 17 | "Can't publish yet: {count} consistency {issues} to resolve: {details}" (`errors.publishBlocked`) | KEPT | An error with its remedy. |
| 18 | "The gallery will show your AI-narrated dossier. Visitors see the narrated prose; DM-private content (secrets, hooks, notes) is still removed." | HELD | What a page shows. |
| 19 | "The gallery shows the settlement as simulated. Your AI {kinds} prose stays private and is not included in the public dossier." | HELD | What a page shows. |
| 20 | "Publish the AI-narrated version" (switch name) | KEPT | Shown under both choices (rule (g), 09:56 point 1). |
| 21 | "instead of the settlement as simulated. Visitors see your narrated prose; DM-private content is stripped unless you enable the option below. Save details (or re-share) to apply." | HELD | What a page shows. Under Private link its "Visitors" and "the option below" are held with it. |
| 22 | "Reveal DM-private content" and its line | HELD | By the 09:56 message. |
| 23 | "Allow others to import this settlement", its line, "A live page is view only: import stays off.", "An import copies the public dossier, which still includes what you hide from visitors. It copies the settlement as it is today, not the frozen copy." | HELD | By the 09:56 message. |
| 24 | "Gallery title (blank uses the settlement name)" | REWRITE | Name "Gallery title"; under it "Blank uses the settlement name." (the look: no brackets, the hint under the name). |
| 25 | "Public description" | GONE | Replaced by the ruled "Summary" and "Description". |
| 26 | "Cover image" | KEPT | |
| 27 | "Image alt (description for screen readers)" | REWRITE | Name "Image description"; under it "Read aloud by screen readers." |
| 28 | "Gallery tags" | KEPT | Its example placeholder "frontier, high magic, unstable" kept. |
| 29 | Placeholders: the settlement's name; "Image for {name}"; "Image description" | KEPT | |
| 30 | "Save gallery details" / "Saved" | GONE | The apply button "Save" (ruled draft) replaces it; "Saved" stays as its state. |
| 31 | Errors: "Publish failed"; "Gallery details could not be saved"; "Could not create the unlisted link"; "Could not stop the unlisted share"; "Remove from gallery failed" | REWRITE | An error with its remedy: "Could not share it. Try again."; "Could not save. Try again."; "Could not make the private link. Try again."; "Could not stop sharing. Try again." (the last two kinds). |
| 32 | Automatic tags: the culture and the resource print code names (`east_asian`, `managed_forest`) | REWRITE | The words the dossier prints: the culture's label ("East-Asian-inspired", `CULTURE_LABELS`) and the resource's name ("Managed woodland", `resourceDisplayName`). Tier, terrain, "{level} magic" and the governing power kept. |

## 3. What the settings mount

| # | Today | Kind | New, or the reason |
|---|---|---|---|
| 33 | "Rotate link" (`UnlistedShareBar.jsx`) | REWRITE | "New link". The new-link line is held (row 35). |
| 34 | "Unlisted" (the bar's mark); "Copy party link"; the bar's "Stop sharing" / "Working…" | GONE / REWRITE | The mark gone (the chosen option is the state); "Copy party link" becomes "Copy link"; the bar's stop gone (the choice "Stop sharing"). |
| 35 | "Only people with this exact link can open it. It stays the same for as long as this settlement exists and shows the settlement as it changes." "Rotate it for a new link; Stop sharing ends it." "Players who open this link do not see what the settlement hides by default, such as criminal institutions." | HELD | The new-link line and what the players' page withholds. |
| 36 | "Listing it in the gallery neither ends nor changes it." | GONE | Ruling (a) and (c): choosing Public ends the Private link. |
| 37 | "Update open pages live" (switch name) | KEPT | Under Private link only. |
| 38 | "Players with the link open see your changes within a few seconds." | HELD | What the players' page shows. |
| 39 | "Snapshot" / "Live" | KEPT | Two words, the chosen one in the black blot (the look). |
| 40 | "Live: the gallery page follows every save." / "Snapshot: the gallery page shows the copy taken at export." | HELD | What the page shows. |
| 41 | "Snapshot taken {when}." / "Refresh snapshot now" | KEPT | A state; an action. |
| 42 | "Hidden from visitors ({n})" / "Hidden from visitors" | REWRITE | "Hidden from readers ({n})": the control shows under both choices (09:56 point 1), and a players' page has no visitors. |
| 43 | "Curate for visitors" | REWRITE | "Choose what's hidden", for the same reason. |
| 44 | "Exported before the visitor veil: every public fact shows until you curate." | HELD | What a page shows. |
| 45 | " (by default)" | KEPT | |
| 46 | "Remove from gallery" | GONE | "Stop sharing" replaces it. |
| 47 | "Per-member visibility" / "All follow the settlement" | KEPT | |
| 48 | "Reveal DM" and "Import" per member, their names for readers of the screen | HELD | Consent to what a page shows. |
| 49 | "Choose an image"; "JPEG, PNG, WebP, or GIF · up to 8 MB." | KEPT | |
| 50 | "Upload failed." | REWRITE | "Upload failed. Try again." |
| 51 | The editor's words: Bold, Italic, Underline, Heading, Bullets, Numbers, Link, Clear | KEPT | |
| 52 | The editor's count "0/4000" | REWRITE | "0 / 4,000", as the Summary's "0 / 160". |

## 4. S1's words (222; a server message reaches the page as an error)

| # | Words | Kind | New, or the reason |
|---|---|---|---|
| 53 | "The summary is longer than 160 characters" | REWRITE | "The summary is over 160 characters." The field stops at its limit, so this shows only on a write from elsewhere. |
| 54 | "The description is longer than 4,000 characters" | REWRITE | "The description is over 4,000 characters." As row 53. |
| 55 | "This link belongs to another settlement" | REWRITE | The page shows "Could not make the private link. Try again." (row 31); the server's words stay its own. |
| 56 | "This settlement was taken down and cannot be shared" | HELD | What a choice may do for a settlement taken down. |
| 57 | "Not found or not owned by caller", "not authenticated", "account is not active" (re-created bodies, unchanged) | KEPT | The page shows its own error (row 31). |

## 5. The new name, everywhere the site prints today's "unlisted" or "party link" words

| # | Where | Today | Kind | New |
|---|---|---|---|---|
| 58 | The Guide (`HowToUse.jsx`, the sharing entry) | "An unlisted link is for your players." | REWRITE | "A private link is for your players." |
| 59 | The Guide | "A settlement can be listed in the gallery and have an unlisted link at the same time." | GONE | Ruling (b). |
| 60 | The Guide | "Public dossiers appear in the gallery." "Your name and email stay private." "It stays the same for as long as this settlement exists, and it always shows your latest changes." | HELD | What a share shows. |
| 61 | The Gallery, under "Yours" (`GallerySidebar.jsx`) | "My unlisted only" | REWRITE | "My private links only". STRICT D (the Gallery's word pass) holds this surface; sent for the chair to sequence. |
| 62 | A Gallery row (`GalleryListCard.jsx`) | "Unlisted" | REWRITE | "Private link" |
| 63 | The Account's shares (`copy/accountShares.js`) | "Party link" (a state) | REWRITE | "Private link". STRICT G holds this surface; the same list carries maps' links, which the new name would cover too. |
| 64 | The Account's shares | "End the party link to {name}?" | REWRITE | "End the private link to {name}?" (as row 63). |

FOR THE CHAIR: rows 61, 63 and 64 stand on surfaces another seat holds; row 63's list names maps' links as well as settlements'.
