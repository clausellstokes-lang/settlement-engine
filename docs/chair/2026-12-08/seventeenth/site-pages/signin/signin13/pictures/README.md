# Today beside built: the sign-in pop-up and its three addresses (SITE-PAGE SIGNIN 13, P4)

Taken on 2026-12-11 by SITE-PAGE SIGNIN 13. Every picture is one PAIR: TODAY on the left, BUILT on the right, each at
full size (device scale 2), under its own label. Every picture was looked at before it was pushed. No side is over
8,000 pixels, so nothing was cut or scaled.

WHICH TREE EACH PANE IS OF.
- TODAY (left) is the tree this lane was cut from: commit `15a9dfd50bbe433abc132d68d9c23548e0f9990c`, the merge base of
  `lane/site-page-signin-2026-12-08` with `lane/fourth-join-2026-12-06`. It is what a visitor sees without this lane.
  NOT IN THAT TREE: everything this lane built (the plain buttons at full width, the pop-up bounded at every width, the
  pop-up's heading that follows its state, its own serif words, its Tab kept inside, and the three addresses opening the
  pop-up). The lane's earlier pictures (`../../pictures/`, `../../signin10*`, `../../signin11*`) used other trees as
  "today" (SIGNIN 10's base and the steps after it); these pairs take today from the lane's root instead.
- BUILT (right) is the lane's tip as these were taken: commit `2967f14767b9f0cd95cb722fdfd260e8df20c622` (P1 to P3 of
  SIGNIN 12 and all before). NOT IN THAT TREE: steps P5 to P9 (the three page files still exist in the source but no
  address reaches them).

Both are local production builds (`proofPages.mjs build`, the configured build). Every request that would leave the page
is answered from fixed data (the lane's stub): no real account, nothing leaves the machine; the only address typed is
nobody@example.invalid, and the refused sign-in is the stub refusing it. Made by `../tools/signin13Pictures.mjs`.
A button the pointer last pressed can show its hover colour (the pointer stays where the press was): "Back to sign in"
in the forgot-password pairs.

## The three addresses (today the page whole; built the window as it opens)

At a desk today's page is shown whole. At a phone the bottom bar is fixed and would cover the page's foot in one tall
picture, so today's page is shown as a person scrolls it: the window at the top, then the window scrolled to the end.

| pair | what changed |
|---|---|
| `address-signin-1440-900.jpg`, `address-signin-390-844.jpg` | /signin is no longer a page: the landing stands behind, dimmed, with the pop-up open in Sign In. Gone with the page: the name line "SettlementForge" above the card and the foot line "New here? Create an account" (the pop-up's "Create Account" tab does the same). The heading "Welcome back" is now the pop-up's band. |
| `address-register-1440-900.jpg`, `address-register-390-844.jpg` | /register opens the pop-up in Create Account over the landing. Gone: the name line and the foot line "Already have an account? Sign in" (the pop-up's "Sign In" tab does the same). |
| `address-reset-password-1440-900.jpg`, `address-reset-password-390-844.jpg` | /reset-password opens the pop-up in forgot password over the landing. Gone: the name line, the deck "We will email you a reset link to set a new password." and the foot line "Remembered it? Back to sign in" (the flow's own "Back to sign in" stays, now full width). |

## The pop-up in every state (opened from /about by the header's "Sign In"; the window as it stands)

| pair (each at 1440 x 900 and 390 x 844) | what changed |
|---|---|
| `popup-signin-*` | "Forgot password?" is a full-width plain button, not a bare word; the lead line is in the pop-up's serif; the fields take the paper's tint. |
| `popup-signin-refused-*` | The refusal "That email or password did not work." stands as a line with a rule under it, not in a red-barred box. |
| `popup-link-sent-*` | "Resend link" and "Use a different email" are full-width plain buttons; the message is a plain line, not a green-barred box. |
| `popup-create-account-*` | The band's heading says "Create your account" (today it still says "Welcome back"). |
| `popup-forgot-1-email-*` | The heading says "Reset your password"; "Back to sign in" under "Continue" takes the full width with a plain button's face (SIGNIN 12 P1). |
| `popup-forgot-2-question-*` | The heading says "Reset your password"; "Start over with a different email" is a full-width plain button. |
| `popup-forgot-3-sent-*` | The heading says "Reset your password"; the message is a plain line; "Back to sign in" has a plain button's face. |

| pair | what changed |
|---|---|
| `popup-signin-1440-600.jpg` (a short desk window) | Today the pop-up runs off the window at top and bottom (its heading is cut off by the header). Built, it stands inside the window, its heading whole, and scrolls inside itself. |
