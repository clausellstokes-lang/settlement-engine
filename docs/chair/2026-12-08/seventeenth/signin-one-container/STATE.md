# SIGNIN ONE CONTAINER 1: the census and the plan (MEASURE seat; no product file changed)

`git rev-parse HEAD` at seating: **`d19051166703993526e8182352986688af2b4f1e`** (the sign-in lane's tip, as expected). Branch
`lane/signin-one-container-2026-12-09`, made from it. Seat: SIGNIN ONE CONTAINER 1, a MEASURE seat of the seventeenth
chair, from 2026-12-09 03:06 UTC. The pick under measure (the chair's, the owner's to strike): THE POP-UP is the one
container for sign in, create account and forgot password; /signin, /register and /reset-password stay valid and open
the pop-up over the landing page; set a new password, verify email and email confirmed stay pages.

## WHAT COULD OVERTURN THE PICK (plainly, as found)

1. NOTHING FOUND SO FAR OVERTURNS IT. Every flow of the three runs inside the pop-up today (the panel switches state in
   place there), and no return from Google, Discord or a sign-in link lands on /signin or /register: they land on the
   site's root (`src/lib/auth.js:312`, `:365`; `src/lib/authSecurity.js:121`).
2. A PREMISE CORRECTED: CREATE ACCOUNT HAS NO SECURITY QUESTIONS. The form is email, password, confirm password and one
   button (`AuthPanel.jsx` signup mode); `SecurityQuestionsFields.jsx` is imported by the Account page's recovery section
   alone (`src/components/account/AccountRecoveryQuestionsSection.jsx:28`). The "long form on a phone" is the shortest of
   the three. This weakens the strongest argument against the pick.
3. ONE ADDRESS IS A MAIL'S LANDING, AND IT IS BROKEN TODAY EITHER WAY: `/reset-password`. The Account page's "Reset via
   email instead" (a signed-in member, `AccountSecuritySection.jsx:169`) sends the service's reset mail with
   `redirectTo: <origin>/reset-password` (`src/lib/auth.js:171`). The link opens a recovery session, so the reader arrives
   SIGNED IN on /reset-password, where today the page shows the forgot-password email step (it never offers a new
   password: only `/set-new-password` reads the recovery event). Under the pick the address opens the pop-up, which the
   shell shows only to a signed-out visitor (`App.jsx:886`), so the reader would see the landing page alone. Neither
   works; the pick makes it no worse in kind, but the build must not pretend this address is only typed. The cure (for
   the owner's word, not the build's): point that `redirectTo` at `/set-new-password`, the page made for it (its
   allow-listing on the hosted service cannot be read from here).
4. TO BE MEASURED (unit D): the pop-up on a desktop has NO height bound and hides its overflow (`AuthModal.jsx`: `overflow:
   'hidden'`, the `maxHeight: 90dvh` and the body's scroll apply only when `isMobile`). A short desktop window may cut
   its lower controls off with no way to reach them.

## A. EVERY WAY IN, TODAY (a search of `src`, read at `d19051166`)

THE POP-UP is one mount (`App.jsx:886`, `authModalOpen && authTier === 'anon'`), opened by the store's
`setAuthModalOpen(true)`. It always opens on sign in ("Welcome back", tabs Sign In / Create Account), whatever the
control said; a success closes it and leaves the reader where they were (`onAuthed = onClose`): no `?next=`, no move.

| # | control (words) | where the reader is | opens | what a full page would take from their screen |
|---|---|---|---|---|
| P1 | the header's "Sign In" (`App.jsx:646`, ArrowHeader account chip) | any page, signed out | pop-up | the page they are on (a half-made settlement, an article, the map) |
| P2 | the landing's secondary hero button (`HomeLanding.jsx:159`, AppViews `home`) | the landing `/` | pop-up | the landing |
| P3 | "Create free account" in the hero's at-cap note (`HomeHero.jsx:465`) | /create, empty wizard (WizardEmptyState) | pop-up (on sign in, not on create account) | the wizard |
| P4 | the hero note's inline sign-in link (`HomeHero.jsx:541`) | /create, empty wizard | pop-up | the wizard |
| P5 | the anonymous tier teaser's gold button (`AnonTierTeaser.jsx:122`, inside HomeHero) | /create, empty wizard | pop-up | the wizard and the teaser they were reading |
| P6 | "Sign in" on the wizard's refusal notice (`GenerateWizard.jsx:466`) | /create, after a refused roll | pop-up | the refusal and the wizard's state |
| P7 | Save to Library (`SaveToLibraryButton.jsx:106`, stores a pending save first) | /create, a generated settlement | pop-up | THE UNSAVED SETTLEMENT (the pending intent survives a reload by design, the screen does not) |
| P8 | the create-account rung of Buy this dossier (`BuyThisDossier.jsx:131`, `onSignIn` given) | /create, a generated settlement | pop-up | the unsaved settlement |
| P9 | the pricing moment card's sign-up/unlock (`PricingMomentCard.jsx:121`, mounted once at `App.jsx:1038`) | wherever the moment fires | pop-up | the page under the card |
| P10 | "create account" after a single-dossier purchase (`AppViews.jsx:224`, `onSignUp`) | /checkout/success | moves to /create, then pop-up | (it already leaves the page) |

THE PAGES:

| # | control or road | where the reader is | goes to | `?next=` |
|---|---|---|---|---|
| G1 | the auth guard's bounce (`App.jsx:417`, `navigate('signin', {replace})`) | a guarded view signed out: ONLY `/account` is `guard: 'auth'` (`routes.js:93`) | /signin | `?next=%2Faccount`, and the page names the reason above the form (SignInPage's refusal line) |
| G2 | the Compendium's custom-content gate "Sign in" (`CustomContentGate.jsx:68`) | /compendium, custom content, signed out | /signin | none (the reader is not brought back) |
| G3 | the Library's save meter "Sign in" (`SaveQuotaMeter.jsx:133` via `SettlementsPanel.jsx:775`) | /settlements, signed out | /signin | none |
| G4 | the map palette's locked gate (`SettlementPalette.jsx:176` to `RealmLockedGate.jsx:160`) | the world map, signed out | /signin | none |
| G5 | the Realm's locked gate, desk and phone (`useRealmInspector.js:268` `handleSignIn`, through `WorldMap.jsx:774` RealmMobileGate and RealmDashboard) | the world map, signed out | /signin | none |
| G6 | Buy this dossier's create-account rung with no `onSignIn` (`BuyThisDossier.jsx:131`, `window.location.assign`) from `DossierActionBand.jsx:79` and `SettlementDetailActions.jsx:83` | a dossier or a saved settlement's page | /signin, A FULL LOAD | none |
| G7 | "Sign in to write a letter" (`RequestChairLetter.jsx:36`, a plain `<a href>`) | /founders, signed out | /signin, a full load | `?next=%2Ffounders` |
| G8 | /signin's foot "Create an account" (`SignInPage.jsx:96`) | /signin | /register | dropped |
| G9 | /signin's "Forgot password?" (`AuthPanel` `requestMode('reset')` to `AUTH_MODE_VIEW`) | /signin | /reset-password | dropped |
| G10 | /register's foot "Sign in" (`RegisterPage.jsx:50`) and its verify step's "Back to sign in" | /register | /signin | dropped |
| G11 | /reset-password's foot "Back to sign in" (`ResetPasswordPage.jsx:31`) and the flow's own "Back to sign in" (email step, sent step) | /reset-password | /signin | dropped |
| G12 | New password's foot link to sign in and its "ask again" (`SetNewPasswordPage.jsx:130`, `:176`) | /set-new-password (a mail page) | /signin, /reset-password | none |
| G13 | Verify email's and Email confirmed's "Back to sign in" (`VerifyEmailPage.jsx:64`, `ConfirmEmailPage.jsx:85`) | /verify-email, /confirm-email (mail pages) | /signin | none |

Not a way in, though it reads like one: `HeraldGazetteer.jsx:223` `setView('register')` is the gazetteer's own local
view state ("Register / Table / Compared"), not the route. `ChroniclePanel.jsx` names AuthModal only in a comment (line
125, its focus contract); I found no sign-in control in it, so the chair's "Chronicle panel" is not confirmed by the code.
The page's two refusal lines say where `?next=` is honoured: only G1 and G7 carry one.

OUTSIDE A CLICK ON THE SITE (read only; the hosted project never touched):

| where | names | what |
|---|---|---|
| `src/lib/auth.js:171` | `/reset-password` | the reset mail's `redirectTo` (the Account page's "Reset via email instead", `AccountSecuritySection.jsx:169`). See the top, finding 3 |
| `supabase/functions/auth-recovery/index.ts:78`, `:450` | `/set-new-password` | the forgot-password flow's mail (after the security question) lands on the New password page, not on the three |
| `src/lib/auth.js:312`, `:365`; `src/lib/authSecurity.js:121` | the origin `/` | the sign-in link, Google and Discord, and the email-change mail return to the root, never to the three |
| ConfirmEmailPage header | `/confirm-email` | the sign-up confirmation's landing (`emailRedirectTo`, threaded from the store) |
| `supabase/config.toml:154`, `:156` | `127.0.0.1:3000` | the local service's site URL and redirect list: no path of the three; no custom mail template is enabled (the template sections are comments) |
| `public/robots.txt:17-19` | all three | `Disallow` |
| `src/lib/seo.js:125` | all three | `NOINDEX_VIEWS` (with set-new-password); the sitemap (`scripts/generate-sitemap.mjs:89`) leaves them out, and `public/sitemap.xml` holds none |
| `src/lib/routes.js:153-155` | all three | the route rows (titles "Sign in", "Create your account", "Reset your password") |
| `src/copy` | none | no copy string spells an address of the three |

COUNTS: the pop-up has 10 ways in (P1 to P10); the pages have 7 roads from outside the family (G1 to G7) and 6 inside it
(G8 to G13); outside a click, 1 mail lands on one of the three (`/reset-password`).
