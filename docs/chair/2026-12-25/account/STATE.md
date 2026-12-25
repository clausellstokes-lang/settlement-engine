# ACCOUNT: STATE (lane/account-2026-12-25, from e604dbd5)

Three wishes of the owner for the account page: A the three switches on by default, B "Import data" and "Export data" taken out completely, C the two companies' marks.

## WHAT STANDS

- C. Before "Discord" and "Google" under Security, "Sign-in methods", stands that company's own mark (components/auth/providerMarks.jsx, unchanged), with the gap of the sign-in form. One a row, none in the button.
- A. The three switches are on for an account that has not chosen; research and market never run without an account, in the browser and on the server; migration 267 (written, applied nowhere); the words of the two rows, the Privacy policy (version 3), the sign-up form.

## NEXT

- B (the file goes everywhere, with every promise of it), then the look, the breaker, the gates.

## RED, AND WHY

- Nothing known.

## PROOF

- `npx vitest run tests/lib/consent.test.js tests/lib/consentSync.test.js tests/lib/researchCapture.test.js tests/lib/analyticsQueue.test.js tests/store/consentAtReturn.test.js tests/ui/privacySettings.test.jsx tests/ui/privacyDefaultWordsContract.test.jsx tests/components/privacyPolicyParity.test.js tests/security/consentAllOnDefault.pglite.test.js tests/security/consentPersonAdjacentDefault.pglite.test.js tests/ops/migrationRehearsal.test.js tests/ui/accountSecuritySection.test.jsx`
- `deno test --allow-env --allow-net --no-check --frozen supabase/functions/ingest-events/` and `deno check --frozen supabase/functions/ingest-events/index.ts`

## HOW THE SWITCHES WORK NOW (A)

- Four states of an account in a browser. A recorded choice (updatedAt > 0) stands word for word. Nothing recorded: on. A row with the `v` stamp: its "off" is written into this browser, as before. A row without the stamp: its "off" is held beside the record (key sf_consent_held_v1, for that one account), never written as a choice, so the next new account in the same browser starts on.
- An account of before 267 reads its row at every sign-in AND at every return with a session kept (new: initAuth read nothing before, and those people stay signed in for weeks).
- One switch turned does not write this browser's default over what the account has off: the push reads the row first and sends word for word only the switches the person moved. Where the row cannot be read nothing is sent, and the page says "Saved on this device only".
- An "off" that the browser cannot store (storage full or blocked) holds for the visit.
- The client may go out before or after 267: until 267 is applied a new account's row says off, and page and server follow it.
