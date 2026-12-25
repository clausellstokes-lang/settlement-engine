# JOIN 7: all lanes into one copy

Branch lane/join-7-2026-12-25, cut from lane/last-checks-2026-12-25 at 9b75f00afb. No pull request, by the order.

## The lanes that are in

| Lane | Head merged | What clashed | How it was settled |
|---|---|---|---|
| wide-pages | 95145dedf6 | nothing | |
| wide-site | 9c11dc6b28 | generate-wash-outlines.mjs, wash-home.css | both wants kept: wide-site's deals (forge 6, commons 3) and `footOf`. Read at 1440, 1920 and 2560 px the first sheet's foot still ran 207 px and the second's 261 px, so both have a foot of their own too (3rd and 2nd deal: 148 and 182 px at the most). The css is the generator's. |

## Cures that are the join's own

- d. e2e/paper-edge-straightness.spec.js: the floor of the fade is 50 px.

## What is next

The other lanes, in the chair's order: wide-forms, wide-text, wide-compendium, chair-tests, visit-tests, guidelines, import-cut,
support-pictures, what-changes, site-search, cards-true, saved-on-create; then the look at the site (first half).

## What is red and why

Nothing of the join's own is known yet. The reds that stood before are in docs/chair/2026-12-25/guidelines/OLD_REDS.txt (on lane/guidelines-2026-12-24).

## Places where two lanes said the same thing in different words

None yet.

## Sentences proposed to the chair

None.
