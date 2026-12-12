# Create, "Designer mode": a search typed from deep in a long open list, before and after (SITE-PAGE CREATE T, cure (e))

Taken 2026-12-12 at about 12:37 UTC with `../tools/shootWindow.mjs`, at 1440 by 900, on a production build of each tree.
A stand-in member (no real account), the form in Designer mode, "Available Services" opened and every house expanded
(the section's longest list, about 66,000 pixels), the page scrolled six tenths of the way down that list, then "temple"
typed into the section's one search field (held at the top of the window) a key at a time. The page is pictured where
it then stands, the pointer off the form.

`before-above-after-1440-window-temple.png` holds two pictures, one above the other, divided by a dark bar:
- ABOVE, BEFORE: this lane at 2c67e01da. The search leaves three matching services, but the list above has shrunk and
  the page has dropped to its own end: under the field are only Trade Dynamics' line ("No matches"), the settings card
  and the footer. Nothing that matches is on screen; a person must scroll up about a thousand pixels to find it.
- BELOW, AFTER: this lane at 7e3b3f88b (cure (e)). The page has moved up once, so the sections stand just under the
  field: Institutions ("No matches"), then Available Services ("3 matches") with its two houses, Cathedral and Parish
  church, open on the services that match.

Not in the pictures: the page never moves while something that matches is already on screen, never twice for one text,
and never before the typed letter is drawn (the browser case `e2e/create-search-echo.spec.js` (4) holds all three);
clearing the search leaves the page where the move put it, not at the depth the person typed from.
