# ACCOUNT: STATE (lane/account-2026-12-25, from e604dbd5)

Three wishes of the owner for the account page: A the three switches on by default, B "Import data" and "Export data" taken out completely, C the two companies' marks.

## WHAT STANDS

- C. Before "Discord" and "Google" under Security, "Sign-in methods", stands that company's own mark (components/auth/providerMarks.jsx, unchanged), with the gap of the sign-in form. One a row, none in the button.

## NEXT

- A (the switches, migration 267), then B (the file goes everywhere, with every promise of it), then the look, the breaker, the gates.

## RED, AND WHY

- Nothing known.

## PROOF

- `npx vitest run tests/ui/accountSecuritySection.test.jsx`
