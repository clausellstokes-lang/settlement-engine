# ENHANCE ENGINE: the state of the lane

STOPPED 12:52 UTC, by the first chair. DECIDED by the first chair: all three choices are sold; the first stays at its one step more of care.
- DONE: the server, 271 with the share for a part not written, the shared head, the rooms and prices, the examples; the verdict: all three choices beat the
  plain text blind in village and town (THE TRIAL). The first choice's town was read for contradictions since its cure: no new one. The new thing asked for
  was read at the third choice: six fitting places, nothing contradicted.
- OPEN: 1. the first choice's village read for contradictions since its cure; the new thing asked for at the first choice since its cure. 2. The continuation
  must stop repeating sentences of the first telling before it is offered. 3. A metropolis at the third choice against the clock. 4. The gates of the end
  commit: the wider tests, the migration tests and the build were not run on this head; then "ENHANCE ENGINE END:".
- NEXT COMMAND, from the root, with an empty folder of your own as <folder>; the harness is scripts/enhance-trial/ (README.md), its settlements are forged
  from the seeds in scripts/enhance-trial/settlements.ts, so nothing else is needed. The texts of the runs so far lay in this session's own folder and are not kept:
  `deno run -A --config deno.json scripts/enhance-trial/run.ts --out <folder> --at-once 8 --no-limit --only town,later,village,orcs`, then
  `deno run -A --config deno.json scripts/enhance-trial/readers.ts --out <folder> --what contradictions,asked,onward`.

Lane `lane/enhance-engine-2026-12-26`, cut from the join's head a3f2e27b. The server of the Enhancement. Order: the owner's of 2026-12-26.

## Done
- THE CONTRACT STANDS, AMENDED: page, function and 271 fit together. Every message of the first chair up to 12:21 UTC is read; what of them is still
  to do is under Open.
- EVERY CALL OF A RUN SHARES ONE HEAD (who writes, the settlement, what must be kept, the house style, the field, who is held back, an earlier telling).
  The opening account sends it first and is answered before the others go out; the price counts it as written once and as read after.
- A PART THAT COULD NOT BE WRITTEN gives its share of the credits back with the end of the run, in its transaction (section THE MONEY OF A RUN).
- What only the GM may read is told to every writer and looked for by the last reading; the notes at the heads of pages go to no reader; one test walks a
  whole enhanced town (tests/security/enhancementsReadersFace.pglite.test.js).
- ONE PROVIDER. generate-narrative knows Claude alone. No other function sends the second provider anything; _shared/pricingResync.ts only reads its public
  page of prices.
- The three times stand in one place each: the run's end 130 s (index.ts, RUN_DEADLINE_MS), the hosting's 150 s (271, _enhancement_run_longest()), and the
  last reading's 50 s (index.ts, LAST_READING_MS), so the texts and notes end at 80 s.
- The events of the Enhancement, taken by a closed table of fields (ingest-events/enhancementEvents.ts), and the staff's numbers: enhancement_numbers(from, to)
  of 271, for the server alone, to be read in the database's own console.
- LEAVING THE PAGE COSTS NOTHING, so the page can say "You can leave this page. The text is kept when it is done." Once its credits are taken the run
  goes on although the request is aborted or the body cancelled, is checked and kept, and its reader finds it by `run`. Tests: the reader gone before the
  first word, at the first line and after the opening account, by either way (generate-narrative/readerGone.test.ts): one charge, one kept row, no refund.
  A worker that dies: the database's own job, each minute, gives back what still works after 150 seconds, once, and the next press or question does the
  same for its settlement (tests/security/enhancements.pglite.test.js).
- Three choices, Claude alone, one table of rates (_shared/enhancePrice.ts). The price is the run's own: `spend_credits_at` takes what the run was asked
  and nothing else.
- Nothing free on any account: 118's doors are closed in 271 and asked by no function.
- CREDITS ARE OPEN with no switch set; `CREDITS_OPEN` = `false` closes packs and enhancements at the next press (written in any case of letters);
  `CREDITS_TESTERS` may then still buy and spend; `PURCHASES_OPEN` is not asked. The first chair handed this on as the owner's word ("open the credits
  though"). So credits are on sale from the deploy on, where the payment side stands. A pack without its price id, or without the payment key, is refused
  with "The checkout did not open. Try again." before anybody is asked, and the staff's log names the secret that is missing.
- The packs 25, 60 and 130 (`credits_130`, secret `STRIPE_PRICE_CREDITS_130`); the single PDF off sale; `STRIPE_AUTOMATIC_TAX`; scripts/deploy.sh and
  docs/DEPLOY.md ("Credits"); no secret is printed or shown while it is typed.
- Daily life, the chapter after a change and the whole of generate-chronicle answer 403 `purchases_not_open` until `PURCHASES_OPEN`.
- An enhancement writes anew every text a maker can write by hand and no other; `words` and `over`; the reader's face; the players' copy; `continuesFrom`.
- The server's sentences say "enhance".

## Open, in this order
1. THE CONTINUATION is not proved (see THE TRIAL): the second telling goes on from the first, but says some sentences again. Its prompt is the next to mend:
   scripts/enhance-trial/run.ts and readers.ts with `--only town,later`.
2. The first choice: the village's contradictions since the cure, and smaller calls for it, since it thinks as long as the
   third now (enhancePrice.ts, callLetters; its rooms are then to be measured anew, and its price falls or rises with them). Hamlet and city, blind.
3. A run of the worst metropolis at the third choice against the clock; until then the town and the city stand for it.
4. The gates of the end commit (types, strict types, lint, deno check and lint, the edge tests, the migration tests, build), then "ENHANCE ENGINE END:".
Next command: `deno run -A --config deno.json scripts/enhance-trial/run.ts --out <folder> --no-limit --only town,later` (README.md beside it).

## THE CONTRACT, for the page (AMENDED 2026-12-26; it takes the place of the first one whole)
- QUOTE. `{"type":"quote","settlementId":"<id>","settlement":{...},"continuesFrom":"<enhancement id>"|null}` answers
  `{"ok":true,"open":true|false,"choices":[{"key","credits"} x3]}`. SEND `settlementId`: the maker's own words (`dossier_edits`) are what the writer works
  from, and the server reads them from the saved row. Without it the price is that of the settlement as sent, and the press may answer another one.
  `open`: whether this account can buy credits and spend them now. The quote answers while they are closed. 429 above a light limit. With `continuesFrom`,
  409 `continues_unknown` where that enhancement is not there.
- PRESS. `{"type":"narrative","settlementId","settlement","choice","quotedCredits","aiGuidance","idempotencyKey","sourceFingerprint","continuesFrom"}`.
  `sourceFingerprint`: at most 200 letters, kept as it came. Nothing is free, so `quotedCredits` is the price that was shown, never 0.
  Refused with nothing charged, each `{"error":"<sentence for the reader>","code":"..."}`:
  409 `price_changed` (with `credits`, the new price; also where no price was sent) - 409 `not_saved` ("Save this settlement first. No credits were
  charged.") - 409 `running` ("This settlement is being enhanced.") - 409 `repeated` (that key was pressed before: ask `run`) - 409 `continues_unknown` -
  403 `purchases_not_open`.
- THE STREAM. `started` (choice, totalFields), `{"field":"thesis","value":"<text>"}`, `{"field":"<key>","value":{"ok":true}}` for each part as it is done
  (`texts.1`, `texts.2`, ... for the calls that write the texts; `tabNotes`, `dmCompass`, `identityMarkers`, `frictionPoints`, `connectionsMap`) or
  `{"field":"<key>","error":"..."}` for one that was not written, `{"status":"phase","phase":"reading"}`, and the last event: `{"done":true,"result":<aiSettlement>,"enhancement":{...}|null,"refunded":bool,"creditsBack":n,"creditsRemaining",...}`.
  `creditsBack`: what came back of the credits: 0 where nothing is missing, a share for each part that could not be written, all of them where `refunded`.
  It can be above 0 while `failedFields` is empty: the last reading failed, and it is paid for like any other call.
  `enhancement` = `{ id, made_at, choice, words, over, credits, versions: { before, enhanced } }`. Null: the run was given back (`refunded` true), and nothing of it is kept: lay nothing.
  A run that broke off ends in `{"error":"The enhancement was not finished. Your credits are back.","refunded":true,"creditsBack":n}`. `{"refund":"soon"}` before it: the
  database did not answer, and gives the credits back by itself within minutes; that line then says "The settlement was not enhanced. Try again."
  `result` carries no `publicProse` and is scrubbed already; `words` hold the texts as they are laid, letter for letter.
- WHAT THE PAGE STORES beside `aiSettlement` in `ai_data`: `enhancement` = `{ id, made_at, choice, words, over }`, letter for letter. It belongs to the
  `aiSettlement` it came with: a narration laid without one stores `enhancement: null`. A restore and a version carry it (271).
  `words`: `[{ part, field, was, text }]`, `part` and `field` as an entry of `dossier_edits` names them. A person's lines: `card:npc:<veil id>` with
  `["goal","short"]`, `["goal","long"]`, `["secret","what"]`, `["presentation","impression"]`, `["plotHooks",0]`, `["activeConstraint"]`: the one table
  both sides read is src/domain/editKit/personLines.js. `was`: the record's own text. `over`: the entries of `dossier_edits` whose place has a new text;
  such an entry, letter for letter the same, is not laid over the enhanced copy; one written since is; over the simulated copy all are.
- A RUN GOES ON WITHOUT ITS READER. `{"type":"run","requestKey":"<the press's idempotencyKey>"}` or `{"type":"run","settlementId":"<id>"}` (the
  settlement's newest) answers `{"ok":true,"state":"working"|"finished"|"given_back"|"unknown","creditsBack":n,"enhancement":{"id","made_at","choice","credits","laid",
  "continues_from","versions"}|null}`. The text is `copy.narration` of that row of `settlement_enhancements`. A page that lays a finished text it was not there
  to receive calls the function `mark_enhancement_laid(p_enhancement)`; a row with `laid` true is not laid again by itself.
- THE TABLE. `settlement_enhancements`: id, settlement_id, user_id, made_at, choice, credits (what was paid in the end), spend_id, laid, continues_from, copy = { name, tier, data,
  dossier_edits, narration: { aiSettlement, aiDailyLife, narrativeMode, narrativeGeneratedAt, narrativeSourceFingerprint, enhancement } }. Read by its maker
  alone, by a plain select without `copy` for a list: that list is what "goes on from" is chosen from. No table (PGRST205): no kept dossiers.
- THE VERSIONS. `settlement_versions` has two kinds more, `before` and `enhanced`, with `enhancement_id`; 30 days like the rest; no name of their own.
- THE PLAYERS' PDF. `enhancement_players_copy(p_enhancement)` answers what the private link would serve (`{ dossier, gallery_member_overrides, name, ... }`),
  the enhanced text, today's hides, every secret hidden; null where anything is in doubt.
- src/config/pricing.js: ENHANCEMENT_CHOICES (key, name, model, modelLabel, effort), DEFAULT_ENHANCEMENT_CHOICE, SINGLE_DOSSIER_ON_SALE. Nothing names a free one.
- Without 271: "The enhancement is unavailable for now. No credits were charged. Try again later."
- CHECKOUT. create-checkout takes `"returnTo":"/settlements/<id>?page=..."`: a path of the site itself. It comes back there with
  `checkout=success|cancelled&product=...` and, paid, `&session_id=...`. A path that already carries `checkout`, `product`, `session_id` or `dt`, or is
  over 300 letters, is ignored, and the buyer comes back where they did before.

## HOW A RUN IS MADE
Who is held back, the maker's own words and an earlier enhancement are read from the saved row; the plan is made of them and of the settlement as sent, and the
quote, the press and the run stand on that one plan (enhancePlan.ts). Then: the opening account; after its answer, side by side, the texts page by page (3,200
letters of standing text to a call, 2,200 at the third choice, no person cut in two) and two calls for the notes and lists; then the last reading in slices of
150 texts, side by side. A text is answered in one line of its own and stands or falls alone: one that loses a name or a number, brings in a stranger, names who
is held back, or grows far too long is thrown away and the words that stood there stay. A text that the writer cannot better stays too, and is no failure.
The last reading thinks little at every choice: on the same texts it found as much as with more thinking, in a fraction of the time.

## THE MONEY OF A RUN
- A call that is refused, cut at its limit or out of time leaves all its texts as they stood. With at least half of the parts made the run is kept, and its
  reader gets every text that was written, the plain words where one was not, and the share of the missing calls back; with less than half nothing is kept
  and all the credits come back.
- The share: what the failed calls were priced at, over what all calls were priced at, rounded up. A text or a note that did not come inside an answer counts
  for its part of that call; a last reading that failed counts as well. A text the writer could not better, or the gate refused line by line, is no missing part.
- In 271: finish_enhancement(..., p_back) writes one row to the ledger (source `part_refund`, the spend in `share_of`) in the transaction that ends the run;
  the run and the enhancement carry what was paid in the end. refund_credits gives, after a share, the rest. A second ending changes nothing.

## THE TIMES
Seconds of the longest call of each stage in the trial, as measured, and in brackets what the same answers take at sixty tokens a second.
| | account | texts and notes | last reading |
|---|---|---|---|
| town, first choice | 11 (25) | 47 (132) | 42 (108) |
| town, second choice | 2 (3) | 35 (69) | 37 (72) |
| town, third choice | 8 (13) | 35 (70) | 32 (61) |
| city, first choice | 11 (25) | 47 (132) | 45 (113) |
| city, second choice | 3 (3) | 20 (37) | 44 (87) |
| city, third choice | 7 (12) | 39 (71) | 45 (84) |
The city's first choice was run before its cure; its first two stages are the town's after it, whose calls are as large. The third choice's calls were cut from
3,200 letters to 2,200 because the longest needed some 100 seconds at sixty tokens a second; they need 70 to 73 now.
The run ends at 130 s, its texts and notes at 80 s. As the models write today every run ends well inside it. At sixty tokens a second, less than half of today's
speed, a run would not fit: the longest calls of the texts and most last readings would be cut off, their texts stand as they were or unread, and their share of
the credits comes back.

## THE TRIAL
AS IT STANDS on 2026-12-26, 12:45 UTC. Blind: fifteen votes for each settlement, three models as readers, passages without a mark; passed at two in three.
| | no name lost, no number changed, no stranger | blind, village | blind, town | contradictions, village and town | the new thing asked for |
|---|---|---|---|---|---|
| first choice (Apprentice) | PASS | PASS, 15 of 15, after its cure | PASS, 10 of 15, after its cure: just two in three | town: PASS, no new one, two old ones cured; village not read since its cure | PASS before its cure |
| second choice (Scribe) | PASS | PASS, 14 of 15 | PASS, 14 of 15 | no certain new one, two arguable in the village; three old ones cured in each | five fitting places; one arguable contradiction |
| third choice (Master Scribe) | PASS | PASS, 13 of 15 | PASS, 15 of 15 | PASS, no new one; four old ones cured in each | PASS, six fitting places, nothing contradicted |
- THE FIRST CHOICE IS THE WEAKEST. It wins, but in the town not as clearly as the other two, and it leaves about a third of the texts as they stood. Where it
  lost, the plain page's history told better what of the past is still open. Whether that is enough for a choice that is sold is the first chair's.
- THE CURE OF THE FIRST CHOICE: left alone it adorned, and readers took the plain text (6 of 15 for the village). Told to say it plainly it came to 9; with one
  step of effort more (medium to high) to 15. Both are in: the rule for this choice alone (prompts.ts, SAY_IT_PLAINLY), the effort in enhancePrice.ts.
- WHAT ONLY THE GM MAY READ, read for the second and third choice in village and town: one certain line (the opening account of the town at the second choice
  tells that people count their years by the Occupation); the others are the secret that the field of the town itself asked for, told as asked.
- NOT PROVED: the continuation. All three choices were read: each goes on
  from the first telling and tells of the new seat and the new rivals; the lost ware was told by the second and the third and missed by the first (before its
  cure). But sentences come back that stood in the first telling, sixteen at the third choice and more at the others, so by the letter of the order it FAILS.
  Part of the contradictions found there are the trial's own: it swaps the seat and leaves the record's old line about the power that lost it.
- WHAT AN ENHANCEMENT TAKES, in credits, over twenty forged settlements of a size (src/config/pricing.js, ENHANCEMENT_EXAMPLES), and what it adds to go on from an
  earlier one:
  | | first | second | third | going on adds (first, second, third) |
  |---|---|---|---|---|
  | thorp | 6 to 6 | 7 to 8 | 8 to 9 |  |
  | hamlet | 6 to 7 | 7 to 9 | 9 to 12 |  |
  | village | 7 to 12 | 9 to 15 | 11 to 18 | 0; 0 to 1; 0 to 1 |
  | town | 10 to 18 | 12 to 24 | 15 to 29 | 0 to 1; 0 to 1; 0 to 1 |
  | city | 16 to 31 | 21 to 42 | 25 to 52 |  |
  | metropolis | 27 to 33 | 37 to 45 | 45 to 56 | 0 to 1; 1 to 2; 1 to 2 |
  The most a spend may be is 80, above the dearest of these going on from an earlier one; a settlement dearer than that is refused before anything is charged.

What was changed in the words, and why (generate-narrative/prompts.ts):
- A conflict's sides reach the writer. The engine writes them as `parties`, the prompts asked for `factions`, so the writer was given a quarrel and not told
  whose it is, and its lines named nobody. This reaches the other two kinds of run too.
- "Every name and every number that stands in an item must stand in that item's own refined text": the gate had to refuse several lines of the larger
  settlements for a dropped name. Far fewer since.
- "Make no new claim about who holds how much power, what the settlement has, lacks, ..." and "Where two things you were shown disagree, write neither into a
  text that did not hold it already": the one contradiction called certain in the first round came from an old note of the engine's (history's legacy
  annotations) that disagrees with the powers' shares, copied into a line that had been clean.
- The last reading names the kinds of contradiction that got past it, goes line by line, and mends what could be true only by a stretch.
- "Carry a tone in the choice of words, never as a joke, a figure or an aside hung on line after line", and "each fact stays as quick to find as it was":
  at the first choice the tone the maker had asked for came back at the end of nearly every line, and blind readers took the plain text for two settlements.
- "Who wants, does, owes or hides what, to whom and by what means, stays as the item has it": twice a person's want or trick came back changed, which no
  check of names and numbers can see. The last reading holds a want and a secret for facts too.
- No other model was needed. One step up in effort for the last reading was tried on the texts that still held something: it found next to nothing more.
- All calls of a run begin with the same head, the settlement first and the task last; the settlement's own list of what must be kept is told to every writer.

## FOR THE FIRST CHAIR
- RED BEFORE THIS LANE, the same on a3f2e27b, not touched: the engine's bundle under supabase/functions/_shared is older than src (deno check and the tests
  of engine-generate and engine-version; aiOutputSchemaBundle and aiCharterBundle freshness; edgeSharedBundleReproducibility; engineGenerateBodyCap;
  engineServiceStoreParity; engineBundleReplay), and "a hidden power has one writer and one category" of printedFiguresOnPlayersPage. `npm run
  build:edge-shared` is the join's act; this lane built enhancedWordsBundle alone, so "single build window" is red until then. The five forged settlements of the trial come from that bundle, as the server carries it.
- THE NINE CLOSED FILES. None was opened. sessionGateCensus may count the functions that ask the session gate: this lane adds no function and no gate.
  migrations100to102AccessGates may count the grants or the last migration: 271 adds one function for signed-in accounts and one table. negativeAssertionAnchor's
  walker reads every test: this lane adds tests/security/enhancements.pglite.test.js, tests/security/enhancementsReadersFace.pglite.test.js and tests/config/enhancementChoices.test.js. Please run the three.
- REFUSED COMMANDS. Three searches of this lane that would have reached into closed files (each named a whole folder or a pattern in it without leaving the nine out) were stopped before they ran. Nothing of the nine was read. The searches since name single files or leave the nine out.
- CURED ON THE WAY: 271 lent itself the server's role to give a dead run back. That left an empty role on the pooled connection, and the server's next
  refund_credits there would have been refused. The refund is a function of its own now (_refund_spend_row); nobody is lent a role.
- The page's list of the credits' history (src/lib/creditLedger.js) has no label for the source `part_refund` yet.
- src/config/pricing.js still lists the second provider's models in AI_MODEL_OPTIONS: the page reads old labels from it.
- The bands of the events (sizes, prices) are the ones in ingest-events/enhancementEvents.ts; the page sends no other.
- "0 plot hooks available" stands in the engine's own line on viability. Beside the hooks an enhancement writes it reads as a contradiction, and the gate
  keeps it, since a number may not be lost. Its cure is in src/generators, which this order closes.
- A field written wholly in a script of many tokens a letter (Chinese, say) costs more than its letters are counted at. The tenth laid on and the text's own
  unused room cover it in every case tried here; no such field was tried.
- The download of one's own data is made by hand on request (the Privacy page says so); no code writes it, so no line was needed there. Whoever makes one
  should take settlement_enhancements along, as settlement_versions.

## LEGAL AND MONEY, for the owner
- An account's own day (247): 271 raises its two numbers to 9 dollars for an account that has paid nothing and 25 for one that has bought anything, so that a
  day holds three runs of the third choice on the largest settlement for a buyer. A higher number set by hand stays.
- The site's own ceiling (`ai_spend_cap` in system_config: a day and a month) is not touched here. A handful of the largest runs on one day reaches the day's:
  it should be looked at before the opening. The provider's account must allow about forty calls at once for one run of the largest settlement.
- A sentence for the Terms: "If a part of an enhancement could not be written, its share of the credits comes back; if less than half was written, all of them do."
- A refund of only a part of a payment takes the whole pack of credits back (190, 246), and what was spent of it stands as a debt. Refund packs whole.
- The Privacy page may want a line: a finished enhancement is kept, with the settlement as it was sent, for as long as the settlement.
