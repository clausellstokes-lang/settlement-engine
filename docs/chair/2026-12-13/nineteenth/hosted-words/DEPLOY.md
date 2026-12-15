# What the deploy takes (HOSTED 1, for the owner)

Names only; no value is written here. Nothing on this list was run by the seat: no function was deployed, no secret
set, no database touched.

## The functions that changed

- `send-email`
- `retention-warning-cron`
- `stripe-webhook` (the referral mail's words, from `_shared/referralEmails.ts`)
- `account-actions`, `admin-actions`, `auth-recovery` (their mails' words)
- `operator-message-worker` and `admin-actions` (the operator messages' frame, `_shared/operatorMessageEmail.ts`)

- `create-checkout`, `verify-single-dossier`, `surveyor-byok`, `generate-narrative` (their replies' words)
- every function that builds on the shared replies changed (`_shared/rateLimit.ts`, `_shared/surveyorStage.ts`,
  `ai-analyst/providerErrors.ts`, `ai-analyst/byok.ts`): `ai-analyst`, `construct-realm`, `construct-settlement`,
  `create-customer-portal`, `custom-content`, `engine-generate`, `generate-chronicle`, `interpret-session`,
  `interview`, `parley`, `surveyor-autonomy`, `verify-checkout-session`

## For the warning before a purge to go out

1. Deploy BOTH functions exactly as `supabase/config.toml` declares them (each has `verify_jwt = false`). The
   sweep's call to the mail function carries no sign-in token. Deployed any other way, the call is refused before it
   arrives and no warning goes out.
2. Set ONE function secret, `RETENTION_WARNING_CRON_SECRET`, once. Both functions read it.
3. In the stored config row `retention_warning_cron`: `secret` holds the same value as that function secret; `url`
   holds the address of the deployed `retention-warning-cron`; `enabled` is true. (Migration 166 made the row and the
   nightly job; pg_cron and pg_net must be on.)
4. A mail provider is set: `EMAIL_PROVIDER` (Resend if unset) with `RESEND_API_KEY` and `RESEND_FROM_EMAIL`, or
   `POSTMARK_SERVER_TOKEN` and `POSTMARK_FROM_EMAIL`.

HOW YOU SEE THAT IT WORKED: the sweep's own answer, and the stored config row `retention_warning_last_run`, count
what was found, what was sent and what failed. A warning counts as sent only when the mail function says it was.

## One checklist line

- In the hosted sign-in settings, the confirmation of an e-mail address is ON.

## Cancelling a deletion by hand

A deletion request waits out its grace period (7 days unless the stored config says otherwise). Until it is taken,
setting that request's `status` to `cancelled` in `deletion_requests` leaves it alone: the nightly deletion takes only
requests whose status is `requested`. Once taken (status `processing`), it is no longer cancelled this way.

## PLAIN REST 2, the hosted leftovers (names only; nothing deployed by the seat)

- `ai-analyst`, `interview`, `parley` (the sentence where the record holds no answer: `ai-analyst/analystCore.ts`,
  `interview/interviewCore.ts`; `parley` re-exports the analyst's constant)
- `generate-narrative` (its error when the narrative is not written)
- `auth-recovery` (the reset mail's line on the link's lapse, put back)
- every function that imports `ai-analyst/analystCore.ts`, directly or through `_shared/constructCore.ts` or
  `_shared/promptEfficiency.ts`, carries the changed module: `construct-realm`, `construct-settlement`,
  `custom-content`, `interpret-session`, `surveyor-autonomy`, `surveyor-byok`
