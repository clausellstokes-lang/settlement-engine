# Support pictures: a message to Support can carry pictures

Lane: lane/support-pictures-2026-12-25, cut from lane/join-6-2026-12-24 at e604dbd5.
The owner, 2026-12-25: "in the support page, add an option where they can attach images like screenshots in case ethey want to."

## What stands

- Migration 268 and its test (tests/security/supportPictures.pglite.test.js), the registers that name functions, tables and waves.
- The three edge functions and their tests; the shared module supabase/functions/_shared/supportPictures.ts.
- The page: src/lib/supportPictures.js, src/hooks/useSupportPictures.js, src/components/support/{PictureField,SentPictures}.jsx, mounted on
  the Support page, in New ticket, in a reply, in the ticket's thread and at the staff's desk; the Privacy sentence and its pins.
- e2e/support-pictures.spec.js.

## The plan

- One private bucket, support-pictures: JPEG alone, 3 MB a file. A person may add a file to their own folder and do nothing else to the
  bucket: no reading, no changing, no deleting, no listing. Migration 268.
- One table, support_pictures: a picture's name, its ticket, its reply where it is one, its place 1 to 4. The name is the key, so a
  picture belongs to one message.
- The message and its pictures are written in one transaction. The Support page calls send_support_message; the account's two roads go
  through account-actions, which calls create_ticket_with_pictures and post_ticket_reply_with_pictures. Without a picture each road is
  the one that stands today.
- Pictures are read through account-actions and admin-actions alone: whoever may read the ticket gets links that end after five minutes.
- Files leave through the storage server's own interface, by account-deletion-worker: the folder of an account that is deleted, and any
  file that has stood a day with no message.
- One shared part under the message field, on the Support page, in New ticket and in a reply.

## Next

Unit tests of the part, the staff's desk in the browser file, the look at 1440 and 390, the list of words, the final gates.

## Red, and why

- Until migration 267 stands beside 268: tests/docs/{architectureFreshness,docCounts,migrationContiguity}.test.js,
  tests/ops/migrationRehearsal.test.js and npm run validate:migration-head. They ask for a chain with no gap; the counts are written for the
  joined chain. With a stand-in for 267 they were green.
- Red at the start commit already, by the same names: tests/copy/{landingClaimsParity,landingProseGrounding,wordsBuildC.pins}.test.js,
  tests/components/adminMobileGate.test.jsx, and the edge suites engine-generate and engine-version (the engine's bundle is not rebuilt).
