# EDGE 4: STATE

Lane `lane/edge-4-2026-12-22`, cut from 071a692849 on `lane/server-base-2026-12-22`.
Page: `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-EDGE-4.txt` on the record lane.
Every commit below is HELD for READER 1.

## BUILT

- A, `log-client-error`: 8dacc0d7a3. A page's error report is counted as the other doors count.
  `countedAddress` and `readBodyWithin` moved letter for letter from `engine-generate/index.ts` to
  `_shared/rateLimit.ts`; `engine-generate` imports them.
- B, `auth-recovery`: 60f2d0152a. Its counts. `tests/security/authRecoveryCounts.pglite.test.js` is new.
- C, `engine-generate`: ef17f57221, 4bb20f65b9 and b3d9387f49. A posted town is measured before it
  is read: critical, primaryImports, primaryExports and stressTypes 60 entries, activeChains 75, tradeDependencies 80,
  another list of words 600, a list of rows 700; a word of a named list, a faction, a resource, a pair or a party 200
  letters; a pins bag without the run's own keys; the whole body 2 MiB. `tests/security/enginePostedLists.test.js` is new.
  The longest found in towns forged with everything on, in the order
  above: 12, 18, 23, 1, 44, 47, 248 and 463.
- C, the engine: fd843ed35f. The need list of a deal is worked out once for each record.
  `tests/generators/needListOnce.test.js` is new.
- D, `send-email`: 902e782770, and its pin 94630ff47d. The open list is empty. 4ffb0f92b3: the provider's
  refusal is answered by its reason alone.
- E, `ingest-events`: 8d5af6cd95. A day's count for each address. 1e3e8acae7: a row refused is named, and the rest of
  its batch is stored.
- A again: 2c16d24831. Each text is stored whole.
- F's second half, `health`: 39eab647af. The deep probe reads one row.

## HELD FOR READER 1

- 8dacc0d7a3, ef17f57221, 902e782770, 94630ff47d, 8d5af6cd95, 39eab647af, 4bb20f65b9, 4ffb0f92b3, 2c16d24831,
  1e3e8acae7, fd843ed35f, b3d9387f49. Read and standing: 60f2d0152a.

## NOT BUILT

- G: on the list after the opening; its particulars are with the second chair.
- F, the page for leaving the letters: on the list before the first letter goes out. The function's GET answers 303 to
  the site's `/unsubscribe`, the page sends the POST the function takes when its button is pressed. The five places a new
  page needs: `src/lib/routes.js`, `src/AppViews.jsx`, `src/lib/seo.js`, `public/robots.txt`, `src/config/pageBackgrounds.js`.
- F's words, approved by the second chair:
  - "Unsubscribe from product updates" / "You will get no more emails about new features. Notices about your account are
    still sent." / the button "Unsubscribe"
  - "You are unsubscribed" / "You will get no more emails of this kind. Messages already in your account stay there."
  - "This link does not work" / "Choose which emails you get in Account, under Preferences."
  - "You are still subscribed" / "Your preference was not changed. Change it in Account, under Preferences."

## RED, NOT SORTED

- `tests/build/engineServiceCore.test.js` and four cases of `tests/build/engineServiceStoreParity.test.js`: red on the
  base; the committed edge bundle is older than the engine's source. No bundle is rebuilt on a lane.
- `supabase/functions/send-email/index.test.ts`: one case red on the base; it pins a mail's older words.
- `tests/ui/forgotPasswordFlow.test.jsx`: five cases red on the base; no file of this lane is in it.
- `tests/edgeFunctions/`: eleven cases of the five committed bundles' freshness; no bundle is rebuilt on a lane.
- `tests/generators/faultsNeed.test.js` or `tests/domain/lastVariety.test.js`: one case, red with this lane's engine
  change and without it ("the towns: v1 refused and v6 admitted where the list holds a need").

## NOT FOUND

- None.

## FOR STRIKING

- B: the door's address is `countedAddress(edgeClientIp(req))` where it was `guard.meta.ip`; the order names the
  address and not its form.

## SIGNED BY THE SEAT

- `supabase/functions/log-client-error/index.test.ts`: the stub answers the shared limiter's function where it
  answered a table's count; the three cases over it keep their status and their "no row".
- `supabase/functions/auth-recovery/index.test.ts`: the case of the two caps reads the last count of a call where it
  read the first; the account is counted last.
- `supabase/functions/send-email/index.test.ts`: the cases of the daily-limit letter answer 403 where they answered
  200 or 400, with nothing sent; the four cases of the limiter stand on the signed-in path, their statuses as they were.
- `tests/lib/emailTemplates.test.js`: the pin of the open list, from one name to none, named by the page.
- `tests/build/engineGenerateBodyCap.test.js`, `engineGenerateBodyRead.test.js`, `engineGenerateRecordOpsRest.test.js` and
  `supabase/functions/engine-generate/index.test.ts`: the whole-body cap from 1 MiB to 2 MiB, by the second chair's word.

## CHOICES NOT BUILT

- D: the open path's code stands with nothing on its list; `notifyCapWarning` in `src/lib/emailLifecycle.js` has no
  caller; `docs/abuse-model.md`, `docs/email-lifecycle.md` and a comment of `supabase/config.toml` still name the
  letter on the open path.

## AT THE JOIN

- The edge bundle is to be built again: `src/domain/facts/needNotBroughtIn.js` and `src/generators/people/goals.js`
  changed.
- `supabase/functions/send-email/index.test.ts`: `lane/new-words-1-2026-12-21` changed the words of the first two
  `cap_warning` cases; this lane's text stands there. Its other lines are untouched here.

## RESUME PLAN

1. `npm ci`; `npm i deno@2` in a scratch folder; edge cases run with `deno test --allow-env --allow-net --no-check
   --frozen <path>` from the repository's root.
2. The private part of each point comes from the second chair by message; ask for it.
3. The list of this lane is closed. What stands under NOT BUILT waits for the second chair's word.
