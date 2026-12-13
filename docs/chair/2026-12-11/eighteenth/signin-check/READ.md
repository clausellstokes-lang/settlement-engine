Read at `0cc33a9a90f4712d056e393943d758713f75b584`, the sign-in lane's tip at SITE-PAGE SIGNIN 17's close, by SIGNIN CHECK 1 (a reader of the nineteenth chair, seated at 15:57 UTC on 2026-12-13).

# SIGNIN CHECK 1: the sign-in pop-up, read as a person meets it

HOW IT WAS READ. A production build of the tip (`vite build --mode e2e` with the dummy service address, served by
`vite preview`), in the container's Chromium, every request to the sign-in service answered in the browser from fixed
data by a harness of this seat's own: no account, nothing left the machine. Old beside new: the lane's base `15a9dfd50b`,
built the same way. The lane's arms and 23 plants ran in a scratch worktree on the configured dev server (22 by a helper
of this seat, the 23rd by the seat); the field table ran on a configured production build of the tip. Probes, plants
and builds stayed in scratch; none is pushed.

## THE VERDICTS

| row | verdict | what was run |
|---|---|---|
| G1 | HOLDS in the ordinary case; DOES NOT HOLD after G7's leftover flag | a probe of my own, not pushed: each address at 1440 x 900 and 390 x 844 opens the pop-up over the landing in its form, closed it stands on /home, a member is sent on; the lane's arms `SIGNIN 12 step 3` and `SIGNIN 14 P5` green. In G7's sequence the sign-in address shows "Create your account" when a button asked for it before (below) |
| G2 | HOLDS for what is sent and for the pop-up's controls; the method's limits below | the field table (`tools/fieldTable.mjs`, 1440) against `part0/fieldTable-base-1440.json` by `tools/fieldTableRows.mjs`: the pop-up's controls, its Tab order (one lap), the leads and the three mail pages EQUAL; `signinWays` DIFFER, every one of the seven ways sending EQUAL; the presses DIFFER against a base file that holds none, and against `part0/fieldTable-base-1440-presses.json` the pop-up's are EQUAL and the mail pages' differ for the ruled reason (E-19 point 4) |
| G3 | HOLDS | a probe of my own, at an address and by a button: the dialog is named "Welcome back"; 25 Tabs and 25 Shift+Tabs, none left it; four points behind it all fall on the dim ground; a refused sign-in is said as an alert ("That email or password did not work."); Escape, Close and the dim ground close it; the focus goes back on the button, or at an address on the landing's main region at /home. A FACT: nothing behind carries a hidden or inert mark; a screen reader is kept out by the dialog's own `aria-modal` alone |
| G4 | HOLDS | a probe of my own: the Library's "Sign in" and the Guide's "Create a free account" open over their page, the address unchanged; closed, the reader stays; a sign-in made there leaves them there, signed in. The Compendium's card stands behind a shut door: read at the component, its arm `signinRoadsInPlace` green |
| G5 | HOLDS in the ordinary case; "an address shows its own form first" is NOT PROVEN (G11, P2) | my walk and the arms `SIGNIN 15 P7 G14` (a) to (d) and `SIGNIN 16` |
| G6 | HOLDS | my walk of eleven live openers (rows 2, 4, 5, 6, 8, 11, 12, 14, 15, 17, 18): each reaches the form its words promise. The save door and the cap's button recorded frame by frame (a mutation and animation-frame recorder): the heading goes from none to "Create your account", no frame of sign in. Row 3, the wizard's refusal: no road found; at the cap the wizard's "Forge a draft" is not shown to a person with no account, and the arm reaches it through the development store. The fact of E-47 point 2: FOR THE OWNER below |
| G7 | DOES NOT HOLD (its purpose; its letter holds) | a probe of my own, two tabs of one browser, at the tip and at the base: the table below |
| G8 | HOLDS | a probe of my own: an opening that asks for create account adds or changes no storage key and no stored value names the form; `git diff 15a9dfd50b HEAD -- src/App.jsx`: six lines changed, none added, all of SIGNIN 12 step 3 as STATE declares (the import, the two backgrounds, the top room, the mount, `address` in place of `isMobile`) |
| G9 | HOLDS | eleven `next` values of my own, for a sign-in made at the address and for a member arriving: none sent anyone off the site. A finding beside it was sent to the chair by message (COMMON point 7) |
| G10 | HOLDS | a probe of my own: the Account page's reset mail's arrival at /reset-password goes on to "Set a new password", two fields, no pop-up; once set, the success line, then /signin with "Your password is set. Sign in with your new password.", no session left, one sign-out `POST ?scope=global`. Without a recovery (a member at /reset-password; a marker with no token; the marker in the query): /create; at /set-new-password, signed in or not: its no-session state. The short pages: the census below; the arms `SIGNIN 17 unit 1` and `unit 2` green |
| G11 | the arms bite for most rows; NOT PROVEN for G1's "whatever was asked for before", G2 (a field's autocomplete, the fields' order), G9, G10's "nowhere else" beyond the three forms at their addresses, and G7's purpose | 23 plants: the table below |

The lane's arms at the tip: `e2e/signin-one-container.spec.js` 84 passed, `e2e/signin-escape-and-new-password.spec.js` 10
passed (94, as the lane says); `tests/design/signinSheet.test.jsx` 19, `tests/components/signinRoadsInPlace.test.jsx` 1,
`tests/ui/authModalAskedForm.test.jsx` 5, `tests/components/signinPromisesAccount.test.jsx` 3: all passed, none failed.

## G7: THE LEFTOVER FLAG (sent to the chair at once)

| step | tip | the lane's base |
|---|---|---|
| tab A: a button opens the pop-up (the header's "Sign In", or the Guide's "Create a free account"); the person signs in in tab B (the mailed sign-in link lands in a second tab so) | A's pop-up goes; its open flag stays set | the same (the header's) |
| the person signs out in tab B | tab A shows the pop-up unasked; after the Guide's button, in create account | the pop-up unasked (the header's) |
| or signs out in tab A (the Account page) | /signin?next=/account shows the pop-up; after the Guide's button it reads "Create your account" at the sign-in address | the /signin page, in sign in |
| signs in from that pop-up | lands on /create | lands on /account |

By reading: the flag is cleared only by the pop-up's own close or success; a sign-in made in another tab reaches this
tab through the client's tab sync and clears nothing. And the pop-up reads its address's form and its `next` once, when
it mounts: mounted by the leftover flag before the guard sends the person to the address, it keeps the old form and the
old `next`. Old in kind for the header's button; with the lane the asked form rides along, the address shows the wrong
form and the person lands on Create. No arm opens two tabs. NOT BUILT: a cure is the chair's to rule.

## G11: THE PLANTS (each restored, the file's sha256 equal before and after)

| plant | row | arms red? |
|---|---|---|
| P1 the address's form dropped | G1 | yes, 7 (`SIGNIN 12 step 3`, `SIGNIN 14 P5`) |
| P2 the form asked for read before the address's | G1, G5 | NO: `G14` (c) closes the pop-up, which clears the form, before the address opens |
| P3 a member at an address not sent on | G1 | yes, 5 |
| P4 a field given an autocomplete value | G2 | NO (both specs and 29 unit files green); the field table would show it, and it is no gate |
| P5 the email and password fields swapped | G2 | NO (the same) |
| P6 Tab no longer kept in | G3 | yes, 3 |
| P7 the dim ground no longer closes | G3 | yes, 1 |
| P8 the dialog's name lost | G3 | yes, 3 |
| P9 an error no longer said as an alert | G3 | yes, 5 |
| P10 the focus not given back | G3 | yes, 9 |
| P11 the Library's road travels again | G4 | yes, 3 |
| P12 the form asked for sticks | G5 | yes, 3, and 3 unit |
| P13 the cap's button asks for nothing | G6 | yes, 1 |
| P14 the save door asks for nothing | G6 | yes, 1 |
| P15 the signed-in guard taken out | G7 | yes, 1 unit (the letter only; no arm sees the purpose) |
| P16 the asked form stored | G8 | yes, 1 |
| P17 the refusal of a `//` address dropped | G9 | NO lane arm (94 green); the older `tests/lib/routes.test.js` reds |
| P18 the reset mail's hand-on taken out | G10 | yes, 3 |
| P19 New password opened without the mail | G10 | yes, 5 |
| P20 no sign-out everywhere after the new password | G10 | yes, 2 |
| P21, P22 the centring let onto the pop-up | G10 | void: their selectors matched nothing (a fault of the plants) |
| P23 the centring let onto the forgot flow's question step (a selector that matches) | G10 | NO: `SIGNIN 17 unit 2` 26 green |

## THE SHORT PAGES (G10), BY BOXES

Unit 2's product change is one rule of `src/styles/signinSheet.css` (`git diff --stat d0f673375 HEAD -- src`: that file
alone), so old beside new is the tip with that rule taken off in the page beside the tip as built.
- NOWHERE ELSE: 18 pages and four later states of the pop-up (forgot password's question and sent steps, the mailed link
  sent, create account's "check your inbox"), each at 1440 x 900 and at 390 x 844, the rule loaded in all 44: no element
  matches it, and with it taken off no element's alignment or box and no line of words moves.
- THE SHORT PAGES (New password ready and with no reset session, Verify email expired, Email confirmed and failed, at
  both widths): what moves is the name line, the heading, the line under it or the prose, a notice's words (its box
  stays), the help line and "Back to sign in"; no field and no button moves.
- THE FIELD LABEL (the seating message's point): no short page prints a label (0 on every one); New password's two fields
  carry their names inside as placeholders, which go when a person types, and which are given to a screen reader as each
  field's name ("New password", "Confirm new password"). G10's sentence "a field's label stays over its field's left
  edge" has nothing to bind on today, and the arm's label check passes over none.

## THE SEATING MESSAGE'S TWO POINTS

(a) THE ORDER. Were the store's tier to change before the recovery event, the effect would run with the latch unset and
send the person to /create (or `next`), signed in by the reset link's session and never asked, as before SIGNIN 17; it
would not run again when the latch was set later (it hears the view, the tier and the loading flag only). An arm sees
that end: P18 (the hand-on out) reds three cases. By reading, timing cannot flip the order: the client queues the
recovery event on a zero-delay timer before it hands the session on, the tier waits on a profile read over the network
after that, and the store does not persist the tier.
(b) THE FORGOT FLOW'S LATER STEPS, read by boxes in the census above: nothing moves. They are held by the rule's scope and
by no arm (P23).

## MY PROBES

| probe | what a person meets | a fault? |
|---|---|---|
| a wrong password and an unknown address | sent to the chair by message (COMMON point 7) | |
| a slow answer, the button pressed three times | one request; the button reads "Working..." | no |
| a slow answer, Enter pressed three times in the password field | three sign-in requests | yes, and the same at the lane's base (the Enter key does not ask whether a request is under way); not the lane's |
| Back and Forward with a button's pop-up open | it stays open over the page before, and again after | as before the lane |
| Back, Forward and reload at an address reached in the site (Verify's "Go to sign in") | Back: the mail page, no pop-up; Forward and reload: the pop-up in sign in | no |
| reload with a button's pop-up open | gone | no |
| opened in one form, closed, opened by another opener | the second opener's form | no |
| the three forms at 390 x 844 and 1440 x 900 | inside the window, the last control in reach, no sideways scroll | no |
| a 309-character address; a pasted password with spaces | sent whole and as typed; nothing overflows | no |
| the leftover flag | G7 above | yes |

## THE CHAIR'S RULINGS

- E-11: (i) sound, the walk wraps and my probe stays inside 25 of 25; (ii) not read (the retired rows' table); (iii)
  holds, `src/App.jsx` has six changed lines and none added (its "five edited lines" leaves out the import); (iv) not read
  beyond E-19 point 3.
- E-19 point 4: sound as a guard against a new difference, but blunt: comparison (b) is against a reading made on the
  lane, so a row that already differs can no longer show a difference from before the lane.
- E-29 point 6: the reason given is one of three. `signinWays` differs by the retired create-account way, and also
  because it reads its notes from `main`, which at the tip is the landing (the refusal line now prints inside the pop-up,
  which the row does not read), and because "forgot password" now changes the pop-up's form in place where the page went
  to /reset-password. What each way sends is EQUAL.
- E-24 point 4: (a), (b), (d) and (e) hold; (c) holds in the ordinary case but not after the leftover flag, and no arm
  would see (c) break (P2).
- E-32 point 2: (i) holds as written but is blunt: it stops a flag being set while a person is signed in, not a flag set
  before a sign-in made elsewhere, so "no pop-up ever appears that nobody asked for" does not follow from it (G7). (ii)
  holds. (iii) the column read. Point 3 holds (my walk). Point 5 holds (the two recorded walker outputs are gone from
  `signin14/`).
- N-51 point 5 (read before this close; the nineteenth chair's ruling on G7): sound, with one precision for the
  builder's brief. The pop-up can already be showing when the address changes under it (the guard's move in G7's
  sequence; Back or Forward): that change must count as a showing, or the old form and the old return stay.
- THE FIELD TABLE'S METHOD (G2): it compares the pop-up opened from Create with the base's pop-up, and the sign-in ways
  at /signin; it reads no value, no width but 1440, no address's own pop-up (those rows retired with the pages), not
  where a success leads, and not whether Tab wraps or leaves after one lap. The create-account and reset forms are
  compared with the base's pop-up, not with the base's pages. No field of the forms carries an autocomplete value,
  at the base as at the tip.

## FOR THE OWNER

WHAT WORKS. The three sign-in addresses open the sign-in box over the front page, each in its own form; closing it leaves
you on the front page; someone already signed in is taken on. From the Library and the Guide the box opens where you
are, and closing it or signing in leaves you there. Every button that promises a free account opens "Create your
account"; every "Sign in" opens sign in. The keyboard stays inside the box; Escape, the cross and a click outside close
it; a wrong sign-in is announced. It fits a phone and a desk. The Account page's reset email now asks for a new password,
then signs the account out everywhere and brings you to sign in. On the three pages an email leads to, the heading and
the lines stand in the middle, and nothing else on the site moved.

WHAT DOES NOT. If you open the sign-in box and then sign in in another tab (the emailed sign-in link does exactly that),
the box comes back by itself when you later sign out. If the button you pressed was one of the "free account" ones, it
comes back as "Create your account", even at the sign-in address, and signing in from it takes you to Create instead of
back to your Account page. Before the lane the header's button already brought the box back; the rest is new.

WHAT YOU MIGHT NOT EXPECT. Pressing Enter several times while a sign-in is slow sends several sign-ins (as before). The
"Create your account" form offers no Google, Discord or emailed link: a new visitor who presses "Create free account →"
or "Save this ... Free account →" meets email, password and confirm password, with the "Sign In" tab one press away
where those ways are (E-47 point 2). Pressing Back with the box open keeps it open over the page before (as before). No
field gives a password manager an autocomplete hint (as before).

## WHAT I DID NOT READ

The lane's STATE whole (only SIGNIN 12 to 17 by search, with the openers' tables); the measure's own STATE; the start
files of SIGNIN 13 to 16 whole (12's whole); E-11 (ii)'s retired rows' table; the lane's spec whole (its helpers and the
describes of step 3, SIGNIN 16 and SIGNIN 17 read; every describe run); the unit tests the lane added (run, not read);
the tools other than the field table's two (whose headers a helper read for the run); the lane's pictures. Not walked in
a browser: the Compendium's card, the purchase page's and the dossier ladder's openers (shut doors), the Realm's and the
map's roads (tabled). Nothing of the hosted sign-in service: fixed data only.
