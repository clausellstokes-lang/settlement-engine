# EDGE 1: STATE of lane/edge-1-2026-12-22

Seat: EDGE 1, seated by the second chair under the twenty-fifth chair (SEAT-EDGE-1.txt). Base: e7f18fd251 (lane/server-base-2026-12-22).
Every commit of a cure is HELD for its second reader (READER 4 and READER 1, both).

## BUILT
- 32cecd2b66, unit 1 (A) HELD: the notices of one subscription in any order leave the account the same. stripe-webhook/index.ts; the table of cases is
  stripe-webhook/noticesInAnyOrder.test.ts (19 cases, every order, each notice once and twice, the service at its end and with the notices):
  10 red on the base, 19 green; ten plants red, taken out.
- bc802bfa84, unit 2 (A and B) HELD: a returned or disputed payment takes back every credit it gave, each grant once: a pack and a redeem code by the
  checkout's session, an automatic reload by its payment, whose row in the purchase list says so. 246_notices_in_any_order.sql restates
  system_clawback_credits from 190, its last body, its grants as 212 left them; no register row moves.
  creditsOfAReturnedPayment.pglite.test.js (7 cases): 5 red without 246; six plants red. noticesInAnyOrder: six cases more, 3 red on the
  base; two plants red. All taken out.
- d697ec4720: the merge of the server ground, 7db15a069c. No clash. Units 1 and 2 proved again on it: the ground's own text red in the same
  cases, this lane's green, every plant red.
- 96587d5c4a, unit 3 (A and C) HELD: a notice goes to the account its subscription names, and to one found by address only where the subscription names
  none and the account names no other customer; one account, one customer, in stripe-webhook, create-checkout and create-customer-portal.
  noticesInAnyOrder: three cases more, 2 red on the base; create-checkout/purchaseDoor.test.ts, new, and two cases in the portal's own
  file: 3 red on the base. Eight plants red, taken out.
- 13931ae56d, unit 4 (C) HELD: an account opens thirty payment pages an hour (create-checkout, by ingest_check_rate, fail-closed). Two cases in
  purchaseDoor.test.ts, red on the base; three plants red, taken out.
- a98fc41d1f, unit 5 (A) HELD: a one-time payment is asked how it stands once it has given what it buys, and one already returned or disputed gives its
  credits back at once; its row says so. The PDF's half stands by 235 (the ground) and is not built again. noticesInAnyOrder: seven cases
  more, red on the base; six plants red, taken out.
- e8adb48b73, unit 6 (C) HELD: one payment's token carries one settlement, the first one sent with it (create-checkout). One case in
  purchaseDoor.test.ts, red on the base and on the ground; one plant red, taken out.
- bf8db476ae, unit 7 (C) HELD: a plan is sold where none stands, by the account's own record and by the payment service's (409 already_subscribed), and one
  page for a plan is open at a time. Six cases in purchaseDoor.test.ts, red on the base; eleven plants red, taken out.
- 79c04ed51b, unit 8 (C) HELD: a closed, banned or disabled account is made no customer by the billing portal (403 account_inactive); one that names a
  customer reaches its page as before. One case, red on the base; four plants red, taken out.
- a78535dee9, unit 9 (C) HELD: verify-checkout-session answers a session that is not the caller's with nothing of the session. One case, red on the base;
  two plants red, taken out.
- unit 1, more (A) HELD: a resumption gives the settlements back before the tier is written, so a refused write is made good when the notice
  comes again. One case, red before it; two cases more hold an ended plan's kept id and an account that records another subscription. Four
  plants red, taken out.
- unit 1, more (A) HELD: two notices at the same moment: after a write the payment service is asked once more, and its answer is laid; once, no
  more. Seven cases, red before it; four plants red, taken out.
- unit 3, more (A) HELD: a read that fails is loud and never taken for none. Eight reads: grantCreditsForSessionOnce (two),
  findUserIdForStripeCustomer (two), grantMonthlyAllowanceIfNeeded, ensureStripeCustomerForUser, applyReferralReward,
  removeReferralDiscountIfPresent. Where a code's seat or a referral was already taken once, a failed read is logged and the grant is still
  made: no later notice would make it. Two cases red before it, four more hold what stood; seven plants red, taken out. The three
  on the referral's road have their cases with the token's mark, below.
- unit 2, more (A and B, by the owner's decision of 2026-12-22) HELD: a returned or disputed bill takes back its own month's credits, and a
  plan's first bill the code's that its checkout gave. In 246 itself: a grant that ends with its period gives back what is unspent from
  itself, and only what was spent of it stands against the account, so no other month's credits move. The paid notice asks how its charge
  stands. Seven cases more in creditsOfAReturnedPayment (14 now), seven in noticesInAnyOrder, thirteen red before it; sixteen plants red,
  taken out. A plan that ends takes nothing.
- 1c07ca7da0, unit 7, more (C) HELD: the order the second chair ruled: the account's record; the payment service's; the older open pages for the plan are
  ended, one just paid standing for a plan; only then a page is made. A question that is not answered is loud. Three cases more and two
  restated, four red before it; eleven plants red, taken out.
- unit 7, more (C) HELD, it goes out no later than 1c07ca7da0: a plan that stands opens the billing page, from Pricing and from Account, by the one call
  both share (startCheckout in src/lib/stripe.js). No new word. tests/lib/standingPlanOpensBilling.test.js (3 cases), 2 red before it.
- the endpoint is made with the version the calls are pinned to (scripts/deploy.sh, one word), and a notice in another version is said once in
  the log. HELD. One case, red before it.
- a purchase for a saved settlement is its account's: a session that is no longer known is refused before anything is sold (create-checkout). HELD.
  One case, red before it.
- an account switched off, not deleted, whose plan and customer are ended at the payment service names neither any more and is without the plan
  (forgetClosedBilling). HELD. One case, red before it.
- an automatic reload whose bank wants the person's word waits for it, and is not written as failed. HELD. One case, red before it.
- a purchase without an account has its row in the purchase list. HELD. One case, red before it.
- a refund that is settled later has a row that names the account it is owed to. HELD. One case, red before it.
- a row in the purchase list tells the day of the payment: a checkout, a plan's later bill, an automatic reload. HELD. One case, red before it.
- a bill of no plan, to somebody who has no account here, is heard and moves nothing. HELD. One case, red before it.
- a referral's reward to an account that is closed makes nothing at the payment service. HELD. One case, red before it.
- a settlement of up to 1024 KiB is sold (create-checkout). HELD. One case, red before it.
- a PDF's checkout token that was paid with takes no settlement any more. HELD. Its mark is its row in dossier_purchases (122): the webhook writes
  the paid session on it, and makes the row where the purchase carried no settlement; the nightly sweep (purge_dossier_purchases, restated
  in 246 from 122) empties a paid row and keeps it, and deletes an unpaid one as before; create-checkout refuses a token whose row is paid.
  It takes the place of f96d182071, which read the record of 108. Four cases red before it; tests/components/newTokenEachPurchase.test.jsx
  holds that the page makes a token at each press; ten plants red. The three reads on the referral's road have their cases with it, three
  plants red. All taken out. verify-single-dossier answers an emptied row as one that was swept (run in scratch, both the same).
- unit 7, more (C) HELD: the payment service is the judge of a plan, not the account's record; a Founder alone is refused by the record. Three cases,
  one red before it; two plants red, taken out.
- WHAT AN ACCOUNT OWES IS PAID ONCE (B: 246, by the second chair's order) HELD. _settle_credit_debt(uuid), new, NOBODY, at the end of the
  reversal and of system_grant_credits (restated from 240, its last body, one line more): where the lasting credits stand below nought, the
  running credits that end pay for good, the one that ends first first; a spend taken from that grant and a lasting grant of the same number
  beside it, source debt_payment. The balance is the same at that moment, no row is changed. debtPaidOnce.pglite.test.js (10 cases), all red
  before it; nine plants red, taken out. No page draws ledger rows today; their one reader (src/lib/creditLedger.js) leaves the pair out,
  with its case; credit_transactions does not hold it. One register row NOBODY.
- docs/DEPLOY.md, two places, by the second chair's word: the notices' version and an endpoint that stands; the word that seals makers' own keys
  (251). The count of migrations there is left to the join.
- the cases READER 4 asked for (A and C) HELD: seven in noticesInAnyOrder.test.ts and purchaseDoor.test.ts, on what comes between two questions
  and on a read or a write refused then; eleven plants red, taken out. No line of a function moved.
- (A) HELD: a correction after a return is written in the name of staff whose account stands (deductReferralCredits, deductFounderCredits; no
  other function of this seat picks staff by role). One case over both roads, red before it; four plants red, taken out.
- (B: 246) HELD: what staff take from an account that has a month alone is paid by that month, once: service_adjust_credits, restated from 103,
  its last body, with the one settling line. One case in debtPaidOnce, red before it; one plant red, taken out.
- (B: 246) HELD: an attempt left open does not end an account's automatic reloads: claim_auto_reload_attempt, restated from 178, its last body,
  with one statement more. autoReloadGoesOn.pglite.test.js (3 cases), 2 red before it; four plants red, taken out. The sweep of 158 stays.
- (C) HELD: a purchase for a saved settlement that sends no session is refused as any other without its account's. Its case, red before it; one
  plant red, taken out.
- (B: 246) HELD: a returned automatic reload switches its account's automatic reload off, in the same reversal. One case in autoReloadGoesOn, red
  before it. With it the case READER 4 asked for in debtPaidOnce: a staff account's own runs make no debt.
- (A and B: 246) HELD: a redeem code's credits are not lost where their grant fails once: apply_redemption (from 107) answers the same for the
  checkout it applied, the grant's own claim is the checkout's session, and the webhook throws. codeCreditsNotLost.pglite.test.js and one case
  in noticesInAnyOrder, red before it; the older case that held the grant past a failed read is restated as loud.
- (A) HELD: a plan bought again and paused already when its purchase is heard: the settlements are given back and frozen anew, with their whole
  window. One case, red before it.
- (A) HELD: a bank's question that moved no money (a dispute's status warning_*) takes nothing, in either order. One case, red before it.
- (A) an older pause heard while the resumed plan is past due: cd27cc3dcd cured it; one case holds it.
- (A) HELD: the voucher of a PDF bought without an account: a write that fails is thrown on. One case, red before it.
- (A) HELD: a plan whose checkout's own notice never came is taken up when it is billed or runs, by the account its subscription names (takeUpPlan,
  the checkout's own writes, now one function for both). One case, red before it; the case of a subscription that names nobody is restated
  and holds. Nine plants over these seven points red, taken out.
- (C) HELD: a customer whose writing had no answer is taken away only where the account, asked, names another or none (create-checkout and the
  billing portal). Two cases, red before it.
- (C) HELD: one open page for one saved settlement's PDF, as for a plan; an older one just paid refuses with already_entitled. One case, red
  before it.
- (C) HELD: a code whose page could not be written on its seat: asked once more, then the page is ended, the seat given back and the checkout
  refused; a buyer led to another press's page is told that the code does not ride it. Two cases, red before it.
- (C) HELD: verify-checkout-session answers 'processing' for a session that is complete and whose payment is on its way. One case, red before it.
- (B: 246) HELD: a number that staff set is owed once as well: service_set_credits, restated from 103, with the one settling line. One case in
  debtPaidOnce, red before it.

## EVERY HELD COMMIT, IN ORDER
- 32cecd2b66 (A, 1): the payment service's notices of one subscription, in any order
- bc802bfa84 (A, 2; B: migration 246, applied by no seat): a returned payment takes back every credit it gave
- 96587d5c4a (A, 3; C): a notice goes to the account its subscription names; one account, one customer
- 13931ae56d (C, 4): an account opens thirty payment pages an hour
- a98fc41d1f (A, 5): a one-time payment and its return, in either order, leave the account the same
- e8adb48b73 (C, 6): one payment's token carries one settlement
- bf8db476ae (C, 7): a plan is bought once
- 79c04ed51b (C, 8): a closed or banned account is made no customer
- a78535dee9 (C, 9): a session that is not the caller's is answered with nothing of it
- f4c638e217 (A, 1, more): a resumption is done whole, the tier written last
- 98feea4e10 (A, 2, more): a case, a reload's grant asked by another payment's key takes nothing
- cd27cc3dcd (A, 1, more): two notices at the same moment end as the subscription stands
- 53affffa98 (A, 3, more): a read that fails is never taken for none
- 4c8f470ceb (A, 2, more; B: migration 246): a returned bill takes back its own month's credits
- 1c07ca7da0 (C, 7, more): older pages for a plan are ended before a new one is made
- be324fb05b (C, 7, more): a plan that stands opens the billing page
- 84a644c169 (A): the notices' version is the calls' own
- 880e143775 (C): a purchase for a saved settlement needs its account's session
- 20dd6d6c22 (A): an account switched off names no ended plan and no ended customer
- 7375e531ca (A): a reload that wants the person's word waits for it
- 841aba27b0 (A): a purchase without an account has its row
- e7973c2dd5 (A): a refund settled later names its account
- da3713e817 (A): the purchase list tells the day of the payment
- 107063ef41 (A): a bill of no plan and no account moves nothing
- 762eadfefa (A): a closed account's reward makes no customer
- b64ae54897 (C): a settlement of up to 1024 KiB is sold
- f96d182071 (C, 6, more): a token that was paid with takes no settlement any more
- 441789622e (A, B: migration 246, C, 6, more): a paid token's row is its mark, and stays
- e39041ffaa (C, 7, more): the payment service is the judge of a plan that stands
- ffdf033e91 (B: migration 246): what an account owes is paid once
- 42aa384867 (A, C): cases for what comes between, and for a read or a write refused then
- 7268089438 (A): a correction is written in the name of staff whose account stands
- 31fe76e381 (B: migration 246): what staff take is owed once
- 4dbc22542c (B: migration 246): an attempt left open does not end the reloads
- 157a3e72b6 (C): a purchase for a saved settlement that sends no session is refused
- bcf341d9d1 (B: migration 246): a returned reload switches the account's reload off
- b260e3d53d (A, B: migration 246): a redeem code's credits are given once, and are not lost
- db42651add (A): a plan paused before its purchase is heard freezes with its whole window
- 6cdbf39f87 (A): a bank's question takes nothing
- 6fdd9f52db (A): a case, an older pause while the plan is past due
- 6786f9f8fa (A): a voucher that could not be written is written when the notice comes again
- 8a8a9d2681 (A): a plan whose purchase was never heard is taken up by the account it names
- 2f66edce37 (C): a customer is taken away only where the account names another or none
- 6473225bd9 (C): one open page for one saved settlement's PDF
- 14bdb030ba (C): a code rides the page that is handed out, or the buyer is told
- 0b07e24626 (C): a payment on its way is told from an abandoned page
- 9cbeb5543c (B: migration 246): what staff set is owed once
- (A) HELD: charge.dispute.funds_withdrawn is heard as charge.dispute.created is, and stands in the endpoint's list (scripts/deploy.sh,
  docs/DEPLOY.md). One case, red before it; four plants red, taken out. An endpoint that already stands needs the event added to its list.
- (A) HELD, by the second chair after the seat closed: a plan whose purchase was never heard is taken up by a paid bill of it alone. The case of
  8a8a9d2681 asks both: that it runs takes nothing up, a paid bill does. Red before the cure, red again with it taken out.

## RED, AND WHY
- tests/docs/deployRunbookFreshness.test.js, "names the current migration head file": red on the base (docs/DEPLOY.md, not this seat's file).
- A hole in the migrations' count: 243 to 245 are other seats'; it closes at the join.
- Read beside the base with the same command, the same 20 lines red on both: architectureFreshness (2), the edge bundles' freshness (10),
  contractTestAntiVacuity, moduleScopeCwdRatchet, netCurrentExtractorAnchor, testRatchet, migrationRehearsal, hostedDefaultGrants (the pinned
  set of USER rows), migrationSequenceAll (the hole).

## SIGNED BY THE SEAT
- stripe-webhook/index.test.ts, makePauseStub and two of its cases (a pause, a resumption): the stub now answers how the subscription stands
  when it is asked; no assertion moved. Cause: unit 1.
- stripe-webhook/index.test.ts, makeEmailFallbackStub: the subscription, asked, names no account; create-customer-portal/index.test.ts,
  makeAdminClient: a write reaches the row where it names no customer. No assertion moved. Cause: unit 3.
- create-checkout/index.test.ts, four stubs answer the account's count as under it. No assertion moved. Cause: unit 4.
- create-checkout/index.test.ts, two stubs of the payment service: no plan stands and no other page is open. No assertion moved. Cause: unit 7.
- stripe-webhook/index.test.ts, the referral's payment service answers for a bill. No assertion moved. Cause: unit 2, more.
- create-checkout/index.test.ts, an oversized settlement: 520 -> 1040 KiB; the assertion stands. Cause: the limit, 512 -> 1024 KiB.
- create-checkout/index.test.ts, five stubs: no purchase was paid with the token. No assertion moved. Cause: the point above.
- creditsOfAReturnedPayment, my own case of a month: what is owed past the pack is nought once a later month has paid it. Cause: the point above.
- stripe-webhook/index.test.ts, two stubs know the filter of a standing account. No assertion moved. Cause: the point on staff's name.
- tests/lint/.migration-searchpath-baseline.json: the row of service_adjust_credits is taken out (the list may only shrink; 246 names its search path).
- create-checkout/index.test.ts, a buyer without an account who names a saved settlement: 200 and the name left aside -> 400 and nothing sold; that
  no settlement is read stands. Cause: the point above, by the second chair's word.
- tests/lint/.migration-searchpath-baseline.json: the row of service_set_credits is taken out as well, by the same cause.
- noticesInAnyOrder.test.ts, my own cases: a subscription that names the account is now taken up (unit 1's case restated to one that names
  nobody); a code's grant that fails is loud (unit 3's case restated). Cause: the second chair's list of 05:25.
- tests/docs/deployRunbookFreshness.test.js: its list of events grows by charge.dispute.funds_withdrawn. Cause: the second chair's word of 05:39.

## FOR STRIKING
- none

## LIMITS
- Two presses at the same instant are closed here as well (the newest page alone stays), beyond the ruling's order; the payment service's own
  setting, one subscription a customer, stands on the launch list all the same.

## NOT BUILT
- Left: nothing of the second chair's last list. What a reader finds comes next.
- The purchase list's row for a subscription that was already over when its checkout was heard: not written, as before.
- An account paused before this ships, with no id recorded: purchases have never been open, so none can stand.

## RESUME PLAN
1. Read SEAT-EDGE-1.txt and COMMON-TWENTY-FIFTH.md; the private part comes from the second chair, whose LEANER word (no run on the base, no
   second run for proof, one push for several commits) stands over both.
2. deno: `npm i deno@2` in a scratch folder; `deno test --allow-env --allow-net=0.0.0.0:8000 --no-check --frozen <folder>`.
3. Everything ordered is built and HELD, each point a commit whose subject names it (`git log --oneline 7db15a069c..`). READER 4 and READER 1
   read them. What a reader finds is cured in a commit of its own.
4. 246 is applied before stripe-webhook and create-checkout are deployed. The page's half of unit 7 (src/lib/stripe.js) goes out no later than
   create-checkout.
5. lane/new-words-9-2026-12-21 changes create-checkout, src/lib/stripe.js and the pages on other lines. On that meeting three cases of
   create-checkout/index.test.ts pin the sentences that lane replaces: the ground alone meets it with the same three red, so the re-aim
   belongs to the join.
6. One push at a time: two of this seat's own once met, and the second was refused.
