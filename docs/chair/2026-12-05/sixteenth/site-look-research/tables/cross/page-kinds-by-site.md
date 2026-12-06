# Kinds of page, site by site

`page-kinds-by-site.tsv` has one row for each of 25 kinds of page. The columns are the sites, ours first, then class 1, 2 and 3. A cell gives the capture count and ids, "absent" with a source, or "not seen". The closing columns give the share of sites that were looked at and have the page, three ways: class 1, weighted and all. They also name the counterpart set: the sites whose page does the same job as ours.

Facts, using class 1 and the weighted share:

- Every one of the 7 class 1 sites has a home page and a help page. 6 of 7 have a not-found page. Ours has none: seen by eye, a bad address (house/44) shows the Create page with no notice.
- 6 of 7 class 1 sites have a prices page. The seventh, DriveThruRPG, prices each item instead. Ours has a prices page, linked only from the footer.
- 5 of 5 class 1 sites have a shop or product page. Ours has none: its buy buttons read "Available at launch".
- 3 of 3 class 1 sites looked at keep a change log or roadmap. Ours has a roadmap and no change log.
- Only one class 1 site shows a made thing's page: World Anvil's author articles. The other examples are class 2 and 3 generators.
- No peer account page was seen, because they all sit behind sign-in.

Relevance is 1 where tables/site-weights.tsv names the kind as the same job as ours, and 0.5 otherwise. A site marked "not seen" is left out of every share.
