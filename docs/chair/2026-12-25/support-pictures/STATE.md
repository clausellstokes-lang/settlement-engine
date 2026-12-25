# Support pictures: a message to Support can carry pictures

Lane: lane/support-pictures-2026-12-25, cut from lane/join-6-2026-12-24 at e604dbd5.
The owner, 2026-12-25: "in the support page, add an option where they can attach images like screenshots in case ethey want to."

## What a person sees

Under the message, on the Support page, in New ticket and in a reply: "Add pictures", and beside it "Optional, up to four."
A picture is chosen, dropped anywhere on the form or pasted. Each stands small with a red "Remove" under it. In the ticket's thread the
pictures stand small under the words they came with; a press opens one whole in its place, a second press puts it away. The staff's desk shows
the same. Who adds none sends as before, by the calls that stood before. Signed out, the page is as it was.

## What the server guarantees (migration 268)

- The bucket support-pictures is private and takes JPEG alone, 3 MB a file. An active account may add a file to its own folder; no client can
  read, list, change or delete one. A blocked account adds none and sends none.
- A message and its pictures are written in one transaction or not at all; four at most; each from the writer's own folder, there, and of
  no other message (its name is the key of public.support_pictures, which no client reads or writes).
- 24 pictures a person in 24 hours, and no more files once the last 24 hours hold 36 MB. The number is counted again, one at a time, when a message is written.
  This limit on files is not exact for many requests at the same moment, since the rule is asked before a file has landed.
- Nothing on the server reads whether a file really is a JPEG. The three older buckets of pictures stand the same way in both.
- Links are made by account-actions and admin-actions alone, for whoever the database lets read the thread, and end after five minutes.
- An account deleted: its rows go at once, by a trigger on profiles; its files go with the deletion's own job, which is not done before the
  folder is empty and is run again where it is not.

## What a second press sends

Where the server answered that nothing was written (a refusal, the hour's limit), the pictures keep their names, so the files that are up
are not put up twice. Where no answer came, or a picture is of another message already or is there no more, they take new names. After a
good answer only the pictures that went leave the row; one dropped or pasted meanwhile stays.

## How a file with no message is removed

A send that failed after its pictures were up, or a ticket or reply that was deleted, leaves files that no row names. Nobody is given a
link to them. account-deletion-worker, which runs every hour, asks support_pictures_without_message() for those that have stood 24 hours and
removes them through the storage server's own interface, a thousand in a run at most. What it removed, or why it could not, is in
system_config account_deletion_last_run, strayPictures. It works only while that worker is switched on, as the deletion of accounts does.

## Every new or changed sentence, for the chair's reading

On the Support page and in Account (src/copy/supportPictures.js):
- Add pictures
- Optional, up to four.
- Remove
- A message can carry four pictures.
- "{name}" is not a PNG, JPEG or WebP picture.
- "{name}" could not be read as a picture. (both with curly marks on the page)
Spoken by a screen reader:
- Picture {n}, {name}
- Remove Picture {n}, {name}
- Picture {n} of {count}
- Picture {n} of {count}, whole
Where the pictures did not go through (notSent):
- Nothing was sent, because the pictures did not go through. Try again, or remove them.
Where they did not because the day is full (dayFull):
- Nothing was sent: too many pictures for one day. Remove them, or try again tomorrow.
The Privacy page, under "Your account and your work":
- Pictures you send to Support are kept with your ticket until your account is deleted. Only you and Support can open them. If a message fails to send, its pictures are deleted after about a day.
The Privacy page, under "Deleting your account", among what goes: "the pictures you sent to Support". The same facts stand in
docs/legal/PRIVACY_POLICY_DRAFT.md, sections 2 and 9.

The version of the Privacy policy (2) was not raised: the chair raises it once, at the end.

## Order of the deploy (the owner's hand)

267, then 268, then the functions account-actions, admin-actions and account-deletion-worker, then the page. If 268 warns that the rule of the
bucket was not set, no picture can be sent until the rule is made in the dashboard: for insert, to authenticated, with check
bucket_id = 'support-pictures' and public._support_picture_may_be_added(name).

NOT PROVEN HERE: the real storage server. Its table and rules are modelled in PGlite, its answers stood in for in the other tests. After the
deploy, send one message with a picture, open it in Account and at the desk, and look that the picture's plain address answers nobody.

## Proof, and how to run it again

- npx vitest run tests/security/supportPictures.pglite.test.js (25), tests/components/supportPictures.test.jsx (23)
- deno task test:edge, and deno task check:edge
- npx playwright test e2e/support-pictures.spec.js --project=chromium --trace off (6 cases: 1440 by 900 and 390 by 844, the desk, no picture).
  The browser rig starts the engine's server, which needs the engine's bundle: npm run build:edge-shared first, and do not commit what it writes.

- Eighteen faults planted in copies of the migration, one at a time (a guard taken out of a rule or a function, the bucket made public, the
  table or the helper left open, a count left out, a sweep of files that are held or new): the migration's test caught each.

## Red, and why

- Until migration 267 stands beside 268: tests/docs/{architectureFreshness,docCounts,migrationContiguity}.test.js,
  tests/ops/migrationRehearsal.test.js and npm run validate:migration-head. They ask for a chain with no gap; the numbers in ARCHITECTURE.md,
  docs/CURRENT_STATE.md, docs/DEPLOY.md and the rehearsal are written for the joined chain. With a stand-in for 267 all were green but the
  one case that asked the stand-in for its objects. Whoever joins adds 267's own wave to scripts/ops/migrationRehearsalCore.mjs and its row to the test.
- Red at the start commit already, by the same names, run there again in a second worktree: 111 failures in 54 files of tests/lint (all of
  tests/lint was run but the one closed file; in tests/lint/mutationCoverageManifest.test.js the row this lane owed is written, others' rows
  are still missing);
  tests/copy/{landingClaimsParity,landingProseGrounding,wordsBuildC.pins}.test.js; tests/components/adminMobileGate.test.jsx; the edge suites
  engine-generate and engine-version with four type errors (the engine's bundle is not rebuilt); the size limits of the chunks data-lazy
  and engine in tests/build/vendorPdfLazy.test.js, by the same byte counts. The first paint is held: the new words load with their pages.

## What is next

Nothing on this lane. The chair reads the words above; the owner's hand has the deploy.
