# Two sign-in roads, pressed: today beside built (SITE-PAGE SIGNIN 15, P7)

Each picture is one window, the left pane TODAY and the right pane BUILT, side by side with a white gap between them.
Each pane is the window as a reader sees it a moment after pressing the button, drawn at two screen pixels to each
page pixel. No real account was used: every request to the sign-in service was answered on the machine from fixed
data, as a visitor who is not signed in.

WHICH TREE EACH PANE IS OF.
- TODAY is commit `a6cbe3da9`: this lane as it stood before P7's roads, plus P7's first road (the Compendium's), which no
  visitor can reach in this release because the custom content page is closed. So for these two roads it is what a
  visitor meets today on this lane. Not in that tree: the Library's and the Guide's roads as built.
- BUILT is commit `aad3dc384`, this lane with all three roads built (the commit that added the Guide's road).
Both panes are the configured production build (`proofPages.mjs build`) of their tree; the tool is
`../../tools/roadPictures.mjs`.

## 1. The Guide's "Create a free account", at a desk (1440 by 900): `guide-1440-today-beside-built.png`

Pressed on the Guide (/about/guide), in "The living world", on the ladder of accounts.
TODAY: the reader is taken to the landing page; the address becomes /register, and the pop-up opens over the landing in
create account. The Guide is gone. BUILT: the same pop-up, in create account, opens over the Guide itself; the address
stays /about/guide, and closing it leaves the reader where they were on the Guide.
What changed: only what stands behind the pop-up and the address. The pop-up and its words are the same.

## 2. The Library's "Sign in", on a phone (390 by 844): `library-390-today-beside-built.png`

Pressed on the Library (/settlements), on the strip "Sign in free to save up to 3 settlements".
TODAY: the reader is taken to the landing; the address becomes /signin and the pop-up opens over the landing in sign in.
BUILT: the same pop-up opens over the Library; the address stays /settlements. On a phone the pop-up covers almost the
whole window, so the difference shows only at its edges: behind it the Library's list (a sample town's row shows at its
foot) and, in the bottom bar, LIBRARY lit as the page the reader is on; today the landing's map is behind it and no tab
is lit. Closing it, or signing in, leaves the reader in the Library.
What changed: what stands behind the pop-up and the address. The pop-up and its words are the same.
