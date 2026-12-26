# ENHANCE ENGINE: the state of the lane

Lane `lane/enhance-engine-2026-12-26`, cut from the join's head a3f2e27b. The server of the Enhancement. Order: the owner's of 2026-12-26.

## Done
- Section 1: three choices, Claude alone, no peer (supabase/functions/_shared/enhancePrice.ts holds the one table of rates and choices).
- Section 3: the quote, the press, the worked-out sum reserved.
- Section 4: supabase/migrations/271_enhancements.sql, written, applied nowhere.

## Open
- Section 5 (the way back from checkout), section 2's trial of the words, section 6 (the trial).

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

## FOR THE FIRST CHAIR
- `settlementId` that is not a saved settlement of the account: the run goes on, as it did before, and the closing line says `kept: false`. Refusing it
  would be safer for "everybody gets both dossiers"; the order names no such refusal, so none was made.
- A run that ends with most of its parts missing gives its credits back by the rule that stands. It is not kept.
- The sentences the server already had ("The settlement was not narrated. Try again." and its like) stand: the page holds its own copies of them
  (src/lib/narrationWords.js), and tests hold the two together. New sentences say "enhancement".
- RED BEFORE THIS LANE, not touched: tests/security/hostedDefaultGrants.pglite.test.js. The register tests/security/functionGrantClasses.js has no
  row for 270's `set_example_address(uuid,text)`. With that one row laid in by hand (`'USER'`), the whole file is green, 271's function included.
- The download of one's own data is made by hand on request (the Privacy page says so); no code writes it, so no line was needed there. Whoever makes one
  should take settlement_enhancements along, as settlement_versions.
