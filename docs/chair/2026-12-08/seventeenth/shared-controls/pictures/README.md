# The shared controls: today, then proposed

Ten pictures. Each shows the same controls twice: TODAY first, PROPOSED second (at a desk, today is on top; on a phone,
today is on the left). Every control is drawn in every state it has, one column a state: at rest, under the pointer
(hover), reached by the keyboard (focus), pressed, chosen, switched off (disabled) and working (busy). An empty column
is a state that control does not have. Each set is shown twice more: on the page's paper, and over a painting.

The PROPOSED half changes the drawing only. Every button still does what it does today, says the same name to a screen
reader, and sits in the same place in the keyboard's order.

1. The buttons, at a desk: the one gold action, the plain second action, the quiet action, danger, the small size, the
   launch skin (yours, left exactly as it is), the icon button and the dialog's close.
2. A chosen state, at a desk: a filter chosen in gold today becomes the plain face with the deepest ink, heavier words
   and a dark rule under it. The size switch and the phone's tabs take the same drawing.
3. The help mark "?", "Available at launch" and the badges, at a desk: both "?" marks become one square mark in the
   darker gold (6.9 to 1 on the paper, against 4.35 today). "Available at launch" gets a plain-words face, the same
   words in the darker gold with no box, wherever it is not inside a launch button.
4. The sign-in fields, at a desk: the sign-in pages' button, field, select, checkbox and notice.
5. The notices and frames, at a desk: the page header and its kicker, the refusal notice, the error box, the loading
   mark, the empty state, and "Under development" (yours, left as it is).
6. to 10. The same five sets on a phone.

What the proposed half does, in short: square corners, thin lines, no shadows, no tinted boxes; no words under 14 px
(the sizes are yours to sign: the pictures show the floor, they build no size); one gold action a screen; a chosen state
told by ink and weight, never by gold; pressed, disabled and busy each with a look of its own (today pressed looks like
hover, and disabled and busy are the same faded look). Over a painting, a control brings the page's paper with it.

How they were made: `tools/shoot.mjs` over the board page `sample/board.html` (under docs, never part of the product),
which mounts the product's own controls unchanged; the proposed half lays `sample/proposal.css` over the same
elements. Desk pictures at 1x, phone pictures at 2x.
