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
