# Two buttons that promise an account, pressed: today beside built (SITE-PAGE SIGNIN 16, unit 3)

Each picture is one window twice, the left pane TODAY and the right pane BUILT, side by side with a white gap between
them. Each pane is the window as a reader sees it a moment after pressing the button, drawn at two screen pixels to each
page pixel. No real account was used: every request to the sign-in service was answered on the machine from fixed data,
as a visitor who is not signed in.

WHICH TREE EACH PANE IS OF.
- TODAY is commit `d237a0144`: this lane as SIGNIN 15 left it, before this seat's changes. Not in that tree: the two
  buttons asking for create account.
- BUILT is the tree of commit `6245e194b`, this lane with both of E-32 point 3's commits (the later commits change no
  product file). Not in it: anything after this lane, and the reset mail's hand-on (not built).
Both panes are the configured production build (`proofPages.mjs build`) of their tree; the tool is
`../../tools/accountPictures.mjs`.

## 1. "Create free account →" when the day's free generations are spent, at a desk (1440 by 900): `cap-1440-today-beside-built.png`

On Create (/create), after a visitor without an account has used the day's free generations (the browser's own counter,
set before the page loaded). TODAY: the pop-up opens at "Welcome back", in sign in. BUILT: the same pop-up opens at
"Create your account", with its two password fields and "Create account". In both the address stays /create and Create
stands behind the pop-up. No word on the button or in the pop-up changed; only which of its two forms it opens.

## 2. "Save this town. Free account →" under a fresh generation, on a phone (390 by 844): `save-390-today-beside-built.png`

On Create, a town forged in the browser by a visitor without an account, then the save button under it pressed.
TODAY: "Welcome back", in sign in. BUILT: "Create your account". The address stays /create in both. What stands behind
the pop-up differs between the panes only because each forge rolls a new town and the page scrolls to the button: it is
not a change of this lane.
