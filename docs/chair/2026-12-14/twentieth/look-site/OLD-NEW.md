# LOOK SITE 1: OLD AND NEW, IN WORDS

## Unit 1: the shared button

What changes for a person: every button on the site's pages (Home, Create, the Library, the Gallery, the Guide, the
account's pages and the rest) has square corners instead of slightly rounded ones. Its words, colours, size and what
it does are as before. Inside the Realm map (closed today) and on the launch skin's purchase buttons the corners stay
rounded.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Read from the old and the new markup: the one style value
`border-radius` moves from 4px to 0px on the shared button outside the map's subtree and the launch skin; no
attribute, word, handler or other style moves.

## Unit 2: the Library's sample card

What changes for a person: on the Library's three sample cards the word "Sample" is printed in small spaced capitals
beside the town's name instead of inside a pale gold pill, and the gold stripe down the card's left side is gone; the
card keeps its thin outline. The picture, the name, the line about the town, its tags and the "Visit" button are as
before.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Read from the old and the new markup: the mark's span loses its
fill, border, padding and rounded corner and its ink goes from gold to the secondary ink; the card loses its left
border of 3px gold; no word, control or handler moves.

## Unit 3: the Gallery

What changes for a person: the Settlements / Maps / Campaigns switch is three square buttons side by side, the chosen
one dark with light letters, instead of a rounded pill with a raised white chosen part. The filter's choices (size,
terrain, magic, culture, prosperity) are square, the chosen ones dark with light letters and bolder, instead of gold.
The number of chosen filters beside a group's name is a plain number, not a gold bubble. The "0 public settlements"
line sits in a square box with no shadow.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Read from the old and the new markup: each control keeps its
role, its pressed state, its words and its handler; only corners, fills, shadows, ink and weight move.

## Unit 4: Home

What changes for a person: on Home's demonstrations below the first screen, the cards, panels, chips and the map's
labels have square corners and no shadows. The small labels over each stop of the road ("Forge", "The voice", "The
Realm", "The commons", "Set out") and the gold "Cartographer" mark are printed as spaced capital words instead of
inside pills, and the two ties between towns under the chronicle are words in their colour instead of pills. The
chosen tab in the sample dossier is underlined by a rule as before. The small round dots on the road and on the map
stay round, without their shadow. The "Draft", "Raw", "Narrated" and "Population" badges are shared parts another lane
holds and are unchanged.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Read from the old and the new markup: no word, link, button,
handler or element moves; only corners, shadows, fills and borders of the boxes and labels named, and the tab's
underline drawn as a border instead of an inset shadow.

# LOOK SITE 2: OLD AND NEW, IN WORDS

## Unit 2a: the account's pages

What changes for a person: every box on the account's pages (Profile, Security, Subscription, Messages, Support, Data,
Preferences) has square corners. The four switches under Privacy and analytics are square, the bar and its sliding
block; they turn on and off as before.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Read from the markup: the card loses its 12px corner; each
switch's track its 12px corner and its knob its round; role, name, state, press and colours unchanged.

## Unit 2b: a saved settlement's list in the Library

What changes for a person: the search, the sort and the strip around them have square corners. On each saved row the
small clock before the date is gone, and so is the coloured dot before the health word ("Strained"); the word keeps
its colour.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: the dot gave the band's colour a second, larger mark beside the word;
the word now carries the colour alone. Nothing else.

## Unit 2c: the purchase's sheet

What changes for a person: the small icons before "Narrative credit packs", on each pack and before an error line are
gone. Every pack, figure, price, mark and line stays.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none.

## Unit 2d: an icon-alone control prints a word

What changes for a person: where a control was only a symbol, it now says a short word: "Edit", "Save" and "Cancel"
for the profile's name; "Show" and "Hide" at the end of a password field; "Close" on the sign-in's and the purchase's
sheets; "More" on a Library row; "Clear" in the Library's search once something is typed. Each does exactly what it
did, and a screen reader hears the same name as before. Once a password is shown, its text no longer runs under the
"Hide" control.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: "Cancel" on the profile's name was drawn in red; it is now in the quiet
ink like its neighbours. Nothing else.

# LOOK SITE 3: OLD AND NEW, IN WORDS

Read from the old and the new markup of each part and from one mounted walk of each in the browser (signed in by the
mock key where a page needs it). The proof pictures are of the new form only (T-32 point 3), in the site's own faces.

## Unit 3: the Library's list

What changes for a person: on a saved settlement's row, "Open" is an underlined word in the page's ink, a little larger
than "More" beside it, instead of a small blue box. A settlement saved but not yet made canon reads "Saved" in the
Status column (and in the phone's folded line) instead of "Draft". The search field stands on the page's paper instead
of white. Picture: `pictures/s3-u3-library-1366.png`.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. "Open" keeps its spoken name, its press, its disabled state and
its place; the phase filter "Drafts" and the stored phase are as before; the search's hairline, its typing and "Clear"
are as before.

## F1: the Library's search

What changes for a person: once something is typed in the Library's search, the browser no longer draws its own small
blue cross inside the field beside the word "Clear"; "Clear" alone clears. Picture: the same, with "Var" typed.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: the browser's own cross cleared the field with a click, as "Clear" does;
the word stays and does the same. The field is still a search field to a screen reader.

## F2: the password field's reveal

What changes for a person: "Show" and "Hide" inside the password field no longer stand on a grey tile when the pointer
is over them or after a tap on a phone; the word stays on the field's own ground. Picture:
`pictures/s3-f2-signin-390.png`, the password shown, "Hide" at the field's end.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: the grey tile under the pointer was the only change a mouse saw on
hovering the word; the pointer's hand and the keyboard's focus ring are as before.

## F3: the account's "Sign out"

What changes for a person: "Sign out" at the foot of the account's page is a small quiet button as wide as its words, in
plain ink on the paper, instead of a red bar across the whole page. It signs out as before; red is left for deleting.
Picture: `pictures/s3-f3-account-1366.png`.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Its word, its place and its press are as before.

## F4: the sheets' own "Close"

What changes for a person: on the sign-in's sheet and the purchase's sheet, "Close" in the dark band is an underlined
word in the band's gold, as the export sheet's "Close" is, and no tint appears under it with the pointer. Pictures:
`pictures/s3-f2-signin-390.png` and `pictures/s3-f4-purchase-1366.png` (the frame round "Close" on the purchase's sheet
is the keyboard's focus ring, which the sheet puts on its first stop as it opens).

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Escape, the dim ground and the word still close each sheet.

# LOOK SITE 5: OLD AND NEW, IN WORDS

No pictures (the chair takes its own on its joined preview).

## Find (e): the route's error box

What changes for a person: when a page fails to load, its message ("This page couldn't be loaded." and "Reload the
page, or try again.") no longer stands in a rounded box on a pale red tint with a red outline. It stands on the page
with one thin dark red rule down its left side, its heading in that same dark red, as the site's other notices do. The
"Reload" and "Try again" buttons and the tab's title are as before.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. Read from the old and the new source: the box's one style
object changes (its padding, its edge, its ground and its colour); no word, button, handler or role moves.

## Find (f): the five steps' drawing on "What this is"

What changes for a person: on the page "What this is", the drawing of the five steps (Simulator, Dossier, Maps, AI,
Play, and the arc back) no longer sits in a pale filled box with a thin straight border; it stands on the page itself,
with its caption under it as before. The page's other drawing, the one tick, keeps its box (a follow-up, not built).

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT: none. The drawing, its words, its spoken label and its caption are
unchanged; only the ring around it loses its border and its fill.
