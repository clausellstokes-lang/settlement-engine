# Create, "Designer mode": a search opens the groups that hold a match (SITE-PAGE CREATE P, after commit 4 and the echo commit)

Taken 2026-12-11 at about 16:00 UTC with `../tools/shootSearch.mjs`, on a local production build of each tree. The
pictures use a stand-in member (no real account) and the form switched to Designer mode, 1440 wide and 900 high. In
both, "guild" is typed into "Search institutions, services and goods" and the page is scrolled so that the section
"Institutions, services and trade" starts just under the site's header. The text matches in all three folds:
Institutions says 30 matches, Available Services 23 and Trade Dynamics 3, and all three folds are open.

Which tree each picture is of:
- `base-1440-typed-guild.jpg`: TODAY, this lane at 48b27d2ed (before commit 4). Every Institutions category that holds
  a match is listed but shut (Adventuring, Crafts, Criminal, Economy, Government, Magic, Religious). To see the
  matching houses, a person presses each category in turn. Below them, Available Services' fold opens with its
  buttons; its houses, below the window, are shut in the same way.
- `built-1440-typed-guild.jpg`: BUILT, this lane at 3cad534f8 (commit 4 with the echo commit). The same categories
  stand open with their matching houses showing (Adventuring's "Multiple adventurers' guilds", then Crafts' houses,
  and so on). Further down, out of this window, every Available Services house that holds a match stands open the same
  way.

What a visitor sees change: with a text in the search, the matching groups open on their own, so the matches show
without a press on each. Each letter typed shows at once, and the groups open a moment after it (about a fifth of a
second). With no text nothing changes, and on a phone nothing changes.
