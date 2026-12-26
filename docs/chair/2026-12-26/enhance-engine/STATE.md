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

## Open, in this order
1. First to stand: quote and press without anything free, `not_saved`, one run at a time, a run that goes on without its reader, the kept row with its two
   versions, `continuesFrom` in the contract. The commit says "ENGINE CONTRACT STANDS, AMENDED:".
2. The texts a maker can write by hand, `enhancement.words` and `over`, the reader's face, the players' copy.
3. The events, the staff's numbers, the partial refund looked up.
4. The trial, the prices for the six sizes, what a continuation adds.
If time were short, what could wait until after the opening: the staff's numbers (the rows are written from the first run on, so nothing is lost by drawing
them later) and `continuesFrom` (its column would stand, the choice not be drawn). Nothing of 1, nothing of 2 and none of the events could.

## THE CONTRACT, for the page
- QUOTE. `{"type":"quote","settlement":...}` answers `{"ok":true,"choices":[{"key","credits"} x3],"free":"quick"|null}`. 429 above its own light limit.
- PRESS. `{"type":"narrative","choice","quotedCredits","settlement","settlementId",...}` as before otherwise.
  409 `{"error":"The price is now 13 credits.","code":"price_changed","credits":13}`: nothing was charged, claimed or counted.
  A press WITHOUT `quotedCredits` is answered the same way: it was shown no price.
  `quotedCredits` 0 says "the page showed this one as free": it runs only while the first one is free at quick, else 409. A page that shows the
  price beside the word "free" may send the price instead; then a free one that is already used is charged at that price.
- THE STREAM. `started` carries `choice` and `totalFields` (the thesis and the parts asked for). A new status line
  `{"status":"phase","phase":"reading"}` when the last reading begins. The closing line adds `choice`, `corrected` (how many lines the last
  reading mended), `kept`, and where a row was kept `"enhancement":{"id","made_at","choice","credits"}`. `credits` is what was charged: 0 for
  the free one and for the staff.
- THE TABLE. `settlement_enhancements`: id, settlement_id, user_id, made_at, choice, credits, spend_id, copy = { name, tier, data, dossier_edits,
  narration: { aiSettlement, aiDailyLife } }. `aiSettlement` is letter for letter the text the page shows (the server applies the page's own scrub).
  Read by the maker alone; no table (PGRST205) means no kept dossiers.
- src/config/pricing.js exports ENHANCEMENT_CHOICES (key, model, modelLabel, effort), DEFAULT_ENHANCEMENT_CHOICE, FREE_FIRST_ENHANCEMENT_CHOICE.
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
