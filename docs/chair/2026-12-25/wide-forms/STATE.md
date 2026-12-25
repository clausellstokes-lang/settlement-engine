# WIDE FORMS: every page with a form, fitted to the wide paper

Lane `lane/wide-forms-2026-12-25`, cut from `lane/wide-pages-2026-12-25` at 95145dedf6.

The order: the forge page's first screen and its long form (Builder mode), the pages that add or edit a thing in a
settlement, Account, sign-in and sign-up, Support, Messages. Explaining lines and fields for long text run the paper's
full length in one column; a field for a short choice is as wide as what it holds needs; no page gets more columns than
it had before 2026-12-25 (commit e604dbd5d4).

## What stands

Nothing yet: the lane is opened, the pages are being measured.

## What is next

1. Measure every page of the order at the widths of the law, and list what stops short, what is cut off, what overlaps.
2. Take away or fit the caps (siteGrammar.css, createForms.css, accountMail.css, signinSheet.css, editKit*.css).
3. Set the tests that name the old widths to the new law; add the browser test.

## What is red and why

Named at the base in the order, not yet looked into: tests/components/createFormFrame.test.jsx (two cases, "Place in
Region") and tests/components/createFirstOneControl.test.jsx (two cases, the sample towns' names).

## New words for a reader

None.
