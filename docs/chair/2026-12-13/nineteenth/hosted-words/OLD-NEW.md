# Old beside new: the hosted words (HOSTED 1, for the owner)

Every sentence changed under `supabase/` (and its twin `src/lib/emailTemplates.js`), as the list
`plain-rest/FOR-THE-OWNER-HOSTED.md` (read at `6b423fdfcc1f`) words it. A long dash in old text is written
`{long-dash}`. "(goes)" means the sentence is cut. Each is yours to strike.

EVERY CHANGED E-MAIL: the signature `{long-dash} SettlementForge` becomes `SettlementForge`; "Forge well." goes.

## The e-mails

| E-mail | Old | New |
|---|---|---|
| 1. Daily limit (not sent) | Subject: Anonymous generation cap reached | Daily limit reached |
| 1 | You have hit the daily cap for anonymous settlement generation on SettlementForge ({capUsed} of {capTotal} used). | You have reached today's limit without an account ({capUsed} of {capTotal}). |
| 1 | The cap resets at midnight UTC. | The limit resets at midnight, your local time. (the hour the code resets at) |
| 1 | Sign up for a free account to unlock: | A free account has no daily limit. |
| 1 | Up to Town size (Capital with a Cartographer subscription) / Saved settlements (3 free) / Keep any saved dossier's PDF for $2.99, yours to re-download | (goes) |
| 1 | Sign up: https://settlementforge.com/?view=signin | Sign in: https://settlementforge.com/?view=signin |
| 3. Welcome (sent) | Your SettlementForge account is live. A few orientation notes: | Your SettlementForge account is live. |
| 3 | Every settlement is simulated from constraints. Not AI-generated. Each town is the only coherent settlement that satisfies the constraints you set {long-dash} sliders, terrain, trade, stress. | (goes) |
| 3 | Your first three saves are free. After that, sign up for a Cartographer subscription. | The free plan holds three saves. Cartographer has unlimited saves. |
| 4. Saved (not sent) | Your settlement {settlementName} ({tier}) has been saved to your campaign library. You can find it any time at: | {settlementName} ({tier}) is saved in your Library: |
| 4 | The save preserves the simulator state, your edits, and any narrative refinement passes you have run. Future regenerations will not overwrite locked entities. | (goes) |
| 5. Exported (not sent) | The PDF includes the simulator output, your saved canon, and any narrative refinement you have layered on. If anything looks off, you can re-export from the settlement detail view at any time. | (goes) |
| 6. Credits low (not sent) | Reminder: settlements themselves never use credits {long-dash} only the optional narrative refinement layer does. Your simulator output continues to work as normal. | Reminder: settlements themselves never use credits; only the optional narrative refinement layer does. |
| 8. Founder thank-you (not sent) | You are one of the first 30 supporters. Thank you. | You are one of the first 30 supporters. |
| 8 | A direct line to the dev lives in Discord. The invite is on your account page. | (goes: no invite is on the account page) |
| 9. Referral (sent) | Someone you referred has made their first purchase. Thank you for the introduction. | Someone you referred has made their first purchase. |
| 10. Retention warning (now delivered) | Your simulator output is untouched {long-dash} retention only limits how many settlements stay in your live library. | (goes) |
| 11. Support request received (sent) | Subject: We received your support request ({ticket_number}) | Support request {ticket_number} received |
| 11 | Thanks for reaching out. Your ticket {ticket_number} is open. | Your ticket {ticket_number} is open. |
| 11 | We'll get back to you here and by email. You can also follow it from the Support section of your account. | Replies come by email and in Account > Support. |
| 12. Ticket update (sent) | We need a bit more information to continue. | Support needs more information from you. |
| 12 | We've marked your ticket as resolved. | Your ticket is resolved. |
| 12 | You can view and reply from the Support section of your account. | View and reply in Account > Support. |
| 13. Ticket reply (sent) | Support has replied to your ticket. View and reply from the Support section of your account. | Support replied to your ticket. View and reply in Account > Support. |
| 14. Service message (sent) | Reply through Feedback & support from your account if you need help. | For help, open Feedback & support. |
| 16. Password reset by security question (sent) | Open this link to choose a new password. It expires shortly: | Open this link to choose a new password: |
| 16 | If this wasn't you, ignore this email {long-dash} your password is unchanged. | If this wasn't you, ignore this email. Your password is unchanged. |

## The server's replies, by what a person was doing

| Where | Old | New |
|---|---|---|
| Buying a dossier without an account | Too many checkout attempts. Please wait a moment and try again. | Too many checkout attempts. Try again later. |
| "Still confirming your purchase", above Try again | Too many verification attempts. Please wait a moment and try again. | Too many verification attempts. Wait, then press Try again. |
| Any AI panel, over the network limit | Too many AI requests from your network right now. Please wait a moment and try again. | Too many AI requests from your network. Try again later. |
| Any AI panel, limiter down | The AI service is briefly unavailable. Please try again in a moment. No credits were charged. | AI answers are unavailable. Try again later. No credits were charged. |
| A paused Surveyor panel | This Surveyor capability ({stage}) is paused right now, so nothing was charged. It will be back shortly {long-dash} in the meantime you can still ask the analyst, which reads the same world. | This is paused, so nothing was charged. Ask the analyst instead. |
| Your own key, unreadable | Your own provider key could not be read just now, so this request was not sent and nothing was charged. Your key is never swapped for ours. Try again in a moment. | Your own provider key could not be read, so this request was not sent and nothing was charged. Your key is never swapped for ours. Try again. |
| Your own key, provider limiting | Your provider is rate-limiting requests right now, so nothing was charged. Wait a moment and retry, or switch to SettlementForge managed credits. | Your provider is limiting requests, so nothing was charged. Try again later, or switch to SettlementForge managed credits. |
| Your own key, provider down | The provider is temporarily unavailable, so nothing was charged. Please try again shortly, or switch to SettlementForge managed credits. | Your provider is unavailable, so nothing was charged. Try again later, or switch to SettlementForge managed credits. |
| Verify key, limiter down | Key checks are briefly unavailable. Please try again in a moment. No credits were charged. | Key checks are unavailable. Try again later. No credits were charged. |
| A late narrative stage timing out | provider fetch timed out after {ms}ms | The narrative did not finish. Try again. |

## Left as they stand, and why

- Every row the list marks UNTOUCHED: a consent, a charge, a discount, a renewal, a deletion, a seat sale. Among them
  the welcome's credits sentence, the founder seat's terms, the referral rewards, the retention warning's deletion
  sentences, the deletion request mail, the unsubscribe page, and all eleven founder transfer mails.
- The founder transfer mails' typed figures, kept as typed and FOR YOUR EYE: "$99" (the charge is the Stripe price
  `STRIPE_PRICE_SEAT_TRANSFER`), "72 hours" (the dial `cooling_hours`), "within 14-30 days" (the dial
  `payout_floor_days`). True only while the price and the dials stand at those values. The feature is switched off.
- The deletion request mail's "contact support before then to cancel": untouched. Support can cancel by hand
  (DEPLOY.md says how); no action in the app does it.
- What a share shows (the link preview card): not touched.
- The two "the engine does not record this" answers (the analyst, the interview): NOT BUILT. They move with the
  model's prompts and three copies in the app, which are not this seat's.
- Rows the list proposes nothing for (the client shows its own words), and the operator's (the client error alert,
  the model's prompts, logs).
- Mails whose every row stands (unsubscribe page, founder transfer, deletion request) keep their dashed signature.
- Found beside the rows, not a row, not built: "Thesis generation failed." (`generate-narrative`), proposed by the
  list as "The narrative could not be written. Try again."
- The twin under `src` keeps its own older wording where the function's lines are untouched (two links, two dashes
  written as colons).
