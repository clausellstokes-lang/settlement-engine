# PERIMETER RUNBOOK

The owner's guide to SettlementForge's abuse-defense perimeter (Wave-D). It says
what each layer does, what it does **not** guarantee, and the exact steps to
activate the parts that ship **inert** (built, but off until you add keys/toggles).

> **The one honest sentence up front.** None of this stops a determined,
> well-resourced adversary, and none of it stops a person using their own AI
> assistant at human scale — that traffic is indistinguishable from the person at
> the wire. The perimeter raises the cost of *bulk* abuse (scraping, bot-waves,
> card-testing, model-training crawls) and makes non-compliance a contract breach.
> It is deterrence and defense-in-depth, not a wall.

---

## The layers (outermost to innermost)

| Layer | Where | Guarantees | Does NOT guarantee |
|---|---|---|---|
| Crawler directives | `public/robots.txt`, `X-Robots-Tag`/`TDM-Reservation` headers (`vercel.json`), `noai` meta (`index.html`) | Voluntary-compliance crawlers (the majors) will skip AI-training ingestion; the reservation is legible + on record | A hostile crawler that ignores the signals; these are advisory, not enforced |
| Host WAF / bot filter | Your host (Vercel / Cloudflare) dashboard — see below | Coarse volumetric + known-bot blocking at the edge, before requests reach the app | Application-aware abuse (a valid user hammering one endpoint) |
| Server rate limits | Deno edge functions + Postgres RPCs | Per-user / per-IP ceilings on expensive + auth-adjacent endpoints; fail-closed | A distributed wave across many IPs + accounts under each ceiling |
| Bot-wave telemetry | `ingest-events` velocity enrichment (`props._vband`) | Makes cadence anomalies **queryable** for review | Blocking (it observes; it does not stop) |
| Human verification | Turnstile on the sign-in roads — **off until the build carries the site key** | Raises cost for scripted sign-up and sign-in when the protection is on at the sign-in service | Stopping a real human, or a user-credentialed agent |
| Server invariant walls | RLS + quota triggers + payment gates (pinned) | The authoritative correctness boundary — a bypassed client still can't cross them | (this is the real wall; everything above is deterrence) |

**Rule of thumb:** everything above the last row is *deterrence and cost*. The
last row (RLS, quotas, payment/entitlement gates) is the *actual* security
boundary and is pinned by tests. If you have to trust one layer, trust that one.

---

## Host-level toggles (do these in the host dashboard — no code)

SettlementForge deploys on **Vercel** (`vercel.json`). At the host:

1. **Enable the platform WAF / Attack Challenge Mode** if/when a wave hits
   (Vercel Firewall, or Cloudflare if the domain is proxied through it). This is
   the fastest lever during an active bot-wave — it challenges/blocks at the edge
   before requests cost you function invocations.
2. **Bot filtering / managed rules** — turn on the managed bot ruleset. Keep an
   **allow** for the legitimate crawlers the funnel needs (Googlebot, Bingbot,
   Slackbot, Twitterbot, `facebookexternalhit`, Discordbot) — these are the ones
   `robots.txt` deliberately does NOT block.
3. **Rate-limit rules** at the edge for `/functions/v1/*` if the platform offers
   them — a coarse per-IP cap complements the in-function limits below.

These are the levers the app code cannot pull for you. Flip them during an
incident; the code-level limits are the always-on baseline.

---

## Turnstile human verification: the sign-in roads

**The switch.** `humanCheckOn()` in `src/lib/humanCheck.js`: on when the build carries
`VITE_TURNSTILE_SITE_KEY`, off when it does not. There is no other flag. A build
without the key leaves the widget's code out, sends no token and prints no word of it
(`tests/build/humanCheckFolds.test.js`, `tests/lib/humanCheckSwitch.test.jsx`).

**The roads that carry a token when it is on:**

- create account, and sign-in with a password;
- the sign-in link, and "Resend link";
- the reset link asked for on the Account page;
- the check of the current password when a password is changed;
- the staff confirmation dialog in Admin.

Google, Discord, the recovery questions, a new password after the link and the deletion
of an account carry none. Forging without an account carries none, on purpose: the front
door does not depend on another company.

**What holds on each of them** (`src/components/perimeter/useHumanCheck.js`):

- one token for one call; after the call, answered or failed, the widget is asked for a
  new one;
- a press before the token is there is held, busy, until it comes;
- a script that does not load, or gives no answer in ten seconds, is "blocked": the form
  says so, sends nothing, and offers "Try again", which loads the script anew;
- the widget draws nothing unless the person has to act;
- the script is asked for when such a form opens, and on no other page. The Privacy page
  says so when the check is on;
- `tests/lint/humanCheckTokens.walker.test.js` fails when a call of the sign-in service
  that takes a token is written without one.

`https://challenges.cloudflare.com` stands in the app block's `script-src` and `frame-src`
(`vercel.json`, pinned in `tests/security/cspHeaderShape.test.js`).

**The payment pages send no token yet** (`paymentCheckOn()` in `src/lib/humanCheck.js` is
false). `TURNSTILE_SECRET_KEY` therefore STAYS UNSET until they do: with it set,
`create-checkout` refuses every call that carries no token.

### Switching it on, in this order

1. **Make a Turnstile widget** in the Cloudflare dashboard (managed mode) and name the
   site's host in it. It gives a **site key** (public) and a **secret key** (private).
2. **The site key first.** Set `VITE_TURNSTILE_SITE_KEY` at the site's host and build the
   site. The forms now carry a token, and the sign-in service does not ask for it yet.
   Sign in once on the new site and see that it works.
3. **Then the protection.** Supabase dashboard, Authentication, Captcha protection: choose
   Turnstile, give it the **secret key**, and turn it on. From here on the service refuses
   a protected call without a token. A tab that was opened before step 2 has to be loaded
   again.
4. **Try each road above** on a computer and on a phone: a wrong password and then the
   right one, a sign-in link and its resend, a changed password, and a staff confirmation.

### Undoing it

Turn the Captcha protection off at Supabase. While Cloudflare's check itself works that is
enough: the forms go on sending a token, and the service no longer asks for one. The site
key can come out with a later build; never take it out while the protection is on.

**Where Cloudflare's check itself is down or blocked**, the forms hold every e-mail and
password call until the check answers, whatever the service asks for (Google and Discord go
on working). Then do both, in this order: the protection off at Supabase, and at once a
build of the site without `VITE_TURNSTILE_SITE_KEY`. Until that build is live, the forms
still wait for the check.

---

## Rate limits shipped (always on once deployed)

- `create-customer-portal` — per-user (20/hr) + per-IP (60/hr), fail-closed,
  before the three Stripe calls (Wave-D, `_shared/rateLimit.ts` via
  `ingest_check_rate`).
- Pre-existing: `ingest-events` (per-IP `ipall:` 2000/hr + per-actor 120/hr,
  fail-closed), `create-checkout` anon path + `verify-single-dossier` (per-IP),
  `send-email`, `auth-recovery` (per-IP + lockout), `log-client-error`, and the
  per-user/day AI generation limit.

**Owner-gated follow-ups (recommended, not yet built — need a migration or touch
the pin-dense paid paths):** a cross-instance `consume_token_bucket` table/RPC
(smooth refill, replaces the per-instance in-memory backstops); a per-IP burst
dimension on the 11 AI functions (their per-user/day limit is fail-**open** with
no IP dimension); a per-user limit on `create-checkout`'s authed products and on
`verify-checkout-session`. See the Wave-D rate-limit audit table.

---

## Bot-wave telemetry

`ingest-events` stamps a coarse `_vband` (`elevated` / `burst`) prop on ingested
analytics events when per-IP / per-actor cadence crosses a threshold. Query it:
`select event, count(*) from analytics_events where props->>'_vband' = 'burst'
group by 1`. `elevated` is a **lead, not a verdict** — a shared corporate NAT of
honest users trips it. It is best-effort per-instance (a stronger cross-instance
signal is an owner-gated migration).

---

## Honest limits (read this before trusting any layer)

- **robots.txt / X-Robots-Tag / TDM-Reservation** are voluntary. The majors honor
  them; a hostile scraper ignores them. They matter for the record and for the
  compliant majority, and they back the Terms' AI-training reservation.
- **Turnstile managed mode** is invisible for humans and raises the cost of
  scripted abuse — but a determined operator can farm challenges, and a real human
  passes trivially. It is friction for bots, not a gate for people.
- **A user's own AI agent, at human scale, through the normal UI, looks exactly
  like the user.** We deliberately do not try to block it; the line is drawn at
  *volume, scraping, bulk generation, and circumvention*, enforced by rate limits
  and the server walls — not at "a human used an assistant."
- **Client-generated artifacts** (dossiers / PDFs) are built from the user's own
  data in the browser. The anonymous single-dossier purchase IS hard-walled
  server-side (the settlement is withheld until paid) and AI spend IS hard-walled
  (the reservation gate), but signed-in re-export / premium-unlimited is enforced
  at the **offer surface** (a server-authoritative entitlement read), not by a
  server PDF-byte wall — inherent to a client-generated-artifact product. This is
  a conscious design fact, not a hole.
- **The real wall is the server.** RLS, quota triggers, and payment/entitlement
  gates are the boundary a bypassed or hostile client still cannot cross, and they
  are pinned by tests. Everything else buys time and cost.

---

*Companion docs: `docs/legal/TOS_AUTOMATION_CLAUSES_DRAFT.md` (the contractual
layer), `docs/DEPLOY.md` (cutover), and the Wave-D report (the full audit tables).*
