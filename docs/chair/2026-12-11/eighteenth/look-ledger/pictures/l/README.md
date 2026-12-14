# L's pictures: a name that is a link, on the rebuilt Economics tab (LOOK LEDGER 13, 2026-12-13)

## What you are looking at

On the rebuilt Economics tab, the Shadow economy's paragraph names the town's "Underground network", and that name is a
link you can press. Unit L (`5e7e2a74a2`, LOOK LEDGER 7) changed how such a link is drawn. These two pictures show it old
beside new, in the app, in three states: at rest, with the mouse pointer over it, and holding the keyboard's focus.

- `l-link-1440.png`: a desk-width window, 1440 x 900.
- `l-link-390.png`: a phone-width window, 390 x 844.
- `figures.json`: the drawn style the browser reports for the link in each state (colour, weight, typeface, size,
  underline, outline), on both sides.

Each picture is taken at twice the pixel density, so a phone-width pane is 780 px across.

## What changed

- **Before (left):** the name stands out in gold and bold, underlined in a half-gold line, as the old app's links do.
- **After (right):** the name keeps the colour and weight of the sentence around it, with the look's thin hairline
  underline under it, so it reads as part of the sentence. This is how the look draws every other link.
- **Under the pointer:** neither side changes anything you can see. The pointer turns into a hand on both sides.
- **Holding the keyboard's focus:** both sides draw the same gold ring around the name, the app's own focus ring.

No word changes. Only the link's colour, weight and underline change.

## How they were taken

- **Two scratch copies of the lane at `c660967dd2`.** That is the same code as this commit's parent: the commits since
  change only notes. In both copies the dossier's Economics tab was pointed at the rebuilt tab, since the rebuilt tab is
  not live anywhere yet.
  - Old: the copy with unit L's lines taken back out of the two rebuilt tabs.
  - New: the copy as the lane holds it.
- **Each copy built and served** by the pictures seat's own tools (`lane/dossier-look-ledger-pictures-2026-12-11`:
  `ledgerApp.mjs`, `link.mjs`, `compose.py`), with the rebuild guard's `proofPages.mjs build`.
- **The owner's page** is a saved town opened from the local library under the test build's stand-in sign-in. No real
  account was used, and no request left the machine.
- **One town for both sides**: a metropolis named Ardwood, population 25,589, seed `f2-ledger-metropolis-0`. It was made
  once on the landing button's road, and the same file was given to both builds (sha256
  `621dd00d3d73dc571e5503d39c2db2848e54b538a7c8dc3e785e86e1f357a52d`). It is one of the two towns of the guard's corpus
  whose Shadow economy paragraph links a name.
- **Taken in Chromium**, with the clock and randomness held still by the browser tests' own helper and anything sticky
  hidden. The pointer state is a mouse moved onto the name. The focus state is reached by the keyboard: Shift+Tab, then
  Tab, back onto the name.

## What these pictures do not show

- The players' page. In this town it prints no such link.
- The Resources tab. No town of the guard's table prints a link there.
- A real touch on a phone, any other width, or any other browser.
