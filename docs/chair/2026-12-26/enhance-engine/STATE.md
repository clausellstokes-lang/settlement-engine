# ENHANCE ENGINE: the state of the lane

Lane `lane/enhance-engine-2026-12-26`, cut from the join's head a3f2e27b. The server of the Enhancement. Order: the owner's of 2026-12-26.

## Done
- Section 1: three choices, Claude alone, no peer (supabase/functions/_shared/enhancePrice.ts holds the one table of rates and choices).
- Section 2: the maker's field is instruction as well as content; every rewritten line passes a gate (lineGate.ts) for the names and the numbers of its
  simulated text, for strangers and for marks of a fence, and one that fails keeps its simulated text; the last reading closes the run.
- Section 3: the quote, the press, the worked-out sum reserved.
- Section 4: supabase/migrations/271_enhancements.sql, written, applied nowhere.
- Section 5: create-checkout honours `returnTo` for signed-in credit packs (create-checkout/returnTo.ts).

## Amended (Amendments 1 to 6 read at 10:25 UTC: they had waited unread since 09:08, and nothing before this push knew of them)
Stands since then:
- pricing.js: `name` of the three choices (Apprentice, Scribe, Master Scribe); `SINGLE_DOSSIER_ON_SALE = false`, the same word in _shared/purchases.ts;
  the packs 25, 60 and 132 (`credits_132`, secret `STRIPE_PRICE_CREDITS_132`), their price a credit and their discount worked out, never typed.
- The two switches (`creditsOpen(userId?)`): `PURCHASES_OPEN`, `CREDITS_OPEN`, `CREDITS_TESTERS`. create-checkout answers 403 `purchases_not_open` or
  403 `not_on_sale` (a past pack, the single PDF). Four states and a tester: create-checkout/whatIsOnSale.test.ts.
- `STRIPE_AUTOMATIC_TAX`. scripts/deploy.sh and docs/DEPLOY.md ("Opening credits"); no secret is printed or shown while it is typed.
- The grants row for 270's `set_example_address`.
- 271 as amended, with its tests: the runs, the two versions, the reader's face, the players' copy, nothing free. THE FUNCTION generate-narrative DOES NOT YET
  FOLLOW IT: until the commit "ENGINE CONTRACT STANDS, AMENDED:" the two do not fit together, and only the contract below may be built on.

## Open, in this order
1. First to stand: quote and press without anything free, `not_saved`, one run at a time, a run that goes on without its reader, the kept row with its two
   versions, `continuesFrom` in the contract. The commit says "ENGINE CONTRACT STANDS, AMENDED:".
2. The texts a maker can write by hand, `enhancement.words` and `over`, the reader's face, the players' copy.
3. The events, the staff's numbers, the partial refund looked up.
4. The trial, the prices for the six sizes, what a continuation adds.
If time were short, what could wait until after the opening: the staff's numbers (the rows are written from the first run on, so nothing is lost by drawing
them later) and `continuesFrom` (its column would stand, the choice not be drawn). Nothing of 1, nothing of 2 and none of the events could.

## THE CONTRACT, for the page (AMENDED 2026-12-26; it takes the place of the first one whole)
- QUOTE. `{"type":"quote","settlementId":"<id>","settlement":{...},"continuesFrom":"<enhancement id>"|null}` answers
  `{"ok":true,"open":true|false,"choices":[{"key","credits"} x3]}`. SEND `settlementId`: the maker's own words (`dossier_edits`) are what the writer works
  from, and the server reads them from the saved row. Without it the price is that of the settlement as sent, and the press may answer another one.
  `open`: whether this account can buy credits and spend them now. The quote answers while everything is closed. 429 above a light limit.
- PRESS. `{"type":"narrative","settlementId","settlement","choice","quotedCredits","aiGuidance","idempotencyKey","sourceFingerprint","continuesFrom"}`.
  `sourceFingerprint`: at most 200 letters, kept as it came. Nothing is free, so `quotedCredits` is the price that was shown, never 0.
  Refused with nothing charged, each `{"error":"<sentence for the reader>","code":"..."}`:
  409 `price_changed` (with `credits`, the new price; also where no price was sent) - 409 `not_saved` ("Save this settlement first. No credits were
  charged.") - 409 `running` (one run at a time for a settlement) - 409 `repeated` (that key was pressed before: ask `run`) - 409 `continues_unknown` -
  403 `purchases_not_open`.
- THE STREAM. `started` (choice, totalFields), `{"field":"<part>","value":{"ok":true}}` for each part as it is done, `{"status":"phase","phase":"reading"}`,
  and the last event: `{"done":true,"result":<aiSettlement>,"enhancement":{...}|null,"refunded":bool,"creditsRemaining",...}`.
  `enhancement` = `{ id, made_at, choice, words, over, credits, versions: { before, enhanced } }`. Null: the run was given back (`refunded` true).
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
The thesis; then the fourteen parts put together in five calls that go out side by side and share one grounding (opening and history; stressors, powers and
conflicts; houses, safety and coherence notes; people, friction and ties; page notes, compass and markers); then the last reading. A part with nothing to
refine is not asked for. A call that is refused or cut at its limit leaves its parts with their simulated text; inside an answer each part stands or falls
alone. No cache mark: calls that go out together cannot read what another writes, and a mark would only make each dearer.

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
- `settlementId` that is not a saved settlement of the account: the run goes on, as it did before, and the closing line says `kept: false`. Refusing it
  would be safer for "everybody gets both dossiers"; the order names no such refusal, so none was made.
- A run that ends with most of its parts missing gives its credits back by the rule that stands. It is not kept.
- The sentences the server already had ("The settlement was not narrated. Try again." and its like) stand: the page holds its own copies of them
  (src/lib/narrationWords.js), and tests hold the two together. New sentences say "enhancement".
- RED BEFORE THIS LANE, not touched: tests/security/hostedDefaultGrants.pglite.test.js. The register tests/security/functionGrantClasses.js has no
  row for 270's `set_example_address(uuid,text)`. With that one row laid in by hand (`'USER'`), the whole file is green, 271's function included.
- RED BEFORE THIS LANE, the same on a3f2e27b, not touched: the engine's bundle under supabase/functions/_shared is older than src (deno check and the tests
  of engine-generate and engine-version; aiOutputSchemaBundle and aiCharterBundle freshness; edgeSharedBundleReproducibility; engineGenerateBodyCap;
  engineServiceStoreParity; engineBundleReplay), and "a hidden power has one writer and one category" of printedFiguresOnPlayersPage. `npm run
  build:edge-shared` is somebody else's act. The five forged settlements of the trial come from that bundle, as the server carries it.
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
