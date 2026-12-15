# HOSTED 1: STATE (lane `lane/hosted-words-2026-12-14`)

Seat: HOSTED 1, a builder of the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB). Start file:
`docs/chair/2026-12-13/nineteenth/prompts/START-HOSTED-1.txt` on the record, sha256
`091d3f24c572ff97e38e4f7219329504493f4a6e5ca855dacac0f22c6ce296fd`. Branch made at
`0d66a34b710461685c9a1481e874a1d380e4a368` (the fifth join's tip after merge 15). Written 03:36 UTC on 2026-12-14.

## THE BASE

`npm ci` exit 0. The three gates of a lane push on the base, 03:16 to 03:19 UTC: type ratchet 0 (167 of ceiling
167), strict domain 0, lint 0 (0 errors, 40 warnings). The two functions' own Deno suites, by name: 22 passed.

THE EDGE TESTS RUN HERE: Deno 2.5.6, installed from npm into the seat's scratch (outside the repository), runs the
functions' suites with the repository's vendored modules (`--frozen`). Nothing of the repository was changed to run it.

## UNIT 1, THE MEASURE OF THE ONE CURE: SENT BY MESSAGE at 03:24 UTC

The nightly sweep's call to the mail function was refused, so no warning reached a person before a purge. A second
fault: the sweep sent the date under a name the template does not read. One finding of a caller at large was sent to
the chair by message alone.

## UNIT 2, THE CURE: BUILT on the chair's word of 03:28 UTC at `29e062a5a314`; READ BY THE CHAIR, IT STANDS (04:01 UTC)

THE GUARANTEE: the warning is sent only for a caller that proves the nightly sweep's own secret; no caller at large
can have a mail sent to an address of its choosing; no word of the caller's choosing reaches a mail.

- `supabase/functions/send-email/index.ts`: `retention_warning` has its own way in, taken before the open set and
  the signed-in path: closed (503) when the sweep's secret is not set; the secret in its header compared in constant
  time (403), never a bearer; this one template alone; the recipient a plausible address (400); the one placeholder
  `retentionUntil` a real `YYYY-MM-DD` date (400); every other key dropped, so the greeting is never the caller's.
  The signed-in path no longer sends this template. The open set is unchanged.
- `supabase/functions/retention-warning-cron/index.ts`: the send proves the sweep's own secret instead of sending the
  service key; its payload is exactly `{ retentionUntil }`; a warning counts as sent only where the mail function's
  answer says `ok: true` (it was any 200 whose body did not say `ok: false`). The stale head is corrected.
- Tests: `send-email/index.test.ts` (8 cases: the sweep's call admitted; PLANT 1, no caller without the secret;
  PLANT 2, the secret opens no other template; closed when unset; 403; recipient; the date's shape; keys dropped),
  `retention-warning-cron/index.test.ts` (the sweep's exact request; counted only on `ok: true`; the happy path's
  payload pin re-aimed), and `tests/edgeFunctions/retentionWarningPlaceholders.contract.test.js` (vitest: the key
  the sweep sends is the placeholder the template reads, the rule admits, and the twin under `src` reads; the header
  and the secret's name the sweep sends are the ones the mail function reads).
- RED FIRST: on the base, 10 cases red in the two Deno suites and the vitest guard red; both plants passed (refused
  today). After the cure: 32 of 32 Deno, 5 of 5 vitest.
- PLANTS, each taken out and the file's sha256 shown equal (send-email `3ec142da...1580f`, the sweep
  `4b75055a...ae6e`): the secret check skipped; the secret opening any template; extra keys reaching the render; the
  date of any shape; open when the secret is unset; the recipient unchecked; a bearer sent beside the secret; the
  answer read by its status alone; the payload key renamed (red in Deno and in the vitest guard). Each reds its case.
- Also run by name, green or equal to the base: `deno check` of both functions; `validate:edge`; 22 vitest files
  that read these files or walk the functions' tree. THREE OF THEM ARE RED AT THE BASE, THE SAME 8 CASES BEFORE AND
  AFTER (run at the base in a clean worktree): `docCounts` (the migration count), `edgeSharedBundleReproducibility`
  (five bundles' hashes), `negativeAssertionAnchor.walker` (files under `tests/generators` and
  `tests/domain/display`). None is this lane's.

## UNIT 2b: THE SIGNED-IN PATH, RULED BY MESSAGE; BUILT `95ce36cf53`; READ BY THE CHAIR, IT STANDS (04:23 UTC)

UNIT 2b: A NAMED LIMIT OF THE GREETING'S SHAPE, BY MESSAGE ALONE; NOT BUILT.

## DEPLOY.md: WRITTEN (the functions so far; the warning's settings; the checklist line; a deletion's cancel)

## UNIT 3, THE WORDS: DONE (the list read at `lane/plain-rest-2026-12-14` tip `6b423fdfcc1f`)

- DONE: the mails of `send-email` and their twin `src/lib/emailTemplates.js`, moved by the same rows letter for letter:
  e-mail 1 (cap warning; its reset is the code's hour, "midnight, your local time"), 3 (welcome), 4 (saved),
  5 (exported), 6 (credits low), 8 (founder thank-you; the Discord sentence goes), 10 (retention warning).
  The signature drops its dash in each.
- DONE: e-mail 9 (referral, `_shared/referralEmails.ts`), 11 (support received, `account-actions`), 12 and 13
  (ticket update and reply, `admin-actions`), 14 (operator messages, `_shared/operatorMessageEmail.ts`; the consent
  line untouched), 16 (security-question reset, `auth-recovery`). E-mails 15 (unsubscribe page), 17 (founder
  transfer), 18 (deletion request) and 19 (the operator's alert) have no row to build: untouched whole.
- DONE: the server's replies the list words new: `create-checkout` (#47929), `verify-single-dossier` (#48453),
  `_shared/rateLimit.ts` (#47624, #47625), `_shared/surveyorStage.ts` (#47657), `ai-analyst/byok.ts` (#47843),
  `ai-analyst/providerErrors.ts` (#47867, #47868), `surveyor-byok` (#48412), `generate-narrative` (#48065). The rows
  marked "propose nothing", "stays" or UNTOUCHED are left. The one-word rows moved with their sentences.
- HELD AS A STOP, NOT BUILT: #47828, #48197 and the prompts #47830, #47838, #48204 (a model's prompt is never this
  seat's; three copies under `src` would disagree).
- Old beside new for the owner: `OLD-NEW.md`. What the deploy takes: `DEPLOY.md`.
- RUN BY NAME for the words: the Deno suites of `send-email`, `retention-warning-cron`, `account-actions`,
  `admin-actions`, `auth-recovery`, `stripe-webhook`, `_shared/operatorMessageEmail`, `_shared/rateLimit`,
  `ai-analyst/byokFailClosed`, `generate-narrative` (seven files), `verify-single-dossier`: green.
  `create-checkout/index.test.ts`: 12 cases red, THE SAME 12 BY NAME AT THE BASE (a clean worktree at `0d66a34b`);
  none is this lane's. Vitest by name: 9 files reading the replies, 6 reading the mails, 4 reading `send-email`'s
  templates: green. `deno check` of eleven changed functions: 0.

## A SLIP, SAID PLAINLY

At about 04:26 UTC the seat committed `d88d3685` while the push of `2213d950` was still in its hook (COMMON point 6).
That push landed `d88d3685` at 04:27:09 (GitHub's own record), so the gates that ran in that hook began before the
commit existed. The next push (`b6755250`, 04:31 UTC) ran the three gates over a tree holding it: equal to the base.

## SIGNED BY THE SEAT (N-96)

- (b) A test's form: the sweep and the mail function are not imported into one Deno test file, because each binds
  the same port at import. The sweep's suite pins its exact request; the mail function's suite admits exactly that
  request; the vitest guard holds the two files' names to each other. Cheaper than silencing a second server.
- `retention-warning-cron/index.test.ts`, the happy path: `payload.count` is 2 becomes the payload is exactly
  `{ retentionUntil: "2026-07-10" }`. The cause: the cure itself (the template reads no count). SIGNED BY THE CHAIR
  at 04:01 UTC, with the test's form above.
- `tests/lib/emailTemplates.test.js`: "welcome email frames settlements as simulated, not AI-generated" (pins
  `simulated` and `Not AI-generated`, both cut by the list) becomes "welcome email states the free plan's saves" (pins
  "The free plan holds three saves. Cartographer has unlimited saves."). The cause: the list's rows for e-mail 3.
- `supabase/functions/send-email/index.test.ts`: the cap mail's "(3 of 3 used)" and "(2 of 3 used)" become "(3 of 3)."
  and "(2 of 3).". The cause: the list's row for e-mail 1's first sentence.
- `tests/edgeFunctions/surveyorKillSwitch.test.js`: `expect(r.message).toContain('interpret')` becomes
  `expect(r.message).toBe('This is paused, so nothing was charged. Ask the analyst instead.')`; the stage stays named
  by `r.stage`, still asserted. The cause: the list's row #47657, which drops the stage's code name from the sentence.
- (b) A test's form, unit 2b: the mail function gains the `deps.userClient` seam that `parley`,
  `construct-settlement` and `generate-narrative` already carry (production passes nothing), because a real client
  leaves a timer that Deno's leak check reds. The red-first run was the base plus that seam alone.

## NAMED, NOT BUILT

- `src/lib/emailLifecycle.js` `notifyRetentionWarning` has no caller and now meets a refusal: optional follow-up,
  its removal.
- The `count` the sweep still tallies per group is no longer sent: harmless, left.
- The provider's error text returned in the mail function's answer (`detail`): named by the chair, not built.

## RESUME PLAN

THE LANE IS CLOSED WHOLE: units 1, 2, 2b and 3 are built and pushed; nothing is held unpushed.

1. Nothing is left to build on this lane without a new word from the chair.
2. IF THE CHAIR RULES THE HELD STOP: #47828 (`supabase/functions/ai-analyst/analystCore.ts:17`) and #48197
   (`supabase/functions/interview/interviewCore.ts:69`) move to "not on record" and "Nothing on record answers this."
   only together with the prompts #47830 (`analystCore.ts:308`), #47838 (`:351`), #48204 (`interviewCore.ts:338`)
   and the three copies under `src` (`AiAnalystPanel.jsx:129`, `src/lib/aiAnalyst.js:80`,
   `src/domain/briefs/citations.js:79`); the list words all six.
3. A SUCCESSOR'S TOOLS: Deno runs from `npm install deno@2.5.6` into a scratch folder outside the repository, with
   `deno test --allow-env --allow-net --no-check --frozen <files>` (vendored modules, no fetch).
