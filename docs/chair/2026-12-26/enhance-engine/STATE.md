# ENHANCE ENGINE: the state of the lane

Lane `lane/enhance-engine-2026-12-26`, cut from the join's head a3f2e27b. The server of the Enhancement. Order: the owner's of 2026-12-26.

## Done
- THE CONTRACT STANDS, AMENDED: page, function and 271 fit together. Every message of the first chair up to 11:28 UTC is read; what of them is still
  to build is under Open.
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
1. What only the GM may see, in the words of every writer and in the last reading; the notes at the heads of pages kept from every reader; one test over a
   whole enhanced town that no enhanced text goes where its place does not.
2. The second provider out of generate-narrative.
3. The three times (130, 150, the parts' 90) in one place each; the account's own day (247) at three runs of the dearest choice for the largest settlement.
4. The events, the staff's numbers, the partial refund looked up.
5. The trial, then the prices for the six sizes and what a continuation adds.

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
  `{"field":"<key>","error":"..."}` for one that was not written, `{"status":"phase","phase":"reading"}`, and the last event: `{"done":true,"result":<aiSettlement>,"enhancement":{...}|null,"refunded":bool,"creditsRemaining",...}`.
  `enhancement` = `{ id, made_at, choice, words, over, credits, versions: { before, enhanced } }`. Null: the run was given back (`refunded` true), and nothing of it is kept: lay nothing.
  A run that broke off ends in `{"error":"The enhancement was not finished. Your credits are back.","refunded":true}`. `{"refund":"soon"}` before it: the
  database did not answer, and gives the credits back by itself within minutes; that line then says "The settlement was not enhanced. Try again."
  `result` carries no `publicProse` and is scrubbed already; `words` hold the texts as they are laid, letter for letter.
- WHAT THE PAGE STORES beside `aiSettlement` in `ai_data`: `enhancement` = `{ id, made_at, choice, words, over }`, letter for letter. It belongs to the
  `aiSettlement` it came with: a narration laid without one stores `enhancement: null`. A restore and a version carry it (271).
  `words`: `[{ part, field, was, text }]`, `part` and `field` as an entry of `dossier_edits` names them. A person's lines: `card:npc:<veil id>` with
  `["goal","short"]`, `["goal","long"]`, `["secret","what"]`, `["presentation","impression"]`, `["plotHooks",0]`, `["activeConstraint"]`: the one table
  both sides read is src/domain/editKit/personLines.js. `was`: the record's own text. `over`: the entries of `dossier_edits` whose place has a new text;
  such an entry, letter for letter the same, is not laid over the enhanced copy; one written since is; over the simulated copy all are.
- A RUN GOES ON WITHOUT ITS READER. `{"type":"run","requestKey":"<the press's idempotencyKey>"}` or `{"type":"run","settlementId":"<id>"}` (the
  settlement's newest) answers `{"ok":true,"state":"working"|"finished"|"given_back"|"unknown","enhancement":{"id","made_at","choice","credits","laid",
  "continues_from","versions"}|null}`. The text is `copy.narration` of that row of `settlement_enhancements`. A page that lays a finished text it was not there
  to receive calls the function `mark_enhancement_laid(p_enhancement)`; a row with `laid` true is not laid again by itself.
- THE TABLE. `settlement_enhancements`: id, settlement_id, user_id, made_at, choice, credits, spend_id, laid, continues_from, copy = { name, tier, data,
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
quote, the press and the run stand on that one plan (enhancePlan.ts). Then: the opening account; side by side, the texts page by page (at most 6,500 letters of
standing text to a call, no person cut in two) and one call for the notes and lists; then the last reading over all of it. A text is answered in one line of its
own and stands or falls alone: one that loses a name or a number, brings in a stranger, names who is held back, or grows far too long is thrown away and the
words that stood there stay. A text that the writer cannot better stays too, and is no failure. A call that is refused, cut at its limit or out of time leaves
all its texts as they stood: with at least half of the parts made the run is kept and spent, otherwise given back whole.

## THE TRIAL
NO VERDICT YET. The last full round lost no name and changed no number, but showed two faults in the words (the last two of the list below). They are
changed, and all three choices are being tried again. Pass or fail per choice will stand here.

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
- No step of effort and no other model was needed. One step up in effort for the last reading was tried on the texts that still held something: it found next
  to nothing more.

## FOR THE FIRST CHAIR
- RED BEFORE THIS LANE, the same on a3f2e27b, not touched: the engine's bundle under supabase/functions/_shared is older than src (deno check and the tests
  of engine-generate and engine-version; aiOutputSchemaBundle and aiCharterBundle freshness; edgeSharedBundleReproducibility; engineGenerateBodyCap;
  engineServiceStoreParity; engineBundleReplay), and "a hidden power has one writer and one category" of printedFiguresOnPlayersPage. `npm run
  build:edge-shared` is the join's act; this lane built enhancedWordsBundle alone, so "single build window" is red until then. The five forged settlements of the trial come from that bundle, as the server carries it.
- THE NINE CLOSED FILES. None was opened. sessionGateCensus may count the functions that ask the session gate: this lane adds no function and no gate.
  migrations100to102AccessGates may count the grants or the last migration: 271 adds one function for signed-in accounts and one table. negativeAssertionAnchor's
  walker reads every test: this lane adds tests/security/enhancements.pglite.test.js and tests/config/enhancementChoices.test.js. Please run the three.
- THE ACCOUNT'S OWN DAY (247) now meets a larger reservation than a narration's was. A free account's day still holds a run of the dearest choice, and not
  many of them. Whether its two numbers should move is the owner's.
- "0 plot hooks available" stands in the engine's own line on viability. Beside the hooks an enhancement writes it reads as a contradiction, and the gate
  keeps it, since a number may not be lost. Its cure is in src/generators, which this order closes.
- A field written wholly in a script of many tokens a letter (Chinese, say) costs more than its letters are counted at. The tenth laid on and the text's own
  unused room cover it in every case tried here; no such field was tried.
- The Privacy page may want a line: a finished enhancement is kept with the settlement as it was sent, for as long as the settlement.
- The download of one's own data is made by hand on request (the Privacy page says so); no code writes it, so no line was needed there. Whoever makes one
  should take settlement_enhancements along, as settlement_versions.
