# Create, "Designer mode": Available Services opened, before and after its insides were redrawn (SITE-PAGE CREATE Q, unit 1)

Taken 2026-12-11 at about 20:05 UTC with `../tools/shootServices.mjs`, on a local production build of each tree. The
pictures use a stand-in member (no real account), the form switched to Designer mode, 1440 wide and 900 high. In both,
the fold "Available Services" is opened, the house "Weekly market" is opened by its head, its first service ("General
trade") is pressed once, so it is forced, and its second ("Tax collection") twice, so it is excluded; the third ("Price
reporting") is left allowed. The page is scrolled so that "Weekly market" stands a little under the search field. The
search field is empty: nothing is typed.

Which tree each picture is of:
- `before-1440-services-weekly-market-open.jpg`: BEFORE, this lane at 3cad534f8 (the search built, Available Services'
  insides not yet redrawn). Each house is a band with a beige ground; its name in a small serif; "2 allowed" and
  "1 forced" are tiny tags on tinted grounds. Inside the open house, the forced service sits on a gold ground with a
  gold stripe at its left and a small gold "Forced"; the excluded one is struck through, greyed, with a small
  "Excluded"; every word of a service is small (its kind, its description, its state).
- `built-1440-services-weekly-market-open.jpg`: AFTER, this lane at f9894f8f9 (the insides redrawn on the sheet, the
  lane's tip when this seat was seated). Each house is a line across the page under a thin rule, its name in plain
  bold type, its counts in normal-size type ("1 forced" in bold), no ground. Each service is a line under a thin rule
  in normal-size type: the forced one in bold with "● Forced", the excluded one struck through with "✕ Excluded" in
  bold, the allowed one plain with "○ Allow". No gold ground, no stripe.

What is not in either picture: Institutions and Trade Dynamics (Institutions' insides are not yet redrawn on this lane;
Trade's were redrawn earlier and are in `../pictures-j-trade-open/`); a typed search; a phone (on a phone Designer
mode's constraints are not drawn, so nothing there changes). No word changed between the two trees.
