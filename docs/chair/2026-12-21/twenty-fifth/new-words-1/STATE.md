# NEW WORDS 1: rows 45 to 69 and 72 to 90 of sheet 1

Lane lane/new-words-1-2026-12-21, cut from 7d322e6ac9b0323df414b41bdc564c7ddb589a20.
Counts: built 44, not built 0, held rows 25, elsewhere 6.

## Rows
| number | commit |
| --- | --- |
| 45, 58, 64, 66, 68 | 33053c5747 |
| 54 | 12db213b08 |
| 69 | e4bf9a9b3b |
| 46, 59, 61, 62, 65 | 9271964502 HELD consent |
| 47, 48, 53 | cfbf3a1cf5 HELD account |
| 49 to 52 | 05eaf92b03 HELD account |
| 57 | 0536f8e58b HELD account |
| 60 | 97f0a86e96 HELD account |
| 55 | febd1d2295 HELD plans |
| 56, 67 | 7b2ee6b30d HELD money |
| 63 | e5a83ba8fa HELD sign-in |
| 77 | f0585f0bff HELD account |
| 78 | 22a40e1a2c HELD plans |
| 79 to 88 | 9c1569f082 |
| 89 | e0d82dbd27 |
| 90 | 38fee089e4 |
| 52, 57 (mended on the chair's order of 00:54 UTC) | 43310ffcda HELD account |
| 72 to 76 | 0de7f33bbc HELD share |

Follow-ups after 38fee089e4: the pictures (pictures/), two anchor comments (76, 89), the numerics baseline
line (72 to 76), the typed width table (72 to 76).

## HELD
9271964502, cfbf3a1cf5, 05eaf92b03, 0536f8e58b, 97f0a86e96, febd1d2295, 7b2ee6b30d, e5a83ba8fa, f0585f0bff,
22a40e1a2c, 0de7f33bbc (with its two follow-ups), 43310ffcda.

## NOT BUILT
None. Row 79 keeps the address that stood, as ordered, and waits for the chair's line
(public/status.html; public/third-party-notices.html line 553 is left).

## ELSEWHERE (same words, left)
- src/components/founders/RequestChairLetter.jsx:40, "Feedback & support."
- src/copy/en.js:1182, civilityShareText, "Feedback & support."
- supabase/migrations/195_civility_guard_and_public_identity.sql:320 and 370, the server's words
- "Founder seat": supabase/functions/founder-transfer/index.ts (its mails), stripe-webhook/index.ts:1616 and 1617,
  src/lib/purchaseHistory.js:36
- supabase/functions/_shared/referralEmails.ts, the subject "10 credits, on the house" (row 56 gives the sentence only)
- "today's" with a straight mark: src/lib/emailTemplates.js, supabase/functions/send-email/index.ts (not in row 54)

## STORED
None.

## FOR STRIKING
- 77: a name too long: old, the server's raw words; new, "That name could not be saved. Try again."
- 73: a long name: old, cut with three dots after 34; new, whole and set smaller.
- 72: the share head: old, "on riverside terrain"; new, "on river valley terrain" (the Gallery's words).
- 89: "Operational": old, green on a green tint; new, ink. The banner's dot stays as it was.
- 45: the address of the site is read from the mail's own account address.

## CHOICES NOT BUILT
- The unsubscribe page's button is still a red rectangle; row 69 speaks of the box round the words.

## Tests re-aimed (seat, 19:28:49 UTC 2026-12-20 signing)
- operatorMessageEmail.test.ts: "Account > Messages" to "Account, under Messages" (64)
- sellingDoors.test.jsx: the curly apostrophe (54)
- unsubscribe/index.test.ts: "Confirm" to the new line (59)
- adminUsersPanel.test.jsx: the subject (52), moved again with the mend
- statusPageSelfContained.test.js: the title (87)
- injectGalleryMeta.test.js (2), terrainReaderRouting.test.jsx (4): the shown terrain words (72)
- shareImage.test.js, og-image/index.test.ts: "A settlement" (75)
- .prose-numerics-baseline.json: shareImage.js line 83 to 88, a commit of its own (72 to 76)
- send-email/index.test.ts (3), d8a94e57eb: "(3 of 3)." and "(2 of 3)." to the daily-limit line; "removed after 2026-07-10
  unless you act" to "deleted after 10 July 2026." (60); the first case's title no longer names counters

## Red on the base before this lane touched it (left)
- send-email/index.test.ts 3 (deno; old template words): re-aimed since, d8a94e57eb, on the chair's order
- vendorPdfLazy 8, proseNumerics 3, negativeAssertionAnchor 3, voiceMechanics 1, contractTestAntiVacuity 1,
  rawColorLiteral 1 (844 against 846)
- homeLanding 2, terrainReaderRouting 2 (gallery detail), terrainReadSingleSource 1
Green by name after the work: lint, build, the type ratchet, the files above apart from these.

## RESUME PLAN
1. The list is done; nothing is half built.
2. Row 79: when the chair sends the address line, change the two places in public/status.html.
3. A struck row is taken back by its number from the commit above.
