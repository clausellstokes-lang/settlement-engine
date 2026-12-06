seat: READER CLOSE 9, a security reader of the sixteenth chair (the chair: session_01ACmDYYQmmXkaPJsNmz7sMx)
branch: lane/reader-close-f-2026-12-06 (only files under this folder); started from READER CLOSE 8's tip 0db075c8d (fetched
again at 11:00 UTC: no newer commit). Started 2026-12-06 11:00 UTC (`date -u`). Each report is this seat's final message of its
turn (the platform refuses a seat's message to the chair; none was tried). Rule 13: this file says what the release
guarantees once applied; a head-204 cell says only "as live today"; the 204 figures, the examples and the names of what
breaks and how are in this seat's final message only. Tools here (`tools/*.txt`) carry no recipe; the scenario stays in scratch.

## Set-up (CONFIRMED)
Detached worktrees outside the tree: production's client, master 813e14228 (`npm ci`, the package lock one blob, f410f19479,
the same as the join's); the join, `lane/fourth-join-2026-12-06` at 6a1029bdb (its migration chain; 001..204 byte-equal to
master's, 205..216 additions). The chain under the hosted platform's default privileges, by the join's own harness
(`tests/security/hostedDefaultHarness.js :: bootHostedChain`), at head 204 and at head 216; 13 statements fail at both, every
one PGlite lacking pg_cron; each head dumped and reloaded per run (`tools/boot.mjs.txt`). On top, as the platform gives:
the storage schema's table grant to the API roles (the harness models the schema only; RLS then decides).
THE ROAD (`tools/pgrst.mjs.txt`): production's own `src/lib/supabase.js` client, unmodified, its fetch answered by a
PostgREST / auth / storage / functions stand-in over the PGlite chain: a request runs in one transaction as the role its token
names (the anon key as anon; a user's JWT as authenticated with `request.jwt.claim.sub`); RPC overloads resolved by
argument names as PostgREST resolves them; an insert takes the payload's keys, an upsert `on conflict do update` on them,
an update sets the body's keys. Edge functions are recorded, not run (no Deno here). The users: free; paying (premium);
founder; staff (admin); a second free user; a free user with an active purchased Surveyor row; each with a profile row.
THE SCENARIO (scratch): 149 steps at each head, the same code and order, each naming the production function it ran
(saves, maps, the share screen's calls, storage, profile, display name, the founder letter, the feedback widget rendered and
submitted in jsdom, the deletion request's table fallback, the gallery as a second user, the founder's seat, staff from the
browser, the Surveyor gate hook rendered, the visitor's reads, the deletes). Compared step by step (`r14-204` against `r14-216`).

## R14, PRODUCTION'S CLIENT ON THE RELEASE'S DATABASE (master 813e14228 on the join's chain at 216, beside 204), 11:00-11:24 UTC
CONFIRMED means executed here, by production's own code on the chain; PLAUSIBLE is said where it stands.

| item | at 204 | at 216 (what the release does once applied) | the word |
|---|---|---|---|
| (a) saves: settlement insert, rename, regenerate, campaign state, explicit-id upsert (twice), the batch RPC, list, count; the share settings; the public switch on, off, on; the party link share, rotate, list, revoke; map create, update, list, publish, party link, rotate, unpublish, delete; settlement delete; profile preferences, identity opt-in, avatar clear; display name | as live today | 212's guard refuses no write production's client makes (insert, upsert, update and the batch carry no server-owned column; every browser RPC is SECURITY DEFINER, which the guard passes); 215's live-stamp trigger is SECURITY DEFINER and production-shaped writes on a live town pass; 212 lets a signed-in user update four profile columns only (avatar_url, email_notifications, model_preference, public_identity_opt_in), every other column through the server's functions alone | CHANGES (two places, named in the final message) |
| (b) the feedback widget signed in and signed out; the founder letter; the deletion request's table fallback; the account page's tickets (through account-actions) | as live today | 213: a direct support insert must be the caller's own and carry a new ticket's defaults in the staff-owned columns, checked in the ticket trigger before a number is drawn; a signed-in writer from production's widget and letter passes; the account page's tickets ride the service client | UNCHANGED for the signed-in writer; the signed-out writer: named in the final message |
| (c) vote, unvote, reaction, comment, comment report, town report, own comment delete, import; the founder's seat; staff: reports list and resolve, open targets and resolve, feature, curate, feature a map; the visitor's town, list, party link, map, comments, vote state, founders roll; cover, backdrop and avatar upload (upsert) and remove | as live today | 213 drops the end-user write rules on the gallery's tables: production writes them only through SECURITY DEFINER functions, all still executable by the signed-in user; 213 keeps featuring and curating for the signed-in staff and refuses anon; the three image buckets' read rules become own-folder: the owner's upsert and remove pass; an API read (list, download) of another's object is refused; production makes none: every page shows these images by their public URL | UNCHANGED (the visitor's list moves with one of (a)'s changes) |
| (d) the Surveyor gate (`useSurveyorEntitled`, rendered) and its RPC for each user | as live today | 210: staff, any premium tier (founders included) or a staff grant; a purchased row alone no longer admits | CHANGES, by the owner's tier law (final message) |
| (e) the sweep: 83 browser RPC sites (82 names), 64 table sites and 9 storage sites in `src`, by grant, policy and trigger at both heads | as live today | grants change for 3 names (anon refused, the signed-in user kept; their bodies made NULL-safe), bodies for 8 more, 2 names exist at neither head (unchanged by the release); table rules change on profiles (update by column), support_messages (insert narrowed, the owner's update dropped; production updates no ticket), storage.objects (read by own folder), settlements and saved_maps (the guard, the live stamp). Every changed site exercised above | as (a) to (d) |
| (f) the edge functions as production deploys them: 302 RPC sites and 148 literal table sites, against the catalogue at both heads | as live today | 180 RPC sites lose the signed-in user's execute right: every one is called on a service-key client, which keeps it; the 28 sites on a user-token or anon client keep theirs; every table site runs on a service-key client; no name, argument list, table or column fails to resolve (no column or table is dropped); 206 drops three keys from the public projection only, which no edge site reads (og-image reads only the coarse columns; generate-narrative reads those keys from the owner's own record, which 206 does not touch); meaning changes for 11 sites: `has_surveyor_entitlement` (9, as (d)), `claim_ai_request` (adds `same_request`; the caller reads `duplicate` and `spend_id` only), og-image's `get_gallery_dossier` (the same columns at both heads; it reads only the coarse columns) | UNCHANGED but for (d) |
| (g) R13's staff console line | - | the support queue's five and the account switch are action strings the browser sends to `admin-actions` and `account-actions`; those call them on the service-key client, which keeps its grant at 216; the tuning market floors are registry ids in `src`, not calls; no browser site calls a closed function with a user's token | R13's line WITHDRAWN |

(f) by catalogue, executed: each literal site's name and argument keys resolved against each head's catalogue as PostgREST
resolves them (`tools/edgescan.mjs.txt`), the 9 computed names resolved by reading their constants; `claim_ai_request` and
`has_surveyor_entitlement` executed at both heads in their callers' shapes; the edge functions themselves not run (PLAUSIBLE
beyond the database call). 206 by reading (its header whole; every edge site naming the three keys).
Not executed: Supabase Storage's public route (that it serves a public bucket's file without reading these rules is the
platform's documented behaviour and 213's own header: PLAUSIBLE); 213 part 4 may be refused on the hosted platform for the
migrating role, in which case the read rules stay as they are; realtime channels; the release's client (not this read).

## THE OWNER'S LINE (R14): production's client on 216 is SAFE BUT FOR ONE change, named in the final message. Its smallest
## cure is the deploy's order (one migration no earlier than the client), so the window is a tab left open across the
## deploy, which a reload ends. The other changes are the migrations working as written (the owner's tier law; reads
## production never makes; one refusal and one wording, named in the final message).
## The word on R14: AMEND (the deploy's order for one migration, named in the final message); every other change STANDS.

Hours (date -u): 11:00 start, the binding files read; 11:01-11:06 trees, `npm ci`, the chain at 204 and 216; 11:06-11:13 the
browser sweep and the edge sweep against both catalogues; 11:13-11:22 the stand-in and the scenario at both heads (four runs
to clear my own faults: the stand-in's boolean arguments and storage insert types, a reaction key, two test towns my
scenario had left unfit to publish); 11:22-11:24 the live stamp, the founder's and staff's gate, the claim; 11:24 this file.
Context at this close: about 190k tokens.
LEFT (each by message with its sha): R5b (FIGURES 3, lane/figures-2026-12-05); the server's passes (lane/server-veil-2026-12-06,
migration 217 and its client twins); SERVER-VEIL's houses unit when it lands.
THE CHAIR'S RULING (by message, read 12:13 UTC): R14 ACCEPTED (W-75); the amend is the deploy's order; the chair reads that
209 cannot be held back alone (215 re-creates its object from 209's body). R13's staff line stays withdrawn.

## R15, THE SERVER'S PASSES AS BUILT (lane/server-veil-2026-12-06 at 3683a70af0; units 1, 2, 4, 5), 12:14-13:02 UTC
Read: the builder's STATE and `217_hidden_power_any_case.sql` whole; the client twins by their diff against the join's tip
6a1029bdb (`publicSafe.js`, `veilWithheld.js`, `PowerStrata.jsx`; `galleryVeil.js` is not changed by the lane) and every
function the diff touches whole; `tests/security/servedRecordPglite.js` (unit 1). Executed: my own seeds (36 births
`rc9p-<tier>-<i>`, village to metropolis, the criminal dial and the infiltrated stress; those that hide a power), each also
with DM-typed forms in other cases appended to every free-text leaf, constructed names (letters of many alphabets and
planes, combining marks, a common word, a name inside longer words, names that hold one another), an old roster shape, and a
constructed log line; the chain (the join's harness, hosted defaults) at 216 and at 217, served as anon on the gallery road
and the party link, and the page's record cut by the client's own door (`gallery.js :: atRestDossier`); the twin compared on
every string tried and on every code point; the served read timed (median of 21 runs, one machine, PGlite: not the hosted
database's times).

| guarantee (as ordered) | holds at 217? |
|---|---|
| UNIT 1: the guards read the record as served (the chain, as anon), never the owner's record | STANDS (by reading; my own served reads agree) |
| UNIT 2: no string of the served record or chronicle names a hidden power in any letter case | holds in the served `data` and chronicle on both roads and the page for every letter the table folds (CONFIRMED); does NOT hold everywhere: one part of one road, a finding sent to the chair by this seat's final message (rule 13); some letters (named in the final message); a shown power's own name holding a hidden one is masked inside it (a withholding too wide) |
| UNIT 2: the server's pass and the client's twin apply one rule | STANDS (the same bytes on every string tried; the fold the same on every code point) |
| UNIT 4: an old roster's `name` read as `faction`, both sides | STANDS on the served road (CONFIRMED); the page's "no figure" by reading only (PLAUSIBLE) |
| UNIT 5: a shown house keeps its own name; a hidden one standing on its own is still withheld | STANDS on the constructed case (CONFIRMED by the unit's own function) |
| (d) the economy sweep and the roles pass | each withholds a shown house's longer name on the constructed case (named in the final message) |
| (b) the cost, (c) the table's reach | measured; the figures for the chair's ruling are in the final message |

## The word on R15: AMEND (what, in the final message). Context at this close: about 300k tokens; R5b not started.

## R15 ADDENDUM (the chair's message of 12:37 UTC, read at 13:07 after R15's report): the builder closed at 1f0a10cdb2
- The three commits after 3683a70af0 change no line of 217 and none of the mask, fold or house-pass functions (`git diff
  3683a70af0 1f0a10cdb2 -- src supabase`: `PowerStrata.jsx` and one set difference in `publicSafe.js`, equal in effect to
  the filter it replaces): R15's words for units 1, 2 and 5, the twin, (b) and (c) carry to 1f0a10cdb2 (CONFIRMED by diff).
- UNIT 4's PAGE SIDE at 1f0a10cdb2 (CONFIRMED, my own seeds `rc9u4-<tier>-<i>`, served at 217 as anon, cut by
  `gallery.js :: atRestDossier`, `PowerTab` rendered as the players' page): a roster of the old shape prints no figure in
  any row, no figure in any bar's label and no "shares" tail; the same towns in the new shape print every figure (the
  control); a hidden power's name is printed by neither. STANDS.
- UNIT 4's NAME RULE (re-routed by the chair's ruling through `factionRefs.js :: factionDisplayNameOf`): what this seat
  would want proved of its twin before it is read: (1) the trim, one explicit class on both sides (a script's own trim and
  the database's default trim do not strip the same characters); (2) the fall to `.name` for every kind of `.faction`
  (blank after the trim, null, a boolean, an object, an array, a number); (3) a number's text the same on both sides for
  every finite number a record can hold (exponent forms, a stored decimal point, negative zero), or numbers confined;
  (4) what the mask's substring reading does with a short or numeric name (its reach over every string of the record);
  (5) one reader on every road (the root pass, the log's mask, the chronicle's public names, the client's twins, the page),
  shown by a scan; (6) the twin pinned over the new, the old and a mixed roster.
## The word on R15 stands: AMEND (as reported). Context at this close: about 330k tokens; R5b not started (a successor's).
