# PROMISES CUT TO THE TRUTH (the pricing page; for the owner)

By the chair's ruling N-110 point 5 (c) (2026-12-14): six promises on the pricing page said more than the code does.
Each is cut to what the code does today, exact where it speaks of money. No code was changed: what money buys, and
everything under `supabase`, is the owner's. For each, the owner decides whether the new sentence stands or the code is
changed so that the old one can return.

| # | old | new | what decides it today | what the code would have to do for the old sentence to stand |
|---|---|---|---|---|
| 1 | Bring your own key: connect your own Anthropic or OpenAI key and pay your provider directly for inference. Tasks then run without touching your credit balance. | Bring your own key: connect your own Anthropic key and the Surveyor's tasks run on it, billed to you by Anthropic. Each task still costs its credits. | Every Surveyor task spends its credits before it runs, whatever key runs it; a brought key only zeroes the house's own cost record. Every task, and the key's check, speaks to Anthropic alone. | Skip the credit spend when the run uses a brought key (all eight Surveyor functions), and accept and check an OpenAI key and route the tasks to it. |
| 2 | Dollar figures are estimates at the starter-pack rate. Task prices in credits are flat and do not vary. (and the menu's head: Every AI task has a flat price. The engine may take one pass or ten underneath. The price is the price.) | Dollar figures are estimates at the starter-pack rate. Each task costs the credits shown; a narration costs fewer on a fast model. (and: Every AI task has a set price in credits, however many passes it takes.) | One spend per run, whatever the passes inside it. But the three narrations cost less on a fast model (narration 5 or 2; daily life 4 or 3; progression 6 or 4), set by the model the person chooses, and a nightly re-pricing may move each by one once its operator turns it on. | Charge one price per task whatever the model, and leave the re-pricing off. |
| 3 | A task that fails refunds its credits automatically. (the task menu and the FAQ) | A task that fails refunds its credits automatically, except a daily-life narration that fails after a paragraph has reached you. | The Surveyor's tasks refund on any failure; a narration refunds when its core fails; a daily-life narration that fails after one paragraph has reached the person keeps the whole charge. | Refund a daily-life run that fails part way (whole or in part). |
| 4 | A credit refines one settlement's data into narrated prose. | A settlement's narration costs five credits, or two on a fast model. (typed in the copy, not read from the charge's table) | One narration costs 5 credits, or 2 on a fast model. | Charge one credit per narration. |
| 5 | A seated chair carries 30 credits. | (the sentence goes) | The 30 credits were granted only when a Founder seat was bought, and that purchase is abolished; a chair handed on moves no credits; nothing grants them to a chair given by invitation. | Grant the 30 credits when a chair is given. |
| 6 | When a subscription ends, the free tier's 3 saves stay active. The rest can be exported or deleted for 3 months and are then removed. A settlement whose PDF you bought is kept. | When a subscription ends, every save is frozen, and you can reactivate up to 3 of them. The rest can be exported or deleted for 3 months and are then removed. A settlement whose PDF you bought is kept. | When a subscription ends, every active save is frozen at once; the person then chooses up to three to reactivate. | Keep three saves active by itself when a subscription ends (which three would be the owner's rule: the newest, say). |

THE CODE THAT DECIDES EACH, BY FILE AND LINE (read, never changed):

1. `supabase/functions/parley/index.ts:216` (the spend, the same in all eight Surveyor functions) and `:262` (a
   brought key zeroes only the cost record); `supabase/functions/surveyor-byok/index.ts:58` (Anthropic alone).
2. `supabase/migrations/192_tier_credit_multiplier.sql:170` and `:173` (narration 5, fast 2);
   `supabase/functions/generate-narrative/index.ts:360` (the model picked chooses the fast price).
3. `supabase/functions/generate-narrative/refundPolicy.ts:49` (a daily-life run refunds only when no paragraph went out).
4. `supabase/migrations/192_tier_credit_multiplier.sql:170` and `:173`.
5. `supabase/functions/stripe-webhook/index.ts:2944` (the 30 granted on a Founder purchase only);
   `supabase/functions/create-checkout/index.ts:113` (that purchase abolished).
6. `supabase/migrations/024_billing_retention_and_atomic_mutations.sql:361` (every active save frozen);
   `supabase/migrations/023_explicit_models_and_plan_retention.sql:142` (up to three reactivated).

ALSO, BY THE SAME RULING:

- A price line takes its launch mark: the free plan's "Keep any dossier's PDF for $2.99, yours to re-download" now wears
  "Available at launch" while purchases are closed, as the comparison table's same price already did.
- NAMED, NOT CHANGED (not this seat's): the privacy page says the same as old row 6 ("If a paid plan lapses, the free
  tier's 3 saves stay active ..."); the legal pages are the owner's. The Founder's welcome e-mail promises a Discord
  invite "on your account page", where there is none; the e-mails are the hosted lane's.
- NAMED BY THE CHAIR, NOT ROWS HERE: a Cartographer reaches the Surveyor only once migration 210 is applied (the
  owner's checklist); a staff tool can mark a founder without the plan (the operator's).
