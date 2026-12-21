# STRICT L 1: THE TABLE (the site's own mails)

Written at 09:41 UTC on 2026-12-16 on `lane/strict-l-2026-12-16` (base `a22f00d47a`, the sixth merge), under the
chair's ruling by message at 09:23 UTC on 2026-12-16 on this seat's STOP.

## Head

THE TWO COPIES. Every mail's words stand twice: `src/lib/emailTemplates.js` (read by the tests) and
`supabase/functions/send-email/index.ts`, its `TEMPLATES` (the copy the hosted function sends). On the base no test
held them equal and four lines differed: the save mail's link and the low-credits mail's link (`/?view=` there), the
Founder line and the ops alert's line (a long dash there). RULED (the chair, 09:23 UTC): one parity case, added to
`tests/lib/emailTemplates.test.js`, holds each mail's subject and text equal in both, line for line; pushed red first on
those four lines, then cured. In the hosted file the `TEMPLATES` words alone change; its sending code is not this
seat's. Links take the canonical path of `src/lib/routes.js` in both (`/settlements`, `/pricing`, `/signin`), the host
and each link's place unchanged. No long dash in any mail.

THE SCOPE: SEVEN MAILS (ruled): welcome, save_confirmation, export_confirmation, credit_low, founder_thank_you,
cap_warning, retention_warning. `ops_error_alert` is the operator's own and out of the pass: its long dash becomes a
colon on the hosted side by the parity case, and nothing else of it moves.

FACTS, ruled into this head:
- Text only. Every template's `html` is `null` and the hosted copy has no HTML field; the send passes subject and text
  alone. No HTML body exists to agree with the text.
- Three of the seven can be sent today: `cap_warning` (the open path), `welcome` (the one name the signed-in path
  admits) and `retention_warning` (the nightly sweep's path). The other four are refused on the signed-in path until
  their senders are built; none is built here.
- EMPTY STATES, as the senders fill them (read, not changed): a missing name prints "there" ("Hello there,"), on both
  sides; on the sweep's path the greeting is always "there". A missing settlement name prints "Untitled settlement" and
  a missing size "settlement" (the client's sender). `cap_warning`'s two counters and `retention_warning`'s date are
  required by the hosted function's own rules (a request without them is refused), so they never print empty; the
  client's sender would fill a missing date with "soon", which the hosted function refuses.
- A changed mail reaches a reader only at the owner's next deploy of the hosted functions.

RULED (the chair, by message at 09:41 and 09:42 UTC on 2026-12-16): every held row of the mails, and row 32 again.
The rulings of 09:41 UTC are on the drafts at `9c39f56d`, before the second pen; where a pen's answer below differs
from a ruled row, the ruled row stands. The 09:42 UTC message keeps row 31 ("Hello there,") as built.

COUNTS. 49 rows over the seven mails and the operator's alert (every subject, greeting, sentence, link and sign-off,
and the mails' markup; a sentence wrapped over several source lines is one row). KEPT 23, REWRITTEN 23, GONE 2, HELD 1
(row 49, the operator's alert, out of the pass; every held kind ruled and built). Part two's two lines are
counted apart (P5, P20). The app's own words in the seven mails (subject and text, a placeholder counted as one word,
links and sign-offs included, the bullet's mark not): BEFORE 249, AFTER THE BUILD 229 (every ruled row built).

KINDS: a label, an action, a state, an error with its remedy, a promise, one reason beside a request (COMMON point 15
with T-48 point 2 (b)); FORM is a mail's own frame (a greeting that carries a placeholder, the sign-off the tests pin,
a link), kept by the placeholder rule of the seating message and by one form across the seven.

## The rows

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 1 | welcome, subject | label | "Welcome to SettlementForge" | REWRITTEN | "Your SettlementForge account is ready" | T-48 (a): no "Welcome to". The subject now says what row 3 said, so row 3 goes. True: the mail is sent on the account's first sign-in. "ready" over "live": the reader's word |
| 2 | welcome, greeting | FORM | "Hello {displayName}," | KEPT | same | Carries `{displayName}`, which stays. Empty: "Hello there,". Tested: "Hello" is the shortest greeting; struck, the mail opens on a bullet |
| 3 | welcome, line 1 | state | "Your SettlementForge account is live." | GONE | (none) | Says the subject again (C 7; T-48 (a) nothing said twice) |
| 4 | welcome, bullet 1 | promise (a plan) | "• The free plan holds three saves. Cartographer has unlimited saves." | REWRITTEN | "• A free account keeps three saved settlements. Cartographer keeps any number." | ruled by the chair's message of 09:41 UTC |
| 5 | welcome, bullet 2 | promise (credits) | "• Narrative refinement (the optional prose layer) costs credits per pass. Cartographer subscriptions include a monthly allowance; credit packs top you up." | REWRITTEN | "• The Surveyor's tasks cost credits. Cartographer includes credits each month, and packs add more." | ruled by the chair's message of 09:41 UTC |
| 6 | welcome, sign-off | FORM | "SettlementForge" | KEPT | same | Who writes; pinned (every text carries it) |
| 7 | welcome, link | action (destination) | "https://settlementforge.com" | KEPT | same | The mail's one way onward; a bare address is the mail's own form of a link |
| 8 | save_confirmation, subject | state | "Saved: {settlementName}" | KEPT | same | State, the object named, two words before it. Pinned ('Saved: Bramblefen'). Empty: "Saved: Untitled settlement" |
| 9 | save_confirmation, greeting | FORM | "Hello {displayName}," | KEPT | same | As row 2 |
| 10 | save_confirmation, line 1 | state | "{settlementName} ({tier}) is saved in your Library:" | REWRITTEN | "{settlementName} ({tier}) is in your Library:" | "saved" says the subject again (C 7). "your" stays: a mail is no page that already makes the Library the reader's (T-48 (a) speaks of a page). Empty: "Untitled settlement (settlement) is in your Library:" (the sender's fill, not this seat's). Pin 'Bramblefen (town)' holds |
| 11 | save_confirmation, link | action (destination) | "https://settlementforge.com/settlements" | REWRITTEN | same (hosted copy: `/?view=settlements` becomes `/settlements`) | Ruled (2): the canonical path in both |
| 12 | save_confirmation, sign-off | FORM | "SettlementForge" | KEPT | same | As row 6 |
| 13 | export_confirmation, subject | state | "Dossier exported: {settlementName}" | KEPT | same | State; "dossier" is the one list's word for the file (b) |
| 14 | export_confirmation, greeting | FORM | "Hello {displayName}," | KEPT | same | As row 2 |
| 15 | export_confirmation, line 1 | state | "Your {settlementName} ({tier}) dossier export is ready." | REWRITTEN | "{settlementName} ({tier}) is exported as a dossier." | "export is ready" promises a thing waiting somewhere, and the mail gives no place: the export downloads in the browser (C 9, no claim wider than the code). "export" as a noun made from the verb (C 8). The line stays because it alone carries `{tier}`. Says the subject again in part: kept for the placeholder rule, which wins |
| 16 | export_confirmation, sign-off | FORM | "SettlementForge" | KEPT | same | As row 6 |
| 17 | credit_low, subject | state (credits) | "Narrative credits running low" | REWRITTEN | "Your credits are low" | ruled by the chair's message of 09:41 UTC |
| 18 | credit_low, greeting | FORM | "Hello {displayName}," | KEPT | same | As row 2 |
| 19 | credit_low, line 1 | state (credits) | "Your narrative credit balance has dropped to {balance}. Each narrative refinement pass costs {narrativeCost} credits; each daily-life pass costs {dailyLifeCost}." | REWRITTEN | "You have {balance} credits left. Narrating a settlement costs {narrativeCost} credits; its daily life costs {dailyLifeCost}." | ruled by the chair's message of 09:41 UTC |
| 20 | credit_low, line 2 | action (a purchase) | "Top up here:" | REWRITTEN | "Buy credits:" | ruled by the chair's message of 09:41 UTC |
| 21 | credit_low, link | action (destination) | "https://settlementforge.com/pricing" | REWRITTEN | same (hosted copy: `/?view=pricing` becomes `/pricing`) | Ruled (2) |
| 22 | credit_low, line 3 | promise (credits) | "Reminder: settlements themselves never use credits; only the optional narrative refinement layer does." | REWRITTEN | "Forging a settlement never costs credits." | ruled by the chair's message of 09:41 UTC |
| 23 | credit_low, sign-off | FORM | "SettlementForge" | KEPT | same | As row 6 |
| 24 | founder_thank_you, subject | label (a Founder) | "Welcome, Founder" | REWRITTEN | "Your Founder chair" | ruled by the chair's message of 09:41 UTC |
| 25 | founder_thank_you, greeting | FORM | "Hello {displayName}," | KEPT | same | As row 2 |
| 26 | founder_thank_you, line 1 | promise (a Founder) | "You are one of the first 30 supporters." (from `FOUNDER_SEAT_CAP`) | REWRITTEN | "You hold one of the 30 Founder chairs." (from `FOUNDER_SEAT_CAP`) | ruled by the chair's message of 09:41 UTC |
| 27 | founder_thank_you, line 2 | promise (a Founder) | "Your Founder Lifetime seat is permanent: Cartographer-tier access, unlimited saves, all current and future expansion packs." | REWRITTEN | "The chair is permanent: everything in Cartographer, any number of saved settlements, and every expansion pack, now and later." | ruled by the chair's message of 09:41 UTC |
| 28 | founder_thank_you, line 3 | promise (a Founder) | "You also get the Founder badge on every dossier you publish." | GONE | (none) | ruled by the chair's message of 09:41 UTC |
| 29 | founder_thank_you, sign-off | FORM | "SettlementForge" | KEPT | same | As row 6 |
| 30 | cap_warning, subject | state | "Daily limit reached" | KEPT | same | State, three words, exact. Tested: no word strikes without loss |
| 31 | cap_warning, greeting | FORM | "Hello," | REWRITTEN | "Hello there," | No name is known on the open path. "Hello there," is the form the other six print when no name is known (the senders' fallback), so one form across the seven (C 8); the second pen's mark 10 |
| 32 | cap_warning, line 1 | state | "You have reached today's limit without an account ({capUsed} of {capTotal})." | REWRITTEN | "You have reached today's limit without an account." | re-ruled by the chair's message of 11:19 UTC (a signed-out visitor gets one forge a day, so the counts read "1 of 1"); the template no longer prints `{capUsed}` or `{capTotal}`, the hosted function's placeholder rules for them unchanged, as the client still sends them |
| 33 | cap_warning, line 2 | state | "The limit resets at midnight, your local time." | KEPT | same | True: the counter keys on the reader's local date. Each word tested: "your local time" is the fact a reader needs |
| 34 | cap_warning, line 3 | one reason beside a request | "A free account has no daily limit." | KEPT | same | KEPT, ruled by the chair's message of 09:41 UTC |
| 35 | cap_warning, line 4 | action | "Sign in: https://settlementforge.com/?view=signin" | REWRITTEN | "Sign in: https://settlementforge.com/signin" | Ruled (2): the canonical path, in both copies. "Sign in" is the one list's pair (d); the sign-in sheet at that address also creates an account (`SIGNIN_ADDRESS_MODE`, `src/lib/routes.js`), so the act meets the reason of row 34 (the second pen's mark 13, kept) |
| 36 | cap_warning, sign-off | FORM | "SettlementForge" | KEPT | same | As row 6 |
| 37 | retention_warning, subject | state (what is kept) | "Your retained settlements expire soon" | REWRITTEN | "Some of your saved settlements will be deleted" | ruled by the chair's message of 09:41 UTC |
| 38 | retention_warning, greeting | FORM | "Hello {displayName}," | KEPT | same | As row 2. On the sweep's path always "Hello there," |
| 39 | retention_warning, line 1 | state (what is kept; a plan) | "Your account has returned to the free tier, so settlements beyond your free slots are held in read-only retention." | REWRITTEN | "Your account is back on the free plan, which keeps three saved settlements; the others can be read but not changed." | ruled by the chair's message of 09:41 UTC |
| 40 | retention_warning, line 2 | promise (what is removed) | "They will be permanently removed after {retentionUntil} unless you act." | REWRITTEN | "They will be deleted after {retentionUntil}." | ruled by the chair's message of 09:41 UTC |
| 41 | retention_warning, line 3 | FORM (a lead) | "To keep them, you can:" | REWRITTEN | "To keep them:" | ruled by the chair's message of 09:41 UTC |
| 42 | retention_warning, bullet 1 | action (what is kept) | "• Reactivate or export a retained settlement from your library:" | REWRITTEN | "• In your Library, export them, or reactivate one if fewer than three are active:" | ruled by the chair's message of 09:41 UTC |
| 43 | retention_warning, link 1 | action (destination) | "https://settlementforge.com/settlements" | KEPT | same | Already canonical in both |
| 44 | retention_warning, bullet 2 | action (a purchase) | "• Resubscribe to restore full access to every retained settlement:" | REWRITTEN | "• Subscribe to Cartographer again to keep them all:" | ruled by the chair's message of 09:41 UTC |
| 45 | retention_warning, link 2 | action (destination) | "https://settlementforge.com/pricing" | KEPT | same | Already canonical in both |
| 46 | retention_warning, sign-off | FORM | "SettlementForge" | KEPT | same | As row 6 |
| 47 | all seven, the bullet's mark | FORM | "  •" with its indent | KEPT | same | Markup of a plain-text mail (seating (v)): unchanged |
| 48 | all seven, blank lines | FORM | the empty lines between parts | KEPT | same, but row 3's blank line goes with it | Markup (seating (v)); row 3's line and the blank under it leave together so no double gap remains |
| 49 | ops_error_alert | (out of the pass) | the operator's alert | HELD (out of scope) | Hosted copy: "signature(s) [long dash] over" becomes "signature(s): over", as the template prints it; its sign-off loses its long dash in both copies ("SettlementForge ops", ruled by the chair's message of 10:01 UTC) | Ruled (3): the operator's own, like the admin page |

The verdict column is the count's authority.

## Part two (built last, on this lane): STRICT B 1's rows 5 and 20, ruled by name by the owner

| # | Where | As it stands | Verdict | As it will stand |
|---|---|---|---|---|
| P5 | the plans' page, opening line (`pricing.pageSubtitle` and `pricing.variant.pageSubtitle`) | "Generate a town in seconds. Then run the region for years." | GONE, its element with it | (none, no empty element) |
| P20 | Cartographer's line (`pricing.variant.tiers.cartographer.tagline`) | "Generate a town in seconds, then run the region for years." | REWRITTEN | "For a DM running a region for years." (re-ruled by the chair's message of 10:01 UTC; its under-development mark kept; `closedLines.js` follows) |

`tests/lint/appVoice.register.json` loses the two lines' entries (three rows: the subtitle's in `en.js`, counted twice, and the tagline's in `en.js` and in `closedLines.js`) and gains none. BUILT: see STATE.

## Second pen

One read-only helper, given this table and the strict pass's common file alone, read it at 09:31 UTC on 2026-12-16:
22 marks. Each is answered; the rows above already stand as answered.

| Mark | Row(s) | The mark, in short | Answer |
|---|---|---|---|
| 1 | 11, 21, 35 | the hosted links move: one verdict for the three | TAKEN: 11 and 21 REWRITTEN; the head's counts follow |
| 2 | 4, 39 | "three" as a figure | TAKEN in 4; 39's count cut by mark 3 |
| 3 | 39 | the draft adds a count the line never stated | TAKEN: "settlements over its limit" |
| 4 | 5 | "the Surveyor's tasks" charges more than one optional layer | TAKEN: "Narration is optional and costs credits" |
| 5 | 5, 19 | one thing, two names | TAKEN: "narration" in both, the one list's act (c) |
| 6 | 5 | "packs" bare beside expansion packs | TAKEN: "credit packs" |
| 7 | 19 | a price per settlement, not per pass | TAKEN: "Each narration costs {narrativeCost} credits" |
| 8 | 19 | "its daily life costs" | TAKEN: "narrating its daily life costs" |
| 9 | 27 | any number of saves said twice | TAKEN: struck |
| 10 | 31 | a bare "Hello," fits neither rule | TAKEN: "Hello there,", built |
| 11 | 32 | counts settlements where the counter counts forges | TAKEN: "used {capUsed} of today's {capTotal} forges", built |
| 12 | 34 | kept but unproven; a plan's line | TAKEN: marked NOT PROVEN and a held kind, unchanged, to the chair |
| 13 | 35 | "Sign in" to a reader with no account | KEPT: the sheet at /signin also creates an account (row 35's reason) |
| 14 | 37 | "will be deleted" with no time | TAKEN in part: "soon" kept; the date cannot enter the subject (no placeholder is added) |
| 15 | 40 | dropping "unless you act" makes it certain | TAKEN: "unless you keep them:", row 41 then goes |
| 16 | 42 | "each one" | TAKEN: "them" |
| 17 | 44 | Cartographer assumed | TAKEN: "Subscribe again to keep them all:" |
| 18 | 15 | opens on the noun | TAKEN: "{settlementName} ({tier}) is exported as a dossier.", built |
| 19 | 1 | the brand may be in the From name | KEPT: the From name is the sender's, never this seat's (seating (vi)); the subject stands alone |
| 20 | 24 | a label with no state | TAKEN: "You hold a Founder chair" |
| 21 | 19 | "1 credits" | TAKEN: "Credits left: {balance}." |
| 22 | P5, P20 | true, in the theme | no change |
